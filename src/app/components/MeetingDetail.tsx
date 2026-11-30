import React, { useState, useEffect, useRef } from 'react';
import { Icons } from './Icons';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { meetings, type MeetingStatus } from '../data/mockData';
import { CATEGORY_BADGE, CATEGORY_DOT, STATUS_CONFIG } from './MeetingCard';
import { format, addDays, addMinutes, setHours, setMinutes } from 'date-fns';
import { History, RotateCcw } from 'lucide-react';
import { ShareModal } from './ShareModal';
import { EditSummaryModal } from './EditSummaryModal';
import { PersonTodosModal } from './PersonTodosModal';
import { toast } from 'sonner';
import { MindMapTree, type MindMapNode } from './MindMapTree';
import { RenameSpeakerSheet } from './RenameSpeakerSheet';
import { useMeetingStatus, reprocessMeeting, FAILURE_REASON } from '../data/meetingStatus';
import { FailedNotesPanel, GeneratingNotesPanel, NoTranscriptState } from './MeetingStatusPanels';
import { ExportNotesSheet } from './ExportNotesSheet';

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

type MobileTab = 'notes' | 'transcript' | 'actions' | 'files';
type NotesSection = 'summary' | 'minutes' | 'mindmap';

const NOTES_SECTIONS: { id: NotesSection; label: string }[] = [
  { id: 'summary', label: 'Summary' },
  { id: 'minutes', label: 'Minutes' },
  { id: 'mindmap', label: 'Mind map' },
];

/** Speakers in the demo transcript (they also own its action items) */
type SpeakerId = 'sarah' | 'mike' | 'me';
type SpeakerNames = Record<SpeakerId, string>;
const SPEAKER_ORDER: SpeakerId[] = ['sarah', 'me', 'mike'];

const KNOWN_SPEAKERS: SpeakerNames = { sarah: 'Sarah Chen', mike: 'Mike Ross', me: 'Alex (You)' };
// What production shows when voices can't be matched to people
const UNIDENTIFIED_SPEAKERS: SpeakerNames = { sarah: 'Speaker 0', me: 'Speaker 1', mike: 'Speaker 2' };
const speakersFor = (meetingId: string | null): SpeakerNames =>
  meetingId === 'recorded' ? UNIDENTIFIED_SPEAKERS : KNOWN_SPEAKERS;
const isUnnamedSpeaker = (name: string) => /^Speaker \d+$/i.test(name);

// People the user is likely to pick when naming a speaker
const TEAM_DIRECTORY = ['Alex Morgan', 'Sarah Chen', 'Mike Ross', 'Tom Baker', 'Jessica Lee', 'David Park', 'Lisa Wong', 'John Smith'];

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Replace a whole name inside free text ("Speaker 1" must not match "Speaker 10") */
const replaceName = (text: string, from: string, to: string) =>
  text.replace(new RegExp(`(?<![\\w])${escapeRegExp(from)}(?![\\w])`, 'g'), to);

const buildDefaultSummary = (n: SpeakerNames) =>
  `${n.sarah}, ${n.mike} and ${n.me} agreed to make the mobile app integration the top (P0) priority for Q4 2026, because the TechCorp renewal depends on mobile access by January 2027. Advanced reporting moves to Q1 2027, while basic chart updates continue as planned.`;

/** Photo for a known person, initials otherwise (e.g. "S0" for Speaker 0) */
function SpeakerAvatar({ id, name, className = 'w-9 h-9' }: { id: SpeakerId; name: string; className?: string }) {
  const photo = name === KNOWN_SPEAKERS[id] ? SPEAKER_PHOTOS[id] : null;
  if (photo) {
    return <ImageWithFallback src={photo} alt="" className={`${className} shrink-0 rounded-full object-cover border border-slate-200`} />;
  }
  const initials = isUnnamedSpeaker(name)
    ? `S${name.replace(/\D/g, '')}`
    : name
        .replace(/\(.*?\)/g, '')
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase())
        .join('');
  return (
    <span
      aria-hidden="true"
      className={`${className} shrink-0 rounded-full flex items-center justify-center text-xs font-bold ${
        isUnnamedSpeaker(name) ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-blue-50 text-[#0061FF] border border-blue-100'
      }`}
    >
      {initials}
    </span>
  );
}

const SPEAKER_PHOTOS: SpeakerNames = {
  me: 'https://images.unsplash.com/photo-1758518731296-20e24e58846f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200',
  sarah: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200',
  mike: 'https://images.unsplash.com/photo-1672685667592-0392f458f46f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200',
};

// Alternative wordings used by the simulated "Regenerate"
const REGENERATED_SUMMARIES = [
  'User feedback and sales both point to mobile: about 65% of enterprise users asked for it, and TechCorp may not renew without it. The team made mobile app integration P0 for Q4 2026 and moved the predictive reporting model to Q1 2027.',
  'The meeting re-prioritised the Q4 2026 roadmap around the mobile app so it is ready for the TechCorp renewal in January 2027. Advanced reporting waits until Q1 2027; basic chart updates stay in scope.',
];

/** The card excerpt of a meeting from the list, so the card and its notes agree */
const listSummaryFor = (meetingId: string | null): string | undefined =>
  meetingId && meetingId !== 'recorded' && meetingId !== 'live'
    ? meetings.find((m) => m.id === meetingId)?.summary
    : undefined;

const initialSummaryFor = (meetingId: string | null) =>
  listSummaryFor(meetingId) ?? buildDefaultSummary(speakersFor(meetingId));

const splitSentences = (text: string) =>
  text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

const asSentence = (text: string) => {
  const t = text.trim().replace(/[,;]$/, '');
  return t.charAt(0).toUpperCase() + t.slice(1) + (/[.!?]$/.test(t) ? '' : '.');
};

/** Key points from a summary: one per sentence, long ones split at ", and" / ";" / ", so" */
function keyPointsFrom(summary: string): string[] {
  return splitSentences(summary).flatMap((sentence) =>
    sentence
      .split(/,\s+(?:and|so|but|while)\s+|;\s+|\s+while\s+/)
      .map((part) => part.trim())
      .filter((part) => part.split(/\s+/).length >= 3)
      .map(asSentence)
  );
}

/** Short mind-map label: the first few words of a point */
const shortLabel = (text: string, words = 6) => {
  const w = text.replace(/\.$/, '').split(/\s+/);
  return w.length > words ? `${w.slice(0, words).join(' ')}…` : w.join(' ');
};

/** Simulated "Regenerate" for a meeting's own summary: reworded variants of the same facts */
function regeneratedFrom(summary: string, n: number): string {
  const sentences = splitSentences(summary);
  if (n % 2 === 0 && sentences.length > 1) return [...sentences.slice(1), sentences[0]].join(' ');
  const first = summary.charAt(0).toLowerCase() + summary.slice(1);
  return `In this meeting, ${first}`;
}

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

interface SummaryVersion {
  id: number;
  text: string;
  savedAt: Date;
  reason: 'edit' | 'regenerate' | 'restore';
}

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

// Action items due a few days after the meeting, in "yyyy-MM-ddTHH:mm"
function buildPersonTasks(meetingDate: Date, names: SpeakerNames): PersonTask[] {
  const due = (days: number, hour: number) =>
    format(setMinutes(setHours(addDays(meetingDate, days), hour), 0), "yyyy-MM-dd'T'HH:mm");
  return [
    {
      id: '1',
      personName: names.sarah,
      status: 'Todo',
      todos: [
        { id: '1-1', text: 'Update roadmap to reflect Mobile App as P0', done: false, dueDate: due(1, 10) },
        { id: '1-2', text: 'Review mobile app requirements', done: false, dueDate: due(2, 14) },
        { id: '1-3', text: 'Schedule design review meeting', done: true, dueDate: due(1, 9) },
      ],
    },
    {
      id: '2',
      personName: names.mike,
      status: 'Assigned',
      todos: [
        { id: '2-1', text: 'Notify engineering team about priority shift', done: false, dueDate: due(1, 11) },
        { id: '2-2', text: 'Prepare technical spec document', done: false, dueDate: due(3, 16) },
      ],
    },
    {
      id: '3',
      personName: names.me,
      status: 'Report',
      todos: [
        { id: '3-1', text: 'Draft communication for TechCorp renewal', done: false, dueDate: due(4, 15) },
        { id: '3-2', text: 'Share user feedback survey analysis', done: true, dueDate: due(1, 13) },
      ],
    },
  ];
}

export function MeetingDetail({ onBack, meetingId, showTranscript = true, onEndLiveMeeting, onRecordingProcessed, recording }: MeetingDetailProps) {
  // Phone layout: tab + simulated audio player state
  const [mobileTab, setMobileTab] = useState<MobileTab>('notes');
  const [notesSection, setNotesSection] = useState<NotesSection>('summary');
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
  // Speaker names are shared by the transcript, action items, summary, minutes and mind map
  const [speakerNames, setSpeakerNames] = useState<SpeakerNames>(() => speakersFor(meetingId));
  const [renamingSpeaker, setRenamingSpeaker] = useState<SpeakerId | null>(null);
  const [isParticipantsOpen, setIsParticipantsOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<PersonTask | null>(null);
  const [activeTranscriptTab, setActiveTranscriptTab] = useState<'transcript' | 'summary' | 'mom' | 'translation'>('summary');
  // Current AI summary plus earlier versions, kept together so undo/restore stay atomic
  const [summaryState, setSummaryState] = useState<{ text: string; history: SummaryVersion[] }>({
    text: initialSummaryFor(meetingId),
    history: [],
  });
  const aiSummary = summaryState.text;
  const [isRegenerateOpen, setIsRegenerateOpen] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const regenCountRef = useRef(0);
  const regenTimerRef = useRef<number | undefined>(undefined);

  const taskBaseDate = (meetings.find((m) => m.id === meetingId) ?? meetings[0]).date;
  const [personTasks, setPersonTasks] = useState<PersonTask[]>(() =>
    buildPersonTasks(taskBaseDate, speakersFor(meetingId))
  );

  // Freshly recorded meetings start with an empty action-item list.
  useEffect(() => {
    setSpeakerNames(speakersFor(meetingId));
    setRenamingSpeaker(null);
    setPersonTasks(buildPersonTasks(taskBaseDate, speakersFor(meetingId)));
    setSummaryState({ text: initialSummaryFor(meetingId), history: [] });
    setIsRegenerating(false);
    setShowHistory(false);
    window.clearTimeout(regenTimerRef.current);
  }, [meetingId]);

  useEffect(() => () => window.clearTimeout(regenTimerRef.current), []);

  /** Rename a speaker everywhere their name appears in this meeting */
  const applySpeakerRename = (id: SpeakerId, from: string, to: string) => {
    if (from === to) return;
    setSpeakerNames((names) => ({ ...names, [id]: to }));
    setPersonTasks((tasks) => tasks.map((t) => (t.personName === from ? { ...t, personName: to } : t)));
    setSelectedPerson((p) => (p && p.personName === from ? { ...p, personName: to } : p));
    setSummaryState((st) => ({
      text: replaceName(st.text, from, to),
      history: st.history.map((v) => ({ ...v, text: replaceName(v.text, from, to) })),
    }));
  };

  const speakerIdOf = (name: string) => SPEAKER_ORDER.find((id) => speakerNames[id] === name);

  /** A person's name that can be tapped to rename them, wherever it appears */
  const renderName = (name: string, className = '') => {
    const id = speakerIdOf(name);
    if (!id) return <span className={className}>{name}</span>;
    const unnamed = isUnnamedSpeaker(name);
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setRenamingSpeaker(id);
        }}
        aria-label={`${name}, rename`}
        className={`inline text-left underline underline-offset-[3px] decoration-1 hover:text-[#0061FF] hover:decoration-[#0061FF] transition-colors ${
          unnamed ? 'text-amber-700 decoration-amber-400 decoration-dashed' : 'decoration-dotted decoration-slate-400'
        } ${className}`}
      >
        {name}
      </button>
    );
  };

  /** Free text (summary, minutes) with every speaker name made tappable */
  const renderWithNames = (text: string) => {
    const names = SPEAKER_ORDER.map((id) => speakerNames[id]).sort((a, b) => b.length - a.length);
    const pattern = new RegExp(`((?<![\\w])(?:${names.map(escapeRegExp).join('|')})(?![\\w]))`, 'g');
    return text.split(pattern).map((part, i) =>
      speakerIdOf(part) ? <React.Fragment key={i}>{renderName(part, 'font-semibold')}</React.Fragment> : part
    );
  };

  const renameSpeaker = (id: SpeakerId, to: string) => {
    const from = speakerNames[id];
    setRenamingSpeaker(null);
    if (from === to) return;
    applySpeakerRename(id, from, to);
    toast.success(`${from} is now ${to}`, {
      description: 'Updated in the transcript, action items, summary, minutes and mind map.',
      action: { label: 'Undo', onClick: () => applySpeakerRename(id, to, from) },
      duration: 8000,
    });
  };

  /** Replace the summary, keeping the old text in version history */
  const replaceSummary = (text: string, reason: SummaryVersion['reason']) =>
    setSummaryState((s) =>
      s.text === text
        ? s
        : { text, history: [...s.history, { id: Date.now() + Math.random(), text: s.text, savedAt: new Date(), reason }] }
    );

  /** Undo: go back to the most recent saved version */
  const restorePreviousSummary = () =>
    setSummaryState((s) => {
      if (!s.history.length) return s;
      const prev = s.history[s.history.length - 1];
      return { text: prev.text, history: s.history.slice(0, -1) };
    });

  /** Restore a specific version; the current text is saved so nothing is lost */
  const restoreSummaryVersion = (id: number) => {
    setSummaryState((s) => {
      const version = s.history.find((v) => v.id === id);
      if (!version) return s;
      return {
        text: version.text,
        history: [
          ...s.history.filter((v) => v.id !== id),
          { id: Date.now() + Math.random(), text: s.text, savedAt: new Date(), reason: 'restore' },
        ],
      };
    });
    toast.success('Summary restored');
  };

  const confirmRegenerate = () => {
    setIsRegenerateOpen(false);
    setIsRegenerating(true);
    window.clearTimeout(regenTimerRef.current);
    regenTimerRef.current = window.setTimeout(() => {
      const listSummary = listSummaryFor(meetingId);
      const next = listSummary
        ? regeneratedFrom(listSummary, regenCountRef.current)
        : REGENERATED_SUMMARIES[regenCountRef.current % REGENERATED_SUMMARIES.length];
      regenCountRef.current += 1;
      replaceSummary(next, 'regenerate');
      setIsRegenerating(false);
      toast('Summary regenerated', {
        description: 'The previous version is saved in version history.',
        action: {
          label: 'Undo',
          onClick: () => {
            restorePreviousSummary();
            toast.success('Previous summary restored');
          },
        },
        duration: 10000,
      });
    }, 1200);
  };
  
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Copy now: the FileList empties when the input is reset
    const files = Array.from(e.target.files ?? []);
    if (files.length) {
      setUploadedFiles(prev => [...prev, ...files]);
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
  // List meetings follow the shared status store; live and just-recorded meetings are always ready
  const listMeetingId = !isLive && !isRecordedMeeting ? meeting.id : null;
  const storeStatus = useMeetingStatus(listMeetingId);
  const meetingStatus: MeetingStatus = listMeetingId ? storeStatus : 'completed';
  const notesReady = meetingStatus === 'completed';
  const listSummary = listSummaryFor(listMeetingId);
  const audioSeconds = Math.max(
    isRecordedMeeting ? recording?.seconds ?? 0 : parseDuration(String(meeting.duration)),
    1
  );
  // Neutral source label: a browser recording is an in-person meeting
  const recordingSource = isRecordedMeeting
    ? !recording?.source || recording.source === 'Browser'
      ? 'In person'
      : recording.source
    : 'Online meeting';

  // Everyone heard in the transcript and assigned action items, plus anyone else invited
  const meetingParticipants: string[] = (() => {
    if (isLive) return meeting.participants;
    const list = SPEAKER_ORDER.map((id) => speakerNames[id]);
    // A new recording only knows the voices it heard
    if (isRecordedMeeting) return list;
    const known = (name: string) => {
      const first = name.split(' ')[0].toLowerCase();
      return list.some((n) => n.toLowerCase().split(' ')[0] === first);
    };
    for (const p of [...personTasks.map((t) => t.personName), ...meeting.participants]) {
      if (p === 'All Team' || known(p)) continue;
      list.push(p);
    }
    return list;
  })();

  // Fresh player for every meeting
  useEffect(() => {
    setMobileTab('notes');
    setNotesSection('summary');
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

  const { title: anyTitle, meetingTitle: anyMeetingTitle } = meeting as { title?: string; meetingTitle?: string };
  const defaultTitle = anyTitle || anyMeetingTitle || '';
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
      name: speakerNames.me,
      avatar: 'https://images.unsplash.com/photo-1758518731296-20e24e58846f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzbWlsaW5nJTIwbWFuJTIwaW4lMjBzdWl0JTIwb2ZmaWNlfGVufDF8fHx8MTc2ODk3MDM5MHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    sarah: {
      name: speakerNames.sarah,
      avatar: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMHdvbWFuJTIwaGVhZHNob3R8ZW58MXx8fHwxNzY4ODkzODQ2fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    mike: {
      name: speakerNames.mike,
      avatar: 'https://images.unsplash.com/photo-1672685667592-0392f458f46f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdCUyMGhlYWRzaG90fGVufDF8fHx8MTc2ODg4NDU2OXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    }
  };

  // Mock live transcript data
  const liveTranscript = [
     { id: 1, speaker: 'me', time: format(new Date(), 'h:mm a'), text: "Recording started. Waiting for other participants to join..." }
  ];

  const at = (min: number) => format(addMinutes(meeting.date, min), 'h:mm a');

  const transcriptData = meetingId === 'live' ? liveTranscript : [
    { id: 1, speaker: 'sarah', time: at(2), text: "Thanks for joining everyone. The main goal today is to finalize the Q4 2026 product roadmap. Alex, did you get a chance to review the user feedback?" },
    { id: 2, speaker: 'me', time: at(3), text: "Yes, I went through the survey results. The top request is definitely the mobile app integration. About 65% of enterprise users mentioned it." },
    { id: 3, speaker: 'mike', time: at(3), text: "That aligns with what sales is hearing too. If we don't have mobile ready by January, we might risk the contract renewal with TechCorp." },
    { id: 4, speaker: 'sarah', time: at(4), text: "Okay, that's critical then. Let's bump mobile integration to P0. What does that mean for the analytics dashboard revamp?" },
    { id: 5, speaker: 'me', time: at(5), text: "We might need to push the advanced reporting features to Q1. I can keep the basic chart updates, but the predictive model will have to wait." },
    { id: 6, speaker: 'mike', time: at(6), text: "I think that's a fair trade-off. The mobile app is a dealbreaker. Advanced reporting is a nice-to-have right now." },
  ];

  // Mock Translated Data (Indonesian)
  const transcriptDataID = meetingId === 'live' ? liveTranscript : [
    { id: 1, speaker: 'sarah', time: at(2), text: "Terima kasih sudah bergabung semuanya. Tujuan utama hari ini adalah memfinalisasi roadmap produk Q4 2026. Alex, apakah kamu sempat meninjau umpan balik pengguna?" },
    { id: 2, speaker: 'me', time: at(3), text: "Ya, saya sudah melihat hasil surveinya. Permintaan teratas jelas adalah integrasi aplikasi seluler. Sekitar 65% pengguna perusahaan menyebutkannya." },
    { id: 3, speaker: 'mike', time: at(3), text: "Itu sejalan dengan apa yang didengar tim penjualan. Jika kita tidak memiliki aplikasi seluler siap pada Januari, kita berisiko kehilangan perpanjangan kontrak dengan TechCorp." },
    { id: 4, speaker: 'sarah', time: at(4), text: "Oke, itu sangat kritis kalau begitu. Mari kita naikkan prioritas integrasi seluler ke P0. Apa artinya ini bagi perombakan dasbor analitik?" },
    { id: 5, speaker: 'me', time: at(5), text: "Kita mungkin perlu menunda fitur pelaporan lanjutan ke Q1. Saya bisa mempertahankan pembaruan grafik dasar, tetapi model prediktif harus menunggu." },
    { id: 6, speaker: 'mike', time: at(6), text: "Saya pikir itu pertukaran yang adil. Aplikasi seluler adalah penentu kesepakatan. Pelaporan lanjutan hanyalah pelengkap saat ini." },
  ];

  const currentTranscript = activeTranscriptTab === 'translation' ? transcriptDataID : transcriptData;

  // Summary: plain-language takeaways (a list meeting's come from its own summary)
  const demoKeyPoints = [
    'About 65% of enterprise users asked for a mobile app in the latest feedback survey.',
    'Mobile app integration is now the top (P0) priority for Q4 2026.',
    'Advanced reporting, including the predictive model, moves to Q1 2027.',
    'Basic chart updates continue as planned.',
  ];
  const keyPoints = listSummary ? keyPointsFrom(listSummary) : demoKeyPoints;
  // Points that record an outcome become the meeting's decisions
  const listDecisions = keyPoints.filter((p) =>
    /\b(agree|agreed|decid|will|set|plan|commit|move|prioriti|propos|scope|target|align)/i.test(p)
  );

  // Minutes: the formal record
  const agenda = listSummary
    ? [meetingTitle || 'Meeting overview', 'Decisions and outcomes', 'Next steps and owners']
    : [
        'Review of the user feedback survey',
        'Q4 2026 roadmap priorities',
        'Impact on the analytics dashboard revamp',
      ];
  const discussion = listSummary
    ? [{ topic: agenda[0], time: at(2), notes: keyPoints.join(' ') }]
    : [
    {
      topic: agenda[0],
      time: at(3),
      notes: `${speakerNames.me} reported that mobile app integration is the most requested feature, mentioned by about 65% of enterprise users.`,
    },
    {
      topic: agenda[1],
      time: at(3),
      notes: `${speakerNames.mike} confirmed sales hears the same request and warned that TechCorp may not renew without mobile by January 2027. ${speakerNames.sarah} proposed raising mobile to P0.`,
    },
    {
      topic: agenda[2],
      time: at(5),
      notes: `${speakerNames.me} proposed keeping basic chart updates and deferring the predictive model. ${speakerNames.mike} agreed the trade-off is acceptable.`,
    },
  ];
  const decisions = listSummary
    ? listDecisions.length
      ? listDecisions
      : keyPoints.slice(-1)
    : [
        'Mobile app integration is P0 for Q4 2026.',
        'Advanced reporting (predictive model) is deferred to Q1 2027.',
        'Basic chart updates remain in the current analytics scope.',
      ];
  const nextSteps = personTasks.flatMap((p) =>
    p.todos.filter((t) => !t.done).map((t) => ({ id: t.id, owner: p.personName, text: t.text, due: t.dueDate }))
  );

  // Mind map: the meeting as a tree of short keywords, same structure as the minutes
  const ownerTasks = (name: string) => personTasks.find((p) => p.personName === name)?.todos ?? [];
  const mindMapRoot: MindMapNode = {
    id: 'root',
    label: meetingTitle || 'Meeting',
    children: [
      {
        id: 'exec',
        label: 'Executive Summary',
        children: listSummary
          ? keyPoints.map((p, i) => ({ id: `exec-${i}`, label: shortLabel(p) }))
          : [
              { id: 'exec-1', label: 'Mobile app integration is P0' },
              { id: 'exec-2', label: 'Protect the TechCorp renewal' },
              { id: 'exec-3', label: 'Advanced reporting moves to Q1 2027' },
              { id: 'exec-4', label: 'Basic charts stay in scope' },
            ],
      },
      ...(listSummary ? [] : [{
        id: 'topics',
        label: 'Key Topics',
        children: [
          {
            id: 'topic-feedback',
            label: 'User Feedback Survey',
            children: [
              { id: 'tf-1', label: 'Mobile is the #1 request' },
              { id: 'tf-2', label: '65% of enterprise users asked' },
              { id: 'tf-3', label: `PIC: ${speakerNames.me}`, speakerId: 'me' },
            ],
          },
          {
            id: 'topic-roadmap',
            label: 'Q4 2026 Roadmap',
            children: [
              { id: 'tr-1', label: 'Raise mobile to P0' },
              { id: 'tr-2', label: 'Sales hears the same request' },
              { id: 'tr-3', label: `PIC: ${speakerNames.sarah}`, speakerId: 'sarah' },
            ],
          },
          {
            id: 'topic-analytics',
            label: 'Analytics Dashboard',
            children: [
              { id: 'ta-1', label: 'Keep basic chart updates' },
              { id: 'ta-2', label: 'Defer the predictive model' },
              { id: 'ta-3', label: `PIC: ${speakerNames.mike}`, speakerId: 'mike' },
            ],
          },
          {
            id: 'topic-risk',
            label: 'TechCorp Renewal',
            children: [
              { id: 'tk-1', label: 'Needs mobile by January 2027' },
              { id: 'tk-2', label: 'Contract at risk without it' },
            ],
          },
        ],
      }]),
      {
        id: 'decisions',
        label: 'Decisions Made',
        children: decisions.map((d, i) => ({
          id: `decision-${i}`,
          label: listSummary ? shortLabel(d, 7) : d.replace(/\.$/, ''),
        })),
      },
      ...(personTasks.length
        ? [
            {
              id: 'actions',
              label: 'Action Items',
              children: personTasks
                .filter((p) => ownerTasks(p.personName).length)
                .map((p) => ({
                  id: `owner-${p.id}`,
                  label: p.personName,
                  speakerId: speakerIdOf(p.personName),
                  children: p.todos.map((t) => ({
                    id: `owner-${p.id}-${t.id}`,
                    label: t.done ? `${t.text} (done)` : t.text,
                  })),
                })),
            },
          ]
        : []),
    ],
  };

  // ---- Processing / failed states ----------------------------------------
  const [focusGenerating, setFocusGenerating] = useState(false);
  const newRecordingInputRef = useRef<HTMLInputElement>(null);

  // Tell the user when notes they were waiting for are ready
  const prevStatusRef = useRef<{ id: string | null; status: MeetingStatus }>({ id: listMeetingId, status: meetingStatus });
  useEffect(() => {
    const prev = prevStatusRef.current;
    if (prev.id === listMeetingId && prev.status === 'processing' && meetingStatus === 'completed') {
      toast.success('Notes are ready', { description: `Summary, minutes and action items for ${meetingTitle || 'this meeting'}.` });
    }
    if (prev.id !== listMeetingId || meetingStatus !== 'processing') setFocusGenerating(false);
    prevStatusRef.current = { id: listMeetingId, status: meetingStatus };
  }, [listMeetingId, meetingStatus]);

  const handleReprocess = () => {
    if (!listMeetingId) return;
    setFocusGenerating(true);
    reprocessMeeting(listMeetingId);
    toast('Re-processing started', { description: "We'll let you know when your notes are ready." });
  };

  const handleNewRecording = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !listMeetingId) return;
    setFocusGenerating(true);
    reprocessMeeting(listMeetingId);
    toast.success(`Uploaded ${file.name}`, { description: 'Generating notes from the new recording.' });
  };

  const contactSupport = () =>
    toast('Support request sent', {
      description: 'Our team will email you within one business day. Your recording stays saved.',
    });

  const renderFailedPanel = (missing: string) => (
    <FailedNotesPanel
      reason={FAILURE_REASON}
      missing={missing}
      onReprocess={handleReprocess}
      onUploadNew={() => newRecordingInputRef.current?.click()}
      onContactSupport={contactSupport}
      compact
    />
  );

  /** Notes and action items are replaced by these until the meeting is processed */
  const renderNotReady = (missing: string) =>
    meetingStatus === 'failed' ? (
      renderFailedPanel(missing)
    ) : (
      <GeneratingNotesPanel autoFocus={focusGenerating} />
    );

  // ---- Export and share ----------------------------------------------------
  const [isExportOpen, setIsExportOpen] = useState(false);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const rememberTrigger = () => {
    returnFocusRef.current = document.activeElement as HTMLElement | null;
  };
  const restoreFocus = () => {
    const el = returnFocusRef.current;
    window.requestAnimationFrame(() => el?.focus());
  };
  const openExport = () => {
    rememberTrigger();
    setIsExportOpen(true);
  };
  const closeExport = () => {
    setIsExportOpen(false);
    restoreFocus();
  };
  const openShare = () => {
    rememberTrigger();
    setIsShareModalOpen(true);
  };
  const closeShare = () => {
    setIsShareModalOpen(false);
    restoreFocus();
  };

  const notesLink = `${window.location.origin}/meetings/${meetingId ?? meeting.id}`;

  const copyNotesLink = async () => {
    try {
      await navigator.clipboard.writeText(notesLink);
    } catch {
      // Older browsers / insecure origins: fall back to a hidden textarea
      const ta = document.createElement('textarea');
      ta.value = notesLink;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      if (!ok) {
        toast.error("Couldn't copy the link", { description: notesLink });
        return;
      }
    }
    toast.success('Notes link copied', { description: notesLink });
  };

  const shareNotes = async () => {
    const nav = navigator as Navigator & { share?: (data: ShareData) => Promise<void> };
    if (nav.share) {
      try {
        await nav.share({ title: meetingTitle || 'Meeting notes', text: `Meeting notes: ${meetingTitle}`, url: notesLink });
        return;
      } catch (err) {
        // The user closed the share sheet
        if ((err as DOMException)?.name === 'AbortError') return;
      }
    }
    await copyNotesLink();
  };

  /** Print-friendly Minutes in a hidden frame, so the user can "Save as PDF" */
  const exportMinutesPdf = () => {
    const e = escapeHtml;
    const list = (items: string[], ordered = false) =>
      `<${ordered ? 'ol' : 'ul'}>${items.map((i) => `<li>${e(i)}</li>`).join('')}</${ordered ? 'ol' : 'ul'}>`;
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>${e(meetingTitle || 'Meeting')} - Minutes</title>
<style>
  @page { margin: 18mm; }
  body { font: 12pt/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 0; }
  .brand { color: #0061FF; font-weight: 700; font-size: 10pt; letter-spacing: .08em; text-transform: uppercase; }
  h1 { font-size: 20pt; margin: 4pt 0 2pt; }
  h2 { font-size: 13pt; margin: 18pt 0 6pt; border-bottom: 1px solid #e2e8f0; padding-bottom: 3pt; }
  h3 { font-size: 11.5pt; margin: 10pt 0 2pt; }
  .meta { color: #475569; font-size: 10.5pt; }
  ul, ol { margin: 0; padding-left: 18pt; }
  li { margin: 2pt 0; }
  .owner { color: #475569; font-size: 10pt; }
</style></head><body>
<div class="brand">Minutex · Minutes of meeting</div>
<h1>${e(meetingTitle || 'Meeting')}</h1>
<p class="meta">${e(format(meeting.date, 'EEEE, d MMMM yyyy'))} · ${e(format(meeting.date, 'h:mm a'))} · ${e(String(meeting.duration))} · ${e(recordingSource)}</p>
<h2>Attendees (${meetingParticipants.length})</h2>
<p>${e(meetingParticipants.join(', '))}</p>
<h2>Agenda</h2>
${list(agenda, true)}
<h2>Discussion</h2>
${discussion.map((d, i) => `<h3>${i + 1}. ${e(d.topic)} <span class="owner">${e(d.time)}</span></h3><p>${e(d.notes)}</p>`).join('')}
<h2>Decisions</h2>
${list(decisions, true)}
<h2>Next steps</h2>
${
  nextSteps.length
    ? `<ul>${nextSteps
        .map((n) => `<li>${e(n.text)} <span class="owner">— ${e(n.owner)}, due ${e(format(new Date(n.due), 'MMM d, h:mm a'))}</span></li>`)
        .join('')}</ul>`
    : '<p>No follow-ups assigned.</p>'
}
</body></html>`;

    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
    document.body.appendChild(frame);
    const doc = frame.contentDocument;
    const win = frame.contentWindow;
    if (!doc || !win) {
      frame.remove();
      toast.error("Couldn't open the print view");
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();
    const cleanup = () => window.setTimeout(() => frame.remove(), 500);
    win.addEventListener('afterprint', cleanup);
    window.setTimeout(() => {
      win.focus();
      win.print();
      // Some mobile browsers never fire afterprint
      window.setTimeout(() => frame.isConnected && frame.remove(), 60000);
    }, 100);
    toast('Print view opened', { description: 'Choose "Save as PDF" as the printer to download the minutes.' });
  };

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
            <p className="text-xs text-slate-500 mt-1 max-w-[15rem]">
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
                  {renderName(person.personName)}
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
                  aria-label={`View ${person.personName}'s tasks`}
                  className="min-h-[44px] flex items-center gap-1.5 text-sm font-bold text-[#0061FF] hover:text-blue-600 px-3 hover:bg-blue-50 rounded-xl transition-colors"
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
          className="w-full min-h-[48px] flex items-center justify-center gap-2 p-3 border-2 border-dashed border-[#bfdbfe] rounded-xl text-sm font-bold text-[#0061FF] hover:border-[#60a5fa] hover:bg-[#eff6ff] transition-all"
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
  
      {/* File Upload: a real button that opens the (visually hidden) file picker */}
      <div className="mb-4">
        <button
          type="button"
          id={`${inputId}-trigger`}
          onClick={() => (document.getElementById(inputId) as HTMLInputElement | null)?.click()}
          aria-describedby={`${inputId}-hint`}
          className="flex flex-col items-center justify-center w-full min-h-[44px] p-6 border-2 border-dashed border-[#bfdbfe] rounded-xl hover:border-[#60a5fa] hover:bg-[#eff6ff] transition-all cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FF] focus-visible:ring-offset-2"
        >
          <Icons.Upload size={32} aria-hidden="true" className="text-[#1e40af] mb-2 group-hover:text-[#0061FF] transition-colors" />
          <span className="text-sm font-bold text-[#1e40af] mb-1 group-hover:text-[#0061FF] transition-colors">
            Upload files
          </span>
          <span id={`${inputId}-hint`} className="text-xs text-slate-600">
            PDF, DOC, DOCX, XLS, XLSX (Max 10MB)
          </span>
        </button>
        <input
          id={inputId}
          type="file"
          multiple
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
          onChange={(e) => {
            handleFileUpload(e);
            const count = e.target.files?.length ?? 0;
            if (count) toast.success(`${count} file${count > 1 ? 's' : ''} added`);
            e.target.value = '';
          }}
          accept=".pdf,.doc,.docx,.xls,.xlsx"
        />
      </div>

      {/* Uploaded Files List */}
      {uploadedFiles.length > 0 && (
        <ul className="space-y-2" aria-label="Uploaded files">
          {uploadedFiles.map((file, index) => (
            <li
              key={`${file.name}-${index}`}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100 hover:border-[#bfdbfe] transition-colors"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <Icons.FileText size={18} aria-hidden="true" className="text-[#0061FF] shrink-0" />
                <span className="text-sm font-medium text-gray-700 truncate">{file.name}</span>
                <span className="text-xs text-slate-600 shrink-0">
                  {(file.size / 1024).toFixed(1)} KB
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  removeFile(index);
                  toast(`Removed ${file.name}`);
                  // Keep keyboard focus in the list instead of losing it to the page
                  window.requestAnimationFrame(() => document.getElementById(`${inputId}-trigger`)?.focus());
                }}
                aria-label={`Remove ${file.name}`}
                className="w-11 h-11 flex items-center justify-center text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FF]"
              >
                <Icons.X size={16} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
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
                    state === 'pending' ? 'text-slate-500' : 'text-slate-700'
                  }`}
                >
                  {step.label}
                </span>
                {state === 'done' && (
                  <span className="ml-auto text-xs font-bold text-emerald-700">Done</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  const reasonLabel: Record<SummaryVersion['reason'], string> = {
    edit: 'Before your edit',
    regenerate: 'Before regenerating',
    restore: 'Before restoring',
  };

  // "Summary" section: short plain-language overview + key points
  const renderSummarySection = () => (
    <div>
      <div className="flex items-start justify-between gap-3 mb-1">
        <div className="min-w-0">
          <h3 className="text-xl font-bold text-slate-900">Summary</h3>
          <p className="text-sm text-slate-500 flex items-center gap-1">
            <Icons.Sparkles size={14} aria-hidden="true" className="text-[#0061FF]" />
            AI-generated overview
          </p>
        </div>
      </div>

      {/* Edit (primary, safe) vs Regenerate (replaces content, secondary) */}
      <div className="mt-3 mb-4 flex items-center gap-2">
        <button
          onClick={() => setIsEditSummaryOpen(true)}
          disabled={isRegenerating}
          className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-blue-50 text-sm font-bold text-[#0061FF] hover:bg-blue-100 disabled:opacity-50"
        >
          <Icons.Edit size={16} aria-hidden="true" />
          Edit
        </button>
        <button
          onClick={() => setIsRegenerateOpen(true)}
          disabled={isRegenerating}
          className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <Icons.RefreshCw size={16} aria-hidden="true" className={isRegenerating ? 'animate-spin' : ''} />
          {isRegenerating ? 'Regenerating…' : 'Regenerate'}
        </button>
      </div>

      <div aria-live="polite" aria-busy={isRegenerating}>
        {isRegenerating ? (
          <div className="space-y-2.5 py-1" aria-label="Regenerating summary">
            <div className="h-4 rounded bg-slate-100 animate-pulse" />
            <div className="h-4 rounded bg-slate-100 animate-pulse w-11/12" />
            <div className="h-4 rounded bg-slate-100 animate-pulse w-4/5" />
          </div>
        ) : (
          <p className="text-[15px] text-slate-700">{renderWithNames(aiSummary)}</p>
        )}
      </div>

      {summaryState.history.length > 0 && (
        <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-1 px-1">
            <button
              onClick={() => setShowHistory((v) => !v)}
              aria-expanded={showHistory}
              aria-controls="summary-history"
              className="flex-1 min-h-[44px] flex items-center gap-2 px-2.5 text-left text-sm font-semibold text-slate-700"
            >
              <History size={16} aria-hidden="true" className="text-slate-500" />
              <span className="whitespace-nowrap">History ({summaryState.history.length})</span>
              <Icons.ChevronDown size={16} aria-hidden="true" className={`text-slate-500 transition-transform ${showHistory ? 'rotate-180' : ''}`} />
            </button>
            <button
              onClick={() => {
                restorePreviousSummary();
                toast.success('Previous summary restored');
              }}
              aria-label="Restore previous summary"
              className="whitespace-nowrap min-h-[44px] inline-flex items-center gap-1.5 px-2.5 rounded-xl text-sm font-bold text-[#0061FF] hover:bg-blue-50"
            >
              <RotateCcw size={15} aria-hidden="true" />
              Restore previous
            </button>
          </div>
          {showHistory && (
            <ul id="summary-history" className="border-t border-slate-100 divide-y divide-slate-100">
              {[...summaryState.history].reverse().map((v) => (
                <li key={v.id} className="px-3.5 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-500">
                      {reasonLabel[v.reason]} · {format(v.savedAt, 'h:mm a')}
                    </p>
                    <button
                      onClick={() => restoreSummaryVersion(v.id)}
                      aria-label={`Restore version saved ${format(v.savedAt, 'h:mm a')}`}
                      className="min-h-[44px] px-2.5 -my-2 rounded-xl text-sm font-bold text-[#0061FF] hover:bg-blue-50"
                    >
                      Restore
                    </button>
                  </div>
                  <p className="text-sm text-slate-600 line-clamp-3">{v.text}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <h4 className="mt-6 mb-2 text-base font-bold text-slate-900">Key points</h4>
      <ul className="space-y-2.5">
        {keyPoints.map((item, i) => (
          <li key={i} className="flex items-start gap-3 text-[15px]">
            <Icons.CheckCircle2 size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-emerald-600" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );

  // "Minutes" section: the formal record of the meeting
  const renderMinutesSection = () => (
    <div className="text-[15px]">
      <h3 className="text-xl font-bold text-slate-900">Minutes</h3>
      <p className="text-sm text-slate-500 mb-4">Formal record of the meeting</p>

      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 rounded-2xl bg-slate-50 p-4 text-sm">
        <dt className="font-semibold text-slate-500">Date</dt>
        <dd className="text-slate-800">{format(meeting.date, 'EEEE, d MMMM yyyy')}</dd>
        <dt className="font-semibold text-slate-500">Time</dt>
        <dd className="text-slate-800">{format(meeting.date, 'h:mm a')} · {meeting.duration}</dd>
        <dt className="font-semibold text-slate-500">Source</dt>
        <dd className="text-slate-800">{recordingSource}</dd>
      </dl>

      <h4 className="mt-6 mb-2 text-base font-bold text-slate-900">
        Attendees <span className="font-semibold text-slate-500">({meetingParticipants.length})</span>
      </h4>
      <ul className="flex flex-wrap gap-2">
        {meetingParticipants.map((name) => (
          <li key={name} className="inline-flex items-center gap-2 rounded-full border border-slate-200 pl-1 pr-3 py-1 text-sm text-slate-800">
            <span aria-hidden="true" className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[11px] font-bold text-slate-700">
              {name.charAt(0)}
            </span>
            {renderName(name)}
          </li>
        ))}
      </ul>

      <h4 className="mt-6 mb-2 text-base font-bold text-slate-900">Agenda</h4>
      <ol className="space-y-1.5 list-decimal pl-5 marker:font-semibold marker:text-slate-500">
        {agenda.map((item) => (
          <li key={item} className="pl-1">{item}</li>
        ))}
      </ol>

      <h4 className="mt-6 mb-2 text-base font-bold text-slate-900">Discussion</h4>
      <div className="space-y-4">
        {discussion.map((d, i) => (
          <div key={d.topic}>
            <p className="font-semibold text-slate-900">
              {i + 1}. {d.topic} <span className="ml-1 whitespace-nowrap text-sm font-medium text-slate-500">{d.time}</span>
            </p>
            <p className="mt-0.5 text-slate-700">{renderWithNames(d.notes)}</p>
          </div>
        ))}
      </div>

      <h4 className="mt-6 mb-2 text-base font-bold text-slate-900">Decisions</h4>
      <ol className="space-y-2">
        {decisions.map((d, i) => (
          <li key={d} className="flex items-start gap-3">
            <span className="shrink-0 mt-0.5 px-1.5 py-0.5 rounded-md bg-emerald-50 text-xs font-bold text-emerald-700">D{i + 1}</span>
            <span>{d}</span>
          </li>
        ))}
      </ol>

      <h4 className="mt-6 mb-2 text-base font-bold text-slate-900">Next steps</h4>
      {nextSteps.length ? (
        <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-100">
          {nextSteps.map((step) => (
            <li key={step.id} className="px-3.5 py-2.5">
              <p className="text-slate-800">{step.text}</p>
              <p className="text-sm text-slate-500">
                {renderName(step.owner)} · Due {format(new Date(step.due), 'MMM d, h:mm a')}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-slate-500">No follow-ups assigned yet.</p>
      )}
      <button
        onClick={() => setMobileTab('actions')}
        className="lg:hidden mt-3 min-h-[44px] inline-flex items-center gap-1 px-1 text-sm font-bold text-[#0061FF]"
      >
        Manage in Actions
        <Icons.ChevronRight size={16} aria-hidden="true" />
      </button>
    </div>
  );

  // "Mind map" section: real text, collapsible
  const renderMindMapSection = (idPrefix: string) => (
    <div>
      <h3 className="text-xl font-bold text-slate-900">Mind map</h3>
      <p className="text-sm text-slate-500 mb-2">Overview of topics, decisions and owners</p>
      <MindMapTree
        key={`${meetingId}-${idPrefix}`}
        root={mindMapRoot}
        title={`Mind map · ${meetingTitle || 'Meeting'}`}
        onNameClick={(id) => setRenamingSpeaker(id as SpeakerId)}
      />
    </div>
  );

  // Speakers heard in the transcript, with a nudge to name the unrecognised ones
  const transcriptSpeakers = SPEAKER_ORDER.filter((id) => transcriptData.some((e) => e.speaker === id));
  const unnamedCount = transcriptSpeakers.filter((id) => isUnnamedSpeaker(speakerNames[id])).length;

  const renderSpeakersPanel = () => (
    <section aria-labelledby="speakers-heading" className="-mx-1">
      {unnamedCount > 0 && (
        <div className="mb-3 flex items-start gap-2.5 rounded-xl bg-amber-50 border border-amber-100 p-3">
          <Icons.Users size={18} className="mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
          <p className="text-sm text-amber-900">
            <span className="font-bold">
              {unnamedCount} speaker{unnamedCount > 1 ? 's' : ''} not recognised.
            </span>{' '}
            Name them once and the transcript, action items and notes update everywhere.
          </p>
        </div>
      )}
      <h4 id="speakers-heading" className="px-1 mb-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
        Speakers
      </h4>
      <ul className="flex flex-wrap gap-2 px-1">
        {transcriptSpeakers.map((id) => {
          const name = speakerNames[id];
          const lines = transcriptData.filter((e) => e.speaker === id).length;
          const unnamed = isUnnamedSpeaker(name);
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => setRenamingSpeaker(id)}
                aria-label={`${name}, ${lines} lines. Rename speaker`}
                className={`inline-flex items-center gap-2 min-h-[44px] pl-1.5 pr-3 rounded-full border text-sm font-bold transition-colors ${
                  unnamed
                    ? 'border-amber-200 bg-white text-amber-800 hover:bg-amber-50'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <SpeakerAvatar id={id} name={name} className="w-8 h-8" />
                <span className="max-w-[9rem] truncate">{name}</span>
                <span className="text-xs font-medium text-slate-500">{lines}</span>
                <Icons.Edit size={14} className="text-slate-500" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );

  // Short hint above notes and actions while some speakers have no name
  const renderUnnamedHint = () =>
    unnamedCount > 0 && (
      <p className="mb-4 flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-100 px-3 py-2.5 text-sm text-amber-900">
        <Icons.Users size={16} className="mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
        <span>
          {unnamedCount} speaker{unnamedCount > 1 ? 's' : ''} not recognised. Tap any underlined name to rename it everywhere.
        </span>
      </p>
    );

  const renderParticipantsSheet = () =>
    isParticipantsOpen && (
      <div className="fixed inset-0 z-[1300] flex items-end" role="dialog" aria-modal="true" aria-labelledby="participants-title">
        <button aria-label="Close" onClick={() => setIsParticipantsOpen(false)} className="absolute inset-0 bg-slate-900/40 animate-in fade-in duration-200" />
        <div className="relative w-full max-h-[80vh] overflow-y-auto rounded-t-3xl bg-white px-4 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-lg animate-in slide-in-from-bottom duration-300">
          <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-200" />
          <div className="flex items-center justify-between mb-3 px-1">
            <h2 id="participants-title" className="text-lg font-bold text-slate-800">
              Participants ({meetingParticipants.length})
            </h2>
            <button
              type="button"
              onClick={() => setIsParticipantsOpen(false)}
              aria-label="Close"
              className="w-11 h-11 -mr-2 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100"
            >
              <Icons.X size={18} />
            </button>
          </div>
          <ul className="divide-y divide-slate-100">
            {meetingParticipants.map((name) => {
              const id = speakerIdOf(name);
              return (
                <li key={name} className="flex items-center gap-3 py-2.5 px-1">
                  {id ? (
                    <SpeakerAvatar id={id} name={name} />
                  ) : (
                    <span aria-hidden="true" className="w-9 h-9 shrink-0 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
                      {name.charAt(0)}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className={`block text-sm font-bold truncate ${id && isUnnamedSpeaker(name) ? 'text-amber-700' : 'text-slate-800'}`}>{name}</span>
                    <span className="block text-xs text-slate-500">
                      {id ? `Speaker · ${transcriptData.filter((e) => e.speaker === id).length} lines` : 'Invited'}
                    </span>
                  </span>
                  {id && (
                    <button
                      type="button"
                      onClick={() => setRenamingSpeaker(id)}
                      className="shrink-0 h-10 px-4 rounded-full border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50"
                    >
                      Rename
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    );

  const renderRenameSpeakerSheet = () => {
    if (!renamingSpeaker) return null;
    const current = speakerNames[renamingSpeaker];
    const others = SPEAKER_ORDER.filter((id) => id !== renamingSpeaker).map((id) => speakerNames[id]);
    const invited = ((meeting as any).participants ?? []) as string[];
    return (
      <RenameSpeakerSheet
        isOpen
        currentName={current}
        takenNames={others}
        suggestions={Array.from(new Set([...invited.filter((p) => p !== 'All Team'), ...TEAM_DIRECTORY]))}
        lineCount={transcriptData.filter((e) => e.speaker === renamingSpeaker).length}
        actionCount={ownerTasks(current).length}
        onSave={(name) => renameSpeaker(renamingSpeaker, name)}
        onClose={() => setRenamingSpeaker(null)}
      />
    );
  };

  // Confirm before replacing the summary
  const renderRegenerateSheet = () =>
    isRegenerateOpen && (
      <div
        className="fixed inset-0 z-[1400] flex items-end sm:items-center sm:justify-center"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="regen-title"
        aria-describedby="regen-desc"
        onKeyDown={(e) => e.key === 'Escape' && setIsRegenerateOpen(false)}
      >
        <button
          aria-label="Close"
          tabIndex={-1}
          onClick={() => setIsRegenerateOpen(false)}
          className="absolute inset-0 bg-slate-900/40 animate-in fade-in duration-200"
        />
        <div className="relative w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white px-5 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-lg animate-in slide-in-from-bottom duration-300">
          <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-200 sm:hidden" />
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
            <Icons.RefreshCw size={22} aria-hidden="true" />
          </div>
          <h2 id="regen-title" className="text-lg font-bold text-slate-900">Regenerate summary?</h2>
          <p id="regen-desc" className="mt-1 text-[15px] text-slate-600">
            Your edits will be replaced. You can undo right after, or restore the previous version from version history.
          </p>
          <div className="mt-5 flex gap-2">
            <button
              autoFocus
              onClick={() => setIsRegenerateOpen(false)}
              className="flex-1 min-h-[48px] rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-700"
            >
              Cancel
            </button>
            <button
              onClick={confirmRegenerate}
              className="flex-1 min-h-[48px] rounded-xl bg-[#0061FF] text-sm font-bold text-white inline-flex items-center justify-center gap-1.5"
            >
              <Icons.RefreshCw size={16} aria-hidden="true" />
              Regenerate
            </button>
          </div>
        </div>
      </div>
    );

  // Phone layout, modelled on the Minutex mobile app
  const renderMobile = () => {
    const statusCfg = STATUS_CONFIG[meetingStatus] ?? STATUS_CONFIG.completed;
    const StatusIcon = statusCfg.Icon;
    // AA contrast for small status text (the shared config uses red-600 on red-50)
    const statusClass =
      meetingStatus === 'failed'
        ? 'bg-red-50 text-red-700 border-red-200'
        : meetingStatus === 'processing'
        ? 'bg-amber-50 text-amber-700 border-amber-200'
        : statusCfg.className;
    const meetingOwner: string | undefined = (meeting as { owner?: string }).owner;
    const progress = audioSeconds ? (playhead / audioSeconds) * 100 : 0;
    const mobileTabs: { id: MobileTab; label: string; count?: number }[] = [
      { id: 'notes', label: 'Notes' },
      { id: 'transcript', label: 'Transcript' },
      { id: 'actions', label: 'Actions', count: notesReady ? personTasks.length : undefined },
      { id: 'files', label: 'Files', count: uploadedFiles.length },
    ];

    // Arrow keys move between tabs (WAI-ARIA tabs pattern)
    const onTabKeyDown = <T extends string>(e: React.KeyboardEvent, ids: T[], current: T, select: (id: T) => void) => {
      const i = ids.indexOf(current);
      let next = -1;
      if (e.key === 'ArrowRight') next = (i + 1) % ids.length;
      else if (e.key === 'ArrowLeft') next = (i - 1 + ids.length) % ids.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = ids.length - 1;
      if (next < 0) return;
      e.preventDefault();
      select(ids[next]);
      const buttons = (e.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>('[role="tab"]');
      buttons[next]?.focus();
    };

    const topBarBtn =
      'w-11 h-11 shrink-0 flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FF]';

    return (
      <div className="lg:hidden flex-1 min-w-0 flex flex-col min-h-0 bg-transparent">
        {/* Top bar */}
        <div className="shrink-0 flex items-center gap-1 px-2 py-2.5">
          <button onClick={onBack} aria-label="Back" className={topBarBtn}>
            <Icons.ArrowLeft size={22} aria-hidden="true" />
          </button>
          <h1 className="flex-1 text-center text-lg font-bold text-slate-900 pl-16">Meeting</h1>
          <button onClick={startEditTitle} aria-label="Edit title" className={topBarBtn}>
            <Icons.Edit size={20} aria-hidden="true" />
          </button>
          <button
            onClick={openExport}
            aria-label="Download or export notes"
            aria-haspopup="dialog"
            aria-expanded={isExportOpen}
            className={topBarBtn}
          >
            <Icons.Download size={20} aria-hidden="true" />
          </button>
          <button onClick={openShare} aria-label="Share" aria-haspopup="dialog" className={topBarBtn}>
            <Icons.Share2 size={20} aria-hidden="true" />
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
                <label htmlFor="meeting-category" className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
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

                <label htmlFor="meeting-title" className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mt-4 mb-1.5">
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
                  {/* Where the audio came from (neutral, not a live indicator) */}
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border bg-slate-50 text-slate-600 border-slate-200">
                    {isRecordedMeeting ? <Icons.Mic size={11} aria-hidden="true" /> : <Icons.Video size={11} aria-hidden="true" />}
                    {recordingSource}
                  </span>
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
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border border-dashed border-slate-300 text-slate-500"
                    >
                      <Icons.Plus size={11} />
                      Add category
                    </button>
                  )}
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border ${statusClass}`}
                  >
                    <StatusIcon size={11} aria-hidden="true" className={statusCfg.pulse ? 'motion-safe:animate-pulse' : ''} />
                    <span className="sr-only">Status: </span>
                    {statusCfg.label}
                  </span>
                </div>
                <h2 className="text-2xl font-bold text-slate-900 leading-snug">{meetingTitle}</h2>
              </>
            )}

            {/* Date, time, duration and owner */}
            <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500 font-medium whitespace-nowrap min-w-0">
              <Icons.Calendar size={12} aria-hidden="true" className="text-slate-500 shrink-0" />
              <span>{format(meeting.date, 'MMM d, yyyy')}</span>
              <span aria-hidden="true" className="text-slate-300">•</span>
              <span>{format(meeting.date, 'h:mm a')}</span>
              <span aria-hidden="true" className="text-slate-300">•</span>
              <span>{meeting.duration}</span>
              {meetingOwner && (
                <>
                  <span aria-hidden="true" className="text-slate-300">•</span>
                  <span className="truncate min-w-0">{meetingOwner}</span>
                </>
              )}
            </div>

            {/* Participants */}
            <div className="mt-3 flex items-center gap-2 min-w-0">
              <div className="flex -space-x-2" aria-hidden="true">
                {meetingParticipants.slice(0, 4).map((p, i) => (
                  <div
                    key={i}
                    title={p}
                    className="w-7 h-7 rounded-full bg-slate-200 border-2 border-white flex items-center justify-center text-[10px] font-bold text-slate-700"
                  >
                    {p.charAt(0)}
                  </div>
                ))}
                {meetingParticipants.length > 4 && (
                  <div className="w-7 h-7 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-slate-600">
                    +{meetingParticipants.length - 4}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsParticipantsOpen(true)}
                className="min-h-[32px] text-xs text-slate-500 font-medium truncate underline decoration-dotted underline-offset-[3px] hover:text-[#0061FF]"
              >
                {meetingParticipants.length} participant{meetingParticipants.length === 1 ? '' : 's'}
                <span className="sr-only">: {meetingParticipants.join(', ')}. Show and rename</span>
              </button>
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

          {/* Tabs */}
          <div
            role="tablist"
            aria-label="Meeting content"
            onKeyDown={(e) => onTabKeyDown(e, mobileTabs.map((t) => t.id), mobileTab, (id) => setMobileTab(id as MobileTab))}
            className="flex items-center gap-1 rounded-full bg-white p-1.5 overflow-x-auto shadow-[0_2px_10px_rgb(0,0,0,0.02)]"
          >
            {mobileTabs.map((tab) => (
              <button
                key={tab.id}
                id={`mtab-${tab.id}`}
                role="tab"
                aria-selected={mobileTab === tab.id}
                aria-controls="mtab-panel"
                tabIndex={mobileTab === tab.id ? 0 : -1}
                onClick={() => setMobileTab(tab.id)}
                className={`flex-1 shrink-0 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
                  mobileTab === tab.id ? 'bg-[#0061FF] text-white shadow-md shadow-[#0061FF]/15' : 'text-slate-600'
                }`}
              >
                {tab.label}
                {!!tab.count && (
                  <span
                    className={`min-w-5 h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                      mobileTab === tab.id ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <section
            id="mtab-panel"
            role="tabpanel"
            aria-labelledby={`mtab-${mobileTab}`}
            className="rounded-3xl bg-white p-5 text-slate-700 leading-relaxed shadow-[0_2px_10px_rgb(0,0,0,0.02)]"
          >
            {mobileTab === 'notes' && !notesReady && renderNotReady('notes')}

            {mobileTab === 'notes' && notesReady && (
              <>
                {/* Summary / Minutes / Mind map: one tab, three clearly different views */}
                <div
                  role="tablist"
                  aria-label="Notes view"
                  onKeyDown={(e) => onTabKeyDown(e, NOTES_SECTIONS.map((n) => n.id), notesSection, (id) => setNotesSection(id as NotesSection))}
                  className="grid grid-cols-3 gap-1 rounded-2xl bg-slate-100 p-1 mb-5"
                >
                  {NOTES_SECTIONS.map((sec) => (
                    <button
                      key={sec.id}
                      id={`notes-${sec.id}`}
                      role="tab"
                      aria-selected={notesSection === sec.id}
                      aria-controls="notes-panel"
                      tabIndex={notesSection === sec.id ? 0 : -1}
                      onClick={() => setNotesSection(sec.id)}
                      className={`min-h-[44px] rounded-xl text-sm font-semibold transition-colors ${
                        notesSection === sec.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                      }`}
                    >
                      {sec.label}
                    </button>
                  ))}
                </div>
                <div id="notes-panel" role="tabpanel" aria-labelledby={`notes-${notesSection}`}>
                  {renderUnnamedHint()}
                  {notesSection === 'summary' && renderSummarySection()}
                  {notesSection === 'minutes' && renderMinutesSection()}
                  {notesSection === 'mindmap' && renderMindMapSection('m-mindmap')}
                </div>
              </>
            )}

            {mobileTab === 'transcript' && meetingStatus === 'failed' && <NoTranscriptState onReprocess={handleReprocess} />}

            {mobileTab === 'transcript' && meetingStatus === 'processing' && (
              <GeneratingNotesPanel
                title="Transcribing your recording"
                description="The transcript appears here as soon as it's ready."
              />
            )}

            {mobileTab === 'transcript' && notesReady && (
              <div className="space-y-5">
                {renderSpeakersPanel()}
                {transcriptData.map((entry) => {
                  const id = entry.speaker as SpeakerId;
                  const name = speakerNames[id];
                  return (
                    <div key={entry.id} className="flex gap-3">
                      <SpeakerAvatar id={id} name={name} />
                      <div className="min-w-0">
                        <p className="text-sm flex items-center flex-wrap gap-x-2">
                          <button
                            type="button"
                            onClick={() => setRenamingSpeaker(id)}
                            aria-label={`${name}, rename speaker`}
                            className={`-my-1 py-1 font-bold underline-offset-4 hover:underline ${
                              isUnnamedSpeaker(name) ? 'text-amber-700 underline decoration-dashed' : 'text-slate-900'
                            }`}
                          >
                            {name}
                          </button>
                          <span className="text-xs text-slate-500">{entry.time}</span>
                        </p>
                        <p className="mt-1 text-[15px]">{entry.text}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {mobileTab === 'actions' && !notesReady && renderNotReady('action items')}

            {mobileTab === 'actions' && notesReady && (
              <>
                {renderUnnamedHint()}
                {renderActionItems()}
              </>
            )}

            {mobileTab === 'files' && renderUploads('file-upload-mobile', false)}
          </section>

          {/* Picker behind "Upload a new recording" on a failed meeting */}
          <input
            ref={newRecordingInputRef}
            type="file"
            accept="audio/*,video/*"
            tabIndex={-1}
            aria-hidden="true"
            className="sr-only"
            onChange={handleNewRecording}
          />
        </div>
      </div>
    );
  };

  return (
    <>
      {renderParticipantsSheet()}
      {renderRenameSpeakerSheet()}
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={closeShare}
        link={notesLink}
        title={meetingTitle}
      />
      <ExportNotesSheet
        isOpen={isExportOpen}
        onClose={closeExport}
        minutesAvailable={notesReady}
        onExportPdf={() => {
          closeExport();
          exportMinutesPdf();
        }}
        onCopyLink={() => {
          closeExport();
          void copyNotesLink();
        }}
        onShare={() => {
          closeExport();
          void shareNotes();
        }}
      />

    <EditSummaryModal
      key={`${aiSummary}-${isEditSummaryOpen}`}
      isOpen={isEditSummaryOpen}
      onClose={() => setIsEditSummaryOpen(false)}
      currentSummary={aiSummary}
      onSave={(text) => {
        replaceSummary(text, 'edit');
        if (text !== aiSummary) toast.success('Summary updated');
      }}
    />

    {renderRegenerateSheet()}

    {selectedPerson && (
      <PersonTodosModal
        isOpen={isPersonTodosOpen}
        onClose={() => setIsPersonTodosOpen(false)}
        personName={selectedPerson.personName}
        onRenamePerson={
          speakerIdOf(selectedPerson.personName)
            ? () => setRenamingSpeaker(speakerIdOf(selectedPerson.personName)!)
            : undefined
        }
        todos={selectedPerson.todos}
        onSave={handleSavePersonTodos}
      />
    )}

    {!isLive && renderMobile()}

    <div className={`relative flex-1 flex-col h-full overflow-hidden bg-white ${isLive ? 'flex' : 'hidden lg:flex'}`}>
      {/* Header */}
      <div className="border-b border-gray-100 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white shrink-0">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <button onClick={onBack} aria-label="Back" className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors shrink-0">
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
                  aria-label="Save title"
                >
                  <Icons.Check size={18} />
                </button>
                <button
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setIsEditingTitle(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors shrink-0"
                  title="Cancel"
                  aria-label="Cancel editing title"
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
                   aria-label="Edit meeting title"
                 >
                   <Icons.Edit size={16} />
                 </button>
              </div>
            )}

            {/* Meta line (matches the meeting card) */}
            <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-sm text-slate-500 mt-1.5 font-medium">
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
          <button
            onClick={openExport}
            aria-label="Export notes"
            className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-white border border-[#bfdbfe] text-[#1e40af] rounded-lg hover:bg-[#eff6ff] font-medium transition-colors text-sm"
          >
            <Icons.FileText size={18} aria-hidden="true" />
            <span className="hidden sm:inline">Export Notes</span>
          </button>
          <button
            onClick={openShare}
            aria-label="Share"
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
                    { id: 'mom', label: 'Minutes' },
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
              {(activeTranscriptTab === 'summary' || activeTranscriptTab === 'mom') && !isLive && !notesReady && (
                <div className="max-w-xl mx-auto bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8">
                  {renderNotReady('notes')}
                </div>
              )}
              {activeTranscriptTab === 'summary' && !isLive && notesReady && (
                <div className="max-w-3xl mx-auto space-y-6">
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8 text-slate-700 leading-relaxed">
                    {renderSummarySection()}
                  </div>
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8">
                    {renderMindMapSection('d-mindmap')}
                  </div>
                </div>
              )}

              {/* MoM tab */}
              {activeTranscriptTab === 'mom' && isLive &&
                renderLiveNotice(
                  'Minutes will appear after the meeting',
                  'Key decisions and minutes of meeting are compiled once the recording stops.'
                )}
              {activeTranscriptTab === 'mom' && !isLive && notesReady && (
                <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8 text-slate-700 leading-relaxed">
                  {renderMinutesSection()}
                </div>
              )}

              {/* Transcript / Translation tabs */}
              {(activeTranscriptTab === 'transcript' || activeTranscriptTab === 'translation') && (
              <div className="max-w-3xl mx-auto space-y-6">
                {currentTranscript.map((entry) => (
                  <div key={entry.id} className="flex gap-4 group">
                    <SpeakerAvatar id={entry.speaker as SpeakerId} name={speakerNames[entry.speaker as SpeakerId]} className="w-10 h-10" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <button
                          type="button"
                          onClick={() => setRenamingSpeaker(entry.speaker as SpeakerId)}
                          className="font-semibold text-[#1e3a8a] hover:underline"
                        >
                          {speakerNames[entry.speaker as SpeakerId]}
                        </button>
                        <span className="text-xs text-gray-500">{entry.time}</span>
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
              {notesReady ? (
                renderActionItems()
              ) : (
                <p className="text-sm text-slate-600">
                  {meetingStatus === 'failed'
                    ? 'Action items will appear after the recording is re-processed.'
                    : 'Action items will appear once your notes are ready.'}
                </p>
              )}

              {renderUploads('file-upload')}
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
