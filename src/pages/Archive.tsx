import { useState } from 'react';
import { Card, CardHeader, CardBody, Button, Input, Badge } from '../components/atoms';
import audit from '../utils/audit';
import storage from '../utils/secureStorage';

interface ArchiveItem {
  id: string;
  title: string;
  type: 'meeting' | 'decision' | 'document' | 'agenda' | 'minutes';
  content: string;
  originalDate: string;
  archivedDate: string;
  archivedBy: string;
  tags: string[];
  category: string;
  size?: string;
  metadata?: Record<string, any>;
}

interface BackupData {
  id: string;
  name: string;
  date: string;
  items: ArchiveItem[];
  description?: string;
}

const ARCHIVE_KEY = 'archive:items';
const BACKUP_KEY = 'archive:backups';

export default function Archive() {
  const [items, setItems] = useState<ArchiveItem[]>(() => storage.get<ArchiveItem[]>(ARCHIVE_KEY) || [
    {
      id: '1',
      title: 'Q3 Budget Review Meeting',
      type: 'meeting',
      content: 'Comprehensive review of Q3 budget allocations and expenditures. Discussed cost optimization strategies and resource reallocation.',
      originalDate: '2024-09-15',
      archivedDate: '2024-10-01',
      archivedBy: 'John Smith',
      tags: ['budget', 'quarterly', 'finance'],
      category: 'Finance',
      metadata: { attendees: 8, duration: '2 hours' }
    },
    {
      id: '2',
      title: 'Project Alpha Decision Log',
      type: 'decision',
      content: 'Decision to proceed with Project Alpha implementation. Approved budget of $150k and timeline of 6 months.',
      originalDate: '2024-08-20',
      archivedDate: '2024-09-30',
      archivedBy: 'Sarah Johnson',
      tags: ['project', 'approval', 'budget'],
      category: 'Project Management',
      metadata: { budget: '$150,000', timeline: '6 months' }
    },
    {
      id: '3',
      title: 'Security Policy Document v2.1',
      type: 'document',
      content: 'Updated security policy document including new remote work guidelines and data protection measures.',
      originalDate: '2024-07-10',
      archivedDate: '2024-09-25',
      archivedBy: 'Mike Davis',
      tags: ['security', 'policy', 'remote-work'],
      category: 'Legal',
      size: '2.4 MB',
      metadata: { version: '2.1', pages: 45 }
    }
  ]);

  const [backups, setBackups] = useState<BackupData[]>(() => storage.get<BackupData[]>(BACKUP_KEY) || []);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showBackupForm, setShowBackupForm] = useState(false);
  const [backupName, setBackupName] = useState('');
  const [backupDescription, setBackupDescription] = useState('');
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [selectedBackup, setSelectedBackup] = useState<string>('');

  // Form states for adding new archive item
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<ArchiveItem['type']>('document');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState('General');
  const [newTags, setNewTags] = useState('');

  const types = ['meeting', 'decision', 'document', 'agenda', 'minutes'];
  const categories = ['General', 'Finance', 'HR', 'Project Management', 'Operations', 'Strategy', 'Legal', 'Marketing'];

  // Save to storage whenever items or backups change
  useState(() => {
    storage.set(ARCHIVE_KEY, items);
  });

  useState(() => {
    storage.set(BACKUP_KEY, backups);
  });

  const addItem = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    const newItem: ArchiveItem = {
      id: String(Date.now()),
      title: newTitle.trim(),
      type: newType,
      content: newContent.trim(),
      originalDate: new Date().toISOString().split('T')[0],
      archivedDate: new Date().toISOString().split('T')[0],
      archivedBy: 'Current User', // In real app, get from auth context
      tags: newTags.split(',').map(tag => tag.trim()).filter(Boolean),
      category: newCategory
    };

    setItems(prev => [newItem, ...prev]);
    audit.record('archive.add_item', { title: newItem.title, type: newItem.type });

    // Reset form
    setNewTitle('');
    setNewContent('');
    setNewTags('');
    setShowAddForm(false);
  };

  const deleteItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
    audit.record('archive.delete_item', { id });
  };

  const createBackup = () => {
    if (!backupName.trim()) return;

    const backup: BackupData = {
      id: String(Date.now()),
      name: backupName.trim(),
      date: new Date().toISOString(),
      items: [...items],
      description: backupDescription.trim() || undefined
    };

    setBackups(prev => [backup, ...prev]);
    audit.record('archive.create_backup', { name: backup.name, itemCount: items.length });

    setBackupName('');
    setBackupDescription('');
    setShowBackupForm(false);
  };

  const restoreBackup = () => {
    const backup = backups.find(b => b.id === selectedBackup);
    if (backup) {
      setItems(backup.items);
      audit.record('archive.restore_backup', { backupId: backup.id, name: backup.name });
      setShowRestoreModal(false);
      setSelectedBackup('');
    }
  };

  const deleteBackup = (id: string) => {
    setBackups(prev => prev.filter(b => b.id !== id));
    audit.record('archive.delete_backup', { id });
  };

  const exportData = () => {
    const data = {
      items,
      backups,
      exportDate: new Date().toISOString(),
      version: '1.0'
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `archive-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    audit.record('archive.export_data', { itemCount: items.length });
  };

  // Filter items based on search and filters
  const filteredItems = items.filter(item => {
    const matchesSearch = searchTerm === '' || 
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesType = selectedType === 'all' || item.type === selectedType;
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    
    return matchesSearch && matchesType && matchesCategory;
  });

  const getTypeColor = (type: ArchiveItem['type']) => {
    switch (type) {
      case 'meeting': return 'primary';
      case 'decision': return 'warning';
      case 'document': return 'secondary';
      case 'agenda': return 'success';
      case 'minutes': return 'neutral';
      default: return 'neutral';
    }
  };

  const getTypeIcon = (type: ArchiveItem['type']) => {
    switch (type) {
      case 'meeting':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        );
      case 'decision':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'document':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        );
      case 'agenda':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
          </svg>
        );
      case 'minutes':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        );
      default:
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900">
            Archive
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Manage archived items with backup and restore capabilities
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="md"
            onClick={() => setShowAddForm(true)}
            leftIcon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            }
          >
            Add Item
          </Button>
          <Button
            variant="outline"
            size="md"
            onClick={() => setShowBackupForm(true)}
            leftIcon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            }
          >
            Create Backup
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={exportData}
            leftIcon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            }
          >
            Export
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card variant="default">
          <CardBody className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-600">Total Items</p>
                <p className="text-2xl font-bold text-neutral-900">{items.length}</p>
              </div>
              <div className="p-3 bg-primary-100 rounded-lg">
                <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                </svg>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card variant="default">
          <CardBody className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-600">Backups</p>
                <p className="text-2xl font-bold text-neutral-900">{backups.length}</p>
              </div>
              <div className="p-3 bg-secondary-100 rounded-lg">
                <svg className="w-6 h-6 text-secondary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card variant="default">
          <CardBody className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-600">Documents</p>
                <p className="text-2xl font-bold text-neutral-900">
                  {items.filter(item => item.type === 'document').length}
                </p>
              </div>
              <div className="p-3 bg-success-100 rounded-lg">
                <svg className="w-6 h-6 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card variant="default">
          <CardBody className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-600">Meetings</p>
                <p className="text-2xl font-bold text-neutral-900">
                  {items.filter(item => item.type === 'meeting').length}
                </p>
              </div>
              <div className="p-3 bg-warning-100 rounded-lg">
                <svg className="w-6 h-6 text-warning-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card variant="default">
        <CardBody className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Input
                placeholder="Search items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                leftIcon={
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                }
              />
            </div>
            <div>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="all">All Types</option>
                {types.map(type => (
                  <option key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="all">All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Archive Items */}
      <Card variant="default">
        <CardHeader className="p-6 pb-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-neutral-900">
              Archive Items ({filteredItems.length})
            </h3>
            {backups.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowRestoreModal(true)}
                leftIcon={
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                }
              >
                Restore
              </Button>
            )}
          </div>
        </CardHeader>
        <CardBody className="p-6 pt-0">
          {filteredItems.length === 0 ? (
            <div className="text-center py-12">
              <div className="flex flex-col items-center gap-4">
                <div className="p-4 bg-neutral-100 rounded-full">
                  <svg className="w-8 h-8 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-neutral-900 mb-1">No archived items</h3>
                  <p className="text-sm text-neutral-600">
                    {searchTerm || selectedType !== 'all' || selectedCategory !== 'all' 
                      ? 'No items match your current filters' 
                      : 'Add your first archived item to get started'
                    }
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredItems.map(item => (
                <div key={item.id} className="border border-neutral-200 rounded-lg p-4 hover:shadow-sm transition-shadow duration-200">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="p-2 bg-neutral-100 rounded-lg">
                        {getTypeIcon(item.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-neutral-900 mb-1">{item.title}</h4>
                        <p className="text-sm text-neutral-600 line-clamp-2 mb-2">{item.content}</p>
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <Badge variant={getTypeColor(item.type)} size="sm">
                            {item.type}
                          </Badge>
                          <Badge variant="neutral" size="sm">
                            {item.category}
                          </Badge>
                          {item.tags.map(tag => (
                            <Badge key={tag} variant="secondary" size="sm">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-500">
                          <span>Original: {new Date(item.originalDate).toLocaleDateString()}</span>
                          <span>Archived: {new Date(item.archivedDate).toLocaleDateString()}</span>
                          <span>By: {item.archivedBy}</span>
                          {item.size && <span>Size: {item.size}</span>}
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteItem(item.id)}
                      leftIcon={
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      }
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      {/* Backups Section */}
      {backups.length > 0 && (
        <Card variant="default">
          <CardHeader className="p-6 pb-4">
            <h3 className="text-lg font-semibold text-neutral-900">Backups</h3>
          </CardHeader>
          <CardBody className="p-6 pt-0">
            <div className="space-y-3">
              {backups.map(backup => (
                <div key={backup.id} className="border border-neutral-200 rounded-lg p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h4 className="font-medium text-neutral-900 mb-1">{backup.name}</h4>
                      {backup.description && (
                        <p className="text-sm text-neutral-600 mb-2">{backup.description}</p>
                      )}
                      <div className="flex items-center gap-4 text-xs text-neutral-500">
                        <span>{new Date(backup.date).toLocaleString()}</span>
                        <span>{backup.items.length} items</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedBackup(backup.id);
                          setShowRestoreModal(true);
                        }}
                      >
                        Restore
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteBackup(backup.id)}
                        leftIcon={
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        }
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Add Item Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card variant="default" className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader className="p-6 pb-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-neutral-900">Add Archive Item</h3>
                <button
                  onClick={() => setShowAddForm(false)}
                  className="p-1 rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-colors duration-200"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </CardHeader>
            <CardBody className="p-6 pt-0">
              <form onSubmit={addItem} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Title *
                  </label>
                  <Input
                    placeholder="Enter item title..."
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                      Type
                    </label>
                    <select
                      value={newType}
                      onChange={(e) => setNewType(e.target.value as ArchiveItem['type'])}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    >
                      {types.map(type => (
                        <option key={type} value={type}>
                          {type.charAt(0).toUpperCase() + type.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                      Category
                    </label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    >
                      {categories.map(category => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Content *
                  </label>
                  <textarea
                    placeholder="Enter item content..."
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Tags (comma-separated)
                  </label>
                  <Input
                    placeholder="e.g., budget, quarterly, finance"
                    value={newTags}
                    onChange={(e) => setNewTags(e.target.value)}
                  />
                </div>

                <div className="flex justify-end gap-3">
                  <Button
                    variant="outline"
                    size="md"
                    onClick={() => setShowAddForm(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    disabled={!newTitle.trim() || !newContent.trim()}
                  >
                    Add Item
                  </Button>
                </div>
              </form>
            </CardBody>
          </Card>
        </div>
      )}

      {/* Create Backup Modal */}
      {showBackupForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card variant="default" className="w-full max-w-md">
            <CardHeader className="p-6 pb-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-neutral-900">Create Backup</h3>
                <button
                  onClick={() => setShowBackupForm(false)}
                  className="p-1 rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-colors duration-200"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </CardHeader>
            <CardBody className="p-6 pt-0">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Backup Name *
                  </label>
                  <Input
                    placeholder="Enter backup name..."
                    value={backupName}
                    onChange={(e) => setBackupName(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Description (Optional)
                  </label>
                  <textarea
                    placeholder="Enter backup description..."
                    value={backupDescription}
                    onChange={(e) => setBackupDescription(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
                  />
                </div>
                <div className="text-sm text-neutral-600">
                  This will backup {items.length} items.
                </div>
                <div className="flex justify-end gap-3">
                  <Button
                    variant="outline"
                    size="md"
                    onClick={() => setShowBackupForm(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    size="md"
                    onClick={createBackup}
                    disabled={!backupName.trim()}
                  >
                    Create Backup
                  </Button>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      )}

      {/* Restore Modal */}
      {showRestoreModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card variant="default" className="w-full max-w-md">
            <CardHeader className="p-6 pb-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-neutral-900">Restore Backup</h3>
                <button
                  onClick={() => setShowRestoreModal(false)}
                  className="p-1 rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-colors duration-200"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </CardHeader>
            <CardBody className="p-6 pt-0">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Select Backup
                  </label>
                  <select
                    value={selectedBackup}
                    onChange={(e) => setSelectedBackup(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="">Choose a backup...</option>
                    {backups.map(backup => (
                      <option key={backup.id} value={backup.id}>
                        {backup.name} ({backup.items.length} items)
                      </option>
                    ))}
                  </select>
                </div>
                <div className="p-3 bg-warning-50 border border-warning-200 rounded-lg">
                  <div className="flex items-start gap-2">
                    <svg className="w-5 h-5 text-warning-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                    <div>
                      <p className="text-sm font-medium text-warning-800">Warning</p>
                      <p className="text-sm text-warning-700">
                        This will replace all current archive items with the backup data.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-3">
                  <Button
                    variant="outline"
                    size="md"
                    onClick={() => setShowRestoreModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="danger"
                    size="md"
                    onClick={restoreBackup}
                    disabled={!selectedBackup}
                  >
                    Restore Backup
                  </Button>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
}