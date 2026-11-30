import React, { useState } from 'react';
import { Icons } from './Icons';
import { toast } from 'sonner';

interface TemplateSection {
  id: string;
  title: string;
  type: 'text' | 'list' | 'checklist' | 'table';
  required: boolean;
}

interface Template {
  id: string;
  name: string;
  description: string;
  category: 'General' | 'Agile' | 'Sales' | 'HR' | 'Executive';
  department: string;
  sections: TemplateSection[];
  tags: string[];
  lastUpdated: string;
  isDefault?: boolean;
}

const MOCK_TEMPLATES: Template[] = [
  {
    id: '1',
    name: 'Weekly Team Sync',
    description: 'Standard format for weekly team updates and blocker discussions.',
    category: 'General',
    department: 'All Departments',
    sections: [
      { id: 's1', title: 'Updates', type: 'list', required: true },
      { id: 's2', title: 'Blockers', type: 'list', required: true },
      { id: 's3', title: 'Action Items', type: 'checklist', required: true }
    ],
    tags: ['Weekly', 'Sync'],
    lastUpdated: '2 days ago',
    isDefault: true
  },
  {
    id: '2',
    name: 'Sprint Retrospective',
    description: 'Agile retrospective format: Start, Stop, Continue.',
    category: 'Agile',
    department: 'Engineering',
    sections: [
      { id: 's1', title: 'What went well?', type: 'list', required: true },
      { id: 's2', title: 'What did not go well?', type: 'list', required: true },
      { id: 's3', title: 'Action Items', type: 'checklist', required: true }
    ],
    tags: ['Agile', 'Scrum', 'Retro'],
    lastUpdated: '1 week ago'
  },
  {
    id: '3',
    name: 'Client Discovery Call',
    description: 'Structure for initial client requirements gathering.',
    category: 'Sales',
    department: 'Sales',
    sections: [
      { id: 's1', title: 'Client Goals', type: 'text', required: true },
      { id: 's2', title: 'Pain Points', type: 'list', required: true },
      { id: 's3', title: 'Budget & Timeline', type: 'text', required: false },
      { id: 's4', title: 'Next Steps', type: 'checklist', required: true }
    ],
    tags: ['External', 'Client'],
    lastUpdated: '3 days ago'
  },
  {
    id: '4',
    name: 'Executive Board Meeting',
    description: 'Formal minutes structure for board meetings.',
    category: 'Executive',
    department: 'Executive Leadership',
    sections: [
      { id: 's1', title: 'Agenda Review', type: 'list', required: true },
      { id: 's2', title: 'Financial Update', type: 'text', required: true },
      { id: 's3', title: 'Strategic Decisions', type: 'list', required: true },
      { id: 's4', title: 'Voting Record', type: 'table', required: true }
    ],
    tags: ['Formal', 'Confidential'],
    lastUpdated: '1 month ago'
  }
];

export function TemplateManagement() {
  const [templates, setTemplates] = useState<Template[]>(MOCK_TEMPLATES);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('All');

  const [formData, setFormData] = useState<{
    name: string;
    description: string;
    category: string;
    department: string;
    sections: TemplateSection[];
  }>({
    name: '',
    description: '',
    category: 'General',
    department: 'All Departments',
    sections: []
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
        department: template.department,
        sections: [...template.sections]
      });
    } else {
      setEditingTemplate(null);
      setFormData({
        name: '',
        description: '',
        category: 'General',
        department: 'All Departments',
        sections: [
            { id: 'def1', title: 'Agenda', type: 'list', required: true },
            { id: 'def2', title: 'Discussion', type: 'text', required: true },
            { id: 'def3', title: 'Action Items', type: 'checklist', required: true }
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
        lastUpdated: 'Just now'
      } : t));
      toast.success(`Template "${formData.name}" updated successfully`);
    } else {
      const newTemplate: Template = {
        id: Math.random().toString(36).substr(2, 9),
        ...formData,
        category: formData.category as any,
        tags: ['New'],
        lastUpdated: 'Just now'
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

  const addSection = () => {
    setFormData(prev => ({
      ...prev,
      sections: [...prev.sections, { 
        id: Math.random().toString(36).substr(2, 9), 
        title: 'New Section', 
        type: 'text', 
        required: true 
      }]
    }));
  };

  const removeSection = (sectionId: string) => {
    setFormData(prev => ({
      ...prev,
      sections: prev.sections.filter(s => s.id !== sectionId)
    }));
  };

  const updateSection = (sectionId: string, field: keyof TemplateSection, value: any) => {
    setFormData(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === sectionId ? { ...s, [field]: value } : s)
    }));
  };

  const getCategoryColor = (category: string) => {
    switch(category) {
      case 'General': return 'bg-slate-100 text-slate-600 border-slate-200';
      case 'Agile': return 'bg-blue-50 text-blue-600 border-blue-200';
      case 'Sales': return 'bg-emerald-50 text-emerald-600 border-emerald-200';
      case 'HR': return 'bg-purple-50 text-purple-600 border-purple-200';
      case 'Executive': return 'bg-amber-50 text-amber-600 border-amber-200';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-transparent p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Meeting Templates</h2>
          <p className="text-slate-500">Standardize your meeting notes and action items.</p>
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
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-[#0061FF]">
                <Icons.LayoutTemplate size={24} />
            </div>
            <div>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Total Templates</p>
                <h3 className="text-2xl font-bold text-slate-800">{templates.length}</h3>
            </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                <Icons.Zap size={24} />
            </div>
            <div>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Active Departments</p>
                <h3 className="text-2xl font-bold text-slate-800">
                    {new Set(templates.map(t => t.department)).size}
                </h3>
            </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
             <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
                <Icons.CheckSquare size={24} />
            </div>
            <div>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Default Templates</p>
                <h3 className="text-2xl font-bold text-slate-800">
                    {templates.filter(t => t.isDefault).length}
                </h3>
            </div>
        </div>
      </div>

      {/* Search and Filters */}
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
            <option value="Executive">Executive</option>
        </select>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template) => (
          <div key={template.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col h-full group relative overflow-hidden">
            {template.isDefault && (
                <div className="absolute top-0 right-0 bg-blue-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl shadow-sm">
                    DEFAULT
                </div>
            )}
            
            <div className="flex items-start justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  template.category === 'Agile' ? 'bg-blue-50 text-blue-600' :
                  template.category === 'Sales' ? 'bg-emerald-50 text-emerald-600' :
                  template.category === 'Executive' ? 'bg-amber-50 text-amber-600' :
                  'bg-slate-50 text-slate-600'
              }`}>
                <Icons.FileText size={24} />
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => handleOpenModal(template)}
                  className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                  title="Edit Template"
                >
                  <Icons.Settings size={18} />
                </button>
                {!template.isDefault && (
                  <button 
                    onClick={() => handleDeleteTemplate(template.id)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                    title="Delete Template"
                  >
                    <Icons.Trash2 size={18} />
                  </button>
                )}
              </div>
            </div>
            
            <div className="mb-4">
                <h3 className="text-lg font-bold text-slate-800 mb-1">{template.name}</h3>
                <div className="flex flex-wrap gap-2 mb-2">
                    <span className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-md border ${getCategoryColor(template.category)}`}>
                        {template.category}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-md border bg-slate-50 border-slate-200 text-slate-500">
                        {template.department}
                    </span>
                </div>
                <p className="text-sm text-slate-500 line-clamp-2 min-h-[40px]">{template.description}</p>
            </div>
            
            <div className="mt-auto pt-4 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Structure Preview</p>
                <div className="space-y-1.5">
                    {template.sections.slice(0, 3).map((section, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-sm text-slate-600">
                            {section.type === 'checklist' ? <Icons.CheckSquare size={14} className="text-slate-400" /> : 
                             section.type === 'list' ? <Icons.List size={14} className="text-slate-400" /> :
                             <Icons.AlignLeft size={14} className="text-slate-400" />}
                            <span className="truncate">{section.title}</span>
                        </div>
                    ))}
                    {template.sections.length > 3 && (
                        <div className="text-xs text-slate-400 font-medium pl-6">
                            + {template.sections.length - 3} more sections
                        </div>
                    )}
                </div>
                <div className="mt-4 text-xs text-slate-400 text-right">
                    Updated {template.lastUpdated}
                </div>
            </div>
          </div>
        ))}
        
        {/* New Template Placeholder */}
        <button 
            onClick={() => handleOpenModal()}
            className="rounded-2xl border-2 border-dashed border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition-all p-6 flex flex-col items-center justify-center text-slate-400 hover:text-blue-500 min-h-[300px] group"
        >
            <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Icons.Plus size={32} />
            </div>
            <span className="font-bold text-sm">Create New Template</span>
        </button>
      </div>

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
                <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
                    <h3 className="text-lg font-bold text-slate-800">
                        {editingTemplate ? 'Edit Template' : 'Create New Template'}
                    </h3>
                    <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                        <Icons.X size={20} />
                    </button>
                </div>
                
                <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
                    {/* Left Panel: General Info */}
                    <div className="w-full md:w-1/3 bg-slate-50 border-r border-slate-200 p-6 overflow-y-auto">
                        <h4 className="text-sm font-bold text-slate-900 mb-4">General Information</h4>
                        <div className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-500 uppercase">Template Name</label>
                                <input 
                                    required
                                    type="text" 
                                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all"
                                    placeholder="e.g. Daily Standup"
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                />
                            </div>
                            
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-500 uppercase">Description</label>
                                <textarea 
                                    rows={3}
                                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all resize-none"
                                    placeholder="What is this template for?"
                                    value={formData.description}
                                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-500 uppercase">Category</label>
                                <select 
                                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all"
                                    value={formData.category}
                                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                                >
                                    <option value="General">General</option>
                                    <option value="Agile">Agile</option>
                                    <option value="Sales">Sales</option>
                                    <option value="HR">HR</option>
                                    <option value="Executive">Executive</option>
                                </select>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-500 uppercase">Department</label>
                                <select 
                                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all"
                                    value={formData.department}
                                    onChange={(e) => setFormData({...formData, department: e.target.value})}
                                >
                                    <option value="All Departments">All Departments</option>
                                    <option value="Engineering">Engineering</option>
                                    <option value="Product">Product</option>
                                    <option value="Sales">Sales</option>
                                    <option value="Marketing">Marketing</option>
                                    <option value="Executive Leadership">Executive Leadership</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Right Panel: Structure Builder */}
                    <div className="flex-1 p-6 overflow-y-auto bg-white">
                        <div className="flex items-center justify-between mb-4">
                            <h4 className="text-sm font-bold text-slate-900">Structure & Sections</h4>
                            <button 
                                type="button"
                                onClick={addSection}
                                className="text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100 hover:border-blue-200 transition-all flex items-center gap-1"
                            >
                                <Icons.Plus size={14} /> Add Section
                            </button>
                        </div>

                        <div className="space-y-3">
                            {formData.sections.map((section, index) => (
                                <div key={section.id} className="flex gap-3 items-start p-3 rounded-xl border border-slate-200 bg-slate-50 group hover:border-blue-200 hover:bg-white transition-all">
                                    <div className="mt-2.5 text-slate-400 cursor-grab active:cursor-grabbing">
                                        <Icons.Move size={14} />
                                    </div>
                                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-bold text-slate-400 uppercase">Section Title</label>
                                            <input 
                                                type="text"
                                                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
                                                value={section.title}
                                                onChange={(e) => updateSection(section.id, 'title', e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-bold text-slate-400 uppercase">Content Type</label>
                                            <select 
                                                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
                                                value={section.type}
                                                onChange={(e) => updateSection(section.id, 'type', e.target.value)}
                                            >
                                                <option value="text">Paragraph Text</option>
                                                <option value="list">Bulleted List</option>
                                                <option value="checklist">Checkbox List</option>
                                                <option value="table">Table</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-2 mt-1">
                                        <button 
                                            onClick={() => removeSection(section.id)}
                                            className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                                            title="Remove Section"
                                        >
                                            <Icons.Trash2 size={16} />
                                        </button>
                                        <button 
                                            onClick={() => updateSection(section.id, 'required', !section.required)}
                                            className={`p-1.5 rounded-lg transition-colors ${section.required ? 'text-blue-600 bg-blue-50' : 'text-slate-300 hover:text-slate-500'}`}
                                            title={section.required ? "Required Section" : "Optional Section"}
                                        >
                                            <Icons.AlertCircle size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}

                            {formData.sections.length === 0 && (
                                <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-xl text-slate-400">
                                    <p className="text-sm font-medium">No sections added yet.</p>
                                    <p className="text-xs mt-1">Add sections to define your template structure.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="px-6 py-4 border-t border-slate-100 flex gap-3 bg-slate-50 flex-shrink-0 justify-end">
                    <button 
                        type="button" 
                        onClick={() => setIsModalOpen(false)}
                        className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-all"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleSaveTemplate}
                        type="button"
                        className="px-6 py-2.5 bg-[#0061FF] text-white font-bold rounded-xl hover:bg-blue-600 shadow-lg shadow-[#0061FF]/15 transition-all"
                    >
                        {editingTemplate ? 'Save Changes' : 'Create Template'}
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}
