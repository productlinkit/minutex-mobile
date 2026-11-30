import React, { useState } from 'react';
import { Icons } from './Icons';
import { toast } from 'sonner';

export function AIConfiguration() {
  const [config, setConfig] = useState({
    autoJoin: true,
    autoRecord: false,
    summaryLength: 'medium', // short, medium, long
    summaryFormat: 'bullet', // bullet, paragraph
    tone: 'professional', // professional, casual, enthusiastic
    language: 'en-US',
    detectSpeakers: true,
    sentimentAnalysis: true,
    actionItemDetection: true,
    customVocabulary: ['Minutex', 'Q3 Objectives', 'OKR', 'Standup']
  });

  const [vocabularyInput, setVocabularyInput] = useState('');
  const [isDirty, setIsDirty] = useState(false);

  const handleChange = (key: string, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
    setIsDirty(true);
  };

  const handleSave = () => {
    // Simulate API call
    setTimeout(() => {
      setIsDirty(false);
      toast.success('AI Configuration saved successfully');
    }, 800);
  };

  const addVocabulary = (e: React.FormEvent) => {
    e.preventDefault();
    if (vocabularyInput.trim()) {
      setConfig(prev => ({
        ...prev,
        customVocabulary: [...prev.customVocabulary, vocabularyInput.trim()]
      }));
      setVocabularyInput('');
      setIsDirty(true);
      toast.success(`Added "${vocabularyInput}" to dictionary`);
    }
  };

  const removeVocabulary = (word: string) => {
    setConfig(prev => ({
      ...prev,
      customVocabulary: prev.customVocabulary.filter(w => w !== word)
    }));
    setIsDirty(true);
  };

  const Toggle = ({ label, description, checked, onChange, icon }: any) => (
    <div className="flex items-start gap-4 p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-blue-100 transition-all group">
      <div className={`mt-1 w-10 h-10 rounded-lg flex items-center justify-center ${checked ? 'bg-blue-100 text-blue-600' : 'bg-slate-200 text-slate-500'}`}>
        {icon}
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
            <h4 className="text-sm font-bold text-slate-800">{label}</h4>
            <button
                onClick={() => onChange(!checked)}
                className={`w-11 h-6 rounded-full transition-colors relative focus:outline-none focus:ring-2 focus:ring-blue-200 ${checked ? 'bg-blue-600' : 'bg-slate-300'}`}
            >
                <div className={`w-3.5 h-3.5 rounded-full bg-white absolute top-1.5 transition-transform shadow-sm ${checked ? 'left-6' : 'left-1.5'}`} />
            </button>
        </div>
        <p className="text-xs text-slate-500 leading-relaxed pr-8">{description}</p>
      </div>
    </div>
  );

  const SelectionCard = ({ title, options, value, onChange, icon }: any) => (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                {icon}
            </div>
            <h4 className="font-bold text-slate-800">{title}</h4>
        </div>
        <div className="grid grid-cols-1 gap-3">
            {options.map((opt: any) => (
                <button
                    key={opt.value}
                    onClick={() => onChange(opt.value)}
                    className={`px-4 py-3 rounded-xl text-sm font-bold border transition-all relative overflow-hidden flex items-center justify-center text-center ${
                        value === opt.value
                        ? 'bg-blue-50 border-blue-200 text-blue-700 ring-1 ring-blue-200'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-blue-200 hover:bg-slate-50'
                    }`}
                >
                    <span className="relative z-10">{opt.label}</span>
                    {value === opt.value && (
                        <div className="absolute top-1/2 right-4 -translate-y-1/2">
                            <Icons.CheckCircle2 size={18} className="text-blue-500" />
                        </div>
                    )}
                </button>
            ))}
        </div>
    </div>
  );

  return (
    <div className="flex-1 overflow-y-auto bg-transparent p-4 sm:p-6 lg:p-8 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">AI Configuration</h2>
          <p className="text-slate-500">Customize how Minutex analyzes and summarizes your meetings.</p>
        </div>
        <div className="flex items-center gap-3">
            {isDirty && (
                <span className="text-xs text-amber-600 font-bold bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-100 animate-in fade-in">
                    Unsaved changes
                </span>
            )}
            <button 
                onClick={handleSave}
                className="flex items-center gap-2 bg-[#0061FF] text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-blue-600 transition-all shadow-lg shadow-[#0061FF]/15 hover:shadow-xl hover:scale-105 active:scale-95 disabled:opacity-70 disabled:hover:scale-100"
                disabled={!isDirty}
            >
                <Icons.Check size={18} />
                Save Changes
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <div className="space-y-6">
            
            {/* Summary Preferences */}
            <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                    <Icons.FileText size={16} /> Summary Preferences
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <SelectionCard 
                        title="Summary Length"
                        icon={<Icons.MoreVertical size={20} />}
                        value={config.summaryLength}
                        onChange={(v: string) => handleChange('summaryLength', v)}
                        options={[
                            { value: 'short', label: 'Brief' },
                            { value: 'medium', label: 'Standard' },
                            { value: 'long', label: 'Detailed' }
                        ]}
                    />

                    <SelectionCard 
                        title="Output Format"
                        icon={<Icons.List size={20} />}
                        value={config.summaryFormat}
                        onChange={(v: string) => handleChange('summaryFormat', v)}
                        options={[
                            { value: 'bullet', label: 'Bullet Points' },
                            { value: 'paragraph', label: 'Paragraphs' },
                            { value: 'structured', label: 'Structured' }
                        ]}
                    />

                    <SelectionCard 
                        title="Tone & Style"
                        icon={<Icons.Sparkles size={20} />}
                        value={config.tone}
                        onChange={(v: string) => handleChange('tone', v)}
                        options={[
                            { value: 'professional', label: 'Professional' },
                            { value: 'casual', label: 'Casual' },
                            { value: 'enthusiastic', label: 'Enthusiastic' }
                        ]}
                    />
                </div>
            </div>

            {/* Automation & Intelligence */}
            <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                    <Icons.Zap size={16} /> Automation & Intelligence
                </h3>
                
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="divide-y divide-slate-100">
                        <Toggle 
                            label="Auto-Join Meetings" 
                            description="Automatically join meetings found in your connected calendar."
                            checked={config.autoJoin}
                            onChange={(v: boolean) => handleChange('autoJoin', v)}
                            icon={<Icons.Calendar size={20} />}
                        />
                        <Toggle 
                            label="Auto-Record" 
                            description="Start recording immediately when the bot joins the meeting."
                            checked={config.autoRecord}
                            onChange={(v: boolean) => handleChange('autoRecord', v)}
                            icon={<Icons.Video size={20} />}
                        />
                        <Toggle 
                            label="Sentiment Analysis" 
                            description="Analyze the emotional tone of the discussion and highlight potential conflicts or enthusiasm."
                            checked={config.sentimentAnalysis}
                            onChange={(v: boolean) => handleChange('sentimentAnalysis', v)}
                            icon={<Icons.Activity size={20} />}
                        />
                        <Toggle 
                            label="Action Item Detection" 
                            description="Automatically extract tasks, assignees, and due dates from the conversation."
                            checked={config.actionItemDetection}
                            onChange={(v: boolean) => handleChange('actionItemDetection', v)}
                            icon={<Icons.CheckCircle2 size={20} />}
                        />
                         <Toggle 
                            label="Speaker Identification" 
                            description="Distinguish between different speakers in the transcript."
                            checked={config.detectSpeakers}
                            onChange={(v: boolean) => handleChange('detectSpeakers', v)}
                            icon={<Icons.Users size={20} />}
                        />
                    </div>
                </div>
            </div>

            {/* Language & Vocabulary */}
            <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                    <Icons.Languages size={16} /> Language & Vocabulary
                </h3>
                
                <div className="grid grid-cols-1 gap-6">
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                                <Icons.Globe size={20} />
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-800">Primary Language</h4>
                                <p className="text-xs text-slate-500">Default language for transcripts.</p>
                            </div>
                        </div>
                        <select 
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all"
                            value={config.language}
                            onChange={(e) => handleChange('language', e.target.value)}
                        >
                            <option value="en-US">English (US)</option>
                            <option value="en-UK">English (UK)</option>
                            <option value="es">Spanish</option>
                            <option value="fr">French</option>
                            <option value="de">German</option>
                            <option value="ja">Japanese</option>
                            <option value="id">Indonesian</option>
                        </select>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col h-full">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                                <Icons.BookOpen size={20} />
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-800">Custom Vocabulary</h4>
                                <p className="text-xs text-slate-500">Teach AI specific terms or acronyms.</p>
                            </div>
                        </div>
                        
                        <form onSubmit={addVocabulary} className="flex gap-2 mb-4">
                            <input 
                                type="text"
                                placeholder="e.g. Project Name"
                                className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
                                value={vocabularyInput}
                                onChange={(e) => setVocabularyInput(e.target.value)}
                            />
                            <button 
                                type="submit"
                                disabled={!vocabularyInput.trim()}
                                className="p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 transition-all"
                            >
                                <Icons.Plus size={18} />
                            </button>
                        </form>

                        <div className="flex-1 flex flex-wrap gap-2 content-start min-h-[100px]">
                            {config.customVocabulary.length === 0 && (
                                <p className="text-xs text-slate-400 italic w-full text-center py-4">No custom words added yet.</p>
                            )}
                            {config.customVocabulary.map((word) => (
                                <span key={word} className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-lg border border-slate-200 group hover:border-slate-300 transition-all">
                                    {word}
                                    <button 
                                        onClick={() => removeVocabulary(word)}
                                        className="text-slate-400 hover:text-red-500 transition-colors"
                                    >
                                        <Icons.X size={12} />
                                    </button>
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}
