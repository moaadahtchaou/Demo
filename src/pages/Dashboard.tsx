import { memo, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Card, CardHeader, CardBody } from '../components/atoms';
import { Badge } from '../components/atoms';

// Memoized chart data to prevent recalculation on every render
const useChartData = () => {
  return useMemo(() => {
    
    const monthlyData = [
      { month: 'Jan', meetings: 12, decisions: 8, documents: 15 },
      { month: 'Feb', meetings: 19, decisions: 12, documents: 22 },
      { month: 'Mar', meetings: 15, decisions: 10, documents: 18 },
      { month: 'Apr', meetings: 22, decisions: 15, documents: 25 },
      { month: 'May', meetings: 18, decisions: 13, documents: 20 },
      { month: 'Jun', meetings: 25, decisions: 18, documents: 28 }
    ];

    const statusData = [
      { name: 'Completed', value: 45, color: '#10b981' },
      { name: 'In Progress', value: 30, color: '#f59e0b' },
      { name: 'Pending', value: 25, color: '#ef4444' }
    ];

    const recentMeetings = [
      { id: '1', title: 'Weekly Standup', date: '2024-01-15', status: 'completed', participants: 8 },
      { id: '2', title: 'Project Review', date: '2024-01-14', status: 'in-progress', participants: 12 },
      { id: '3', title: 'Budget Planning', date: '2024-01-13', status: 'pending', participants: 6 },
      { id: '4', title: 'Team Building', date: '2024-01-12', status: 'completed', participants: 15 }
    ];

    return { monthlyData, statusData, recentMeetings };
  }, []);
};

// Memoized stat card component
const StatCard = memo(({ title, value, change, icon, variant }: {
  title: string;
  value: string | number;
  change: string;
  icon: React.ReactNode;
  variant: 'primary' | 'success' | 'warning' | 'danger';
}) => {
  const variantClasses = useMemo(() => ({
    primary: 'bg-primary-100 text-primary-600',
    success: 'bg-success-100 text-success-600',
    warning: 'bg-warning-100 text-warning-600',
    danger: 'bg-danger-100 text-danger-600'
  }), []);

  const changeClasses = useMemo(() => ({
    primary: 'text-primary-600',
    success: 'text-success-600',
    warning: 'text-warning-600',
    danger: 'text-danger-600'
  }), []);

  return (
    <Card variant="default" className="hover:shadow-lg transition-shadow duration-200">
      <CardBody className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-neutral-600">{title}</p>
            <p className="text-2xl font-bold text-neutral-900">{value}</p>
            <p className={`text-xs mt-1 ${changeClasses[variant]}`}>{change}</p>
          </div>
          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${variantClasses[variant]}`}>
            {icon}
          </div>
        </div>
      </CardBody>
    </Card>
  );
});

StatCard.displayName = 'StatCard';

const Dashboard = memo(() => {
  const { t } = useTranslation();
  const { monthlyData, statusData, recentMeetings } = useChartData();

  const getStatusBadgeVariant = useMemo(() => (status: string) => {
    switch (status) {
      case 'completed': return 'success';
      case 'in-progress': return 'warning';
      case 'pending': return 'neutral';
      default: return 'neutral';
    }
  }, []);

  const currentDate = useMemo(() => new Date().toLocaleDateString(), []);

  const statCards = useMemo(() => [
    {
      title: t('stat_total_meetings'),
      value: 156,
      change: t('change_from_last_month', { value: '+12%' }),
      variant: 'primary' as const,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      )
    },
    {
      title: t('stat_decisions_made'),
      value: 89,
      change: t('change_from_last_month', { value: '+8%' }),
      variant: 'success' as const,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    },
    {
      title: t('stat_active_participants'),
      value: 42,
      change: t('change_from_last_month', { value: '-2%' }),
      variant: 'warning' as const,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
        </svg>
      )
    },
    {
      title: t('stat_pending_actions'),
      value: 7,
      change: t('requires_attention'),
      variant: 'danger' as const,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      )
    }
  ], [t]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900">
            {t('dashboard_title')}
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            {t('dashboard_subtitle')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="primary" size="md">
            {currentDate}
          </Badge>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {statCards.map((stat, index) => (
          <StatCard
            key={index}
            title={stat.title}
            value={stat.value}
            change={stat.change}
            variant={stat.variant}
            icon={stat.icon}
          />
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Meetings Chart */}
        <Card variant="default">
          <CardHeader className="p-6 pb-4">
            <h3 className="text-lg font-semibold text-neutral-900">{t('monthly_overview_title')}</h3>
            <p className="text-sm text-neutral-600">{t('monthly_overview_subtitle')}</p>
          </CardHeader>
          <CardBody className="p-6 pt-0">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="month" 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: '#64748b' }}
                  />
                  <YAxis 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: '#64748b' }}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Bar dataKey="meetings" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="decisions" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>

        {/* Status Distribution Chart */}
        <Card variant="default">
          <CardHeader className="p-6 pb-4">
            <h3 className="text-lg font-semibold text-neutral-900">{t('meeting_status_title')}</h3>
            <p className="text-sm text-neutral-600">{t('meeting_status_subtitle')}</p>
          </CardHeader>
          <CardBody className="p-6 pt-0">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-4 mt-4">
              {statusData.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm text-neutral-600">{
                    t(item.name === 'Completed' ? 'status_completed' : item.name === 'In Progress' ? 'status_in_progress' : 'status_pending')
                  }</span>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Recent Meetings */}
      <Card variant="default">
        <CardHeader className="p-6 pb-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-neutral-900">{t('recent_meetings_title')}</h3>
              <p className="text-sm text-neutral-600">{t('recent_meetings_subtitle')}</p>
            </div>
            <button className="text-sm text-primary-600 hover:text-primary-700 font-medium">
              {t('view_all')}
            </button>
          </div>
        </CardHeader>
        <CardBody className="p-0">
          <div className="divide-y divide-neutral-200">
            {recentMeetings.map((meeting) => (
              <div key={meeting.id} className="p-6 hover:bg-neutral-50 transition-colors duration-150">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-neutral-900">{meeting.title}</h4>
                    <div className="flex items-center gap-4 mt-1">
                      <span className="text-sm text-neutral-600">{meeting.date}</span>
                      <span className="text-sm text-neutral-600">
                        {t('participants_label', { count: meeting.participants })}
                      </span>
                    </div>
                  </div>
                  <Badge variant={getStatusBadgeVariant(meeting.status)} size="sm">
                    {meeting.status === 'completed' ? t('status_completed') : meeting.status === 'in-progress' ? t('status_in_progress') : t('status_pending')}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
});

Dashboard.displayName = 'Dashboard';

export default Dashboard;