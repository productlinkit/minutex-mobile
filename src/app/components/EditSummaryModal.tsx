import React, { useState } from 'react';
import { Icons } from './Icons';

interface EditSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSummary: string;
  onSave: (newSummary: string) => void;
}

export function EditSummaryModal({ isOpen, onClose, currentSummary, onSave }: EditSummaryModalProps) {
  const [summary, setSummary] = useState(currentSummary);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(summary);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/20 backdrop-blur-sm">
      <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-white/20">
        <div className="p-6 border-b border-blue-50/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-blue-100 to-white rounded-xl text-[#0061FF] shadow-sm">
              <Icons.FileEdit size={20} />
            </div>
            <h3 className="text-xl font-bold text-slate-800">Edit AI Summary</h3>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 hover:bg-blue-50 p-2 rounded-full transition-colors"
          >
            <Icons.X size={22} />
          </button>
        </div>

        <div className="p-6">
          <label htmlFor="summary-text" className="block text-sm font-bold text-slate-700 mb-3">
            Summary Text
          </label>
          <textarea
            id="summary-text"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            rows={8}
            className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100/50 focus:border-blue-300 transition-all font-medium text-slate-800 resize-none"
            placeholder="Enter meeting summary..."
          />

          <div className="flex items-center justify-end gap-3 mt-6">
            <button
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-5 py-2.5 text-sm font-bold bg-gradient-to-r from-[#0061FF] to-[#3B82F6] text-white rounded-xl hover:shadow-lg hover:shadow-[#0061FF]/15 hover:-translate-y-0.5 transition-all"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
