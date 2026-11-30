import React, { useState } from 'react';
import { Icons } from './Icons';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { toast } from 'sonner';

type Tab = 'general' | 'security';

interface ProfileProps {
  onDeleteAccount?: () => void;
}

export function Profile({ onDeleteAccount }: ProfileProps) {
  const [tab, setTab] = useState<Tab>('general');

  // Account deletion is irreversible, so it is confirmed by typing DELETE
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const canDelete = deleteConfirm.trim().toUpperCase() === 'DELETE';

  const closeDeleteModal = () => {
    setIsDeleteOpen(false);
    setDeleteConfirm('');
  };

  const handleDeleteAccount = () => {
    if (!canDelete) return;
    closeDeleteModal();
    if (onDeleteAccount) {
      onDeleteAccount();
    } else {
      toast.success('Your account and all of its data have been deleted.');
    }
  };
  const [isEditing, setIsEditing] = useState(false);

  const [profileData, setProfileData] = useState({
    name: 'Alex Johnson',
    role: 'Senior Product Manager',
    email: 'alex@minutex.ai',
    department: 'Product Management',
    location: 'San Francisco, CA',
    phone: '+1 (555) 012-3456',
  });
  const [draft, setDraft] = useState(profileData);
  const emailVerified = true;

  const [passwordData, setPasswordData] = useState({ current: '', new: '', confirm: '' });
  const [show, setShow] = useState({ current: false, new: false, confirm: false });
  const [twoFA, setTwoFA] = useState(false);

  const startEdit = () => {
    setDraft(profileData);
    setIsEditing(true);
  };
  const handleSave = () => {
    setProfileData(draft);
    setIsEditing(false);
    toast.success('Profile updated');
  };

  // Password strength (0-4)
  const pw = passwordData.new;
  const strength =
    (pw.length >= 8 ? 1 : 0) +
    (/[A-Z]/.test(pw) ? 1 : 0) +
    (/[0-9]/.test(pw) ? 1 : 0) +
    (/[^A-Za-z0-9]/.test(pw) ? 1 : 0);
  const strengthLabel = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'][pw ? strength : 0];
  const strengthColor = ['bg-slate-200', 'bg-red-400', 'bg-amber-400', 'bg-blue-400', 'bg-emerald-500'][pw ? strength : 0];

  const handleSavePassword = () => {
    if (!passwordData.current || !passwordData.new || !passwordData.confirm) {
      toast.error('Please fill in all password fields.');
      return;
    }
    if (passwordData.new !== passwordData.confirm) {
      toast.error('New passwords do not match.');
      return;
    }
    if (strength < 3) {
      toast.error('Please choose a stronger password.');
      return;
    }
    setPasswordData({ current: '', new: '', confirm: '' });
    toast.success('Password changed successfully');
  };

  const infoRows = [
    { label: 'Department', value: profileData.department, Icon: Icons.Building },
    { label: 'Location', value: profileData.location, Icon: Icons.MapPin },
    { label: 'Phone', value: profileData.phone, Icon: Icons.Smartphone },
    { label: 'Role', value: profileData.role, Icon: Icons.Briefcase },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-transparent p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="min-w-0 mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">My Profile</h2>
          <p className="text-slate-500 text-sm">Manage your personal information and account security.</p>
        </div>

        {/* Profile hero */}
        <div className="relative overflow-hidden rounded-3xl border border-white/60 bg-white/60 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] mb-6">
          {/* Cover */}
          <div className="relative h-32 sm:h-36 bg-gradient-to-br from-[#0061FF] via-[#2b6bff] to-indigo-600">
            <div className="absolute -bottom-10 -right-8 w-48 h-48 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute top-6 right-16 w-24 h-24 bg-white/10 rounded-full blur-2xl" />
          </div>

          <div className="px-6 sm:px-8 pb-6">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12 sm:-mt-14">
              {/* Avatar */}
              <div className="relative shrink-0">
                <div className="w-28 h-28 rounded-3xl overflow-hidden shadow-xl border-4 border-white bg-white">
                  <ImageWithFallback
                    src="https://images.unsplash.com/photo-1758518731296-20e24e58846f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzbWlsaW5nJTIwbWFuJTIwaW4lMjBzdWl0JTIwb2ZmaWNlfGVufDF8fHx8MTc2ODk3MDM5MHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                </div>
                <button
                  onClick={() => toast.info('Upload a new photo')}
                  className="absolute -bottom-1.5 -right-1.5 w-9 h-9 rounded-full bg-[#0061FF] text-white flex items-center justify-center shadow-lg border-2 border-white hover:bg-[#0052d6] transition-colors"
                  title="Change photo"
                >
                  <Icons.Edit size={15} />
                </button>
              </div>

              {/* Name + meta */}
              <div className="flex-1 min-w-0 sm:pb-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-2xl font-bold text-slate-800 truncate">{profileData.name}</h3>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-[#0061FF] text-[11px] font-bold border border-blue-100">
                    <Icons.Shield size={12} /> Admin
                  </span>
                </div>
                <p className="text-slate-500 font-medium text-sm">{profileData.role}</p>
                <div className="flex items-center gap-1.5 mt-1 text-sm text-slate-500 min-w-0">
                  <Icons.Mail size={14} className="shrink-0" />
                  <span className="truncate">{profileData.email}</span>
                  {emailVerified ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-bold border border-emerald-100 shrink-0">
                      <Icons.CheckCircle2 size={11} /> Verified
                    </span>
                  ) : (
                    <button
                      onClick={() => toast.success('Verification email sent')}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 text-[10px] font-bold border border-amber-100 shrink-0 hover:bg-amber-100"
                    >
                      Verify now
                    </button>
                  )}
                </div>
              </div>

              {!isEditing && tab === 'general' && (
                <button
                  onClick={startEdit}
                  className="shrink-0 flex items-center gap-2 px-5 py-2.5 bg-[#0061FF] text-white rounded-xl text-sm font-bold hover:bg-[#0052d6] transition-colors shadow-lg shadow-[#0061FF]/15 sm:pb-2.5"
                >
                  <Icons.Edit size={15} />
                  Edit Profile
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 p-1 bg-white/60 backdrop-blur-xl border border-white/60 rounded-2xl mb-6 w-full sm:w-auto sm:inline-flex">
          {([
            { id: 'general', label: 'General', Icon: Icons.User },
            { id: 'security', label: 'Security', Icon: Icons.Shield },
          ] as const).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                tab === t.id ? 'bg-[#0061FF] text-white shadow-md shadow-[#0061FF]/15' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <t.Icon size={16} />
              {t.label}
            </button>
          ))}
        </div>

        {/* ===== General tab ===== */}
        {tab === 'general' && (
          <div className="bg-white/60 backdrop-blur-xl rounded-3xl border border-white/60 shadow-[0_2px_10px_rgb(0,0,0,0.02)] p-6 sm:p-8">
            {isEditing ? (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 block">Full Name</label>
                    <input
                      type="text"
                      value={draft.name}
                      onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0061FF]/30 focus:border-[#0061FF] text-slate-700 font-medium"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 block">Email <span className="text-slate-300 normal-case">(managed by admin)</span></label>
                    <input
                      type="email"
                      value={draft.email}
                      disabled
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-500 font-medium cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 block">Phone</label>
                    <input
                      type="text"
                      value={draft.phone}
                      onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0061FF]/30 focus:border-[#0061FF] text-slate-700 font-medium"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 block">Location</label>
                    <input
                      type="text"
                      value={draft.location}
                      onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0061FF]/30 focus:border-[#0061FF] text-slate-700 font-medium"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 block">Role <span className="text-slate-300 normal-case">(managed by admin)</span></label>
                    <input
                      type="text"
                      value={draft.role}
                      disabled
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-500 font-medium cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 block">Department <span className="text-slate-300 normal-case">(managed by admin)</span></label>
                    <input
                      type="text"
                      value={draft.department}
                      disabled
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-500 font-medium cursor-not-allowed"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-5 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    className="px-5 py-2.5 bg-[#0061FF] text-white rounded-xl text-sm font-bold hover:bg-[#0052d6] transition-colors shadow-lg shadow-[#0061FF]/15"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {infoRows.map((row) => (
                  <div key={row.label} className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white/70 p-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0061FF] flex items-center justify-center shrink-0">
                      <row.Icon size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">{row.label}</p>
                      <p className="text-sm font-bold text-slate-700 truncate">{row.value}</p>
                    </div>
                  </div>
                ))}
                {/* Email row with verification */}
                <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white/70 p-4 sm:col-span-2">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0061FF] flex items-center justify-center shrink-0">
                    <Icons.Mail size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Email</p>
                    <p className="text-sm font-bold text-slate-700 truncate">{profileData.email}</p>
                  </div>
                  {emailVerified ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[11px] font-bold border border-emerald-100 shrink-0">
                      <Icons.CheckCircle2 size={13} /> Verified
                    </span>
                  ) : (
                    <button
                      onClick={() => toast.success('Verification email sent')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-600 text-[11px] font-bold border border-amber-100 shrink-0 hover:bg-amber-100"
                    >
                      Verify now
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===== Security tab ===== */}
        {tab === 'security' && (
          <div className="space-y-6">
            {/* Change password */}
            <div className="bg-white/60 backdrop-blur-xl rounded-3xl border border-white/60 shadow-[0_2px_10px_rgb(0,0,0,0.02)] p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0061FF] flex items-center justify-center">
                  <Icons.Lock size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800">Change Password</h3>
                  <p className="text-xs text-slate-400">Use at least 8 characters with a mix of letters, numbers & symbols.</p>
                </div>
              </div>

              <div className="space-y-4 max-w-md">
                {([
                  { key: 'current', label: 'Current Password', ph: 'Enter current password' },
                  { key: 'new', label: 'New Password', ph: 'Enter new password' },
                  { key: 'confirm', label: 'Confirm New Password', ph: 'Confirm new password' },
                ] as const).map((f) => (
                  <div key={f.key}>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 block">{f.label}</label>
                    <div className="relative">
                      <input
                        type={show[f.key] ? 'text' : 'password'}
                        value={passwordData[f.key]}
                        onChange={(e) => setPasswordData({ ...passwordData, [f.key]: e.target.value })}
                        placeholder={f.ph}
                        className="w-full px-4 py-2.5 pr-11 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0061FF]/30 focus:border-[#0061FF] text-slate-800 font-medium"
                      />
                      <button
                        type="button"
                        onClick={() => setShow({ ...show, [f.key]: !show[f.key] })}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {show[f.key] ? <Icons.EyeOff size={17} /> : <Icons.Eye size={17} />}
                      </button>
                    </div>

                    {/* Strength meter under new password */}
                    {f.key === 'new' && pw && (
                      <div className="mt-2">
                        <div className="flex gap-1">
                          {[0, 1, 2, 3].map((i) => (
                            <div
                              key={i}
                              className={`h-1.5 flex-1 rounded-full transition-colors ${i < strength ? strengthColor : 'bg-slate-100'}`}
                            />
                          ))}
                        </div>
                        <p className="text-[11px] font-bold text-slate-400 mt-1">Password strength: {strengthLabel}</p>
                      </div>
                    )}
                  </div>
                ))}

                <button
                  onClick={handleSavePassword}
                  className="mt-1 px-6 py-2.5 bg-[#0061FF] text-white font-bold text-sm rounded-xl hover:bg-[#0052d6] shadow-lg shadow-[#0061FF]/15 transition-all"
                >
                  Update Password
                </button>
              </div>
            </div>

            {/* Two-factor + sessions */}
            <div className="bg-white/60 backdrop-blur-xl rounded-3xl border border-white/60 shadow-[0_2px_10px_rgb(0,0,0,0.02)] p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                    <Icons.ShieldCheck size={18} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-slate-800">Two-Factor Authentication</h3>
                    <p className="text-xs text-slate-400">Add an extra layer of security to your account.</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setTwoFA(!twoFA);
                    toast.success(twoFA ? 'Two-factor authentication disabled' : 'Two-factor authentication enabled');
                  }}
                  className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${twoFA ? 'bg-[#0061FF]' : 'bg-slate-200'}`}
                >
                  <span className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow transition-transform ${twoFA ? 'translate-x-5' : ''}`} />
                </button>
              </div>

              <div className="mt-5 pt-5 border-t border-slate-100 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center shrink-0">
                    <Icons.LogOut size={18} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-slate-800">Active Sessions</h3>
                    <p className="text-xs text-slate-400">Sign out from all other devices.</p>
                  </div>
                </div>
                <button
                  onClick={() => toast.success('Signed out of all other devices')}
                  className="shrink-0 px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-50 transition-colors"
                >
                  Log out all
                </button>
              </div>
            </div>

            {/* Danger zone */}
            <div className="bg-white/60 backdrop-blur-xl rounded-3xl border border-red-100 shadow-[0_2px_10px_rgb(0,0,0,0.02)] p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center shrink-0">
                    <Icons.Trash2 size={18} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-slate-800">Delete Account</h3>
                    <p className="text-xs text-slate-400 max-w-md leading-relaxed">
                      Permanently delete your account, meetings, transcripts, and AI summaries. This cannot be undone.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsDeleteOpen(true)}
                  className="shrink-0 px-4 py-2 rounded-xl bg-red-500 text-white text-sm font-bold shadow-lg shadow-red-500/15 hover:bg-red-600 transition-colors"
                >
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Delete account confirmation */}
      {isDeleteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={closeDeleteModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-account-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white shadow-2xl border border-white/60 p-6 sm:p-7 animate-in zoom-in-95 duration-200"
          >
            <div className="flex items-start gap-3 mb-4">
              <div className="w-11 h-11 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center shrink-0">
                <Icons.Trash2 size={20} />
              </div>
              <div className="min-w-0">
                <h3 id="delete-account-title" className="text-lg font-bold text-slate-800">
                  Delete your account?
                </h3>
                <p className="text-sm text-slate-500">This action is permanent and cannot be undone.</p>
              </div>
            </div>

            <div className="rounded-2xl bg-red-50/70 border border-red-100 p-4 mb-5 space-y-2">
              {[
                'All meetings, recordings, and transcripts are deleted',
                'AI summaries, action items, and analytics are removed',
                'Your subscription is cancelled immediately',
              ].map((item) => (
                <div key={item} className="flex items-start gap-2 text-sm text-slate-600">
                  <Icons.X size={14} className="text-red-500 mt-0.5 shrink-0" />
                  {item}
                </div>
              ))}
            </div>

            <label htmlFor="delete-confirm" className="block text-sm font-bold text-slate-700 mb-1.5">
              Type <span className="text-red-500">DELETE</span> to confirm
            </label>
            <input
              id="delete-confirm"
              type="text"
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              placeholder="DELETE"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-800 placeholder:font-medium placeholder:text-slate-300 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 transition-all"
            />

            <div className="flex flex-col-reverse sm:flex-row gap-3 mt-6">
              <button
                onClick={closeDeleteModal}
                className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={!canDelete}
                className="flex-1 py-3 rounded-xl bg-red-500 text-white text-sm font-bold shadow-lg shadow-red-500/15 hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
              >
                Delete account
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
