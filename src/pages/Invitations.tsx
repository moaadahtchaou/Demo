import { useState, memo, useMemo, useCallback } from 'react';
import { Card, CardHeader, CardBody } from '../components/atoms/Card';
import { Button } from '../components/atoms/Button';
import { Input } from '../components/atoms/Input';
import { Badge } from '../components/atoms/Badge';
import audit from '../utils/audit';

interface Invitee { 
  id: string; 
  name: string; 
  email?: string; 
  phone?: string; 
  rsvp?: 'yes' | 'no' | 'maybe';
  role?: string;
  department?: string;
  invitedAt?: string;
  respondedAt?: string;
}

interface InvitationTemplate {
  id: string;
  name: string;
  subject: string;
  content: string;
  type: 'email' | 'sms' | 'both';
}

const templates: InvitationTemplate[] = [
  {
    id: 't1',
    name: 'Réunion standard',
    subject: 'Invitation à la réunion - {date}',
    content: 'Bonjour {name},\n\nVous êtes invité(e) à participer à notre réunion le {date} à {time}.\n\nCordialement,\nL\'équipe',
    type: 'email'
  },
  {
    id: 't2',
    name: 'Rappel urgent',
    subject: 'URGENT - Réunion {date}',
    content: 'Rappel: Réunion importante le {date} à {time}. Votre présence est requise.',
    type: 'both'
  }
];

// Memoized statistics component
const StatisticsGrid = memo(({ stats }: { stats: { total: number; confirmed: number; declined: number; maybe: number; pending: number } }) => (
  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
    <Card>
      <CardBody className="text-center">
        <div className="text-2xl font-bold text-neutral-900">{stats.total}</div>
        <div className="text-sm text-neutral-600">Total</div>
      </CardBody>
    </Card>
    <Card>
      <CardBody className="text-center">
        <div className="text-2xl font-bold text-success-600">{stats.confirmed}</div>
        <div className="text-sm text-neutral-600">Confirmés</div>
      </CardBody>
    </Card>
    <Card>
      <CardBody className="text-center">
        <div className="text-2xl font-bold text-danger-600">{stats.declined}</div>
        <div className="text-sm text-neutral-600">Déclinés</div>
      </CardBody>
    </Card>
    <Card>
      <CardBody className="text-center">
        <div className="text-2xl font-bold text-warning-600">{stats.maybe}</div>
        <div className="text-sm text-neutral-600">Peut-être</div>
      </CardBody>
    </Card>
    <Card>
      <CardBody className="text-center">
        <div className="text-2xl font-bold text-neutral-600">{stats.pending}</div>
        <div className="text-sm text-neutral-600">En attente</div>
      </CardBody>
    </Card>
  </div>
));

StatisticsGrid.displayName = 'StatisticsGrid';

// Memoized bulk import component
const BulkImportModal = memo(({ 
  bulkData, 
  setBulkData, 
  onImport, 
  onCancel 
}: {
  bulkData: string;
  setBulkData: (data: string) => void;
  onImport: () => void;
  onCancel: () => void;
}) => (
  <Card>
    <CardHeader>
      <h2 className="text-lg font-semibold">Import en lot</h2>
    </CardHeader>
    <CardBody className="space-y-4">
      <p className="text-sm text-neutral-600">
        Collez vos données au format CSV (une ligne par personne) :
        <br />
        <code className="bg-neutral-100 px-1 rounded">Nom, Email, Téléphone, Rôle, Département</code>
      </p>
      <textarea
        value={bulkData}
        onChange={(e) => setBulkData(e.target.value)}
        rows={6}
        className="w-full border border-neutral-300 rounded-lg p-3 text-sm font-mono"
        placeholder="Alice Martin, alice@example.com, 0123456789, Manager, IT&#10;Bob Dupont, bob@example.com, 0987654321, Developer, IT"
      />
      <div className="flex gap-2">
        <Button onClick={onImport} disabled={!bulkData.trim()}>
          Importer
        </Button>
        <Button variant="outline" onClick={onCancel}>
          Annuler
        </Button>
      </div>
    </CardBody>
  </Card>
));

BulkImportModal.displayName = 'BulkImportModal';

// Memoized template selection component
const TemplateSelection = memo(({ 
  selectedTemplate, 
  onTemplateSelect, 
  onSendInvites, 
  isSending, 
  pendingCount 
}: {
  selectedTemplate: string;
  onTemplateSelect: (id: string) => void;
  onSendInvites: () => void;
  isSending: boolean;
  pendingCount: number;
}) => (
  <Card>
    <CardHeader>
      <h2 className="text-lg font-semibold">Modèle d'invitation</h2>
    </CardHeader>
    <CardBody className="space-y-4">
      {templates.map(template => (
        <div
          key={template.id}
          className={`p-3 border-2 rounded-lg cursor-pointer transition-all ${
            selectedTemplate === template.id
              ? 'border-primary-500 bg-primary-50'
              : 'border-neutral-200 hover:border-neutral-300'
          }`}
          onClick={() => onTemplateSelect(template.id)}
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-medium text-sm">{template.name}</h3>
            <Badge variant="secondary" size="sm">{template.type}</Badge>
          </div>
          <p className="text-xs text-neutral-600 mb-1">{template.subject}</p>
          <p className="text-xs text-neutral-500 line-clamp-2">{template.content}</p>
        </div>
      ))}
      
      <Button
        onClick={onSendInvites}
        loading={isSending}
        disabled={pendingCount === 0}
        className="w-full"
      >
        {isSending ? 'Envoi...' : `Envoyer à ${pendingCount} personne${pendingCount > 1 ? 's' : ''}`}
      </Button>
    </CardBody>
  </Card>
));

TemplateSelection.displayName = 'TemplateSelection';

// Memoized invitee item component
const InviteeItem = memo(({ 
  invitee, 
  onSetRsvp, 
  onRemove, 
  getRsvpBadge 
}: {
  invitee: Invitee;
  onSetRsvp: (id: string, rsvp: Invitee['rsvp']) => void;
  onRemove: (id: string) => void;
  getRsvpBadge: (rsvp: Invitee['rsvp']) => React.ReactElement;
}) => (
  <div className="border border-neutral-200 rounded-lg p-4">
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-2">
          <h3 className="font-semibold text-neutral-900">{invitee.name}</h3>
          {getRsvpBadge(invitee.rsvp)}
        </div>
        <div className="text-sm text-neutral-600 space-y-1">
          {invitee.email && <p>📧 {invitee.email}</p>}
          {invitee.phone && <p>📱 {invitee.phone}</p>}
          {invitee.role && <p>👤 {invitee.role}</p>}
          {invitee.department && <p>🏢 {invitee.department}</p>}
          {invitee.invitedAt && (
            <p>📅 Invité le {new Date(invitee.invitedAt).toLocaleDateString('fr-FR')}</p>
          )}
        </div>
      </div>
      
      <div className="flex flex-col gap-2">
        <div className="flex gap-1">
          <Button
            size="sm"
            variant={invitee.rsvp === 'yes' ? 'primary' : 'outline'}
            onClick={() => onSetRsvp(invitee.id, 'yes')}
          >
            ✓
          </Button>
          <Button
            size="sm"
            variant={invitee.rsvp === 'no' ? 'danger' : 'outline'}
            onClick={() => onSetRsvp(invitee.id, 'no')}
          >
            ✗
          </Button>
          <Button
            size="sm"
            variant={invitee.rsvp === 'maybe' ? 'secondary' : 'outline'}
            onClick={() => onSetRsvp(invitee.id, 'maybe')}
          >
            ?
          </Button>
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => onRemove(invitee.id)}
          className="text-danger-600 hover:text-danger-700"
        >
          Supprimer
        </Button>
      </div>
    </div>
  </div>
));

InviteeItem.displayName = 'InviteeItem';

const Invitations = memo(() => {
  const [invitees, setInvitees] = useState<Invitee[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('t1');
  const [isSending, setIsSending] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRsvp, setFilterRsvp] = useState<'all' | 'yes' | 'no' | 'maybe' | 'pending'>('all');
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [bulkData, setBulkData] = useState('');

  // Memoized filtered invitees
  const filteredInvitees = useMemo(() => {
    return invitees.filter(invitee => {
      const matchesSearch = invitee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (invitee.email?.toLowerCase().includes(searchTerm.toLowerCase())) ||
                           (invitee.department?.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesFilter = filterRsvp === 'all' || 
                           (filterRsvp === 'pending' && !invitee.rsvp) ||
                           invitee.rsvp === filterRsvp;
      
      return matchesSearch && matchesFilter;
    });
  }, [invitees, searchTerm, filterRsvp]);

  // Memoized statistics
  const stats = useMemo(() => {
    const total = invitees.length;
    const confirmed = invitees.filter(i => i.rsvp === 'yes').length;
    const declined = invitees.filter(i => i.rsvp === 'no').length;
    const maybe = invitees.filter(i => i.rsvp === 'maybe').length;
    const pending = invitees.filter(i => !i.rsvp).length;
    
    return { total, confirmed, declined, maybe, pending };
  }, [invitees]);

  // Memoized RSVP badge function
  const getRsvpBadge = useMemo(() => (rsvp: Invitee['rsvp']) => {
    switch (rsvp) {
      case 'yes':
        return <Badge variant="success" size="sm">Confirmé</Badge>;
      case 'no':
        return <Badge variant="danger" size="sm">Décliné</Badge>;
      case 'maybe':
        return <Badge variant="warning" size="sm">Peut-être</Badge>;
      default:
        return <Badge variant="neutral" size="sm">En attente</Badge>;
    }
  }, []);

  // Memoized event handlers
  const addInvitee = useCallback((e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get('name'));
    const email = String(fd.get('email') || '');
    const phone = String(fd.get('phone') || '');
    const role = String(fd.get('role') || '');
    const department = String(fd.get('department') || '');
    
    const inv: Invitee = { 
      id: String(Date.now()), 
      name, 
      email, 
      phone, 
      role,
      department,
      invitedAt: new Date().toISOString()
    };
    
    setInvitees(prev => [...prev, inv]);
    audit.record('invitations.add_invitee', { name, email, phone, role, department });
    e.currentTarget.reset();
  }, []);

  const sendInvites = useCallback(async () => {
    setIsSending(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const template = templates.find(t => t.id === selectedTemplate);
    const pendingInvitees = invitees.filter(i => !i.rsvp);
    
    setIsSending(false);
    alert(`Invitations envoyées à ${pendingInvitees.length} personnes avec le modèle "${template?.name}"`);
    audit.record('invitations.send', { count: pendingInvitees.length, template: selectedTemplate });
  }, [selectedTemplate, invitees]);

  const setRsvp = useCallback((id: string, rsvp: Invitee['rsvp']) => {
    setInvitees(prev => prev.map(i => 
      i.id === id 
        ? { ...i, rsvp, respondedAt: new Date().toISOString() } 
        : i
    ));
    audit.record('invitations.rsvp', { id, rsvp });
  }, []);

  const removeInvitee = useCallback((id: string) => {
    setInvitees(prev => prev.filter(i => i.id !== id));
    audit.record('invitations.remove', { id });
  }, []);

  const processBulkImport = useCallback(() => {
    const lines = bulkData.trim().split('\n');
    const newInvitees: Invitee[] = [];
    
    lines.forEach((line, index) => {
      const parts = line.split(',').map(p => p.trim());
      if (parts.length >= 1 && parts[0]) {
        newInvitees.push({
          id: `bulk_${Date.now()}_${index}`,
          name: parts[0],
          email: parts[1] || '',
          phone: parts[2] || '',
          role: parts[3] || '',
          department: parts[4] || '',
          invitedAt: new Date().toISOString()
        });
      }
    });
    
    setInvitees(prev => [...prev, ...newInvitees]);
    setBulkData('');
    setShowBulkImport(false);
    audit.record('invitations.bulk_import', { count: newInvitees.length });
  }, [bulkData]);

  const exportInvitees = useCallback(() => {
    const csv = [
      'Nom,Email,Téléphone,Rôle,Département,RSVP,Invité le,Répondu le',
      ...invitees.map(i => [
        i.name,
        i.email || '',
        i.phone || '',
        i.role || '',
        i.department || '',
        i.rsvp || 'En attente',
        i.invitedAt ? new Date(i.invitedAt).toLocaleDateString('fr-FR') : '',
        i.respondedAt ? new Date(i.respondedAt).toLocaleDateString('fr-FR') : ''
      ].join(','))
    ].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'invitations.csv';
    a.click();
    URL.revokeObjectURL(url);
  }, [invitees]);

  const handleBulkImportCancel = useCallback(() => {
    setShowBulkImport(false);
    setBulkData('');
  }, []);

  return (
    <div className="space-y-6" role="main" aria-labelledby="inv-title">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 id="inv-title" className="text-2xl font-bold text-neutral-900">
            Gestion des invitations
          </h1>
          <p className="text-neutral-600 mt-1">
            Gérez les invitations et suivez les réponses
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowBulkImport(!showBulkImport)}
            size="sm"
          >
            Import en lot
          </Button>
          <Button
            variant="outline"
            onClick={exportInvitees}
            size="sm"
            disabled={invitees.length === 0}
          >
            Exporter CSV
          </Button>
        </div>
      </div>

      {/* Statistics */}
      <StatisticsGrid stats={stats} />

      {/* Bulk Import Modal */}
      {showBulkImport && (
        <BulkImportModal
          bulkData={bulkData}
          setBulkData={setBulkData}
          onImport={processBulkImport}
          onCancel={handleBulkImportCancel}
        />
      )}

      {/* Add Invitee Form */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Ajouter un invité</h2>
        </CardHeader>
        <CardBody>
          <form onSubmit={addInvitee} className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <Input
              name="name"
              label="Nom *"
              required
              placeholder="Alice Martin"
            />
            <Input
              name="email"
              type="email"
              label="Email"
              placeholder="alice@example.com"
            />
            <Input
              name="phone"
              label="Téléphone"
              placeholder="0123456789"
            />
            <Input
              name="role"
              label="Rôle"
              placeholder="Manager"
            />
            <Input
              name="department"
              label="Département"
              placeholder="IT"
            />
            <div className="flex items-end">
              <Button type="submit" className="w-full">
                Ajouter
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      {/* Invitation Management */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Template Selection */}
        <TemplateSelection
          selectedTemplate={selectedTemplate}
          onTemplateSelect={setSelectedTemplate}
          onSendInvites={sendInvites}
          isSending={isSending}
          pendingCount={stats.pending}
        />

        {/* Invitees List */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h2 className="text-lg font-semibold">Liste des invités ({filteredInvitees.length})</h2>
                <div className="flex gap-2">
                  <Input
                    placeholder="Rechercher..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="sm:w-48"
                  />
                  <select
                    value={filterRsvp}
                    onChange={(e) => setFilterRsvp(e.target.value as any)}
                    className="border border-neutral-300 rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="all">Tous</option>
                    <option value="pending">En attente</option>
                    <option value="yes">Confirmés</option>
                    <option value="no">Déclinés</option>
                    <option value="maybe">Peut-être</option>
                  </select>
                </div>
              </div>
            </CardHeader>
            <CardBody>
              {filteredInvitees.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-neutral-500">Aucun invité trouvé</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredInvitees.map(invitee => (
                    <InviteeItem
                      key={invitee.id}
                      invitee={invitee}
                      onSetRsvp={setRsvp}
                      onRemove={removeInvitee}
                      getRsvpBadge={getRsvpBadge}
                    />
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
});

Invitations.displayName = 'Invitations';

export default Invitations;