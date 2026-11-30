import React, { useState, useEffect } from 'react';
import { Icons } from './Icons';
import { toast } from 'sonner';

interface Member {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Manager' | 'Member';
  department: string;
  status: 'active' | 'inactive' | 'invited';
  lastActive: string;
  avatar?: string;
}

const MOCK_MEMBERS: Member[] = [
  { id: '1', name: 'Alex Morgan', email: 'alex@minutex.ai', role: 'Admin', department: 'Engineering', status: 'active', lastActive: '2 mins ago' },
  { id: '2', name: 'Sarah Chen', email: 'sarah@minutex.ai', role: 'Manager', department: 'Product', status: 'active', lastActive: '1 hour ago' },
  { id: '3', name: 'James Wilson', email: 'james@minutex.ai', role: 'Member', department: 'Sales', status: 'inactive', lastActive: '2 days ago' },
  { id: '4', name: 'Emily Davis', email: 'emily@minutex.ai', role: 'Member', department: 'Marketing', status: 'active', lastActive: '5 hours ago' },
  { id: '5', name: 'Michael Brown', email: 'michael@minutex.ai', role: 'Member', department: 'Engineering', status: 'invited', lastActive: '-' },
];

interface MemberManagementProps {
  initialDepartment?: string;
}

export function MemberManagement({ initialDepartment }: MemberManagementProps) {
  const [members, setMembers] = useState<Member[]>(MOCK_MEMBERS);
  const [filterRole, setFilterRole] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [filterDepartment, setFilterDepartment] = useState<string>(initialDepartment || 'All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Update filter if prop changes
  useEffect(() => {
    if (initialDepartment) {
      setFilterDepartment(initialDepartment);
    }
  }, [initialDepartment]);

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  // Form States
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'Member' as 'Admin' | 'Manager' | 'Member',
    department: 'Engineering'
  });

  // Get unique departments for filter dropdown
  const departments = Array.from(new Set(members.map(m => m.department)));

  const filteredMembers = members.filter(member => {
    const matchesSearch = member.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          member.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = filterRole === 'All' || member.role === filterRole;
    const matchesStatus = filterStatus === 'All' || member.status === filterStatus;
    const matchesDepartment = filterDepartment === 'All' || member.department === filterDepartment;
    return matchesSearch && matchesRole && matchesStatus && matchesDepartment;
  });

  const handleStatusChange = (id: string, newStatus: 'active' | 'inactive') => {
    setMembers(members.map(m => m.id === id ? { ...m, status: newStatus } : m));
    toast.success(`User status updated to ${newStatus}`);
  };

  const handleDelete = (id: string) => {
    setMembers(members.filter(m => m.id !== id));
    toast.success('Member removed successfully');
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    const newMember: Member = {
        id: Math.random().toString(36).substr(2, 9),
        name: formData.name,
        email: formData.email,
        role: formData.role,
        department: formData.department,
        status: 'invited',
        lastActive: '-'
    };
    setMembers([...members, newMember]);
    setIsAddModalOpen(false);
    setFormData({ name: '', email: '', role: 'Member', department: 'Engineering' });
    toast.success(`${newMember.name} has been invited!`);
  };

  const handleEditClick = (member: Member) => {
    setSelectedMember(member);
    setFormData({
        name: member.name,
        email: member.email,
        role: member.role,
        department: member.department
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) return;

    setMembers(members.map(m => m.id === selectedMember.id ? {
        ...m,
        role: formData.role,
        department: formData.department
    } : m));

    setIsEditModalOpen(false);
    setSelectedMember(null);
    toast.success('Member updated successfully');
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'active': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'inactive': return 'bg-slate-100 text-slate-500 border-slate-200';
      case 'invited': return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-slate-100 text-slate-500';
    }
  };

  const getRoleIcon = (role: string) => {
    switch(role) {
      case 'Admin': return <Icons.Shield size={14} className="text-purple-500" />;
      case 'Manager': return <Icons.Users size={14} className="text-blue-500" />;
      default: return <Icons.User size={14} className="text-slate-400" />;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-transparent p-4 sm:p-6 lg:p-8 relative">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Member Management</h2>
          <p className="text-slate-500">Manage access, roles, and organize your team.</p>
        </div>
        <button 
            onClick={() => {
                setFormData({ name: '', email: '', role: 'Member', department: 'Engineering' });
                setIsAddModalOpen(true);
            }}
            className="flex items-center gap-2 bg-[#0061FF] text-white px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-blue-600 transition-all shadow-lg shadow-[#0061FF]/15 hover:shadow-xl hover:scale-105 active:scale-95"
        >
            <Icons.Plus size={18} />
            Add Member
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-[#0061FF]">
                <Icons.Users size={24} />
            </div>
            <div>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Total Members</p>
                <h3 className="text-2xl font-bold text-slate-800">{members.length}</h3>
            </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                <Icons.Activity size={24} />
            </div>
            <div>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Active Now</p>
                <h3 className="text-2xl font-bold text-slate-800">{members.filter(m => m.status === 'active').length}</h3>
            </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
                <Icons.CreditCard size={24} />
            </div>
            <div>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Licenses Used</p>
                <div className="flex items-baseline gap-1">
                    <h3 className="text-2xl font-bold text-slate-800">{members.length}</h3>
                    <span className="text-slate-400 text-sm font-medium">/ 20</span>
                </div>
            </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
            <div className="relative flex-1 max-w-md">
                <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                    type="text"
                    placeholder="Search by name or email..."
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 transition-all"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>
        </div>
        
        <div className="flex items-center gap-3">
             <select 
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-blue-300"
                value={filterDepartment}
                onChange={(e) => setFilterDepartment(e.target.value)}
            >
                <option value="All">All Departments</option>
                {departments.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                ))}
            </select>

            <select 
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-blue-300"
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
            >
                <option value="All">All Roles</option>
                <option value="Admin">Admin</option>
                <option value="Manager">Manager</option>
                <option value="Member">Member</option>
            </select>

            <select 
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-blue-300"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
            >
                <option value="All">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="invited">Invited</option>
            </select>
        </div>
      </div>

      {/* Members Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left border-collapse">
              <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">User</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Role</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Department</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                  </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                  {filteredMembers.map((member) => (
                      <tr key={member.id} className="hover:bg-slate-50/80 transition-colors group">
                          <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 text-blue-700 flex items-center justify-center font-bold text-sm border border-white shadow-sm">
                                      {member.name.split(' ').map(n => n[0]).join('')}
                                  </div>
                                  <div>
                                      <h4 className="text-sm font-bold text-slate-800">{member.name}</h4>
                                      <p className="text-xs text-slate-500">{member.email}</p>
                                  </div>
                              </div>
                          </td>
                          <td className="px-6 py-4">
                              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 w-fit border border-slate-200">
                                  {getRoleIcon(member.role)}
                                  <span className="text-xs font-bold text-slate-700">{member.role}</span>
                              </div>
                          </td>
                          <td className="px-6 py-4">
                              <span className="text-sm text-slate-600 font-medium">{member.department}</span>
                          </td>
                          <td className="px-6 py-4">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${getStatusColor(member.status)}`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${member.status === 'active' ? 'bg-emerald-500' : member.status === 'invited' ? 'bg-amber-500' : 'bg-slate-400'}`}></span>
                                  <span className="capitalize">{member.status}</span>
                              </span>
                              <div className="text-[10px] text-slate-400 mt-1 pl-1">
                                  {member.status === 'active' ? `Active ${member.lastActive}` : ''}
                              </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                  <button 
                                      onClick={() => handleEditClick(member)}
                                      className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" 
                                      title="Edit Role"
                                  >
                                      <Icons.Settings size={16} />
                                  </button>
                                  {member.status === 'active' ? (
                                      <button 
                                          onClick={() => handleStatusChange(member.id, 'inactive')}
                                          className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all" 
                                          title="Deactivate User"
                                      >
                                          <Icons.Lock size={16} />
                                      </button>
                                  ) : (
                                      <button 
                                          onClick={() => handleStatusChange(member.id, 'active')}
                                          className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all" 
                                          title="Activate User"
                                      >
                                          <Icons.CheckCircle2 size={16} />
                                      </button>
                                  )}
                                  <button 
                                      onClick={() => handleDelete(member.id)}
                                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" 
                                      title="Delete User"
                                  >
                                      <Icons.LogOut size={16} />
                                  </button>
                              </div>
                          </td>
                      </tr>
                  ))}
              </tbody>
          </table>
        </div>
        
        {filteredMembers.length === 0 && (
            <div className="p-8 text-center text-slate-500">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icons.Search size={24} className="text-slate-300" />
                </div>
                <p className="font-medium">No members found matching your filters.</p>
                <button 
                    onClick={() => {setFilterRole('All'); setFilterStatus('All'); setFilterDepartment('All'); setSearchQuery('')}}
                    className="mt-2 text-blue-600 font-bold text-sm hover:underline"
                >
                    Clear filters
                </button>
            </div>
        )}
      </div>

      {/* Add Member Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-800">Invite New Member</h3>
                    <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                        <Icons.X size={20} />
                    </button>
                </div>
                <form onSubmit={handleAddMember} className="p-6 space-y-4">
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase">Full Name</label>
                        <input 
                            required
                            type="text" 
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all"
                            placeholder="e.g. John Doe"
                            value={formData.name}
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase">Email Address</label>
                        <input 
                            required
                            type="email" 
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all"
                            placeholder="e.g. john@company.com"
                            value={formData.email}
                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 uppercase">Role</label>
                            <select 
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all"
                                value={formData.role}
                                onChange={(e) => setFormData({...formData, role: e.target.value as any})}
                            >
                                <option value="Member">Member</option>
                                <option value="Manager">Manager</option>
                                <option value="Admin">Admin</option>
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 uppercase">Department</label>
                            <select 
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all"
                                value={formData.department}
                                onChange={(e) => setFormData({...formData, department: e.target.value})}
                            >
                                <option value="Engineering">Engineering</option>
                                <option value="Product">Product</option>
                                <option value="Sales">Sales</option>
                                <option value="Marketing">Marketing</option>
                                <option value="Design">Design</option>
                                <option value="HR">HR</option>
                            </select>
                        </div>
                    </div>
                    <div className="pt-4 flex gap-3">
                        <button 
                            type="button" 
                            onClick={() => setIsAddModalOpen(false)}
                            className="flex-1 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-all"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            className="flex-1 py-2.5 bg-[#0061FF] text-white font-bold rounded-xl hover:bg-blue-600 shadow-lg shadow-[#0061FF]/15 transition-all"
                        >
                            Send Invite
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}

      {/* Edit Member Modal */}
      {isEditModalOpen && selectedMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-800">Edit Member</h3>
                    <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                        <Icons.X size={20} />
                    </button>
                </div>
                <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white text-blue-700 flex items-center justify-center font-bold text-sm border border-slate-200 shadow-sm">
                        {selectedMember.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-slate-800">{selectedMember.name}</h4>
                        <p className="text-xs text-slate-500">{selectedMember.email}</p>
                    </div>
                </div>
                <form onSubmit={handleUpdateMember} className="p-6 space-y-4">
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase">Role</label>
                        <div className="grid grid-cols-3 gap-2">
                            {['Member', 'Manager', 'Admin'].map((role) => (
                                <button
                                    key={role}
                                    type="button"
                                    onClick={() => setFormData({...formData, role: role as any})}
                                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                                        formData.role === role 
                                        ? 'bg-blue-50 border-blue-200 text-blue-600' 
                                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                                    }`}
                                >
                                    {role}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase">Department</label>
                        <select 
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all"
                            value={formData.department}
                            onChange={(e) => setFormData({...formData, department: e.target.value})}
                        >
                            <option value="Engineering">Engineering</option>
                            <option value="Product">Product</option>
                            <option value="Sales">Sales</option>
                            <option value="Marketing">Marketing</option>
                            <option value="Design">Design</option>
                            <option value="HR">HR</option>
                        </select>
                    </div>
                    
                    <div className="pt-4 flex gap-3">
                        <button 
                            type="button" 
                            onClick={() => setIsEditModalOpen(false)}
                            className="flex-1 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-all"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            className="flex-1 py-2.5 bg-[#0061FF] text-white font-bold rounded-xl hover:bg-blue-600 shadow-lg shadow-[#0061FF]/15 transition-all"
                        >
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
}
