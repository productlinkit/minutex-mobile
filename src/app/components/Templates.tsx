import React, { useState } from 'react';
import { Icons } from './Icons';
import { toast } from 'sonner';

interface TemplateSection {
  id: string;
  title: string;
  type: 'text' | 'list' | 'checklist';
  required: boolean;
}

interface Template {
  id: string;
  name: string;
  description: string;
  category: 'General' | 'Agile' | 'Sales' | 'HR' | 'Engineering';
  sections: TemplateSection[];
  usageCount: number;
  lastUpdated: string;
  isSystem: boolean;
}

const DEFAULT_SECTIONS: TemplateSection[] = [
  { id: 's1', title: 'Meeting Summary', type: 'text', required: true },
  { id: 's2', title: 'Action Items', type: 'checklist', required: true },
  { id: 's3', title: 'Key Decisions', type: 'list', required: false },
];

const MOCK_TEMPLATES: Template[] = [
  {
    id: '1',
    name: 'General Meeting',
    description: 'Standard format for general purpose meetings and discussions.',
    category: 'General',
    sections: DEFAULT_SECTIONS,
    usageCount: 1240,
    lastUpdated: 'Oct 24, 2023',
    isSystem: true
  },
  {
    id: '2',
    name: 'Daily Standup',
    description: 'Quick status update focusing on yesterday, today, and blockers.',
    category: 'Agile',
    sections: [
      { id: 'ds1', title: 'What did you do yesterday?', type: 'list', required: true },
      { id: 'ds2', title: 'What will you do today?', type: 'list', required: true },
      { id: 'ds3', title: 'Any blockers?', type: 'list', required: true },
    ],
    usageCount: 856,
    lastUpdated: 'Jan 15, 2024',
    isSystem: true
  },
  {
    id: '3',
    name: 'Client Discovery',
    description: 'Structure for initial client meetings to gather requirements.',
    category: 'Sales',
    sections: [
      { id: 'cd1', title: 'Client Background', type: 'text', required: true },
      { id: 'cd2', title: 'Pain Points', type: 'list', required: true },
      { id: 'cd3', title: 'Proposed Solution', type: 'text', required: false },
      { id: 'cd4', title: 'Next Steps', type: 'checklist', required: true },
    ],
    usageCount: 342,
    lastUpdated: 'Feb 10, 2024',
    isSystem: false
  }
];

export function Templates() {
  const [templates, setTemplates] = useState<Template[]>(MOCK_TEMPLATES);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('All');

  const [formData, setFormData] = useState<{
    name: string;
    description: string;
    category: Template['category'];
    sections: TemplateSection[];
  }>({
    name: '',
    description: '',
    category: 'General',
    sections: [...DEFAULT_SECTIONS]
  });

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          template.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'All' || template.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const handleOpenModal = (template?: Template) => {
    if (template) {
      setEditingTemplate(template);
      setFormData({
        name: template.name,
        description: template.description,
        category: template.category,
        sections: [...template.sections]
      });
    } else {
      setEditingTemplate(null);
      setFormData({
        name: '',
        description: '',
        category: 'General',
        sections: [
            { id: Math.random().toString(36).substr(2, 9), title: 'Meeting Summary', type: 'text', required: true },
            { id: Math.random().toString(36).substr(2, 9), title: 'Action Items', type: 'checklist', required: true }
        ]
      });
    }
    setIsModalOpen(true);
  };

  const handleSaveTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingTemplate) {
      setTemplates(templates.map(t => t.id === editingTemplate.id ? {
        ...t,
        ...formData,
        lastUpdated: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      } : t));
      toast.success(`Template "${formData.name}" updated successfully`);
    } else {
      const newTemplate: Template = {
        id: Math.random().toString(36).substr(2, 9),
        ...formData,
        usageCount: 0,
        lastUpdated: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        isSystem: false
      };
      setTemplates([...templates, newTemplate]);
      toast.success(`Template "${newTemplate.name}" created successfully`);
    }
    setIsModalOpen(false);
  };

  const handleDeleteTemplate = (id: string) => {
    setTemplates(templates.filter(t => t.id !== id));
    toast.success('Template deleted successfully');
  };

  const handleAddSection = () => {
    setFormData(prev => ({
      ...prev,
      sections: [...prev.sections, { 
        id: Math.random().toString(36).substr(2, 9), 
        title: 'New Section', 
        type: 'text', 
        required: false 
      }]
    }));
  };

  const handleRemoveSection = (sectionId: string) => {
    setFormData(prev => ({
      ...prev,
      sections: prev.sections.filter(s => s.id !== sectionId)
    }));
  };

  const handleSectionChange = (sectionId: string, field: keyof TemplateSection, value: any) => {
    setFormData(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === sectionId ? { ...s, [field]: value } : s)
    }));
  };

  const getCategoryColor = (category: string) => {
    switch(category) {
      case 'Agile': return 'bg-orange-50 text-orange-600 border-orange-100';
      case 'Sales': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'HR': return 'bg-purple-50 text-purple-600 border-purple-100';
      case 'Engineering': return 'bg-blue-50 text-blue-600 border-blue-100';
      default: return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-transparent p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Meeting Templates</h2>
          <p className="text-slate-500">Standardize your meeting notes and action items across the organization.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-[#0061FF] text-white px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-blue-600 transition-all shadow-lg shadow-[#0061FF]/15 hover:shadow-xl hover:scale-105 active:scale-95"
        >
            <Icons.Plus size={18} />
            Create Template
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                <Icons.LayoutTemplate size={24} />
            </div>
            <div>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Total Templates</p>
                <h3 className="text-2xl font-bold text-slate-800">{templates.length}</h3>
            </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                <Icons.FileText size={24} />
            </div>
            <div>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Total Usage</p>
                <h3 className="text-2xl font-bold text-slate-800">
                    {templates.reduce((acc, t) => acc + t.usageCount, 0).toLocaleString()}
                </h3>
            </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                <Icons.Zap size={24} />
            </div>
            <div>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Most Popular</p>
                <h3 className="text-lg font-bold text-slate-800 truncate max-w-[150px]" title={templates.sort((a,b) => b.usageCount - a.usageCount)[0]?.name}>
                    {templates.sort((a,b) => b.usageCount - a.usageCount)[0]?.name || '-'}
                </h3>
            </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
            <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
                type="text"
                placeholder="Search templates..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
            />
        </div>
        
        <select 
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-blue-300"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
        >
            <option value="All">All Categories</option>
            <option value="General">General</option>
            <option value="Agile">Agile</option>
            <option value="Sales">Sales</option>
            <option value="HR">HR</option>
            <option value="Engineering">Engineering</option>
        </select>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template) => (
          <div key={template.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all p-6 flex flex-col h-full group relative">
            <div className="flex items-start justify-between mb-4">
              <div className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${getCategoryColor(template.category)}`}>
                {template.category}
              </div>
              <div className="flex gap-1 absolute top-4 right-4 bg-white shadow-sm rounded-lg p-0.5 border border-slate-100">
                <button 
                  onClick={() => handleOpenModal(template)}
                  className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-all"
                  title="Edit Template"
                >
                  <Icons.Settings size={16} />
                </button>
                {!template.isSystem && (
                  <button 
                    onClick={() => handleDeleteTemplate(template.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-all"
                    title="Delete Template"
                  >
                    <Icons.Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
            
            <h3 className="text-lg font-bold text-slate-800 mb-2">{template.name}</h3>
            <p className="text-sm text-slate-500 mb-6 flex-1 line-clamp-3">{template.description}</p>
            
            <div className="space-y-3 mb-6">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sections</p>
                <div className="flex flex-wrap gap-2">
                    {template.sections.slice(0, 3).map((section, idx) => (
                        <span key={idx} className="px-2 py-1 bg-slate-50 text-slate-600 text-xs rounded-md border border-slate-100">
                            {section.title}
                        </span>
                    ))}
                    {template.sections.length > 3 && (
                        <span className="px-2 py-1 bg-slate-50 text-slate-400 text-xs rounded-md border border-slate-100">
                            +{template.sections.length - 3} more
                        </span>
                    )}
                </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-auto">
              <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
                <Icons.Clock size={14} />
                <span>Updated {template.lastUpdated}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-600 text-xs font-bold bg-slate-50 px-2 py-1 rounded-md">
                 <Icons.BarChart2 size={12} />
                 {template.usageCount} uses
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-xl max-w-3xl w-full max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
                <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
                    <h3 className="text-lg font-bold text-slate-800">
                        {editingTemplate ? 'Edit Template' : 'Create New Template'}
                    </h3>
                    <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                        <Icons.X size={20} />
                    </button>
                </div>
                
                <form onSubmit={handleSaveTemplate} className="flex-1 overflow-hidden flex flex-col">
                    <div className="flex-1 overflow-y-auto p-6 space-y-8">
                        {/* Basic Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-500 uppercase">Template Name</label>
                                    <input 
                                        required
                                        type="text" 
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all"
                                        placeholder="e.g. Weekly Sync"
                                        value={formData.name}
                                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-500 uppercase">Category</label>
                                    <select 
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all"
                                        value={formData.category}
                                        onChange={(e) => setFormData({...formData, category: e.target.value as any})}
                                    >
                                        <option value="General">General</option>
                                        <option value="Agile">Agile</option>
                                        <option value="Sales">Sales</option>
                                        <option value="HR">HR</option>
                                        <option value="Engineering">Engineering</option>
                                    </select>
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-500 uppercase">Description</label>
                                <textarea 
                                    rows={5}
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all resize-none"
                                    placeholder="Describe when to use this template..."
                                    value={formData.description}
                                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                                />
                            </div>
                        </div>

                        {/* Structure Builder */}
                        <div>
                            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
                                <h4 className="text-sm font-bold text-slate-800">
                                    Template Structure
                                </h4>
                                <button 
                                    type="button"
                                    onClick={handleAddSection}
                                    className="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline flex items-center gap-1"
                                >
                                    <Icons.Plus size={14} />
                                    Add Section
                                </button>
                            </div>
                            
                            <div className="space-y-3">
                                {formData.sections.map((section, index) => (
                                    <div key={section.id} className="flex gap-3 items-start bg-slate-50/50 p-3 rounded-xl border border-slate-200 group">
                                        <div className="mt-2.5 text-slate-300 cursor-move">
                                            <Icons.GripVertical size={16} />
                                        </div>
                                        <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-3">
                                            <div className="sm:col-span-6 space-y-1">
                                                <label className="text-[10px] font-bold text-slate-400 uppercase">Section Title</label>
                                                <input 
                                                    type="text" 
                                                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-300 transition-all"
                                                    value={section.title}
                                                    onChange={(e) => handleSectionChange(section.id, 'title', e.target.value)}
                                                />
                                            </div>
                                            <div className="sm:col-span-4 space-y-1">
                                                <label className="text-[10px] font-bold text-slate-400 uppercase">Content Type</label>
                                                <select 
                                                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-300 transition-all"
                                                    value={section.type}
                                                    onChange={(e) => handleSectionChange(section.id, 'type', e.target.value)}
                                                >
                                                    <option value="text">Paragraph Text</option>
                                                    <option value="list">Bulleted List</option>
                                                    <option value="checklist">Checklist (Action Items)</option>
                                                </select>
                                            </div>
                                            <div className="sm:col-span-2 flex items-center justify-end pt-5">
                                                 <label className="flex items-center gap-2 cursor-pointer select-none">
                                                    <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${section.required ? 'bg-blue-500 border-blue-500 text-white' : 'bg-white border-slate-300'}`}>
                                                        {section.required && <Icons.Check size={10} />}
                                                    </div>
                                                    <input 
                                                        type="checkbox" 
                                                        className="hidden" 
                                                        checked={section.required}
                                                        onChange={(e) => handleSectionChange(section.id, 'required', e.target.checked)}
                                                    />
                                                    <span className="text-xs text-slate-600 font-medium">Required</span>
                                                 </label>
                                            </div>
                                        </div>
                                        <button 
                                            type="button"
                                            onClick={() => handleRemoveSection(section.id)}
                                            className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all mt-1"
                                        >
                                            <Icons.X size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                            
                            {formData.sections.length === 0 && (
                                <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50">
                                    <p className="text-sm text-slate-500 mb-2">No sections added yet.</p>
                                    <button 
                                        type="button"
                                        onClick={handleAddSection}
                                        className="text-sm font-bold text-blue-600 hover:underline"
                                    >
                                        Add your first section
                                    </button>
                                </div>
                            )}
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
                            {editingTemplate ? 'Save Changes' : 'Create Template'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
}
