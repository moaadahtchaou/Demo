import { useState, memo, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { Card, CardHeader, CardBody } from '../components/atoms';
import { Button } from '../components/atoms';
import { Input } from '../components/atoms';
import { Badge } from '../components/atoms';

interface Meeting {
  id: string;
  title: string;
  start: string;
  end?: string;
  description?: string;
  participants?: string[];
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
}

// Memoized form component
const MeetingForm = memo(({ 
  formData, 
  onSubmit, 
  onChange, 
  onCancel 
}: {
  formData: any;
  onSubmit: (e: React.FormEvent) => void;
  onChange: (field: string, value: string) => void;
  onCancel: () => void;
}) => {
  const { t } = useTranslation();
  return (
    <Card variant="default">
      <CardHeader className="p-6 pb-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-neutral-900">{t('add_new_meeting')}</h3>
          <button
            onClick={onCancel}
            className="p-1 rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-colors duration-200"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </CardHeader>
      <CardBody className="p-6 pt-0">
        <form onSubmit={onSubmit} className="space-y-4">
          <Input
            label={t('meeting_title')}
            value={formData.title}
            onChange={(e) => onChange('title', e.target.value)}
            placeholder={t('meeting_title_placeholder')}
            required
          />
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label={t('start_datetime')}
              type="datetime-local"
              value={formData.start}
              onChange={(e) => onChange('start', e.target.value)}
              required
            />
            <Input
              label={t('end_datetime')}
              type="datetime-local"
              value={formData.end}
              onChange={(e) => onChange('end', e.target.value)}
              required
            />
          </div>

          <Input
            label={t('description')}
            value={formData.description}
            onChange={(e) => onChange('description', e.target.value)}
            placeholder={t('description_placeholder')}
          />

          <Input
            label={t('participants')}
            value={formData.participants}
            onChange={(e) => onChange('participants', e.target.value)}
            placeholder={t('participants_placeholder')}
            helperText={t('participants_helper')}
          />

          <div className="flex gap-3 pt-2">
            <Button type="submit" variant="primary" size="md" className="flex-1">
              {t('create_meeting')}
            </Button>
            <Button 
              type="button" 
              variant="outline" 
              size="md"
              onClick={onCancel}
            >
              {t('cancel')}
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
});

MeetingForm.displayName = 'MeetingForm';

// Memoized meeting details component
const MeetingDetails = memo(({ 
  meeting, 
  onClose, 
  getStatusBadgeVariant 
}: {
  meeting: Meeting;
  onClose: () => void;
  getStatusBadgeVariant: (status: string) => string;
}) => {
  const { t } = useTranslation();
  return (
    <Card variant="default">
      <CardHeader className="p-6 pb-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-neutral-900">{t('meeting_details')}</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-colors duration-200"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </CardHeader>
      <CardBody className="p-6 pt-0 space-y-4">
        <div>
          <h4 className="font-semibold text-neutral-900 mb-2">{meeting.title}</h4>
          <Badge variant={getStatusBadgeVariant(meeting.status) as 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'neutral'} size="sm">
            {meeting.status === 'completed' ? t('status_completed') : meeting.status === 'in-progress' ? t('status_in_progress') : meeting.status === 'scheduled' ? t('scheduled') : t('cancel')}
          </Badge>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <svg className="w-4 h-4 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-neutral-600">
              {new Date(meeting.start).toLocaleString()}
            </span>
          </div>

          {meeting.end && (
            <div className="flex items-center gap-2 text-sm">
              <svg className="w-4 h-4 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-neutral-600">
                {t('ends_label')} {new Date(meeting.end).toLocaleString()}
              </span>
            </div>
          )}

          {meeting.description && (
            <div>
              <p className="text-sm font-medium text-neutral-700 mb-1">{t('description')}</p>
              <p className="text-sm text-neutral-600">{meeting.description}</p>
            </div>
          )}

          {meeting.participants && meeting.participants.length > 0 && (
            <div>
              <p className="text-sm font-medium text-neutral-700 mb-2">{t('participants')}</p>
              <div className="flex flex-wrap gap-2">
                {meeting.participants.map((participant, index) => (
                  <Badge key={index} variant="neutral" size="sm">
                    {participant}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-2 pt-4 border-t border-neutral-200">
          <Button variant="outline" size="sm" className="flex-1">
            {t('edit')}
          </Button>
          <Button variant="danger" size="sm" className="flex-1">
            {t('cancel')}
          </Button>
        </div>
      </CardBody>
    </Card>
  );
});

MeetingDetails.displayName = 'MeetingDetails';

// Memoized quick stats component
const QuickStats = memo(({ events }: { events: Meeting[] }) => {
  const { t } = useTranslation();
  const stats = useMemo(() => {
    const now = new Date();
    const weekStart = new Date(now.setDate(now.getDate() - now.getDay()));
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    return {
      total: events.length,
      thisWeek: events.filter(e => {
        const eventDate = new Date(e.start);
        return eventDate >= weekStart && eventDate <= weekEnd;
      }).length,
      scheduled: events.filter(e => e.status === 'scheduled').length
    };
  }, [events]);

  return (
    <Card variant="default">
      <CardHeader className="p-6 pb-4">
        <h3 className="text-lg font-semibold text-neutral-900">{t('quick_stats')}</h3>
      </CardHeader>
      <CardBody className="p-6 pt-0 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-neutral-600">{t('stat_total_meetings')}</span>
          <Badge variant="primary" size="sm">{stats.total}</Badge>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-neutral-600">{t('this_week')}</span>
          <Badge variant="success" size="sm">{stats.thisWeek}</Badge>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-neutral-600">{t('scheduled')}</span>
          <Badge variant="warning" size="sm">{stats.scheduled}</Badge>
        </div>
      </CardBody>
    </Card>
  );
});

QuickStats.displayName = 'QuickStats';

const Meetings = memo(() => {
  const { t } = useTranslation();
  
  const [events, setEvents] = useState<Meeting[]>([
    {
      id: '1',
      title: 'Board Meeting Q2',
      start: '2024-06-15T10:00:00',
      end: '2024-06-15T12:00:00',
      description: 'Quarterly board meeting to discuss financial results',
      participants: ['John Doe', 'Jane Smith', 'Mike Johnson'],
      status: 'scheduled'
    },
    {
      id: '2',
      title: 'Product Review',
      start: '2024-06-18T14:00:00',
      end: '2024-06-18T15:30:00',
      description: 'Review of new product features',
      participants: ['Alice Brown', 'Bob Wilson'],
      status: 'in-progress'
    },
    {
      id: '3',
      title: 'Team Standup',
      start: '2024-06-20T09:00:00',
      end: '2024-06-20T09:30:00',
      description: 'Daily team standup meeting',
      participants: ['Team Alpha'],
      status: 'completed'
    }
  ]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Meeting | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    start: '',
    end: '',
    description: '',
    participants: ''
  });

  // Memoized status functions
  const getStatusColor = useMemo(() => (status: string) => {
    switch (status) {
      case 'scheduled': return '#3b82f6';
      case 'in-progress': return '#f59e0b';
      case 'completed': return '#10b981';
      case 'cancelled': return '#ef4444';
      default: return '#6b7280';
    }
  }, []);

  const getStatusBadgeVariant = useMemo(() => (status: string): 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'neutral' => {
    switch (status) {
      case 'scheduled': return 'primary';
      case 'in-progress': return 'warning';
      case 'completed': return 'success';
      case 'cancelled': return 'danger';
      default: return 'neutral';
    }
  }, []);

  // Memoized calendar events
  const calendarEvents = useMemo(() => 
    events.map(event => ({
      ...event,
      backgroundColor: getStatusColor(event.status),
      borderColor: getStatusColor(event.status),
      textColor: '#ffffff'
    })), [events, getStatusColor]
  );

  // Memoized event handlers
  const handleDateSelect = useCallback((selectInfo: any) => {
    setFormData({
      title: '',
      start: selectInfo.startStr,
      end: selectInfo.endStr,
      description: '',
      participants: ''
    });
    setShowAddForm(true);
  }, []);

  const handleEventClick = useCallback((clickInfo: any) => {
    const event = events.find(e => e.id === clickInfo.event.id);
    if (event) {
      setSelectedEvent(event);
    }
  }, [events]);

  const handleFormChange = useCallback((field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    const newEvent: Meeting = {
      id: Date.now().toString(),
      title: formData.title,
      start: formData.start,
      end: formData.end,
      description: formData.description,
      participants: formData.participants.split(',').map(p => p.trim()).filter(p => p),
      status: 'scheduled'
    };

    setEvents(prev => [...prev, newEvent]);
    setFormData({ title: '', start: '', end: '', description: '', participants: '' });
    setShowAddForm(false);
  }, [formData]);

  const handleFormCancel = useCallback(() => {
    setShowAddForm(false);
    setFormData({ title: '', start: '', end: '', description: '', participants: '' });
  }, []);

  const handleDetailsClose = useCallback(() => {
    setSelectedEvent(null);
  }, []);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900">
            {t('nav_meetings')}
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            {t('meetings_subtitle')}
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
            Add Meeting
          </Button>
        </div>
      </div>

      {/* Calendar and Form Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="xl:col-span-2">
          <Card variant="default" className="overflow-hidden">
            <CardHeader className="p-6 pb-4">
              <h3 className="text-lg font-semibold text-neutral-900">{t('meeting_calendar_title')}</h3>
              <p className="text-sm text-neutral-600">{t('meeting_calendar_hint')}</p>
            </CardHeader>
            <CardBody className="p-6 pt-0">
              <div className="calendar-container">
                <FullCalendar
                  plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                  headerToolbar={{
                    left: 'prev,next today',
                    center: 'title',
                    right: 'dayGridMonth,timeGridWeek,timeGridDay'
                  }}
                  initialView="dayGridMonth"
                  editable={true}
                  selectable={true}
                  selectMirror={true}
                  dayMaxEvents={true}
                  weekends={true}
                  events={calendarEvents}
                  select={handleDateSelect}
                  eventClick={handleEventClick}
                  height="auto"
                  eventDisplay="block"
                  eventTextColor="#ffffff"
                  eventClassNames="rounded-md shadow-sm"
                />
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Add Meeting Form */}
          {showAddForm && (
            <MeetingForm
              formData={formData}
              onSubmit={handleSubmit}
              onChange={handleFormChange}
              onCancel={handleFormCancel}
            />
          )}

          {/* Meeting Details */}
          {selectedEvent && (
            <MeetingDetails
              meeting={selectedEvent}
              onClose={handleDetailsClose}
              getStatusBadgeVariant={getStatusBadgeVariant}
            />
          )}

          {/* Quick Stats */}
          <QuickStats events={events} />
        </div>
      </div>
    </div>
  );
});

Meetings.displayName = 'Meetings';

export default Meetings;