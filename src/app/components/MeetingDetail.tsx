import React, { useState, useEffect } from 'react';
import { Icons } from './Icons';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { meetings, type MeetingStatus } from '../data/mockData';
import { CATEGORY_BADGE, CATEGORY_DOT, STATUS_CONFIG } from './MeetingCard';
import { format } from 'date-fns';
import { ShareModal } from './ShareModal';
import { EditSummaryModal } from './EditSummaryModal';
import { PersonTodosModal } from './PersonTodosModal';
import { toast } from 'sonner';
import mindmapImage from '../../imports/image-2.png';

// Meeting categories seen so far; typed categories are added for the session
const knownCategories: string[] = Array.from(
  new Set(meetings.map((m) => m.projectTitle).filter(Boolean))
);

/** What a just-finished recording produced, shown on its meeting page. */
export interface RecordingInfo {
  title?: string;
  seconds: number;
  /** Where it was recorded, e.g. "Browser" or the device name */
  source: string;
  date: Date;
}

interface MeetingDetailProps {
  onBack: () => void;
  meetingId: string | null;
  showTranscript?: boolean;
  onEndLiveMeeting?: () => void;
  onRecordingProcessed?: (recording?: RecordingInfo) => void;
  /** Details for meetingId "recorded" */
  recording?: RecordingInfo | null;
}

type MobileTab = 'summary' | 'transcript' | 'mom' | 'mindmap' | 'actions' | 'files';

const PLAYBACK_RATES = [1, 1.5, 2];

// "1h 15m" / "45 min" / "2h" -> seconds
function parseDuration(text: string): number {
  const h = /(\d+)\s*h/.exec(text);
  const m = /(\d+)\s*m/.exec(text);
  return (h ? +h[1] * 3600 : 0) + (m ? +m[1] * 60 : 0);
}

function formatClock(totalSeconds: number) {
  const s = Math.floor(totalSeconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = (s % 60).toString().padStart(2, '0');
  return h ? `${h}:${m.toString().padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

interface Todo {
  id: string;
  text: string;
  done: boolean;
  dueDate: string;
}

interface PersonTask {
  id: string;
  personName: string;
  status: 'Assigned' | 'Todo' | 'Done' | 'Report' | 'Idea';
  todos: Todo[];
}

const DEFAULT_PERSON_TASKS: PersonTask[] = [
  {
    id: '1',
    personName: 'Sarah Chen',
    status: 'Todo',
    todos: [
      { id: '1-1', text: 'Update roadmap to reflect Mobile App as P0', done: false, dueDate: '2026-03-17T10:00' },
      { id: '1-2', text: 'Review mobile app requirements', done: false, dueDate: '2026-03-18T14:00' },
      { id: '1-3', text: 'Schedule design review meeting', done: true, dueDate: '2026-03-16T09:00' },
    ],
  },
  {
    id: '2',
    personName: 'Mike Ross',
    status: 'Assigned',
    todos: [
      { id: '2-1', text: 'Notify engineering team about priority shift', done: false, dueDate: '2026-03-17T11:00' },
      { id: '2-2', text: 'Prepare technical spec document', done: false, dueDate: '2026-03-19T16:00' },
    ],
  },
  {
    id: '3',
    personName: 'Alex (You)',
    status: 'Report',
    todos: [
      { id: '3-1', text: 'Draft communication for TechCorp renewal', done: false, dueDate: '2026-03-20T15:00' },
      { id: '3-2', text: 'Analyze user feedback survey', done: true, dueDate: '2026-03-16T13:00' },
    ],
  },
];

export function MeetingDetail({ onBack, meetingId, showTranscript = true, onEndLiveMeeting, onRecordingProcessed, recording }: MeetingDetailProps) {
  // Phone layout: tab + simulated audio player state
  const [mobileTab, setMobileTab] = useState<MobileTab>('summary');
  const [isPlaying, setIsPlaying] = useState(false);
  const [playhead, setPlayhead] = useState(0);
  const [rateIndex, setRateIndex] = useState(0);
  const isLive = meetingId === 'live';
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [processStep, setProcessStep] = useState(0);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const [isEditSummaryOpen, setIsEditSummaryOpen] = useState(false);
  const [isPersonTodosOpen, setIsPersonTodosOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<PersonTask | null>(null);
  const [activeTranscriptTab, setActiveTranscriptTab] = useState<'transcript' | 'summary' | 'mom' | 'translation'>('summary');
  const [aiSummary, setAiSummary] = useState(
    'The team decided to prioritize the Mobile App Integration as P0 for Q4 to secure the TechCorp renewal. Consequently, advanced reporting features will be postponed to Q1 2024.'
  );

  const isRecorded = meetingId === 'recorded';
  const [personTasks, setPersonTasks] = useState<PersonTask[]>(
    meetingId === 'recorded' ? [] : DEFAULT_PERSON_TASKS
  );

  // Freshly recorded meetings start with an empty action-item list.
  useEffect(() => {
    setPersonTasks(meetingId === 'recorded' ? [] : DEFAULT_PERSON_TASKS);
  }, [meetingId]);
  
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      setUploadedFiles(prev => [...prev, ...Array.from(files)]);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleViewPersonTodos = (person: PersonTask) => {
    setSelectedPerson(person);
    setIsPersonTodosOpen(true);
  };

  const handleSavePersonTodos = (todos: Todo[]) => {
    if (selectedPerson) {
      setPersonTasks(personTasks.map(p => 
        p.id === selectedPerson.id ? { ...p, todos } : p
      ));
    }
  };

  // Reset transient state whenever a different meeting is opened.
  // (Must run for non-live meetings too, otherwise the processing card
  // would stay stuck after handing off to the finished meeting.)
  useEffect(() => {
    setProcessing(false);
    setProcessStep(0);
    if (isLive) {
      setElapsed(0);
      setIsPaused(false);
    }
  }, [isLive, meetingId]);

  useEffect(() => {
    if (!isLive || isPaused || processing) return;
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [isLive, isPaused, processing]);

  const formatElapsed = (s: number) => {
    const h = Math.floor(s / 3600).toString().padStart(2, '0');
    const m = Math.floor((s % 3600) / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${h}:${m}:${sec}`;
  };

  const PROCESS_STEPS = [
    { label: 'Saving recording', icon: Icons.Mic },
    { label: 'Generating transcript', icon: Icons.FileText },
    { label: 'Generating summary', icon: Icons.Sparkles },
    { label: 'Extracting action items', icon: Icons.List },
  ];

  const handleStopLive = () => {
    setProcessing(true);
    setProcessStep(0);
  };

  // Drive the staged processing screen, then hand off to the finished meeting
  useEffect(() => {
    if (!processing) return;
    if (processStep >= PROCESS_STEPS.length) {
      const done = setTimeout(() => {
        onRecordingProcessed
          ? onRecordingProcessed({ seconds: elapsed, source: 'Browser', date: new Date() })
          : onEndLiveMeeting
          ? onEndLiveMeeting()
          : onBack();
      }, 800);
      return () => clearTimeout(done);
    }
    const t = setTimeout(() => setProcessStep((s) => s + 1), 1100);
    return () => clearTimeout(t);
  }, [processing, processStep]);

  const liveMeeting = {
    id: 'live',
    projectTitle: '',
    meetingTitle: 'Recording',
    date: new Date(),
    duration: 'Ongoing',
    participants: ['Alex (You)'],
  };

  const recordedDate = recording?.date ?? new Date();
  const recordedMeeting = {
    id: 'recorded',
    title: recording?.title || `Recording ${format(recordedDate, 'dd/MM/yyyy, HH:mm')}`,
    projectTitle: '',
    date: recordedDate,
    duration: recording?.seconds ? formatElapsed(recording.seconds) : '—',
    participants: ['Alex (You)'],
  };

  const meeting = meetingId === 'live'
    ? liveMeeting
    : meetingId === 'recorded'
    ? recordedMeeting
    : (meetings.find(m => m.id === meetingId) || meetings[0]);

  const isRecordedMeeting = meetingId === 'recorded';
  const meetingStatus: string = (meeting as any).status ?? 'completed';
  const audioSeconds = Math.max(
    isRecordedMeeting ? recording?.seconds ?? 0 : parseDuration(String(meeting.duration)),
    1
  );
  const recordingSource = isRecordedMeeting ? recording?.source ?? 'Browser' : 'Online meeting';

  // Fresh player for every meeting
  useEffect(() => {
    setMobileTab('summary');
    setIsPlaying(false);
    setPlayhead(0);
    setRateIndex(0);
  }, [meetingId]);

  // Simulated playback (no real audio file in this prototype)
  useEffect(() => {
    if (!isPlaying) return;
    const rate = PLAYBACK_RATES[rateIndex];
    const id = window.setInterval(() => {
      setPlayhead((p) => {
        const next = p + 0.25 * rate;
        if (next >= audioSeconds) {
          setIsPlaying(false);
          return audioSeconds;
        }
        return next;
      });
    }, 250);
    return () => window.clearInterval(id);
  }, [isPlaying, rateIndex, audioSeconds]);

  const togglePlay = () => {
    if (!isPlaying && playhead >= audioSeconds) setPlayhead(0);
    setIsPlaying((p) => !p);
  };

  const seek = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    setPlayhead(ratio * audioSeconds);
  };

  const defaultTitle = meeting.title || meeting.meetingTitle || '';
  const defaultProject = meeting.projectTitle || '';
  const [meetingTitle, setMeetingTitle] = useState(defaultTitle);
  const [projectTitle, setProjectTitle] = useState(defaultProject);
  const [isEditingProject, setIsEditingProject] = useState(false);

  // Categories already used, plus any typed in this session
  const [categoryOptions, setCategoryOptions] = useState<string[]>(() => [...knownCategories]);
  const [categoryDraft, setCategoryDraft] = useState('');

  // Reset the title/project whenever a different meeting is opened
  useEffect(() => {
    setMeetingTitle(defaultTitle);
    setProjectTitle(defaultProject);
    setIsEditingTitle(false);
    setIsEditingProject(false);
  }, [meetingId, defaultTitle, defaultProject]);

  const startEditTitle = () => {
    setTitleDraft(meetingTitle);
    setCategoryDraft(projectTitle);
    setIsEditingTitle(true);
  };

  // Phone edit form: saves the title and the category together
  const saveDetails = () => {
    const title = titleDraft.trim();
    if (title) setMeetingTitle(title);
    const category = categoryDraft.trim().replace(/\s+/g, ' ');
    // Reuse the existing spelling when the typed name only differs in case
    const existing = categoryOptions.find((c) => c.toLowerCase() === category.toLowerCase());
    if (category && !existing) {
      knownCategories.push(category);
      setCategoryOptions([...knownCategories]);
    }
    setProjectTitle(existing ?? category);
    setIsEditingTitle(false);
  };

  const saveTitle = () => {
    const trimmed = titleDraft.trim();
    if (trimmed) setMeetingTitle(trimmed);
    setIsEditingTitle(false);
  };

  const anyOwner = (meeting as any).owner as string | undefined;

  const participants = {
    me: {
      name: 'Alex (You)',
      avatar: 'https://images.unsplash.com/photo-1758518731296-20e24e58846f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzbWlsaW5nJTIwbWFuJTIwaW4lMjBzdWl0JTIwb2ZmaWNlfGVufDF8fHx8MTc2ODk3MDM5MHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    sarah: {
      name: 'Sarah Chen',
      avatar: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMHdvbWFuJTIwaGVhZHNob3R8ZW58MXx8fHwxNzY4ODkzODQ2fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    mike: {
      name: 'Mike Ross',
      avatar: 'https://images.unsplash.com/photo-1672685667592-0392f458f46f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdCUyMGhlYWRzaG90fGVufDF8fHx8MTc2ODg4NDU2OXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    }
  };

  // Mock live transcript data
  const liveTranscript = [
     { id: 1, speaker: 'me', time: format(new Date(), 'h:mm a'), text: "Recording started. Waiting for other participants to join..." }
  ];

  const transcriptData = meetingId === 'live' ? liveTranscript : [
    { id: 1, speaker: 'sarah', time: '10:02 AM', text: "Thanks for joining everyone. The main goal today is to finalize the Q4 product roadmap. Alex, did you get a chance to review the user feedback?" },
    { id: 2, speaker: 'me', time: '10:03 AM', text: "Yes, I went through the survey results. The top request is definitely the mobile app integration. About 65% of enterprise users mentioned it." },
    { id: 3, speaker: 'mike', time: '10:03 AM', text: "That aligns with what sales is hearing too. If we don't have mobile ready by January, we might risk the contract renewal with TechCorp." },
    { id: 4, speaker: 'sarah', time: '10:04 AM', text: "Okay, that's critical then. Let's bump mobile integration to P0. What does that mean for the analytics dashboard revamp?" },
    { id: 5, speaker: 'me', time: '10:05 AM', text: "We might need to push the advanced reporting features to Q1. I can keep the basic chart updates, but the predictive model will have to wait." },
    { id: 6, speaker: 'mike', time: '10:06 AM', text: "I think that's a fair trade-off. The mobile app is a dealbreaker. Advanced reporting is a nice-to-have right now." },
  ];

  // Mock Translated Data (Indonesian)
  const transcriptDataID = meetingId === 'live' ? liveTranscript : [
    { id: 1, speaker: 'sarah', time: '10:02 AM', text: "Terima kasih sudah bergabung semuanya. Tujuan utama hari ini adalah memfinalisasi roadmap produk Q4. Alex, apakah kamu sempat meninjau umpan balik pengguna?" },
    { id: 2, speaker: 'me', time: '10:03 AM', text: "Ya, saya sudah melihat hasil surveinya. Permintaan teratas jelas adalah integrasi aplikasi seluler. Sekitar 65% pengguna perusahaan menyebutkannya." },
    { id: 3, speaker: 'mike', time: '10:03 AM', text: "Itu sejalan dengan apa yang didengar tim penjualan. Jika kita tidak memiliki aplikasi seluler siap pada Januari, kita berisiko kehilangan perpanjangan kontrak dengan TechCorp." },
    { id: 4, speaker: 'sarah', time: '10:04 AM', text: "Oke, itu sangat kritis kalau begitu. Mari kita naikkan prioritas integrasi seluler ke P0. Apa artinya ini bagi perombakan dasbor analitik?" },
    { id: 5, speaker: 'me', time: '10:05 AM', text: "Kita mungkin perlu menunda fitur pelaporan lanjutan ke Q1. Saya bisa mempertahankan pembaruan grafik dasar, tetapi model prediktif harus menunggu." },
    { id: 6, speaker: 'mike', time: '10:06 AM', text: "Saya pikir itu pertukaran yang adil. Aplikasi seluler adalah penentu kesepakatan. Pelaporan lanjutan hanyalah pelengkap saat ini." },
  ];

  const currentTranscript = activeTranscriptTab === 'translation' ? transcriptDataID : transcriptData;

  const momItems = [
    'Prioritize Mobile App Integration as P0 for Q4 to secure the TechCorp renewal.',
    'Postpone advanced reporting features (predictive model) to Q1 2024.',
    'Keep basic chart updates within the current analytics scope.',
    'Sync with sales on the TechCorp renewal timeline before January.',
  ];

  // Get status badge color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Assigned': return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'Todo': return 'bg-yellow-50 text-yellow-700 border-yellow-100';
      case 'Done': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'Report': return 'bg-purple-50 text-purple-700 border-purple-100';
      case 'Idea': return 'bg-orange-50 text-orange-700 border-orange-100';
      default: return 'bg-gray-50 text-gray-700 border-gray-100';
    }
  };

  const renderActionItems = () => (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-[#1e3a8a] flex items-center gap-2 text-lg">
          <Icons.List className="text-[#0061FF]" size={24} />
          Action Items
        </h3>
      </div>
      <div className="space-y-3">
        {personTasks.length === 0 && (
          <div className="flex flex-col items-center text-center px-4 py-8 border border-dashed border-slate-200 rounded-xl bg-slate-50/60">
            <div className="w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-300 mb-3 shadow-sm">
              <Icons.ListChecks size={22} />
            </div>
            <p className="text-sm font-bold text-slate-600">No action items yet</p>
            <p className="text-xs text-slate-400 mt-1 max-w-[15rem]">
              Assign follow-ups from this meeting to keep everyone on track.
            </p>
          </div>
        )}
        {personTasks.map((person) => {
          const completedCount = person.todos.filter(t => t.done).length;
          const totalCount = person.todos.length;

          return (
            <div
              key={person.id}
              className="p-4 border rounded-xl transition-all bg-white border-gray-100 hover:border-[#60a5fa] hover:bg-slate-50 group/item shadow-sm"
            >
              <div className="flex items-center justify-between mb-3">
                <p className="font-bold text-[#1e3a8a] text-base">
                  {person.personName}
                </p>
                <span className="text-xs px-2.5 py-1 rounded-md font-semibold bg-purple-50 text-purple-600 border border-purple-100">
                  Assigned
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Icons.Clock size={14} />
                  <span>{completedCount} of {totalCount} tasks completed</span>
                </div>

                <button
                  onClick={() => handleViewPersonTodos(person)}
                  className="flex items-center gap-1.5 text-xs font-bold text-[#0061FF] hover:text-blue-600 px-3 py-1.5 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Icons.Eye size={14} />
                  View
                </button>
              </div>
            </div>
          );
        })}

        {/* Add Action Item */}
        <button
          onClick={() => toast.success('Action item added')}
          className="w-full flex items-center justify-center gap-2 p-3 border-2 border-dashed border-[#bfdbfe] rounded-xl text-sm font-bold text-[#0061FF] hover:border-[#60a5fa] hover:bg-[#eff6ff] transition-all"
        >
          <Icons.Plus size={16} />
          Add Action Item
        </button>
      </div>
    </div>
  );

  const renderUploads = (inputId: string, bordered = true) => (
    <div className={bordered ? 'pt-6 border-t border-gray-100' : undefined}>
      <h3 className="font-bold text-[#1e3a8a] mb-4 text-lg">Upload Files</h3>
  
      {/* File Upload Form */}
      <div className="mb-4">
        <label 
          htmlFor={inputId} 
          className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed border-[#bfdbfe] rounded-xl hover:border-[#60a5fa] hover:bg-[#eff6ff] transition-all cursor-pointer group"
        >
          <div className="flex flex-col items-center">
            <Icons.Upload size={32} className="text-[#1e40af] mb-2 group-hover:text-[#0061FF] transition-colors" />
            <span className="text-sm font-bold text-[#1e40af] mb-1 group-hover:text-[#0061FF] transition-colors">
              Click to upload files
            </span>
            <span className="text-xs text-gray-400">
              PDF, DOC, DOCX, XLS, XLSX (Max 10MB)
            </span>
          </div>
          <input 
            id={inputId} 
            type="file" 
            multiple 
            className="hidden"
            onChange={handleFileUpload}
            accept=".pdf,.doc,.docx,.xls,.xlsx"
          />
        </label>
      </div>

      {/* Uploaded Files List */}
      {uploadedFiles.length > 0 && (
        <div className="space-y-2">
          {uploadedFiles.map((file, index) => (
            <div 
              key={index} 
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100 hover:border-[#bfdbfe] transition-colors"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <Icons.FileText size={18} className="text-[#0061FF] shrink-0" />
                <span className="text-sm font-medium text-gray-700 truncate">{file.name}</span>
                <span className="text-xs text-gray-400 shrink-0">
                  {(file.size / 1024).toFixed(1)} KB
                </span>
              </div>
              <button
                onClick={() => removeFile(index)}
                className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0"
              >
                <Icons.X size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderLiveNotice = (title: string, desc: string) => (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-2xl border border-dashed border-blue-200 p-10 sm:p-14 text-center shadow-sm">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-blue-50 flex items-center justify-center text-[#0061FF] mb-5">
          <Icons.Sparkles size={28} />
        </div>
        <h3 className="text-lg font-bold text-slate-800 mb-2">{title}</h3>
        <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">{desc}</p>
        <div className="flex items-center justify-center gap-1.5">
          <div className="w-2 h-2 bg-[#0061FF]/60 rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-[#0061FF]/60 rounded-full animate-bounce delay-150"></div>
          <div className="w-2 h-2 bg-[#0061FF]/60 rounded-full animate-bounce delay-300"></div>
        </div>
      </div>
    </div>
  );

  const renderProcessingCard = () => (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0061FF] to-[#3B82F6] flex items-center justify-center text-white shadow-lg shadow-[#0061FF]/15 shrink-0">
            <Icons.Sparkles size={24} />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {processStep >= PROCESS_STEPS.length ? 'All done!' : 'Processing your recording'}
            </h3>
            <p className="text-sm text-slate-500">
              {processStep >= PROCESS_STEPS.length
                ? 'Opening your meeting notes…'
                : 'This only takes a moment. Hang tight.'}
            </p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden mb-6">
          <div
            className="h-full bg-gradient-to-r from-[#0061FF] to-[#3B82F6] rounded-full transition-all duration-500 ease-out"
            style={{ width: `${Math.min(processStep, PROCESS_STEPS.length) / PROCESS_STEPS.length * 100}%` }}
          ></div>
        </div>

        {/* Steps */}
        <div className="space-y-3">
          {PROCESS_STEPS.map((step, i) => {
            const state = i < processStep ? 'done' : i === processStep ? 'active' : 'pending';
            const StepIcon = step.icon;
            return (
              <div key={step.label} className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    state === 'done'
                      ? 'bg-emerald-50 text-emerald-600'
                      : state === 'active'
                      ? 'bg-blue-50 text-[#0061FF]'
                      : 'bg-slate-50 text-slate-300'
                  }`}
                >
                  {state === 'done' ? (
                    <Icons.Check size={18} />
                  ) : state === 'active' ? (
                    <div className="w-4 h-4 border-2 border-[#0061FF]/30 border-t-[#0061FF] rounded-full animate-spin"></div>
                  ) : (
                    <StepIcon size={18} />
                  )}
                </div>
                <span
                  className={`text-sm font-semibold transition-colors ${
                    state === 'pending' ? 'text-slate-400' : 'text-slate-700'
                  }`}
                >
                  {step.label}
                </span>
                {state === 'done' && (
                  <span className="ml-auto text-xs font-bold text-emerald-500">Done</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  // Phone layout, modelled on the Minutex mobile app
  const renderMobile = () => {
    const statusCfg = STATUS_CONFIG[meetingStatus as MeetingStatus] ?? STATUS_CONFIG.completed;
    const StatusIcon = statusCfg.Icon;
        const meetingOwner: string | undefined = (meeting as { owner?: string }).owner;
    const progress = audioSeconds ? (playhead / audioSeconds) * 100 : 0;
    const mobileTabs: { id: MobileTab; label: string; count?: number }[] = [
      { id: 'summary', label: 'Summary' },
      { id: 'transcript', label: 'Transcript', count: transcriptData.length },
      { id: 'mom', label: 'MoM' },
      { id: 'mindmap', label: 'Mind Map' },
      { id: 'actions', label: 'Actions', count: personTasks.length },
      { id: 'files', label: 'Files', count: uploadedFiles.length },
    ];

    return (
      <div className="lg:hidden flex-1 min-w-0 flex flex-col min-h-0 bg-transparent">
        {/* Top bar */}
        <div className="shrink-0 flex items-center gap-1 px-2 py-2.5">
          <button onClick={onBack} aria-label="Back" className="p-2.5 rounded-xl text-slate-700 hover:bg-slate-100">
            <Icons.ArrowLeft size={22} />
          </button>
          <h1 className="flex-1 text-center text-lg font-bold text-slate-900 pl-16">Meeting</h1>
          <button onClick={startEditTitle} aria-label="Edit title" className="p-2.5 rounded-xl text-slate-700 hover:bg-slate-100">
            <Icons.Edit size={20} />
          </button>
          <button
            onClick={() => toast.success('Exporting meeting notes…')}
            aria-label="Download notes"
            className="p-2.5 rounded-xl text-slate-700 hover:bg-slate-100"
          >
            <Icons.Download size={20} />
          </button>
          <button onClick={() => setIsShareModalOpen(true)} aria-label="Share" className="p-2.5 rounded-xl text-slate-700 hover:bg-slate-100">
            <Icons.Share2 size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pt-4 pb-8 space-y-4">
          {/* Overview: same details as the meeting card, without a card */}
          <section className="px-1 pt-1 pb-2">
            {isEditingTitle ? (
              <form
                onSubmit={(e) => { e.preventDefault(); saveDetails(); }}
                onKeyDown={(e) => { if (e.key === 'Escape') setIsEditingTitle(false); }}
                className="mb-1"
              >
                <label htmlFor="meeting-category" className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Category
                </label>
                <input
                  id="meeting-category"
                  value={categoryDraft}
                  onChange={(e) => setCategoryDraft(e.target.value)}
                  placeholder="Type a category or pick one below"
                  autoComplete="off"
                  className="w-full px-3 py-2.5 text-sm font-medium text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100"
                />
                {(() => {
                  const query = categoryDraft.trim().toLowerCase();
                  const matches = categoryOptions.filter((c) => c.toLowerCase().includes(query));
                  const isNew = query && !categoryOptions.some((c) => c.toLowerCase() === query);
                  return (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {isNew && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border border-dashed border-blue-200 text-[#0061FF]">
                          <Icons.Plus size={12} />
                          New: {categoryDraft.trim()}
                        </span>
                      )}
                      {(query ? matches : categoryOptions).map((option) => {
                        const isSelected = option.toLowerCase() === query;
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => setCategoryDraft(option)}
                            aria-pressed={isSelected}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border transition-colors ${
                              isSelected ? CATEGORY_BADGE : 'bg-white text-slate-500 border-slate-200'
                            }`}
                          >
                            {isSelected ? <Icons.Check size={12} /> : <span className={`w-1.5 h-1.5 rounded-full ${CATEGORY_DOT}`} />}
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  );
                })()}

                <label htmlFor="meeting-title" className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-4 mb-1.5">
                  Title
                </label>
                <input
                  id="meeting-title"
                  autoFocus
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  aria-label="Meeting title"
                  className="w-full px-3 py-2.5 text-lg font-bold text-slate-900 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100"
                />

                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditingTitle(false)}
                    className="flex-1 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-600"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="flex-1 py-2.5 rounded-xl bg-[#0061FF] text-white text-sm font-bold">
                    Save
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-1.5 mb-2">
                  {isRecordedMeeting && (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-bold border bg-red-50 text-red-600 border-red-100">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                      Recording
                    </span>
                  )}
                  {projectTitle ? (
                    <button
                      onClick={startEditTitle}
                      aria-label={`Category: ${projectTitle}. Edit`}
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-bold border ${CATEGORY_BADGE}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${CATEGORY_DOT}`} />
                      {projectTitle}
                    </button>
                  ) : (
                    <button
                      onClick={startEditTitle}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border border-dashed border-slate-300 text-slate-400"
                    >
                      <Icons.Plus size={11} />
                      Add category
                    </button>
                  )}
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border ${statusCfg.className}`}
                  >
                    <StatusIcon size={11} className={statusCfg.pulse ? 'animate-pulse' : ''} />
                    {statusCfg.label}
                  </span>
                </div>
                <h2 className="text-2xl font-bold text-slate-900 leading-snug">{meetingTitle}</h2>
              </>
            )}

            {/* Date, time, duration and owner */}
            <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400 font-medium whitespace-nowrap min-w-0">
              <Icons.Calendar size={12} className="text-slate-300 shrink-0" />
              <span>{format(meeting.date, 'MMM d, yyyy')}</span>
              <span className="text-slate-300">•</span>
              <span>{format(meeting.date, 'h:mm a')}</span>
              <span className="text-slate-300">•</span>
              <span>{meeting.duration}</span>
              {meetingOwner && (
                <>
                  <span className="text-slate-300">•</span>
                  <span className="truncate min-w-0">{meetingOwner}</span>
                </>
              )}
            </div>

            {/* Participants and where the audio came from */}
            <div className="mt-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <div className="flex -space-x-2">
                  {meeting.participants.slice(0, 4).map((p: string, i: number) => (
                    <div
                      key={i}
                      title={p}
                      className="w-7 h-7 rounded-full bg-slate-200 border-2 border-white flex items-center justify-center text-[10px] font-bold text-slate-600"
                    >
                      {p.charAt(0)}
                    </div>
                  ))}
                  {meeting.participants.length > 4 && (
                    <div className="w-7 h-7 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-slate-500">
                      +{meeting.participants.length - 4}
                    </div>
                  )}
                </div>
                <span className="text-xs text-slate-400 font-medium truncate">
                  {meeting.participants.length} participant{meeting.participants.length === 1 ? '' : 's'}
                </span>
              </div>
              <span className="shrink-0 inline-flex items-center gap-1 text-xs font-medium text-slate-400">
                {isRecordedMeeting ? <Icons.Mic size={12} /> : <Icons.Video size={12} />}
                {recordingSource}
              </span>
            </div>
          </section>

          {/* Recording player */}
          <section className="rounded-3xl bg-white p-4 shadow-[0_2px_10px_rgb(0,0,0,0.02)]">
            <div className="flex items-center gap-3 mb-3">
              <span className="w-9 h-9 rounded-full bg-blue-50 text-[#0061FF] flex items-center justify-center">
                <Icons.Mic size={18} />
              </span>
              <h3 className="text-base font-bold text-slate-800">Meeting Recording</h3>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause recording' : 'Play recording'}
                className="w-12 h-12 shrink-0 rounded-full bg-[#0061FF] text-white flex items-center justify-center shadow-lg shadow-[#0061FF]/15 active:scale-95 transition-transform"
              >
                {isPlaying ? <Icons.Pause size={20} fill="currentColor" /> : <Icons.Play size={20} fill="currentColor" className="ml-0.5" />}
              </button>
              <div className="flex-1 min-w-0">
                <div
                  role="slider"
                  aria-label="Playback position"
                  aria-valuemin={0}
                  aria-valuemax={Math.round(audioSeconds)}
                  aria-valuenow={Math.round(playhead)}
                  onPointerDown={seek}
                  className="py-2 cursor-pointer"
                >
                  <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full bg-[#0061FF] rounded-full" style={{ width: `${progress}%` }} />
                  </div>
                </div>
                <div className="flex justify-between text-xs text-slate-500 tabular-nums">
                  <span>{formatClock(playhead)}</span>
                  <span>{formatClock(audioSeconds)}</span>
                </div>
              </div>
              <button
                onClick={() => setRateIndex((i) => (i + 1) % PLAYBACK_RATES.length)}
                aria-label="Playback speed"
                className="shrink-0 w-11 h-11 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-700"
              >
                {PLAYBACK_RATES[rateIndex]}x
              </button>
              <button
                onClick={() => toast.success('Downloading recording…')}
                aria-label="Download recording"
                className="shrink-0 w-11 h-11 rounded-xl border border-slate-200 bg-white text-slate-700 flex items-center justify-center"
              >
                <Icons.Download size={18} />
              </button>
            </div>
          </section>

          {/* Tabs (scroll sideways on narrow screens) */}
          <div role="tablist" className="flex items-center rounded-full bg-white p-1.5 overflow-x-auto shadow-[0_2px_10px_rgb(0,0,0,0.02)]">
            {mobileTabs.map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={mobileTab === tab.id}
                onClick={(e) => {
                  setMobileTab(tab.id);
                  // Keep the chosen tab fully visible in the scrolling bar
                  e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
                }}
                className={`shrink-0 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
                  mobileTab === tab.id ? 'bg-[#0061FF] text-white shadow-md shadow-[#0061FF]/15' : 'text-slate-600'
                }`}
              >
                {tab.label}
                {!!tab.count && (
                  <span
                    className={`min-w-5 h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                      mobileTab === tab.id ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <section className="rounded-3xl bg-white p-5 text-slate-700 leading-relaxed shadow-[0_2px_10px_rgb(0,0,0,0.02)]">
            {mobileTab === 'summary' && (
              <>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <h3 className="text-xl font-bold text-slate-900">AI Summary</h3>
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#0061FF]">
                    <button onClick={() => setIsEditSummaryOpen(true)}>Edit</button>
                    <span className="w-1 h-1 rounded-full bg-slate-300" />
                    <button onClick={() => toast.success('Regenerating summary…')}>Regenerate</button>
                  </div>
                </div>
                <h4 className="text-lg font-bold text-slate-900 mb-4">MINUTES OF MEETING</h4>
                <h5 className="font-bold text-slate-900 mb-2">Meeting Information</h5>
                <ul className="space-y-1.5 mb-6 list-disc pl-5 marker:text-slate-400">
                  <li><span className="font-bold text-slate-900">Date</span>: {format(meeting.date, 'd MMMM yyyy')}</li>
                  <li><span className="font-bold text-slate-900">Participants</span>: {meeting.participants.join(', ')}</li>
                  <li><span className="font-bold text-slate-900">Duration</span>: {meeting.duration}</li>
                </ul>
                <h5 className="font-bold text-slate-900 mb-2">Meeting Summary</h5>
                <p className="mb-6">{aiSummary}</p>
                <h5 className="font-bold text-slate-900 mb-2">Key Points</h5>
                <ol className="space-y-2 list-decimal pl-5 marker:font-semibold marker:text-slate-400">
                  {momItems.map((item, i) => (
                    <li key={i} className="pl-1">{item}</li>
                  ))}
                </ol>
              </>
            )}

            {mobileTab === 'transcript' && (
              <div className="space-y-5">
                {transcriptData.map((entry) => {
                  const person = participants[entry.speaker as keyof typeof participants];
                  return (
                    <div key={entry.id} className="flex gap-3">
                      <ImageWithFallback
                        src={person.avatar}
                        alt={person.name}
                        className="w-9 h-9 shrink-0 rounded-full object-cover border border-slate-200"
                      />
                      <div className="min-w-0">
                        <p className="text-sm">
                          <span className="font-bold text-slate-900">{person.name}</span>
                          <span className="ml-2 text-xs text-slate-400">{entry.time}</span>
                        </p>
                        <p className="mt-1 text-[15px]">{entry.text}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {mobileTab === 'mom' && (
              <>
                <h3 className="text-xl font-bold text-slate-900 mb-4">Minutes of Meeting</h3>
                <div className="space-y-3">
                  {momItems.map((item, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#0061FF] shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {mobileTab === 'mindmap' && (
              <>
                <h3 className="text-xl font-bold text-slate-900 mb-4">Mind Map</h3>
                <img src={mindmapImage} alt="Meeting mind map" className="w-full rounded-2xl border border-slate-100" />
              </>
            )}

            {mobileTab === 'actions' && renderActionItems()}

            {mobileTab === 'files' && renderUploads('file-upload-mobile', false)}
          </section>
        </div>
      </div>
    );
  };

  return (
    <>
      <ShareModal 
      isOpen={isShareModalOpen} 
      onClose={() => setIsShareModalOpen(false)} 
    />

    <EditSummaryModal
      isOpen={isEditSummaryOpen}
      onClose={() => setIsEditSummaryOpen(false)}
      currentSummary={aiSummary}
      onSave={setAiSummary}
    />

    {selectedPerson && (
      <PersonTodosModal
        isOpen={isPersonTodosOpen}
        onClose={() => setIsPersonTodosOpen(false)}
        personName={selectedPerson.personName}
        todos={selectedPerson.todos}
        onSave={handleSavePersonTodos}
      />
    )}

    {!isLive && renderMobile()}

    <div className={`relative flex-1 flex-col h-full overflow-hidden bg-white ${isLive ? 'flex' : 'hidden lg:flex'}`}>
      {/* Header */}
      <div className="border-b border-gray-100 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white shrink-0">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors shrink-0">
            <Icons.ArrowLeft size={20} />
          </button>
          <div className="min-w-0">
            {/* Title (editable) */}
            {isEditingTitle ? (
              <div className="flex items-center gap-2">
                <input
                  autoFocus
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  onBlur={saveTitle}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveTitle();
                    if (e.key === 'Escape') setIsEditingTitle(false);
                  }}
                  className="min-w-0 flex-1 px-2 py-1 text-xl sm:text-2xl font-bold text-slate-900 bg-white border border-[#bfdbfe] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#0061FF]"
                  placeholder="Meeting title"
                />
                <button
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={saveTitle}
                  className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors shrink-0"
                  title="Save title"
                >
                  <Icons.Check size={18} />
                </button>
                <button
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setIsEditingTitle(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors shrink-0"
                  title="Cancel"
                >
                  <Icons.X size={18} />
                </button>
              </div>
            ) : isLive ? (
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.7)]"></span>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight truncate">
                  Recording · {format(meeting.date, 'MMM d, yyyy • h:mm a')}
                </h2>
                <span className="px-2 py-0.5 rounded text-xs font-bold bg-red-100 text-red-600 animate-pulse shrink-0">LIVE</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 group/title">
                 <h2 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">
                   {meetingTitle}
                 </h2>
                 <button
                   onClick={startEditTitle}
                   className="p-1.5 text-slate-400 hover:text-[#0061FF] hover:bg-blue-50 rounded-lg transition-colors shrink-0"
                   title="Edit meeting title"
                 >
                   <Icons.Edit size={16} />
                 </button>
              </div>
            )}

            {/* Meta line (matches the meeting card) */}
            <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-sm text-slate-400 mt-1.5 font-medium">
              {/* Project badge (editable) */}
              {isEditingProject ? (
                <select
                  autoFocus
                  value={projectTitle}
                  onChange={(e) => { setProjectTitle(e.target.value); setIsEditingProject(false); }}
                  onBlur={() => setIsEditingProject(false)}
                  className="px-2 py-0.5 rounded-md bg-white border border-[#bfdbfe] text-slate-700 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-100"
                >
                  {categoryOptions.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              ) : (
                <button
                  onClick={() => setIsEditingProject(true)}
                  className="group/proj inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-50 text-slate-600 border border-slate-100 hover:border-[#bfdbfe] hover:bg-blue-50 transition-colors text-xs font-bold"
                  title="Edit category"
                >
                  <Icons.Building size={12} className="text-slate-400 group-hover/proj:text-[#0061FF]" />
                  {projectTitle || 'Set category'}
                  <Icons.Edit size={11} className="text-slate-300 group-hover/proj:text-[#0061FF]" />
                </button>
              )}
              <span className="text-slate-300">•</span>
              <span className="flex items-center gap-1">
                <Icons.Calendar size={13} className="text-slate-300" />
                {format(meeting.date, 'MMM d, yyyy')}
              </span>
              <span className="text-slate-300">•</span>
              <span className="flex items-center gap-1">
                <Icons.Clock size={13} className="text-slate-300" />
                {format(meeting.date, 'h:mm a')}
              </span>
              <span className="text-slate-300">•</span>
              <span>{meeting.duration}</span>
              {anyOwner && (
                <>
                  <span className="text-slate-300">•</span>
                  <span className="flex items-center gap-1">
                    <Icons.User size={13} className="text-slate-300" />
                    {anyOwner}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <button className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-white border border-[#bfdbfe] text-[#1e40af] rounded-lg hover:bg-[#eff6ff] font-medium transition-colors text-sm">
            <Icons.FileText size={18} />
            <span className="hidden sm:inline">Export Notes</span>
          </button>
          <button 
            onClick={() => setIsShareModalOpen(true)}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-[#0061FF] text-white rounded-lg hover:bg-[#2563eb] font-medium transition-colors shadow-sm text-sm"
          >
            <Icons.Share2 size={18} />
            <span className="hidden sm:inline">Share</span>
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
        {/* Main Transcript Area */}
        {showTranscript && (
          <div className="flex-1 flex flex-col bg-[#fafafa] overflow-hidden">
             {/* Tabs */}
             <div className="px-6 pt-2 shrink-0 bg-white border-b border-gray-100">
                <div className="flex gap-8">
                  {([
                    { id: 'summary', label: 'Summary' },
                    { id: 'mom', label: 'MoM' },
                    { id: 'transcript', label: 'Transcript' },
                    { id: 'translation', label: 'Translation (EN)' },
                  ] as const).map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTranscriptTab(tab.id)}
                      className={`pb-3 text-sm font-semibold transition-all relative top-[1px] whitespace-nowrap ${
                        activeTranscriptTab === tab.id
                          ? 'text-[#0061FF] border-b-2 border-[#0061FF]'
                          : 'text-gray-500 hover:text-gray-700 border-b-2 border-transparent'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
             </div>

            <div className="flex-1 overflow-y-auto p-6 pt-4">
              {processing && renderProcessingCard()}
              {!processing && (<>
              {/* Summary tab */}
              {activeTranscriptTab === 'summary' && isLive &&
                renderLiveNotice(
                  'Summary will appear after the meeting',
                  'Your AI summary and mindmap are generated automatically once you stop the recording.'
                )}
              {activeTranscriptTab === 'summary' && !isLive && (
                <div className="max-w-3xl mx-auto space-y-6">
                  {/* Mindmap visual */}
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="flex items-center gap-2 px-5 py-3.5 border-b border-gray-100">
                      <Icons.Network className="text-[#0061FF]" size={18} />
                      <h3 className="font-bold text-[#1e3a8a] text-base">Mindmap</h3>
                    </div>
                    <div className="p-4 bg-slate-50/60">
                      <img
                        src={mindmapImage}
                        alt="Meeting mindmap"
                        className="w-full rounded-xl border border-gray-100 bg-white"
                      />
                    </div>
                  </div>

                  {/* AI Summary document */}
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
                      <h3 className="font-bold text-[#1e3a8a] flex items-center gap-2 text-base">
                        <Icons.CheckCircle2 className="text-[#0061FF]" size={20} />
                        AI Summary
                      </h3>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => toast.success('Regenerating summary...')}
                          title="Regenerate"
                          className="p-2 text-slate-400 hover:text-[#0061FF] hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Icons.Activity size={18} />
                        </button>
                        <button
                          onClick={() => setIsEditSummaryOpen(true)}
                          title="Edit"
                          className="p-2 text-slate-400 hover:text-[#0061FF] hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Icons.Edit size={18} />
                        </button>
                      </div>
                    </div>

                    <div className="p-6 sm:p-8 text-slate-700 leading-relaxed">
                      <h2 className="text-xl font-bold text-slate-900 mb-6">MINUTES OF MEETING</h2>

                      <h4 className="font-bold text-slate-900 mb-3">Meeting Information</h4>
                      <ul className="space-y-1.5 mb-8 list-disc pl-5 marker:text-slate-300">
                        <li>
                          <span className="font-bold text-slate-900">Date:</span>{' '}
                          {format(meeting.date, 'MMMM d, yyyy')}
                        </li>
                        <li>
                          <span className="font-bold text-slate-900">Participants:</span>{' '}
                          {meeting.participants.join(', ')}
                        </li>
                        <li>
                          <span className="font-bold text-slate-900">Duration:</span>{' '}
                          {meeting.duration}
                        </li>
                      </ul>

                      <h4 className="font-bold text-slate-900 mb-3">Meeting Summary</h4>
                      <p className="mb-6">{aiSummary}</p>

                      <h4 className="font-bold text-slate-900 mb-3">Key Points</h4>
                      <ol className="space-y-2.5 list-decimal pl-5 marker:font-semibold marker:text-slate-400">
                        {momItems.map((item, i) => (
                          <li key={i} className="pl-1">{item}</li>
                        ))}
                      </ol>
                    </div>
                  </div>
                </div>
              )}

              {/* MoM tab */}
              {activeTranscriptTab === 'mom' && isLive &&
                renderLiveNotice(
                  'Minutes will appear after the meeting',
                  'Key decisions and minutes of meeting are compiled once the recording stops.'
                )}
              {activeTranscriptTab === 'mom' && !isLive && (
                <div className="max-w-3xl mx-auto">
                  <h3 className="font-bold text-[#1e3a8a] flex items-center gap-2 text-lg mb-4">
                    <Icons.FileText className="text-[#0061FF]" size={22} />
                    Minutes of Meeting
                  </h3>
                  <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-3">
                    {momItems.map((item, i) => (
                      <div key={i} className="flex items-start gap-3 text-gray-700 leading-relaxed">
                        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#0061FF] shrink-0"></span>
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Transcript / Translation tabs */}
              {(activeTranscriptTab === 'transcript' || activeTranscriptTab === 'translation') && (
              <div className="max-w-3xl mx-auto space-y-6">
                {currentTranscript.map((entry) => (
                  <div key={entry.id} className="flex gap-4 group">
                    <div className="w-10 h-10 shrink-0">
                      <ImageWithFallback
                        src={participants[entry.speaker as keyof typeof participants].avatar}
                        alt={participants[entry.speaker as keyof typeof participants].name}
                        className="w-full h-full rounded-full object-cover border border-gray-200"
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-[#1e3a8a]">
                          {participants[entry.speaker as keyof typeof participants].name}
                        </span>
                        <span className="text-xs text-gray-400">{entry.time}</span>
                      </div>
                      <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm text-gray-700 leading-relaxed group-hover:border-[#bfdbfe] transition-colors">
                        {entry.text}
                      </div>
                    </div>
                  </div>
                ))}
                {meetingId === 'live' && (
                  <div className="flex justify-center py-8">
                     {isPaused ? (
                       <div className="flex items-center gap-2 text-amber-500 text-sm font-medium">
                          <Icons.Pause size={16} />
                          <span>Recording paused</span>
                       </div>
                     ) : (
                       <div className="flex items-center gap-2 text-gray-400 text-sm">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-300"></div>
                          <span>Listening...</span>
                       </div>
                     )}
                  </div>
                )}
              </div>
              )}
              </>)}
            </div>

            {/* Live Meeting Controls */}
            {isLive && !processing && (
              <div className="shrink-0 border-t border-gray-100 bg-white/60 backdrop-blur-xl p-4">
                <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-sm">
                    <span className={`w-2.5 h-2.5 rounded-full ${isPaused ? 'bg-amber-400' : 'bg-red-500 animate-pulse'}`}></span>
                    <span className="font-medium text-gray-600">
                      {isPaused ? 'Paused' : 'Recording in progress'}
                    </span>
                    <span className="font-mono tabular-nums font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded-md text-xs">
                      {formatElapsed(elapsed)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setIsPaused(prev => !prev)}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm border border-amber-200 text-amber-700 bg-amber-50/80 hover:bg-amber-100 transition-colors shadow-sm"
                    >
                      {isPaused ? <Icons.Play size={18} /> : <Icons.Pause size={18} />}
                      {isPaused ? 'Resume' : 'Pause'}
                    </button>
                    <button
                      onClick={handleStopLive}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm bg-red-500 text-white hover:bg-red-600 transition-colors shadow-sm"
                    >
                      <Icons.Square size={16} />
                      Stop
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Right Sidebar - Insights */}
        <div className={`
          ${showTranscript ? 'w-full lg:w-96 border-t lg:border-t-0 lg:border-l border-gray-100' : 'flex-1'}
          bg-white flex flex-col lg:overflow-y-auto transition-all duration-300
        `}>
          <div className={`p-6 ${!showTranscript ? 'max-w-4xl mx-auto w-full' : ''}`}>
            
            {!showTranscript && (
              <div className="mb-8 p-4 bg-amber-50 border border-amber-100 rounded-xl flex items-start gap-3">
                 <div className="p-2 bg-amber-100 rounded-lg text-amber-600">
                    <Icons.FileAudio size={20} />
                 </div>
                 <div>
                    <h4 className="font-bold text-amber-800">Summary Only Mode</h4>
                    <p className="text-sm text-amber-700 mt-1">
                      This meeting was generated from an audio upload/recording. Only the summary and action items are available.
                    </p>
                 </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-8">
              {renderActionItems()}

              {renderUploads('file-upload')}
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
