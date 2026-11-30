import React, { useState } from 'react';
import { Icons } from './Icons';
import { toast } from 'sonner';

import zoomLogo from 'figma:asset/20aa6967cbda174133eb518975bcb9c1e7962b7d.png';
import meetLogo from 'figma:asset/eccf8695fdb4f6b6b39eeea85cacef6799c81b2f.png';
import teamsLogo from 'figma:asset/b623d1cc7648145b1c22dffab3fbf867d9b22212.png';
import slackLogo from 'figma:asset/1a29c92f4032759fc7637883c0bbf42e096c8815.png';
import notionLogo from 'figma:asset/54bfd4a3d4588e15cd90e5ddc6efe79fa7b9c9f2.png';
import trelloLogo from 'figma:asset/7592387ff2e463812d0dbca7428ca04cfb5d7ed9.png';
import hubspotLogo from 'figma:asset/ce335a617350062a0dcfca174989f15e9c3288ff.png';
import salesforceLogo from 'figma:asset/6cdd5d63ee3d6393f0f23ed61167ae3931e7e95a.png';

// Mock Data for Apps
interface AppIntegration {
  id: string;
  name: string;
  description: string;
  category: 'meeting' | 'collaboration' | 'crm';
  status: 'connected' | 'disconnected';
  icon: React.ReactNode;
  color: string;
  permissions?: string[];
}

const INITIAL_APPS: AppIntegration[] = [
  {
    id: 'zoom',
    name: 'Zoom',
    description: 'Automatically sync and record your Zoom meetings.',
    category: 'meeting',
    status: 'connected',
    icon: <img src={zoomLogo} alt="Zoom" className="w-full h-full object-cover" />,
    color: 'bg-white',
    permissions: ['View meetings', 'Join meetings', 'Access recordings']
  },
  {
    id: 'google-meet',
    name: 'Google Meet',
    description: 'Integration with Google Calendar and Meet.',
    category: 'meeting',
    status: 'connected',
    icon: <img src={meetLogo} alt="Google Meet" className="w-full h-full object-cover" />,
    color: 'bg-white',
    permissions: ['View calendar', 'Join meetings']
  },
  {
    id: 'teams',
    name: 'Microsoft Teams',
    description: 'Connect your Teams account for seamless meeting capture.',
    category: 'meeting',
    status: 'disconnected',
    icon: <img src={teamsLogo} alt="Microsoft Teams" className="w-full h-full object-cover" />,
    color: 'bg-white'
  },
  {
    id: 'slack',
    name: 'Slack',
    description: 'Send meeting summaries and action items to Slack channels.',
    category: 'collaboration',
    status: 'connected',
    icon: <img src={slackLogo} alt="Slack" className="w-full h-full object-cover" />,
    color: 'bg-white',
    permissions: ['Send messages', 'Create channels']
  },
  {
    id: 'notion',
    name: 'Notion',
    description: 'Export meeting notes directly to your Notion workspace.',
    category: 'collaboration',
    status: 'disconnected',
    icon: <img src={notionLogo} alt="Notion" className="w-full h-full object-cover" />,
    color: 'bg-white'
  },
  {
    id: 'trello',
    name: 'Trello',
    description: 'Create Trello cards from meeting action items.',
    category: 'collaboration',
    status: 'disconnected',
    icon: <img src={trelloLogo} alt="Trello" className="w-full h-full object-cover" />,
    color: 'bg-white'
  },
  {
    id: 'salesforce',
    name: 'Salesforce',
    description: 'Log meetings and update contacts in Salesforce.',
    category: 'crm',
    status: 'disconnected',
    icon: <img src={salesforceLogo} alt="Salesforce" className="w-full h-full object-contain p-2" />,
    color: 'bg-white'
  },
  {
    id: 'hubspot',
    name: 'HubSpot',
    description: 'Sync meeting activities with HubSpot CRM.',
    category: 'crm',
    status: 'disconnected',
    icon: <img src={hubspotLogo} alt="HubSpot" className="w-full h-full object-contain p-2" />,
    color: 'bg-white'
  }
];

export function LinkedApps() {
  const [apps, setApps] = useState<AppIntegration[]>(INITIAL_APPS);
  const [selectedApp, setSelectedApp] = useState<AppIntegration | null>(null);
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'meeting' | 'collaboration' | 'crm'>('all');

  const handleConnectClick = (app: AppIntegration) => {
    setSelectedApp(app);
    setIsConnectModalOpen(true);
  };

  const handleConfigClick = (app: AppIntegration) => {
    setSelectedApp(app);
    setIsConfigModalOpen(true);
  };

  const handleConfirmConnect = () => {
    if (!selectedApp) return;
    
    // Simulate API call
    setTimeout(() => {
      setApps(prev => prev.map(a => 
        a.id === selectedApp.id ? { ...a, status: 'connected', permissions: ['Basic Access'] } : a
      ));
      toast.success(`Successfully connected to ${selectedApp.name}`);
      setIsConnectModalOpen(false);
      setSelectedApp(null);
    }, 1500);
  };

  const handleDisconnect = () => {
    if (!selectedApp) return;

    setApps(prev => prev.map(a => 
      a.id === selectedApp.id ? { ...a, status: 'disconnected', permissions: undefined } : a
    ));
    toast.info(`Disconnected from ${selectedApp.name}`);
    setIsConfigModalOpen(false);
    setSelectedApp(null);
  };

  const filteredApps = apps.filter(app => filter === 'all' || app.category === filter);

  return (
    <div className="flex-1 overflow-y-auto bg-transparent p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Linked Apps</h2>
          <p className="text-slate-500">Supercharge your meetings by connecting your favorite tools.</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="mb-8 flex items-center gap-4">
        <div className="flex items-center gap-2 p-1 bg-white/60 backdrop-blur-sm border border-slate-200/60 rounded-xl w-fit">
            {(['all', 'meeting', 'collaboration', 'crm'] as const).map((cat) => (
                <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-4 py-2 rounded-lg text-sm font-bold capitalize transition-all ${
                    filter === cat 
                    ? 'bg-white text-[#0061FF] shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
                }`}
                >
                {cat === 'all' ? 'All Apps' : cat}
                </button>
            ))}
        </div>
      </div>

      {/* Grid Content */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
        {filteredApps.map((app) => (
            <div 
              key={app.id}
              className="bg-white rounded-2xl p-6 border border-transparent shadow-[0_2px_10px_rgb(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:border-blue-100 transition-all group flex flex-col"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white overflow-hidden ${app.color}`}>
                  {app.icon}
                </div>
                {app.status === 'connected' ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-100">
                    <Icons.CheckCircle2 size={12} />
                    Connected
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 text-slate-500 text-xs font-bold border border-slate-100">
                    Disconnected
                  </span>
                )}
              </div>
              
              <h3 className="text-lg font-bold text-slate-800 mb-2 group-hover:text-[#0061FF] transition-colors">{app.name}</h3>
              <p className="text-sm text-slate-500 mb-6 flex-1 leading-relaxed">
                {app.description}
              </p>

              <div className="pt-4 border-t border-slate-50">
                {app.status === 'connected' ? (
                  <button 
                    onClick={() => handleConfigClick(app)}
                    className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-sm hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                  >
                    <Icons.Settings size={16} />
                    Configure
                  </button>
                ) : (
                  <button 
                    onClick={() => handleConnectClick(app)}
                    className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                  >
                    <Icons.Link size={16} />
                    Connect App
                  </button>
                )}
              </div>
            </div>
          ))}
      </div>

      {/* Connect Modal */}
      {isConnectModalOpen && selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="p-6 text-center border-b border-slate-100">
              <div className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center text-white mb-4 overflow-hidden ${selectedApp.color}`}>
                {/* Clone only if it's a valid React element and not an image/string, otherwise render as is */}
                 {React.isValidElement(selectedApp.icon) && typeof selectedApp.icon.type !== 'string' 
                    ? React.cloneElement(selectedApp.icon as React.ReactElement, { size: 32 } as any)
                    : selectedApp.icon
                 }
              </div>
              <h2 className="text-xl font-bold text-slate-900">Connect {selectedApp.name}</h2>
              <p className="text-slate-500 text-sm mt-1">Allow Minutex to access your {selectedApp.name} account</p>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                   <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 shrink-0">
                      <Icons.CheckCircle2 size={16} />
                   </div>
                   <div className="text-sm text-slate-600">
                      <span className="font-bold text-slate-900 block">Read Access</span>
                      Allow access to read your data
                   </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                   <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 shrink-0">
                      <Icons.CheckCircle2 size={16} />
                   </div>
                   <div className="text-sm text-slate-600">
                      <span className="font-bold text-slate-900 block">Write Access</span>
                      Allow creating new records
                   </div>
                </div>
              </div>

              <div className="text-xs text-slate-400 text-center px-4">
                By connecting, you agree to the Terms of Service and Privacy Policy.
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  onClick={() => setIsConnectModalOpen(false)}
                  className="flex-1 py-3 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleConfirmConnect}
                  className="flex-1 py-3 bg-[#0061FF] text-white rounded-xl text-sm font-bold hover:bg-blue-600 shadow-lg shadow-[#0061FF]/15 transition-all flex items-center justify-center gap-2"
                >
                  Authorize Access
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Config Modal */}
      {isConfigModalOpen && selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95">
             <div className="flex items-center justify-between p-4 border-b border-slate-100">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                   <Icons.Settings size={18} className="text-slate-400" />
                   Configure {selectedApp.name}
                </h2>
                <button onClick={() => setIsConfigModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                   <Icons.X size={20} />
                </button>
             </div>

             <div className="p-6 space-y-6">
                <div>
                   <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 block">Active Permissions</label>
                   <div className="space-y-2">
                      {(selectedApp.permissions || ['Standard Access']).map((perm, idx) => (
                         <div key={idx} className="flex items-center gap-2 text-sm text-slate-700">
                            <Icons.CheckCircle2 size={16} className="text-emerald-500" />
                            {perm}
                         </div>
                      ))}
                   </div>
                </div>

                <div>
                   <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 block">Sync Settings</label>
                   <div className="flex items-center justify-between py-2 border-b border-slate-50">
                      <span className="text-sm font-medium text-slate-700">Auto-sync meetings</span>
                      <div className="w-10 h-5 bg-[#0061FF] rounded-full relative cursor-pointer">
                          <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full"></div>
                      </div>
                   </div>
                   <div className="flex items-center justify-between py-2 border-b border-slate-50">
                      <span className="text-sm font-medium text-slate-700">Sync attachments</span>
                      <div className="w-10 h-5 bg-slate-200 rounded-full relative cursor-pointer">
                          <div className="absolute left-1 top-1 w-3 h-3 bg-white rounded-full"></div>
                      </div>
                   </div>
                </div>

                <div className="pt-4">
                   <button 
                      onClick={handleDisconnect}
                      className="w-full py-3 border border-red-100 bg-red-50 text-red-600 rounded-xl text-sm font-bold hover:bg-red-100 transition-all flex items-center justify-center gap-2"
                   >
                      <Icons.LogOut size={16} />
                      Disconnect App
                   </button>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}
