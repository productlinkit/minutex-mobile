import React, { useState } from 'react';
import { Icons } from './Icons';
import { toast } from 'sonner';

interface Team {
  id: string;
  name: string;
  description: string;
  domain?: string;
  logo?: File | null;
  smtpServer?: string;
  smtpPort?: string;
  smtpUsername?: string;
  smtpPassword?: string;
  memberCount: number;
  createdAt: string;
}

const MOCK_TEAMS: Team[] = [
  { 
    id: '1', 
    name: 'LinkIT360', 
    description: 'Product development and technical infrastructure.', 
    memberCount: 12, 
    createdAt: 'Jan 15, 2024'
  },
  { 
    id: '2', 
    name: 'Cepat Sehat Indonesia', 
    description: 'Customer acquisition, brand awareness, and revenue operations.', 
    memberCount: 8, 
    createdAt: 'Jan 20, 2024'
  },
  { 
    id: '3', 
    name: 'Warung Kreasi', 
    description: 'Company strategy and high-level decision making.', 
    memberCount: 4, 
    createdAt: 'Feb 01, 2024'
  },
];

interface CompanyManagementProps {
  onManageMembers: (department: string) => void;
}

export function CompanyManagement({ onManageMembers }: CompanyManagementProps) {
  const [teams, setTeams] = useState<Team[]>(MOCK_TEAMS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const [formData, setFormData] = useState<{
    name: string;
    description: string;
    domain: string;
    logo: File | null;
    smtpServer: string;
    smtpPort: string;
    smtpUsername: string;
    smtpPassword: string;
  }>({
    name: '',
    description: '',
    domain: '',
    logo: null,
    smtpServer: '',
    smtpPort: '',
    smtpUsername: '',
    smtpPassword: ''
  });

  const filteredTeams = teams.filter(team => 
    team.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    team.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOpenModal = (team?: Team) => {
    if (team) {
      setEditingTeam(team);
      setFormData({
        name: team.name,
        description: team.description,
        domain: team.domain || '',
        logo: team.logo || null,
        smtpServer: team.smtpServer || '',
        smtpPort: team.smtpPort || '',
        smtpUsername: team.smtpUsername || '',
        smtpPassword: team.smtpPassword || ''
      });
    } else {
      setEditingTeam(null);
      setFormData({
        name: '',
        description: '',
        domain: '',
        logo: null,
        smtpServer: '',
        smtpPort: '',
        smtpUsername: '',
        smtpPassword: ''
      });
      setLogoPreview(null);
    }
    setIsModalOpen(true);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({ ...formData, logo: file });
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    setFormData({ ...formData, logo: null });
    setLogoPreview(null);
  };

  const handleSaveTeam = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingTeam) {
      setTeams(teams.map(t => t.id === editingTeam.id ? {
        ...t,
        name: formData.name,
        description: formData.description,
        domain: formData.domain,
        logo: formData.logo,
        smtpServer: formData.smtpServer,
        smtpPort: formData.smtpPort,
        smtpUsername: formData.smtpUsername,
        smtpPassword: formData.smtpPassword
      } : t));
      toast.success(`Company "${formData.name}" updated successfully`);
    } else {
      const newTeam: Team = {
        id: Math.random().toString(36).substr(2, 9),
        name: formData.name,
        description: formData.description,
        domain: formData.domain,
        logo: formData.logo,
        smtpServer: formData.smtpServer,
        smtpPort: formData.smtpPort,
        smtpUsername: formData.smtpUsername,
        smtpPassword: formData.smtpPassword,
        memberCount: 0,
        createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      };
      setTeams([...teams, newTeam]);
      toast.success(`Company "${newTeam.name}" created successfully`);
    }
    setIsModalOpen(false);
    setLogoPreview(null);
  };

  const handleDeleteTeam = (id: string) => {
    setTeams(teams.filter(t => t.id !== id));
    toast.success('Company deleted successfully');
  };

  return (
    <div className="flex-1 overflow-y-auto bg-transparent p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Company Structure</h2>
          <p className="text-slate-500">Manage departments, teams, and organizational hierarchy.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-[#0061FF] text-white px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-blue-600 transition-all shadow-lg shadow-[#0061FF]/15 hover:shadow-xl hover:scale-105 active:scale-95"
        >
            <Icons.Plus size={18} />
            Create Company
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-[#0061FF]">
                <Icons.Building size={24} />
            </div>
            <div>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Company</p>
                <h3 className="text-2xl font-bold text-slate-800">{teams.length}</h3>
            </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
                <Icons.Users size={24} />
            </div>
            <div>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Total Member</p>
                <h3 className="text-2xl font-bold text-slate-800">
                    {teams.reduce((acc, team) => acc + team.memberCount, 0)}
                </h3>
            </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6">
        <div className="relative max-w-md">
            <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
                type="text"
                placeholder="Search teams or departments..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
            />
        </div>
      </div>

      {/* Teams Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredTeams.map((team) => (
          <div key={team.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col group hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-slate-100 to-white border border-slate-200 flex items-center justify-center text-slate-500 shadow-sm">
                  <Icons.Grid size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">{team.name}</h3>
                </div>
              </div>
              
              <div className="flex gap-2">
                <button 
                  onClick={() => handleOpenModal(team)}
                  className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                  title="Edit Company"
                >
                  <Icons.Settings size={18} />
                </button>
                <button 
                  onClick={() => handleDeleteTeam(team.id)}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                  title="Delete Company"
                >
                  <Icons.Trash2 size={18} />
                </button>
              </div>
            </div>

            <p className="text-sm text-slate-500 mb-6 min-h-[40px]">{team.description}</p>

            <div className="py-4 border-t border-slate-100 mb-4">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Members</p>
                <div className="flex items-center gap-2">
                    <Icons.Users size={16} className="text-slate-400" />
                    <span className="text-sm font-medium text-slate-700">{team.memberCount} Member</span>
                </div>
            </div>

            <div className="flex items-center justify-between mt-auto pt-2">
                <span className="text-xs text-slate-400 font-medium">Created {team.createdAt}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col">
                <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between shrink-0">
                    <h3 className="text-lg font-bold text-slate-800">
                        {editingTeam ? 'Edit Company Settings' : 'Create New Company'}
                    </h3>
                    <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                        <Icons.X size={20} />
                    </button>
                </div>
                
                <form onSubmit={handleSaveTeam} className="p-6 space-y-5 overflow-y-auto flex-1">
                    {/* Company Name */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase">Company Name</label>
                        <input 
                            required
                            type="text" 
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all"
                            placeholder="e.g. LinkIT360"
                            value={formData.name}
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                        />
                    </div>
                    
                    {/* Description */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase">Description</label>
                        <textarea 
                            rows={3}
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all resize-none"
                            placeholder="What is this company about?"
                            value={formData.description}
                            onChange={(e) => setFormData({...formData, description: e.target.value})}
                        />
                    </div>

                    {/* Domain */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase">Domain</label>
                        <input 
                            type="text" 
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all"
                            placeholder="e.g. linkit360.com"
                            value={formData.domain}
                            onChange={(e) => setFormData({...formData, domain: e.target.value})}
                        />
                    </div>

                    {/* Upload Logo */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase">Company Logo</label>
                        {logoPreview ? (
                          <div className="flex items-center gap-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                            <img src={logoPreview} alt="Logo preview" className="w-16 h-16 rounded-lg object-cover border border-slate-200" />
                            <div className="flex-1">
                              <p className="text-sm font-medium text-slate-700">{formData.logo?.name}</p>
                              <p className="text-xs text-slate-400">
                                {formData.logo ? (formData.logo.size / 1024).toFixed(1) : '0'} KB
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={handleRemoveLogo}
                              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Icons.X size={18} />
                            </button>
                          </div>
                        ) : (
                          <label className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed border-slate-200 rounded-xl hover:border-blue-300 hover:bg-blue-50/30 transition-all cursor-pointer group">
                            <Icons.Upload size={28} className="text-slate-400 mb-2 group-hover:text-blue-500 transition-colors" />
                            <span className="text-sm font-medium text-slate-600 mb-1 group-hover:text-blue-600">
                              Click to upload logo
                            </span>
                            <span className="text-xs text-slate-400">PNG, JPG (Max 2MB)</span>
                            <input 
                              type="file" 
                              className="hidden"
                              accept="image/png,image/jpeg,image/jpg"
                              onChange={handleLogoUpload}
                            />
                          </label>
                        )}
                    </div>

                    {/* Mailer Config Section */}
                    <div className="pt-4 border-t border-slate-200">
                      <h4 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                        <Icons.Mail size={18} className="text-blue-600" />
                        Mailer Config
                      </h4>
                      
                      <div className="space-y-4">
                        {/* SMTP Server */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-500 uppercase">SMTP Server</label>
                          <input 
                            type="text" 
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all"
                            placeholder="e.g. smtp.gmail.com"
                            value={formData.smtpServer}
                            onChange={(e) => setFormData({...formData, smtpServer: e.target.value})}
                          />
                        </div>

                        {/* SMTP Port TLS */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-500 uppercase">SMTP Port TLS</label>
                          <input 
                            type="text" 
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all"
                            placeholder="e.g. 587"
                            value={formData.smtpPort}
                            onChange={(e) => setFormData({...formData, smtpPort: e.target.value})}
                          />
                        </div>

                        {/* SMTP Username */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-500 uppercase">SMTP Username</label>
                          <input 
                            type="text" 
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all"
                            placeholder="e.g. your-email@gmail.com"
                            value={formData.smtpUsername}
                            onChange={(e) => setFormData({...formData, smtpUsername: e.target.value})}
                          />
                        </div>

                        {/* SMTP Password */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-500 uppercase">SMTP Password</label>
                          <input 
                            type="password" 
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all"
                            placeholder="••••••••"
                            value={formData.smtpPassword}
                            onChange={(e) => setFormData({...formData, smtpPassword: e.target.value})}
                          />
                        </div>
                      </div>
                    </div>
                </form>

                <div className="px-6 py-4 border-t border-slate-100 flex gap-3 shrink-0">
                    <button 
                        type="button" 
                        onClick={() => setIsModalOpen(false)}
                        className="flex-1 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-all"
                    >
                        Cancel
                    </button>
                    <button 
                        type="submit"
                        onClick={handleSaveTeam}
                        className="flex-1 py-2.5 bg-[#0061FF] text-white font-bold rounded-xl hover:bg-blue-600 shadow-lg shadow-[#0061FF]/15 transition-all"
                    >
                        {editingTeam ? 'Save Changes' : 'Create Company'}
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}