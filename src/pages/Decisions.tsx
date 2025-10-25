import { useMemo, useState } from 'react';
import { Card, CardHeader, CardBody, Button, Input, Badge } from '../components/atoms';
import audit from '../utils/audit';

interface Decision { 
  id: string; 
  title: string; 
  deadline: string; 
  progress: number;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: string;
  assignee?: string;
  description?: string;
}

export default function Decisions() {
  const [items, setItems] = useState<Decision[]>([
    { 
      id: '1', 
      title: 'Park Rehabilitation Project', 
      deadline: new Date(Date.now()+7*86400000).toISOString().slice(0,10), 
      progress: 40,
      priority: 'high',
      category: 'Infrastructure',
      assignee: 'John Smith',
      description: 'Complete renovation of the central park including new playground equipment and landscaping.'
    },
    { 
      id: '2', 
      title: 'Commission A Budget Approval', 
      deadline: new Date(Date.now()+14*86400000).toISOString().slice(0,10), 
      progress: 20,
      priority: 'urgent',
      category: 'Finance',
      assignee: 'Sarah Johnson',
      description: 'Review and approve the annual budget allocation for Commission A operations.'
    },
    { 
      id: '3', 
      title: 'Traffic Light Installation', 
      deadline: new Date(Date.now()+21*86400000).toISOString().slice(0,10), 
      progress: 75,
      priority: 'medium',
      category: 'Safety',
      assignee: 'Mike Davis',
      description: 'Install new traffic lights at the intersection of Main St and Oak Ave.'
    },
  ]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    deadline: '',
    priority: 'medium' as Decision['priority'],
    category: '',
    assignee: '',
    description: ''
  });

  const overdue = useMemo(() => items.filter(i => new Date(i.deadline) < new Date()), [items]);
  const urgent = useMemo(() => items.filter(i => i.priority === 'urgent'), [items]);
  const inProgress = useMemo(() => items.filter(i => i.progress > 0 && i.progress < 100), [items]);

  const add = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const newItem: Decision = { 
      id: String(Date.now()), 
      title: formData.title,
      deadline: formData.deadline,
      progress: 0,
      priority: formData.priority,
      category: formData.category,
      assignee: formData.assignee,
      description: formData.description
    };
    setItems(prev => [...prev, newItem]);
    audit.record('decisions.add', { title: newItem.title, deadline: newItem.deadline });
    setFormData({ title: '', deadline: '', priority: 'medium', category: '', assignee: '', description: '' });
    setShowAddForm(false);
  };

  const setProgress = (id: string, progress: number) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, progress } : i));
    audit.record('decisions.progress', { id, progress });
  };

  const getPriorityColor = (priority: Decision['priority']) => {
    switch (priority) {
      case 'low': return 'neutral';
      case 'medium': return 'primary';
      case 'high': return 'warning';
      case 'urgent': return 'danger';
      default: return 'neutral';
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress === 0) return 'bg-neutral-200';
    if (progress < 30) return 'bg-danger-500';
    if (progress < 70) return 'bg-warning-500';
    return 'bg-success-500';
  };

  const categories = ['Infrastructure', 'Finance', 'Safety', 'Environment', 'Education', 'Health', 'Transportation'];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900">
            Decision Tracking
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Monitor and manage decision implementation progress
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            size="md"
            onClick={() => setShowAddForm(true)}
            leftIcon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            }
          >
            Add Decision
          </Button>
        </div>
      </div>

      {/* Alert Cards */}
      {(overdue.length > 0 || urgent.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {overdue.length > 0 && (
            <Card variant="default" className="border-danger-200 bg-danger-50">
              <CardBody className="p-4">
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0">
                    <svg className="w-6 h-6 text-danger-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-danger-900">Overdue Decisions</h3>
                    <p className="text-sm text-danger-700">{overdue.length} decision(s) past deadline</p>
                  </div>
                </div>
              </CardBody>
            </Card>
          )}

          {urgent.length > 0 && (
            <Card variant="default" className="border-warning-200 bg-warning-50">
              <CardBody className="p-4">
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0">
                    <svg className="w-6 h-6 text-warning-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-warning-900">Urgent Decisions</h3>
                    <p className="text-sm text-warning-700">{urgent.length} decision(s) require immediate attention</p>
                  </div>
                </div>
              </CardBody>
            </Card>
          )}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card variant="default">
          <CardBody className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-600">Total Decisions</p>
                <p className="text-2xl font-bold text-neutral-900">{items.length}</p>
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
                <p className="text-sm font-medium text-neutral-600">In Progress</p>
                <p className="text-2xl font-bold text-neutral-900">{inProgress.length}</p>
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
                <p className="text-sm font-medium text-neutral-600">Completed</p>
                <p className="text-2xl font-bold text-neutral-900">{items.filter(i => i.progress === 100).length}</p>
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
                <p className="text-sm font-medium text-neutral-600">Overdue</p>
                <p className="text-2xl font-bold text-neutral-900">{overdue.length}</p>
              </div>
              <div className="p-3 bg-danger-100 rounded-lg">
                <svg className="w-6 h-6 text-danger-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Add Decision Form */}
      {showAddForm && (
        <Card variant="default">
          <CardHeader className="p-6 pb-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-neutral-900">Add New Decision</h3>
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
            <form onSubmit={add} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Decision Title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Enter decision title"
                  required
                />
                <Input
                  label="Deadline"
                  type="date"
                  value={formData.deadline}
                  onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-neutral-700">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value as Decision['priority'] })}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-neutral-700">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <Input
                label="Assignee"
                value={formData.assignee}
                onChange={(e) => setFormData({ ...formData, assignee: e.target.value })}
                placeholder="Enter assignee name"
              />

              <Input
                label="Description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Enter decision description"
              />

              <div className="flex gap-3 pt-2">
                <Button type="submit" variant="primary" size="md" className="flex-1">
                  Add Decision
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  size="md"
                  onClick={() => setShowAddForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}

      {/* Decisions List */}
      <Card variant="default">
        <CardHeader className="p-6 pb-4">
          <h3 className="text-lg font-semibold text-neutral-900">All Decisions</h3>
          <p className="text-sm text-neutral-600 mt-1">Track progress and manage decision implementation</p>
        </CardHeader>
        <CardBody className="p-0">
          <div className="divide-y divide-neutral-200">
            {items.map(item => (
              <div key={item.id} className="p-6 hover:bg-neutral-50 transition-colors duration-200">
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h4 className="font-semibold text-neutral-900 mb-1">{item.title}</h4>
                        {item.description && (
                          <p className="text-sm text-neutral-600 mb-2">{item.description}</p>
                        )}
                        <div className="flex flex-wrap items-center gap-2 text-sm text-neutral-600">
                          <span className="flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            Due: {new Date(item.deadline).toLocaleDateString()}
                          </span>
                          {item.assignee && (
                            <span className="flex items-center gap-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                              </svg>
                              {item.assignee}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <Badge variant={getPriorityColor(item.priority)} size="sm">
                          {item.priority}
                        </Badge>
                        <Badge variant="neutral" size="sm">
                          {item.category}
                        </Badge>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mt-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-neutral-700">Progress</span>
                        <span className="text-sm text-neutral-600">{item.progress}%</span>
                      </div>
                      <div className="w-full bg-neutral-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(item.progress)}`}
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Progress Control */}
                  <div className="flex items-center gap-3 lg:w-64">
                    <input 
                      type="range" 
                      min={0} 
                      max={100} 
                      value={item.progress} 
                      onChange={(e) => setProgress(item.id, Number(e.target.value))}
                      className="flex-1 h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer slider"
                      aria-label={`Progress for ${item.title}`}
                    />
                    <div className="text-sm font-medium text-neutral-700 w-12 text-right">
                      {item.progress}%
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}