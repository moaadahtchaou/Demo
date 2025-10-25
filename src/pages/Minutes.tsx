import { useState } from 'react';
import { Card, CardHeader, CardBody } from '../components/atoms/Card';
import { Button } from '../components/atoms/Button';
import { Input } from '../components/atoms/Input';
import { Badge } from '../components/atoms/Badge';
import audit from '../utils/audit';

interface Template {
  id: string;
  name: string;
  description: string;
  category: 'standard' | 'synthesis' | 'formal' | 'custom';
  sections: string[];
}

interface MinuteHistory {
  id: string;
  title: string;
  date: string;
  template: string;
  status: 'draft' | 'signed' | 'archived';
  participants: string[];
}

const templates: Template[] = [
  { 
    id: 't1', 
    name: 'Procès-verbal standard', 
    description: 'Modèle classique pour réunions formelles',
    category: 'standard',
    sections: ['Participants', 'Ordre du jour', 'Décisions', 'Actions', 'Prochaine réunion']
  },
  { 
    id: 't2', 
    name: 'Rapport synthèse', 
    description: 'Format condensé pour résumés exécutifs',
    category: 'synthesis',
    sections: ['Résumé exécutif', 'Points clés', 'Décisions', 'Suivi']
  },
  { 
    id: 't3', 
    name: 'Compte-rendu formel', 
    description: 'Format officiel pour assemblées',
    category: 'formal',
    sections: ['En-tête officiel', 'Présents/Absents', 'Délibérations', 'Votes', 'Clôture']
  },
  { 
    id: 't4', 
    name: 'Modèle personnalisé', 
    description: 'Créez votre propre structure',
    category: 'custom',
    sections: ['Section personnalisée']
  }
];

const mockHistory: MinuteHistory[] = [
  {
    id: 'h1',
    title: 'Réunion équipe - 15 Jan 2024',
    date: '2024-01-15',
    template: 'Procès-verbal standard',
    status: 'signed',
    participants: ['Alice Martin', 'Bob Dupont', 'Claire Rousseau']
  },
  {
    id: 'h2',
    title: 'Comité direction - 10 Jan 2024',
    date: '2024-01-10',
    template: 'Rapport synthèse',
    status: 'draft',
    participants: ['David Chen', 'Emma Wilson']
  }
];

export default function Minutes() {
  const [selectedTemplate, setSelectedTemplate] = useState<string>('t1');
  const [content, setContent] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [participants, setParticipants] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSigning, setIsSigning] = useState(false);
  const [activeTab, setActiveTab] = useState<'create' | 'history'>('create');
  const [searchHistory, setSearchHistory] = useState('');

  const generateContent = async () => {
    setIsGenerating(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const template = templates.find(t => t.id === selectedTemplate);
    if (!template) return;

    const participantsList = participants.split(',').map(p => p.trim()).filter(Boolean);
    
    let generated = `# ${title || 'Compte-rendu de réunion'}\n\n`;
    generated += `**Date:** ${new Date().toLocaleDateString('fr-FR')}\n`;
    generated += `**Modèle:** ${template.name}\n\n`;
    
    if (participantsList.length > 0) {
      generated += `## Participants\n`;
      participantsList.forEach(participant => {
        generated += `- ${participant}\n`;
      });
      generated += '\n';
    }

    template.sections.forEach(section => {
      generated += `## ${section}\n\n`;
      switch (section) {
        case 'Décisions':
          generated += `- [Décision 1] Description de la décision prise\n`;
          generated += `- [Décision 2] Autre décision importante\n\n`;
          break;
        case 'Actions':
          generated += `- [ ] Action 1 - Responsable: [Nom] - Échéance: [Date]\n`;
          generated += `- [ ] Action 2 - Responsable: [Nom] - Échéance: [Date]\n\n`;
          break;
        case 'Points clés':
          generated += `- Point important discuté\n`;
          generated += `- Autre élément notable\n\n`;
          break;
        default:
          generated += `[Contenu à compléter pour ${section}]\n\n`;
      }
    });

    setContent(generated);
    setIsGenerating(false);
    audit.record('minutes.generate', { template: selectedTemplate, title });
  };

  const signDocument = async () => {
    setIsSigning(true);
    
    // Simulate signature process
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setIsSigning(false);
    alert('Signature électronique simulée — connectez un fournisseur (Yousign/DocuSign) côté backend.');
    audit.record('minutes.sign', { title });
  };

  const exportDocument = (format: 'pdf' | 'docx' | 'txt') => {
    // Simulate export
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title || 'compte-rendu'}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
    
    audit.record('minutes.export', { format, title });
  };

  const filteredHistory = mockHistory.filter(item =>
    item.title.toLowerCase().includes(searchHistory.toLowerCase()) ||
    item.template.toLowerCase().includes(searchHistory.toLowerCase())
  );

  const getStatusBadge = (status: MinuteHistory['status']) => {
    switch (status) {
      case 'signed':
        return <Badge variant="success" size="sm">Signé</Badge>;
      case 'draft':
        return <Badge variant="warning" size="sm">Brouillon</Badge>;
      case 'archived':
        return <Badge variant="neutral" size="sm">Archivé</Badge>;
      default:
        return null;
    }
  };

  const getCategoryBadge = (category: Template['category']) => {
    const variants = {
      standard: 'primary' as const,
      synthesis: 'secondary' as const,
      formal: 'success' as const,
      custom: 'warning' as const
    };
    
    return <Badge variant={variants[category]} size="sm">{category}</Badge>;
  };

  return (
    <div className="space-y-6" role="main" aria-labelledby="minutes-title">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 id="minutes-title" className="text-2xl font-bold text-neutral-900">
            Comptes rendus et rapports
          </h1>
          <p className="text-neutral-600 mt-1">
            Générez et gérez vos comptes-rendus de réunion
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant={activeTab === 'create' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('create')}
            size="sm"
          >
            Créer
          </Button>
          <Button
            variant={activeTab === 'history' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('history')}
            size="sm"
          >
            Historique
          </Button>
        </div>
      </div>

      {activeTab === 'create' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Template Selection */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold">Sélection du modèle</h2>
              </CardHeader>
              <CardBody className="space-y-4">
                <div className="grid gap-3">
                  {templates.map(template => (
                    <div
                      key={template.id}
                      className={`p-3 border-2 rounded-lg cursor-pointer transition-all ${
                        selectedTemplate === template.id
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-neutral-200 hover:border-neutral-300'
                      }`}
                      onClick={() => setSelectedTemplate(template.id)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-medium text-sm">{template.name}</h3>
                        {getCategoryBadge(template.category)}
                      </div>
                      <p className="text-xs text-neutral-600 mb-2">
                        {template.description}
                      </p>
                      <div className="text-xs text-neutral-500">
                        Sections: {template.sections.join(', ')}
                      </div>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          </div>

          {/* Content Generation */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold">Génération du contenu</h2>
              </CardHeader>
              <CardBody className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Titre du compte-rendu"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex: Réunion équipe - 15 Jan 2024"
                  />
                  <Input
                    label="Participants (séparés par des virgules)"
                    value={participants}
                    onChange={(e) => setParticipants(e.target.value)}
                    placeholder="Alice Martin, Bob Dupont, Claire Rousseau"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    onClick={generateContent}
                    loading={isGenerating}
                    disabled={!selectedTemplate}
                  >
                    {isGenerating ? 'Génération...' : 'Générer le contenu'}
                  </Button>
                  
                  {content && (
                    <>
                      <Button
                        variant="outline"
                        onClick={() => exportDocument('pdf')}
                      >
                        Exporter PDF
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => exportDocument('docx')}
                      >
                        Exporter Word
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={signDocument}
                        loading={isSigning}
                      >
                        {isSigning ? 'Signature...' : 'Signer électroniquement'}
                      </Button>
                    </>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Contenu du compte-rendu
                  </label>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={16}
                    className="w-full border border-neutral-300 rounded-lg p-3 text-sm font-mono resize-y focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Le contenu généré apparaîtra ici..."
                    aria-label="Contenu du compte rendu"
                  />
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      ) : (
        /* History Tab */
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <Input
              placeholder="Rechercher dans l'historique..."
              value={searchHistory}
              onChange={(e) => setSearchHistory(e.target.value)}
              className="sm:max-w-md"
            />
          </div>

          <div className="grid gap-4">
            {filteredHistory.map(item => (
              <Card key={item.id} className="hover:shadow-md transition-shadow">
                <CardBody>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-neutral-900">{item.title}</h3>
                        {getStatusBadge(item.status)}
                      </div>
                      <div className="text-sm text-neutral-600 space-y-1">
                        <p>Modèle: {item.template}</p>
                        <p>Date: {new Date(item.date).toLocaleDateString('fr-FR')}</p>
                        <p>Participants: {item.participants.join(', ')}</p>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        Voir
                      </Button>
                      <Button variant="outline" size="sm">
                        Dupliquer
                      </Button>
                      {item.status === 'draft' && (
                        <Button variant="primary" size="sm">
                          Continuer
                        </Button>
                      )}
                    </div>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>

          {filteredHistory.length === 0 && (
            <Card>
              <CardBody className="text-center py-8">
                <p className="text-neutral-500">Aucun compte-rendu trouvé</p>
              </CardBody>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}