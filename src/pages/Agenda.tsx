import { useEffect, useMemo, useState, memo, useCallback } from 'react';
import { Card, CardHeader, CardBody, Button, Input, Badge } from '../components/atoms';
import audit from '../utils/audit';
import storage from '../utils/secureStorage';

interface AgendaItem { 
  id: string; 
  text: string; 
  priority: 'low' | 'medium' | 'high';
  category: string;
  estimatedTime?: number;
  assignee?: string;
  status: 'pending' | 'in-progress' | 'completed';
}

interface Version { 
  id: string; 
  date: string; 
  items: AgendaItem[]; 
  title: string;
  description?: string;
}

const AGENDA_KEY = 'agenda:items';
const VERSION_KEY = 'agenda:versions';

// Memoized stats component
const StatsGrid = memo(({ 
  totalItems, 
  completedItems, 
  inProgressItems, 
  totalEstimatedTime 
}: {
  totalItems: number;
  completedItems: number;
  inProgressItems: number;
  totalEstimatedTime: number;
}) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    <Card variant="default">
      <CardBody className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-neutral-600">Total Items</p>
            <p className="text-2xl font-bold text-neutral-900">{totalItems}</p>
          </div>
          <div className="p-3 bg-primary-100 rounded-lg">
            <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
        </div>
      </CardBody>
    </Card>

    <Card variant="default">
      <CardBody className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-neutral-600">Completed</p>
            <p className="text-2xl font-bold text-neutral-900">{completedItems}</p>
          </div>
          <div className="p-3 bg-success-100 rounded-lg">
            <svg className="w-6 h-6 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </CardBody>
    </Card>

    <Card variant="default">
      <CardBody className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-neutral-600">In Progress</p>
            <p className="text-2xl font-bold text-neutral-900">{inProgressItems}</p>
          </div>
          <div className="p-3 bg-warning-100 rounded-lg">
            <svg className="w-6 h-6 text-warning-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </CardBody>
    </Card>

    <Card variant="default">
      <CardBody className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-neutral-600">Est. Time</p>
            <p className="text-2xl font-bold text-neutral-900">{totalEstimatedTime}m</p>
          </div>
          <div className="p-3 bg-secondary-100 rounded-lg">
            <svg className="w-6 h-6 text-secondary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </CardBody>
    </Card>
  </div>
));

StatsGrid.displayName = 'StatsGrid';

// Memoized agenda item component
const AgendaItemCard = memo(({ 
  item, 
  index, 
  totalItems, 
  onMoveUp, 
  onMoveDown, 
  onUpdateStatus, 
  onDelete, 
  getPriorityColor, 
  getStatusColor 
}: {
  item: AgendaItem;
  index: number;
  totalItems: number;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
  onUpdateStatus: (id: string, status: AgendaItem['status']) => void;
  onDelete: (id: string) => void;
  getPriorityColor: (priority: AgendaItem['priority']) => string;
  getStatusColor: (status: AgendaItem['status']) => string;
}) => (
  <div className="border border-neutral-200 rounded-lg p-4 hover:shadow-sm transition-shadow duration-200">
    <div className="flex items-start gap-4">
      <div className="flex flex-col gap-1 mt-1">
        <button
          onClick={() => onMoveUp(item.id)}
          disabled={index === 0}
          className="p-1 text-neutral-400 hover:text-neutral-600 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
          </svg>
        </button>
        <button
          onClick={() => onMoveDown(item.id)}
          disabled={index === totalItems - 1}
          className="p-1 text-neutral-400 hover:text-neutral-600 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-4 mb-2">
          <h4 className="font-medium text-neutral-900 flex-1">{item.text}</h4>
          <div className="flex items-center gap-2">
            <Badge variant={getPriorityColor(item.priority) as 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'neutral'} size="sm">
              {item.priority}
            </Badge>
            <Badge variant={getStatusColor(item.status) as 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'neutral'} size="sm">
              {item.status}
            </Badge>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm text-neutral-600 mb-3">
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            {item.category}
          </div>
          {item.estimatedTime && (
            <div className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {item.estimatedTime}m
            </div>
          )}
          {item.assignee && (
            <div className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              {item.assignee}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={item.status === 'pending' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => onUpdateStatus(item.id, 'pending')}
          >
            Pending
          </Button>
          <Button
            variant={item.status === 'in-progress' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => onUpdateStatus(item.id, 'in-progress')}
          >
            In Progress
          </Button>
          <Button
            variant={item.status === 'completed' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => onUpdateStatus(item.id, 'completed')}
          >
            Completed
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(item.id)}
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
  </div>
));

AgendaItemCard.displayName = 'AgendaItemCard';

// Memoized version item component
const VersionItem = memo(({ 
  version, 
  onLoad, 
  onDelete 
}: {
  version: Version;
  onLoad: (id: string) => void;
  onDelete: (id: string) => void;
}) => (
  <div className="border border-neutral-200 rounded-lg p-4">
    <div className="flex items-start justify-between gap-4">
      <div className="flex-1">
        <h4 className="font-medium text-neutral-900 mb-1">{version.title}</h4>
        {version.description && (
          <p className="text-sm text-neutral-600 mb-2">{version.description}</p>
        )}
        <div className="flex items-center gap-4 text-xs text-neutral-500">
          <span>{new Date(version.date).toLocaleString()}</span>
          <span>{version.items.length} items</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onLoad(version.id)}
        >
          Load
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(version.id)}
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
));

VersionItem.displayName = 'VersionItem';

const Agenda = memo(() => {
  const [items, setItems] = useState<AgendaItem[]>(() => storage.get<AgendaItem[]>(AGENDA_KEY) || [
    {
      id: '1',
      text: 'Review quarterly budget allocation',
      priority: 'high',
      category: 'Finance',
      estimatedTime: 30,
      assignee: 'John Smith',
      status: 'pending'
    },
    {
      id: '2',
      text: 'Discuss new project timeline',
      priority: 'medium',
      category: 'Project Management',
      estimatedTime: 20,
      assignee: 'Sarah Johnson',
      status: 'in-progress'
    },
    {
      id: '3',
      text: 'Team performance evaluation',
      priority: 'medium',
      category: 'HR',
      estimatedTime: 45,
      assignee: 'Mike Davis',
      status: 'completed'
    }
  ]);
  
  const [versions, setVersions] = useState<Version[]>(() => storage.get<Version[]>(VERSION_KEY) || []);
  const [newItemText, setNewItemText] = useState('');
  const [newItemPriority, setNewItemPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [newItemCategory, setNewItemCategory] = useState('General');
  const [newItemTime, setNewItemTime] = useState<number>(15);
  const [newItemAssignee, setNewItemAssignee] = useState('');
  const [showVersionForm, setShowVersionForm] = useState(false);
  const [versionTitle, setVersionTitle] = useState('');
  const [versionDescription, setVersionDescription] = useState('');

  // BroadcastChannel for basic collaborative editing across tabs
  const channel = useMemo(() => (typeof window !== 'undefined' ? new BroadcastChannel('agenda') : null), []);

  useEffect(() => {
    storage.set(AGENDA_KEY, items);
    channel?.postMessage({ type: 'items', payload: items });
  }, [items, channel]);

  useEffect(() => {
    storage.set(VERSION_KEY, versions);
    channel?.postMessage({ type: 'versions', payload: versions });
  }, [versions, channel]);

  useEffect(() => {
    if (!channel) return;
    const handler = (ev: MessageEvent) => {
      const { type, payload } = ev.data || {};
      if (type === 'items') setItems(payload);
      if (type === 'versions') setVersions(payload);
    };
    channel.addEventListener('message', handler);
    return () => channel.removeEventListener('message', handler);
  }, [channel]);

  // Memoized constants
  const categories = useMemo(() => ['General', 'Finance', 'HR', 'Project Management', 'Operations', 'Strategy', 'Legal', 'Marketing'], []);
  const assignees = useMemo(() => ['John Smith', 'Sarah Johnson', 'Mike Davis', 'Emily Brown', 'David Wilson', 'Lisa Anderson'], []);

  // Memoized statistics
  const stats = useMemo(() => {
    const totalEstimatedTime = items.reduce((acc, item) => acc + (item.estimatedTime || 0), 0);
    const completedItems = items.filter(item => item.status === 'completed').length;
    const inProgressItems = items.filter(item => item.status === 'in-progress').length;
    
    return {
      totalItems: items.length,
      completedItems,
      inProgressItems,
      totalEstimatedTime
    };
  }, [items]);

  // Memoized utility functions
  const getPriorityColor = useMemo(() => (priority: AgendaItem['priority']): 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'neutral' => {
    switch (priority) {
      case 'high': return 'danger';
      case 'medium': return 'warning';
      case 'low': return 'success';
      default: return 'neutral';
    }
  }, []);

  const getStatusColor = useMemo(() => (status: AgendaItem['status']): 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'neutral' => {
    switch (status) {
      case 'completed': return 'success';
      case 'in-progress': return 'warning';
      case 'pending': return 'neutral';
      default: return 'neutral';
    }
  }, []);

  // Memoized event handlers
  const addItem = useCallback((e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newItemText.trim()) return;

    const newItem: AgendaItem = { 
      id: String(Date.now()), 
      text: newItemText.trim(),
      priority: newItemPriority,
      category: newItemCategory,
      estimatedTime: newItemTime,
      assignee: newItemAssignee || undefined,
      status: 'pending'
    };
    
    setItems(prev => [...prev, newItem]);
    audit.record('agenda.add_item', { text: newItem.text, priority: newItem.priority });
    
    // Reset form
    setNewItemText('');
    setNewItemPriority('medium');
    setNewItemCategory('General');
    setNewItemTime(15);
    setNewItemAssignee('');
  }, [newItemText, newItemPriority, newItemCategory, newItemTime, newItemAssignee]);

  const updateItemStatus = useCallback((id: string, status: AgendaItem['status']) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, status } : item
    ));
    audit.record('agenda.update_status', { id, status });
  }, []);

  const deleteItem = useCallback((id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
    audit.record('agenda.delete_item', { id });
  }, []);

  const moveItem = useCallback((id: string, direction: 'up' | 'down') => {
    setItems(prev => {
      const index = prev.findIndex(item => item.id === id);
      if (index === -1) return prev;
      
      const newIndex = direction === 'up' ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= prev.length) return prev;
      
      const newItems = [...prev];
      [newItems[index], newItems[newIndex]] = [newItems[newIndex], newItems[index]];
      return newItems;
    });
    audit.record('agenda.reorder', { id, direction });
  }, []);

  const saveVersion = useCallback(() => {
    if (!versionTitle.trim()) return;

    const v: Version = { 
      id: String(Date.now()), 
      date: new Date().toISOString(), 
      items: items.map(i => ({...i})),
      title: versionTitle.trim(),
      description: versionDescription.trim() || undefined
    };
    
    setVersions(prev => [v, ...prev]);
    audit.record('agenda.save_version', { title: v.title, itemCount: items.length });
    
    setShowVersionForm(false);
    setVersionTitle('');
    setVersionDescription('');
  }, [versionTitle, versionDescription, items]);

  const loadVersion = useCallback((versionId: string) => {
    const version = versions.find(v => v.id === versionId);
    if (version) {
      setItems(version.items);
      audit.record('agenda.load_version', { versionId, title: version.title });
    }
  }, [versions]);

  const deleteVersion = useCallback((versionId: string) => {
    setVersions(prev => prev.filter(v => v.id !== versionId));
    audit.record('agenda.delete_version', { versionId });
  }, []);

  const handleMoveUp = useCallback((id: string) => moveItem(id, 'up'), [moveItem]);
  const handleMoveDown = useCallback((id: string) => moveItem(id, 'down'), [moveItem]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900">
            Meeting Agenda
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Organize and manage meeting agenda items with collaborative editing
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="md"
            onClick={() => setShowVersionForm(true)}
            leftIcon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            }
          >
            Save Version
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <StatsGrid
        totalItems={stats.totalItems}
        completedItems={stats.completedItems}
        inProgressItems={stats.inProgressItems}
        totalEstimatedTime={stats.totalEstimatedTime}
      />

      {/* Add New Item Form */}
      <Card variant="default">
        <CardHeader className="p-6 pb-4">
          <h3 className="text-lg font-semibold text-neutral-900">Add Agenda Item</h3>
        </CardHeader>
        <CardBody className="p-6 pt-0">
          <form onSubmit={addItem} className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="lg:col-span-2">
                <Input
                  placeholder="Enter agenda item description..."
                  value={newItemText}
                  onChange={(e) => setNewItemText(e.target.value)}
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Priority
                </label>
                <select
                  value={newItemPriority}
                  onChange={(e) => setNewItemPriority(e.target.value as 'low' | 'medium' | 'high')}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Category
                </label>
                <select
                  value={newItemCategory}
                  onChange={(e) => setNewItemCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Estimated Time (minutes)
                </label>
                <Input
                  type="number"
                  min="5"
                  max="180"
                  step="5"
                  value={newItemTime}
                  onChange={(e) => setNewItemTime(Number(e.target.value))}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Assignee (Optional)
                </label>
                <select
                  value={newItemAssignee}
                  onChange={(e) => setNewItemAssignee(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">Select assignee...</option>
                  {assignees.map(assignee => (
                    <option key={assignee} value={assignee}>{assignee}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" variant="primary" size="md">
                Add Item
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      {/* Agenda Items */}
      <Card variant="default">
        <CardHeader className="p-6 pb-4">
          <h3 className="text-lg font-semibold text-neutral-900">Agenda Items</h3>
        </CardHeader>
        <CardBody className="p-6 pt-0">
          {items.length === 0 ? (
            <div className="text-center py-12">
              <div className="flex flex-col items-center gap-4">
                <div className="p-4 bg-neutral-100 rounded-full">
                  <svg className="w-8 h-8 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-neutral-900 mb-1">No agenda items</h3>
                  <p className="text-sm text-neutral-600">Add your first agenda item to get started</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item, index) => (
                <AgendaItemCard
                  key={item.id}
                  item={item}
                  index={index}
                  totalItems={items.length}
                  onMoveUp={handleMoveUp}
                  onMoveDown={handleMoveDown}
                  onUpdateStatus={updateItemStatus}
                  onDelete={deleteItem}
                  getPriorityColor={getPriorityColor}
                  getStatusColor={getStatusColor}
                />
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      {/* Version Management */}
      {versions.length > 0 && (
        <Card variant="default">
          <CardHeader className="p-6 pb-4">
            <h3 className="text-lg font-semibold text-neutral-900">Saved Versions</h3>
          </CardHeader>
          <CardBody className="p-6 pt-0">
            <div className="space-y-3">
              {versions.map(version => (
                <VersionItem
                  key={version.id}
                  version={version}
                  onLoad={loadVersion}
                  onDelete={deleteVersion}
                />
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Save Version Modal */}
      {showVersionForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card variant="default" className="w-full max-w-md">
            <CardHeader className="p-6 pb-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-neutral-900">Save Version</h3>
                <button
                  onClick={() => setShowVersionForm(false)}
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
                    Version Title *
                  </label>
                  <Input
                    placeholder="Enter version title..."
                    value={versionTitle}
                    onChange={(e) => setVersionTitle(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Description (Optional)
                  </label>
                  <textarea
                    placeholder="Enter version description..."
                    value={versionDescription}
                    onChange={(e) => setVersionDescription(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
                  />
                </div>
                <div className="flex justify-end gap-3">
                  <Button
                    variant="outline"
                    size="md"
                    onClick={() => setShowVersionForm(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    size="md"
                    onClick={saveVersion}
                    disabled={!versionTitle.trim()}
                  >
                    Save Version
                  </Button>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
});

Agenda.displayName = 'Agenda';

export default Agenda;