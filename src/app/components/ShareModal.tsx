import React, { useEffect, useRef, useState } from 'react';
import { Icons } from './Icons';
import { toast } from 'sonner';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Link to the meeting notes, copied by "Copy Link" */
  link?: string;
  title?: string;
}

export function ShareModal({ isOpen, onClose, link, title }: ShareModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Esc closes; focus starts on the first field
  useEffect(() => {
    if (!isOpen) return;
    dialogRef.current?.querySelector<HTMLInputElement>('input')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen]);

  const copyLink = async () => {
    const url = link ?? window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied', { description: url });
    } catch {
      toast.error("Couldn't copy the link", { description: url });
    }
  };

  // To (Attendees)
  const [toEmail, setToEmail] = useState('');
  const [selectedToUsers, setSelectedToUsers] = useState<any[]>([]);
  const [showToSuggestions, setShowToSuggestions] = useState(false);
  const [toSelectedIndex, setToSelectedIndex] = useState(0);
  
  // CC
  const [ccEmail, setCcEmail] = useState('');
  const [selectedCcUsers, setSelectedCcUsers] = useState<any[]>([]);
  const [showCcSuggestions, setShowCcSuggestions] = useState(false);
  const [ccSelectedIndex, setCcSelectedIndex] = useState(0);
  
  // BCC
  const [bccEmail, setBccEmail] = useState('');
  const [selectedBccUsers, setSelectedBccUsers] = useState<any[]>([]);
  const [showBccSuggestions, setShowBccSuggestions] = useState(false);
  const [bccSelectedIndex, setBccSelectedIndex] = useState(0);
  
  const [isLoading, setIsLoading] = useState(false);
  
  const currentUser = {
    id: 999,
    name: 'Alex (You)',
    email: 'alex@company.com',
    role: 'Owner',
    avatar: 'https://images.unsplash.com/photo-1758518731296-20e24e58846f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzbWlsaW5nJTIwbWFuJTIwaW4lMjBzdWl0JTIwb2ZmaWNlfGVufDF8fHx8MTc2ODk3MDM5MHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  };

  const [sharedUsers, setSharedUsers] = useState([
    { 
      id: 1, 
      name: 'Sarah Chen', 
      email: 'sarah@example.com', 
      role: 'Editor',
      avatar: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMHdvbWFuJTIwaGVhZHNob3R8ZW58MXx8fHwxNzY4ODkzODQ2fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    { 
      id: 2, 
      name: 'Mike Ross', 
      email: 'mike@example.com', 
      role: 'Viewer',
      avatar: 'https://images.unsplash.com/photo-1672685667592-0392f458f46f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdCUyMGhlYWRzaG90fGVufDF8fHx8MTc2ODg4NDU2OXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    { 
      id: 3, 
      name: 'David Kim', 
      email: 'david@techcorp.com', 
      role: 'Viewer',
      avatar: null
    }
  ]);

  // Mock CC and BCC recipients (akan diupdate setelah share)
  const [ccRecipients, setCcRecipients] = useState<any[]>([
    { id: 201, name: 'Lisa Johnson', email: 'lisa@example.com' },
    { id: 202, name: 'Tom Anderson', email: 'tom@example.com' }
  ]);

  const [bccRecipients, setBccRecipients] = useState<any[]>([
    { id: 301, name: 'Jessica White', email: 'jessica@example.com' }
  ]);

  const allUsers = [
    { id: 101, name: 'Alice Wong', email: 'alice@example.com', avatar: null },
    { id: 102, name: 'Bob Smith', email: 'bob@example.com', avatar: null },
    { id: 103, name: 'Charlie Brown', email: 'charlie@example.com', avatar: null },
    { id: 104, name: 'Diana Prince', email: 'diana@example.com', avatar: null },
    { id: 105, name: 'Evan Wright', email: 'evan@example.com', avatar: null },
  ];

  // Get suggestions excluding already selected users across all three inputs
  const getFilteredSuggestions = (query: string, excludeUsers: any[]) => {
    return query.trim() 
      ? allUsers.filter(u => 
          (u.name.toLowerCase().includes(query.toLowerCase()) || 
          u.email.toLowerCase().includes(query.toLowerCase())) &&
          !excludeUsers.find(s => s.email === u.email)
        )
      : [];
  };

  const allSelectedUsers = [...selectedToUsers, ...selectedCcUsers, ...selectedBccUsers];
  const toSuggestions = getFilteredSuggestions(toEmail, allSelectedUsers);
  const ccSuggestions = getFilteredSuggestions(ccEmail, allSelectedUsers);
  const bccSuggestions = getFilteredSuggestions(bccEmail, allSelectedUsers);

  if (!isOpen) return null;

  const handleAddUser = (user: any, type: 'to' | 'cc' | 'bcc') => {
    if (type === 'to') {
      setSelectedToUsers([...selectedToUsers, user]);
      setToEmail('');
      setShowToSuggestions(false);
      setToSelectedIndex(0);
    } else if (type === 'cc') {
      setSelectedCcUsers([...selectedCcUsers, user]);
      setCcEmail('');
      setShowCcSuggestions(false);
      setCcSelectedIndex(0);
    } else {
      setSelectedBccUsers([...selectedBccUsers, user]);
      setBccEmail('');
      setShowBccSuggestions(false);
      setBccSelectedIndex(0);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, type: 'to' | 'cc' | 'bcc') => {
    const email = type === 'to' ? toEmail : type === 'cc' ? ccEmail : bccEmail;
    const suggestions = type === 'to' ? toSuggestions : type === 'cc' ? ccSuggestions : bccSuggestions;
    const selectedIndex = type === 'to' ? toSelectedIndex : type === 'cc' ? ccSelectedIndex : bccSelectedIndex;
    const setSelectedIndex = type === 'to' ? setToSelectedIndex : type === 'cc' ? setCcSelectedIndex : setBccSelectedIndex;
    const selectedUsers = type === 'to' ? selectedToUsers : type === 'cc' ? selectedCcUsers : selectedBccUsers;
    const setSelectedUsers = type === 'to' ? setSelectedToUsers : type === 'cc' ? setSelectedCcUsers : setSelectedBccUsers;

    if (suggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((selectedIndex + 1) % suggestions.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((selectedIndex - 1 + suggestions.length) % suggestions.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleAddUser(suggestions[selectedIndex], type);
      }
    } else if (e.key === 'Enter' && email.trim()) {
      e.preventDefault();
      handleAddUser({
        id: Date.now(),
        name: email.split('@')[0],
        email: email,
        avatar: null
      }, type);
    } else if (e.key === 'Backspace' && !email && selectedUsers.length > 0) {
      const newSelected = [...selectedUsers];
      newSelected.pop();
      setSelectedUsers(newSelected);
    }
  };

  const handleRemoveUser = (userId: number, type: 'to' | 'cc' | 'bcc') => {
    if (type === 'to') {
      setSelectedToUsers(selectedToUsers.filter(u => u.id !== userId));
    } else if (type === 'cc') {
      setSelectedCcUsers(selectedCcUsers.filter(u => u.id !== userId));
    } else {
      setSelectedBccUsers(selectedBccUsers.filter(u => u.id !== userId));
    }
  };

  const handleShare = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (selectedToUsers.length === 0 && !toEmail.trim()) {
      toast.error('Please add at least one attendee');
      return;
    }

    setIsLoading(true);

    // Simulate API call
    setTimeout(() => {
      // Update CC recipients
      const newCcRecipients = [...selectedCcUsers];
      if (ccEmail.trim()) {
        newCcRecipients.push({
          id: Date.now(),
          name: ccEmail.split('@')[0],
          email: ccEmail
        });
      }
      setCcRecipients(newCcRecipients);

      // Update BCC recipients
      const newBccRecipients = [...selectedBccUsers];
      if (bccEmail.trim()) {
        newBccRecipients.push({
          id: Date.now() + 1,
          name: bccEmail.split('@')[0],
          email: bccEmail
        });
      }
      setBccRecipients(newBccRecipients);

      // Update shared users (To recipients)
      const usersToInvite = [...selectedToUsers];
      if (toEmail.trim()) {
        usersToInvite.push({
          id: Date.now() + 2,
          name: toEmail.split('@')[0],
          email: toEmail,
          avatar: null
        });
      }

      const newSharedUsers = usersToInvite.map(u => ({
        ...u,
        role: 'Viewer'
      }));
      
      setSharedUsers([...newSharedUsers, ...sharedUsers]);
      
      // Reset form
      setToEmail('');
      setCcEmail('');
      setBccEmail('');
      setSelectedToUsers([]);
      setSelectedCcUsers([]);
      setSelectedBccUsers([]);
      
      setIsLoading(false);
      
      const totalRecipients = usersToInvite.length + newCcRecipients.length + newBccRecipients.length;
      toast.success(`Transcript shared with ${totalRecipients} users`);
    }, 1000);
  };

  const handleRemoveSharedUser = (userId: number) => {
     setSharedUsers(sharedUsers.filter(u => u.id !== userId));
     toast.success("User access removed");
  };

  const renderUserInput = (
    label: string,
    value: string,
    setValue: (val: string) => void,
    selectedUsers: any[],
    suggestions: any[],
    showSuggestions: boolean,
    setShowSuggestions: (val: boolean) => void,
    selectedIndex: number,
    type: 'to' | 'cc' | 'bcc',
    placeholder: string
  ) => (
    <div className="mb-4">
      <label htmlFor={`share-${type}`} className="block text-sm font-bold text-slate-700 mb-2">{label}</label>
      <div className="relative group">
        <div className="flex flex-wrap items-center gap-1.5 w-full pl-3 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus-within:ring-4 focus-within:ring-blue-100/50 focus-within:border-blue-300 transition-all min-h-[50px]">
          {selectedUsers.map(user => (
            <span key={user.id} className="flex items-center gap-1 bg-blue-100 text-[#0061FF] px-2 py-1 rounded-lg text-xs font-bold">
              {user.name}
              <button
                type="button"
                onClick={() => handleRemoveUser(user.id, type)}
                aria-label={`Remove ${user.name}`}
                className="-my-1 -mr-1 w-7 h-7 flex items-center justify-center rounded-md hover:text-blue-800 hover:bg-blue-200/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FF]"
              >
                <Icons.X size={12} aria-hidden="true" />
              </button>
            </span>
          ))}
          <input
            id={`share-${type}`}
            type="text"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setShowSuggestions(true);
              if (type === 'to') setToSelectedIndex(0);
              else if (type === 'cc') setCcSelectedIndex(0);
              else setBccSelectedIndex(0);
            }}
            onKeyDown={(e) => handleKeyDown(e, type)}
            onFocus={() => setShowSuggestions(true)}
            placeholder={selectedUsers.length > 0 ? "" : placeholder}
            className="flex-1 bg-transparent border-none outline-none focus:outline-none focus:ring-0 p-0 text-base sm:text-sm font-medium text-slate-800 placeholder:text-slate-500 min-w-[120px]"
            autoComplete="off"
          />
        </div>
        
        {showSuggestions && value.trim() && suggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden z-20">
            <ul>
              {suggestions.map((user, index) => (
                <li 
                  key={user.id}
                  onClick={() => handleAddUser(user, type)}
                  className={`px-4 py-3 cursor-pointer flex items-center gap-3 transition-colors ${
                    index === selectedIndex ? 'bg-blue-50' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500">
                     {user.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">{user.name}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-[1400] flex items-center justify-center p-4 bg-slate-900/20 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-modal-title"
        className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] w-full max-w-lg max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-white/20 flex flex-col">
        <div className="p-6 border-b border-blue-50/50 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-blue-100 to-white rounded-xl text-[#0061FF] shadow-sm" aria-hidden="true">
              <Icons.Share2 size={20} />
            </div>
            <h3 id="share-modal-title" className="text-xl font-bold text-slate-800">
              Share Transcript
              {title && <span className="sr-only">: {title}</span>}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-11 h-11 flex items-center justify-center text-slate-600 hover:text-slate-800 hover:bg-blue-50 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FF]"
          >
            <Icons.X size={22} aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          <form onSubmit={handleShare} className="mb-6">
            {/* Add People (Attendees) */}
            {renderUserInput(
              'Add People (Attendees)',
              toEmail,
              setToEmail,
              selectedToUsers,
              toSuggestions,
              showToSuggestions,
              setShowToSuggestions,
              toSelectedIndex,
              'to',
              'Add name or email'
            )}

            {/* CC */}
            {renderUserInput(
              'CC',
              ccEmail,
              setCcEmail,
              selectedCcUsers,
              ccSuggestions,
              showCcSuggestions,
              setShowCcSuggestions,
              ccSelectedIndex,
              'cc',
              'Add CC recipients'
            )}

            {/* BCC */}
            {renderUserInput(
              'BCC',
              bccEmail,
              setBccEmail,
              selectedBccUsers,
              bccSuggestions,
              showBccSuggestions,
              setShowBccSuggestions,
              bccSelectedIndex,
              'bcc',
              'Add BCC recipients'
            )}

            {/* Share Button */}
            <button
              type="submit"
              disabled={isLoading || (selectedToUsers.length === 0 && !toEmail)}
              className={`w-full px-6 py-3 rounded-xl font-bold transition-all duration-300 ${
                !isLoading && (selectedToUsers.length > 0 || toEmail)
                  ? 'bg-[#0061FF] text-white hover:bg-blue-600 hover:shadow-lg hover:shadow-[#0061FF]/15' 
                  : 'bg-slate-100 text-slate-500 cursor-not-allowed'
              }`}
            >
              {isLoading ? 'Sharing...' : 'Share'}
            </button>
          </form>

          <div className="mb-6">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-4">
              Shared with
            </h4>
            <div className="space-y-4 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
              {/* Owner */}
              <div className="flex items-center justify-between group">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full border border-white shadow-sm overflow-hidden bg-slate-100 flex items-center justify-center text-slate-500 font-bold">
                     <ImageWithFallback 
                        src={currentUser.avatar} 
                        alt={currentUser.name} 
                        className="w-full h-full object-cover"
                      />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">{currentUser.name}</p>
                    <p className="text-xs text-slate-500">{currentUser.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                   <span className="text-xs font-medium text-slate-500 px-2 py-1">Owner</span>
                </div>
              </div>

              {sharedUsers.map((user) => (
                <div key={user.id} className="flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full border border-white shadow-sm overflow-hidden bg-slate-100 flex items-center justify-center text-slate-500 font-bold">
                      {user.avatar ? (
                        <ImageWithFallback 
                          src={user.avatar} 
                          alt={user.name} 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        user.name.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">{user.name}</p>
                      <p className="text-xs text-slate-500">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Access for ${user.name}`}
                      defaultValue={user.role}
                      onChange={(e) => {
                        if (e.target.value === 'Remove') {
                          handleRemoveSharedUser(user.id);
                        }
                      }}
                      className="min-h-[44px] text-xs font-medium text-slate-600 bg-transparent hover:text-slate-800 cursor-pointer rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FF]"
                    >
                      <option value="Viewer">Viewer</option>
                      <option value="Editor">Editor</option>
                      <option value="Remove" className="text-red-500">Remove</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CC Recipients */}
          {ccRecipients.length > 0 && (
            <div className="mb-6">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-4 flex items-center gap-2">
                <Icons.Mail size={14} />
                CC (Carbon Copy)
              </h4>
              <div className="space-y-3">
                {ccRecipients.map((recipient) => (
                  <div key={recipient.id} className="flex items-center gap-3 p-3 bg-blue-50/50 rounded-xl border border-blue-100">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-600">
                      {recipient.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">{recipient.name}</p>
                      <p className="text-xs text-slate-500">{recipient.email}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BCC Recipients */}
          {bccRecipients.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-4 flex items-center gap-2">
                <Icons.Mail size={14} />
                BCC (Blind Carbon Copy)
              </h4>
              <div className="space-y-3">
                {bccRecipients.map((recipient) => (
                  <div key={recipient.id} className="flex items-center gap-3 p-3 bg-purple-50/50 rounded-xl border border-purple-100">
                    <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-xs font-bold text-purple-600">
                      {recipient.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">{recipient.name}</p>
                      <p className="text-xs text-slate-500">{recipient.email}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        
        <div className="px-6 py-4 bg-slate-50/50 border-t border-blue-50/50 flex items-center justify-between shrink-0">
            <button
                type="button"
                onClick={copyLink}
                className="min-h-[44px] flex items-center gap-2 px-2 -ml-2 rounded-lg text-sm font-bold text-[#0061FF] hover:bg-blue-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FF]"
            >
                <Icons.Link size={16} aria-hidden="true" />
                Copy Link
            </button>
            <span className="text-xs text-slate-500">
                Anyone with the link can view
            </span>
        </div>
      </div>
    </div>
  );
}
