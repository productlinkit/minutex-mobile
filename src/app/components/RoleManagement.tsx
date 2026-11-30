import React, { useState } from 'react';
import { Icons } from './Icons';
import { toast } from 'sonner';

interface Permission {
  id: string;
  label: string;
  category: 'Meeting' | 'AI Features' | 'Administration';
}

interface Role {
  id: string;
  name: string;
  description: string;
  userCount: number;
  isSystem: boolean;
  permissions: string[]; // Permission IDs
}

const PERMISSIONS: Permission[] = [
  { id: 'meet_create', label: 'Create Meetings', category: 'Meeting' },
  { id: 'meet_join', label: 'Join Meetings', category: 'Meeting' },
  { id: 'meet_record', label: 'Record Meetings', category: 'Meeting' },
  { id: 'ai_transcribe', label: 'Generate Transcripts', category: 'AI Features' },
  { id: 'ai_summary', label: 'AI Summary & Action Items', category: 'AI Features' },
  { id: 'ai_sentiment', label: 'Sentiment Analysis', category: 'AI Features' },
  { id: 'admin_members', label: 'Manage Members', category: 'Administration' },
  { id: 'admin_roles', label: 'Manage Roles', category: 'Administration' },
  { id: 'admin_billing', label: 'View Billing & Usage', category: 'Administration' },
];

const MOCK_ROLES: Role[] = [
  { 
    id: '1', 
    name: 'Admin', 
    description: 'Full access to all features and settings.', 
    userCount: 2, 
    isSystem: true,
    permissions: PERMISSIONS.map(p => p.id)
  },
  { 
    id: '2', 
    name: 'Manager', 
    description: 'Can manage team members and view team analytics.', 
    userCount: 5, 
    isSystem: false,
    permissions: ['meet_create', 'meet_join', 'meet_record', 'ai_transcribe', 'ai_summary', 'ai_sentiment', 'admin_members']
  },
  { 
    id: '3', 
    name: 'Member', 
    description: 'Standard access to meetings and personal features.', 
    userCount: 12, 
    isSystem: true,
    permissions: ['meet_create', 'meet_join', 'meet_record', 'ai_transcribe', 'ai_summary']
  },
];

export function RoleManagement() {
  const [roles, setRoles] = useState<Role[]>(MOCK_ROLES);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [formData, setFormData] = useState<{
    name: string;
    description: string;
    permissions: string[];
  }>({
    name: '',
    description: '',
    permissions: []
  });

  const filteredRoles = roles.filter(role => 
    role.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    role.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOpenModal = (role?: Role) => {
    if (role) {
      setEditingRole(role);
      setFormData({
        name: role.name,
        description: role.description,
        permissions: role.permissions
      });
    } else {
      setEditingRole(null);
      setFormData({
        name: '',
        description: '',
        permissions: []
      });
    }
    setIsModalOpen(true);
  };

  const handleTogglePermission = (permissionId: string) => {
    setFormData(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permissionId)
        ? prev.permissions.filter(id => id !== permissionId)
        : [...prev.permissions, permissionId]
    }));
  };

  const handleSaveRole = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingRole) {
      // Update existing role
      setRoles(roles.map(r => r.id === editingRole.id ? {
        ...r,
        name: formData.name,
        description: formData.description,
        permissions: formData.permissions
      } : r));
      toast.success(`Role "${formData.name}" updated successfully`);
    } else {
      // Create new role
      const newRole: Role = {
        id: Math.random().toString(36).substr(2, 9),
        name: formData.name,
        description: formData.description,
        userCount: 0,
        isSystem: false,
        permissions: formData.permissions
      };
      setRoles([...roles, newRole]);
      toast.success(`Role "${newRole.name}" created successfully`);
    }
    setIsModalOpen(false);
  };

  const handleDeleteRole = (roleId: string) => {
    setRoles(roles.filter(r => r.id !== roleId));
    toast.success('Role deleted successfully');
  };

  const groupedPermissions = PERMISSIONS.reduce((acc, permission) => {
    if (!acc[permission.category]) acc[permission.category] = [];
    acc[permission.category].push(permission);
    return acc;
  }, {} as Record<string, Permission[]>);

  return (
    <div className="flex-1 overflow-y-auto bg-transparent p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Role Management</h2>
          <p className="text-slate-500">Define permissions and access levels for your organization.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-[#0061FF] text-white px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-blue-600 transition-all shadow-lg shadow-[#0061FF]/15 hover:shadow-xl hover:scale-105 active:scale-95"
        >
            <Icons.Plus size={18} />
            Create Role
        </button>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6">
        <div className="relative max-w-md">
            <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
                type="text"
                placeholder="Search roles..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
            />
        </div>
      </div>

      {/* Roles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRoles.map((role) => (
          <div key={role.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col h-full group">
            <div className="flex items-start justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                role.name === 'Admin' ? 'bg-purple-50 text-purple-600' :
                role.name === 'Manager' ? 'bg-blue-50 text-blue-600' :
                'bg-emerald-50 text-emerald-600'
              }`}>
                <Icons.Shield size={24} />
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => handleOpenModal(role)}
                  className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                  title="Edit Role"
                >
                  <Icons.Settings size={18} />
                </button>
                {!role.isSystem && (
                  <button 
                    onClick={() => handleDeleteRole(role.id)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                    title="Delete Role"
                  >
                    <Icons.Trash2 size={18} />
                  </button>
                )}
              </div>
            </div>
            
            <h3 className="text-lg font-bold text-slate-800 mb-1">{role.name}</h3>
            <p className="text-sm text-slate-500 mb-4 flex-1">{role.description}</p>
            
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2 text-slate-500 text-sm">
                <Icons.Users size={16} />
                <span className="font-medium">{role.userCount} users</span>
              </div>
              {role.isSystem ? (
                <span className="px-2.5 py-1 bg-slate-100 text-slate-500 text-xs font-bold rounded-lg border border-slate-200">
                  System Default
                </span>
              ) : (
                <span className="px-2.5 py-1 bg-blue-50 text-blue-600 text-xs font-bold rounded-lg border border-blue-100">
                  Custom Role
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
                <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
                    <h3 className="text-lg font-bold text-slate-800">
                        {editingRole ? 'Edit Role Configuration' : 'Create New Role'}
                    </h3>
                    <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                        <Icons.X size={20} />
                    </button>
                </div>
                
                <form onSubmit={handleSaveRole} className="flex-1 overflow-hidden flex flex-col">
                    <div className="flex-1 overflow-y-auto p-6 space-y-6">
                        {/* Basic Info */}
                        <div className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-500 uppercase">Role Name</label>
                                <input 
                                    required
                                    type="text" 
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all"
                                    placeholder="e.g. Content Moderator"
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    disabled={editingRole?.isSystem && editingRole?.name === 'Admin'} // Prevent renaming Admin
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-500 uppercase">Description</label>
                                <textarea 
                                    rows={2}
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all resize-none"
                                    placeholder="Describe what this role is for..."
                                    value={formData.description}
                                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                                />
                            </div>
                        </div>

                        {/* Permissions */}
                        <div>
                            <h4 className="text-sm font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100">
                                Access & Permissions
                            </h4>
                            <div className="space-y-6">
                                {Object.entries(groupedPermissions).map(([category, permissions]) => (
                                    <div key={category} className="space-y-3">
                                        <h5 className="text-xs font-bold text-blue-600 uppercase tracking-wider bg-blue-50 w-fit px-2 py-1 rounded-lg">
                                            {category}
                                        </h5>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {permissions.map((permission) => (
                                                <label 
                                                    key={permission.id} 
                                                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                                                        formData.permissions.includes(permission.id)
                                                        ? 'bg-blue-50 border-blue-200'
                                                        : 'bg-white border-slate-200 hover:border-blue-200'
                                                    }`}
                                                >
                                                    <div className={`w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0 transition-colors ${
                                                        formData.permissions.includes(permission.id)
                                                        ? 'bg-blue-500 border-blue-500 text-white'
                                                        : 'bg-white border-slate-300'
                                                    }`}>
                                                        {formData.permissions.includes(permission.id) && <Icons.Check size={14} />}
                                                    </div>
                                                    <input 
                                                        type="checkbox" 
                                                        className="hidden"
                                                        checked={formData.permissions.includes(permission.id)}
                                                        onChange={() => handleTogglePermission(permission.id)}
                                                        disabled={editingRole?.name === 'Admin' && permission.id.startsWith('admin')} // Admin always has admin rights
                                                    />
                                                    <span className={`text-sm font-medium ${
                                                        formData.permissions.includes(permission.id) ? 'text-blue-900' : 'text-slate-600'
                                                    }`}>
                                                        {permission.label}
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="p-6 border-t border-slate-100 flex gap-3 bg-slate-50 flex-shrink-0">
                        <button 
                            type="button" 
                            onClick={() => setIsModalOpen(false)}
                            className="flex-1 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-all"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            className="flex-1 py-2.5 bg-[#0061FF] text-white font-bold rounded-xl hover:bg-blue-600 shadow-lg shadow-[#0061FF]/15 transition-all"
                        >
                            {editingRole ? 'Save Changes' : 'Create Role'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
}
