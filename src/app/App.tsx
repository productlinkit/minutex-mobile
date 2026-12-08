import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BottomNav, type BottomNavTab } from './components/BottomNav';
import { NewMeetingSheet } from './components/NewMeetingSheet';
import { OfflineBanner } from './components/OfflineBanner';
import { MoreMenu } from './components/MoreMenu';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { MeetingDetail, RecordingInfo } from './components/MeetingDetail';
import { MyMeetings } from './components/MyMeetings';
import { MyCalendar } from './components/MyCalendar';
import { MyActionItems } from './components/MyActionItems';
import { LinkedApps } from './components/LinkedApps';
import { SubscriptionUsage } from './components/SubscriptionUsage';
import { UpgradePlan } from './components/UpgradePlan';
import type { PlanId, Billing, PaymentMethodInfo } from './components/plans';
import { MemberManagement } from './components/MemberManagement';
import { RoleManagement } from './components/RoleManagement';
import { CompanyManagement } from './components/CompanyManagement';
import { Templates } from './components/Templates';
import { AIConfiguration } from './components/AIConfiguration';
import { AIAnalytics } from './components/AIAnalytics';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { Reports } from './components/Reports';
import { Profile } from './components/Profile';
import { Notifications } from './components/Notifications';
import { InsertLinkModal } from './components/InsertLinkModal';
import { RecordMeetingModal } from './components/RecordMeetingModal';
import { Login } from './components/Login';
import { AIPrivacyModal } from './components/AIPrivacyModal';
import { TourGuide, createHomeTourSteps } from './components/TourGuide';
import { RecordFlow } from './components/RecordFlow';
import { AddDeviceFlow } from './components/AddDeviceFlow';
import { DeviceRecordFlow } from './components/DeviceRecordFlow';
import { DeviceSyncFlow, DeviceRecording } from './components/DeviceSyncFlow';
import type { ConnectedDevice } from './components/DeviceStatusCard';
import type { LauncherMode } from './components/MeetingLauncher';
import { Toaster, toast } from 'sonner';

// Consent for sending meeting content to third-party AI providers
const AI_CONSENT_KEY = 'minutex.aiConsent';
// The last Minutex recorder this browser paired with
const PAIRED_DEVICE_KEY = 'minutex.pairedDevice';
// Simulated time to reconnect to a device that was paired before
const RECONNECT_MS = 1800;

// Recordings made on the device itself (offline), waiting to be synced
function mockDeviceRecordings(): DeviceRecording[] {
  const ago = (hours: number) => new Date(Date.now() - hours * 3600 * 1000);
  return [
    { id: 'dev-rec-1', title: 'REC 001 · Client call', date: ago(3), seconds: 1471, sizeMb: 2.9 },
    { id: 'dev-rec-2', title: 'REC 002 · Team brainstorm', date: ago(20), seconds: 2735, sizeMb: 4.1 },
    { id: 'dev-rec-3', title: 'REC 003 · Voice memo', date: ago(27), seconds: 184, sizeMb: 1.2 },
  ];
}

function loadPairedDevice(): ConnectedDevice | null {
  try {
    const raw = localStorage.getItem(PAIRED_DEVICE_KEY);
    return raw ? (JSON.parse(raw) as ConnectedDevice) : null;
  } catch {
    return null;
  }
}

function savePairedDevice(device: ConnectedDevice | null) {
  try {
    if (device) localStorage.setItem(PAIRED_DEVICE_KEY, JSON.stringify(device));
    else localStorage.removeItem(PAIRED_DEVICE_KEY);
  } catch {
    // storage unavailable - the pairing just won't be remembered
  }
}
// Remembers that the home tour has already been shown
const TOUR_KEY = 'minutex.homeTourDone';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [view, setView] = useState<'dashboard' | 'meeting' | 'profile'>('dashboard');
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(null);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  // Full-screen record flow, phones only
  const [isRecordFlowOpen, setIsRecordFlowOpen] = useState(false);
  const [isAddDeviceOpen, setIsAddDeviceOpen] = useState(false);
  const [connectedDevice, setConnectedDevice] = useState<ConnectedDevice | null>(null);
  // A device paired before stays listed on home, even while disconnected
  const [pairedDevice, setPairedDevice] = useState<ConnectedDevice | null>(loadPairedDevice);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [isDeviceRecordOpen, setIsDeviceRecordOpen] = useState(false);
  const [isDeviceSyncOpen, setIsDeviceSyncOpen] = useState(false);
  // Full-screen in-person recording with the phone's microphone
  const [isMicRecordOpen, setIsMicRecordOpen] = useState(false);
  // Bottom sheet from the + button in the bottom nav
  const [isNewMeetingOpen, setIsNewMeetingOpen] = useState(false);
  const [upgradeReturnTab, setUpgradeReturnTab] = useState('usage');
  // Home search hands its query to My Meetings
  const [meetingsQuery, setMeetingsQuery] = useState('');
  // Last opened meeting, for "Continue where you left off" on Home
  const [lastOpenedMeetingId, setLastOpenedMeetingId] = useState<string | null>(() => {
    try {
      return localStorage.getItem('minutex.lastMeeting');
    } catch {
      return null;
    }
  });
  const [deviceRecordings, setDeviceRecordings] = useState<DeviceRecording[]>(mockDeviceRecordings);
  // Details of the latest recording, shown on its meeting page
  const [lastRecording, setLastRecording] = useState<RecordingInfo | null>(null);
  const notificationCount = 2;
  const [activeMeeting, setActiveMeeting] = useState<{status: 'joining' | 'recording', url: string} | null>(null);
  const [showTranscript, setShowTranscript] = useState(true);
  
  // Navigation State Extras
  const [initialDepartment, setInitialDepartment] = useState<string | undefined>(undefined);

  // AI privacy consent, asked once before the first AI-powered action
  const [aiConsent, setAiConsent] = useState<boolean>(() => {
    try {
      return localStorage.getItem(AI_CONSENT_KEY) === 'accepted';
    } catch {
      return false;
    }
  });
  const [pendingAIAction, setPendingAIAction] = useState<(() => void) | null>(null);

  // Guided tour of the home screen. The launcher mode lives here so the tour
  // can switch tabs while it explains them.
  const [isTourOpen, setIsTourOpen] = useState(false);
  // "Record your meeting" hint over the center nav button, once per login
  const [showRecordHint, setShowRecordHint] = useState(false);
  const recordHintShownRef = useRef(false);
  const [launcherMode, setLauncherMode] = useState<LauncherMode>('in-person');
  const tourSteps = useMemo(
    () => createHomeTourSteps({ onSelectLauncherMode: setLauncherMode }),
    []
  );

  // Runs once per browser, after the dashboard has had time to render
  useEffect(() => {
    if (!isAuthenticated) return;
    try {
      if (localStorage.getItem(TOUR_KEY) === '1') return;
    } catch {
      return;
    }
    const timer = window.setTimeout(() => setIsTourOpen(true), 800);
    return () => window.clearTimeout(timer);
  }, [isAuthenticated]);

  const handleCloseTour = (completed: boolean) => {
    setIsTourOpen(false);
    try {
      localStorage.setItem(TOUR_KEY, '1');
    } catch {
      // storage unavailable - the tour will show again next time
    }
    if (completed) toast.success("You're all set. Start your first meeting whenever you're ready.");
  };

  // Runs an AI-powered action, asking for privacy consent the first time.
  const requireAIConsent = (action: () => void) => {
    if (aiConsent) {
      action();
      return;
    }
    setPendingAIAction(() => action);
  };

  const handleAcceptAIConsent = () => {
    try {
      localStorage.setItem(AI_CONSENT_KEY, 'accepted');
    } catch {
      // storage unavailable - consent lasts for this session only
    }
    setAiConsent(true);
    const action = pendingAIAction;
    setPendingAIAction(null);
    action?.();
  };

  const handleDeclineAIConsent = () => {
    setPendingAIAction(null);
    toast.info('AI features stay off until you accept the privacy terms.');
  };

  // Subscription plan state (shared across More, Subscription & Usage, Upgrade)
  const [currentPlanId, setCurrentPlanId] = useState<PlanId>('free');
  const [currentBilling, setCurrentBilling] = useState<Billing>('monthly');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodInfo | null>(null);

  const handlePlanUpgraded = (planId: PlanId, billing: Billing, payment: PaymentMethodInfo) => {
    setCurrentPlanId(planId);
    setCurrentBilling(billing);
    setPaymentMethod(payment);
  };

  const handleCancelPlan = () => {
    setCurrentPlanId('free');
    setCurrentBilling('monthly');
    setPaymentMethod(null);
  };

  const handleLogin = () => {
    recordHintShownRef.current = false;
    setIsAuthenticated(true);
    toast.success("Welcome back, Alex!");
  };

  const handleDeleteAccount = () => {
    try {
      localStorage.removeItem(AI_CONSENT_KEY);
      localStorage.removeItem(PAIRED_DEVICE_KEY);
    } catch {
      // nothing stored
    }
    setAiConsent(false);
    setActiveMeeting(null);
    setConnectedDevice(null);
    setPairedDevice(null);
    setIsReconnecting(false);
    setCurrentPlanId('free');
    setCurrentBilling('monthly');
    setPaymentMethod(null);
    setIsAuthenticated(false);
    setView('dashboard');
    setActiveTab('dashboard');
    toast.success('Your account and all of its data have been deleted.');
  };

  // Reconnect attempt in progress, cleared on unmount/logout
  useEffect(() => {
    if (!isReconnecting || !pairedDevice) return;
    const timer = window.setTimeout(() => {
      setIsReconnecting(false);
      setConnectedDevice(pairedDevice);
      toast.success(`${pairedDevice.name} connected`);
    }, RECONNECT_MS);
    return () => window.clearTimeout(timer);
  }, [isReconnecting, pairedDevice]);

  const handleDeviceConnected = (device: ConnectedDevice) => {
    setIsReconnecting(false);
    setPairedDevice(device);
    savePairedDevice(device);
    setConnectedDevice(device);
    // Land on Home, where the device card shows it's ready to record
    setView('dashboard');
    setActiveTab('dashboard');
  };

  const deviceStatus = connectedDevice ? 'connected' : isReconnecting ? 'connecting' : 'disconnected';

  const handleReconnectDevice = () => {
    if (!pairedDevice || connectedDevice) return;
    setIsReconnecting(true);
  };

  const handleDisconnectDevice = () => {
    if (!connectedDevice) return;
    toast.success(`${connectedDevice.name} disconnected`);
    setConnectedDevice(null);
  };

  const handleForgetDevice = () => {
    if (!pairedDevice) return;
    toast.success(`${pairedDevice.name} removed`);
    setIsReconnecting(false);
    setConnectedDevice(null);
    setPairedDevice(null);
    savePairedDevice(null);
    setDeviceRecordings(mockDeviceRecordings());
  };

  const handleRecordingSynced = (rec: DeviceRecording) => {
    setDeviceRecordings((list) => list.filter((r) => r.id !== rec.id));
  };

  const handleOpenSyncedRecording = (rec: DeviceRecording) => {
    setIsDeviceSyncOpen(false);
    handleRecordingProcessed({
      title: rec.title,
      seconds: rec.seconds,
      source: pairedDevice?.name ?? 'Minutex Note',
      date: rec.date,
    });
  };

  const handleLogout = () => {
      setConnectedDevice(null);
      setIsReconnecting(false);
      setIsAuthenticated(false);
      setView('dashboard');
      setActiveTab('dashboard');
  };

  const handleSelectMeeting = (id: string) => {
    setSelectedMeetingId(id);
    setLastOpenedMeetingId(id);
    try {
      localStorage.setItem('minutex.lastMeeting', id);
    } catch {
      /* storage unavailable; the card just won't persist */
    }
    setView('meeting');
    setShowTranscript(true); // Reset to showing transcript for normal meetings
  };

  const handleBackToDashboard = () => {
    setView('dashboard');
    setSelectedMeetingId(null);
  };

  // Go straight into the live-recording meeting detail (no modal step).
  // Also mark the meeting as active so the dashboard keeps showing the
  // "Ongoing Session" banner (with the character) while it's recording.
  const handleStartLiveRecording = (url?: string) => {
    setActiveMeeting({ status: 'recording', url: url?.trim() || 'In-person session' });
    setSelectedMeetingId('live');
    setShowTranscript(true);
    setView('meeting');
  };

  const handleInsertLink = (url: string) => {
    setIsLinkModalOpen(false);
    // Set initial joining state
    setActiveMeeting({ status: 'joining', url });
    
    // Simulate connection delay then switch to recording
    setTimeout(() => {
      setActiveMeeting({ status: 'recording', url });
      toast.success("Recording started for " + url);
    }, 3000);
  };

  const handleFinishRecording = () => {
    setIsRecordModalOpen(false);
    toast.success("Processed successfully. Generating summary...");
    
    // Simulate processing delay
    setTimeout(() => {
        // Navigate to meeting detail in "Summary Only" mode
        // We'll use the first mock meeting as the "newly recorded" one for the demo
        setSelectedMeetingId('m1'); 
        setShowTranscript(false); // Hide transcript for this flow
        setView('meeting');
    }, 1500);
  };

  const handleOpenTranscript = () => {
    setSelectedMeetingId('live');
    setView('meeting');
    setShowTranscript(true);
  };

  const handleStopRecording = () => {
    setActiveMeeting(null);
    toast.success("Recording saved successfully");
    // Optionally add logic to save the meeting to the list
  };

  // Called after the staged "processing" screen finishes on a live recording.
  // Land on a fully generated meeting (transcript + summary populated).
  const handleRecordingProcessed = (recording?: RecordingInfo) => {
    setLastRecording(recording ?? { seconds: 0, source: 'Browser', date: new Date() });
    setActiveMeeting(null);
    setSelectedMeetingId('recorded');
    setShowTranscript(true);
    setView('meeting');
    toast.success('Recording processed. Notes are ready.');
  };

  const handleEndLiveMeeting = () => {
    setActiveMeeting(null);
    setView('dashboard');
    setSelectedMeetingId(null);
    toast.success("Meeting ended. Recording saved successfully");
  };

  const handleManageMembers = (department: string) => {
    setInitialDepartment(department);
    setActiveTab('members');
  };

  // First visit to Home after signing in: point out the record button for a
  // moment. Waits for the welcome tour so the two never overlap.
  const isOnHome = isAuthenticated && view === 'dashboard' && activeTab === 'dashboard';
  useEffect(() => {
    if (!isOnHome || isTourOpen || recordHintShownRef.current) {
      if (isTourOpen) setShowRecordHint(false);
      return;
    }
    const show = window.setTimeout(() => {
      recordHintShownRef.current = true;
      setShowRecordHint(true);
    }, 1200);
    return () => window.clearTimeout(show);
  }, [isOnHome, isTourOpen]);

  useEffect(() => {
    if (!showRecordHint) return;
    const hide = window.setTimeout(() => setShowRecordHint(false), 2000);
    return () => window.clearTimeout(hide);
  }, [showRecordHint]);

  // Bottom nav and the More page both navigate through here
  const navigateTo = (tab: string) => {
    // Plans can be opened from More or from Subscription; Back returns there
    if (tab === 'upgrade') setUpgradeReturnTab(activeTab);
    setActiveTab(tab);
    // Clear the department filter when navigating by hand
    if (tab !== 'members') setInitialDepartment(undefined);
    setView('dashboard');
  };

  // Pages opened from More keep the More tab highlighted
  const bottomNavTab: BottomNavTab | null =
    view === 'profile'
      ? null
      : activeTab === 'dashboard' || activeTab === 'meetings' || activeTab === 'calendar'
        ? activeTab
        : 'more';

  const renderContent = () => {
    if (view === 'profile') {
      return <Profile onDeleteAccount={handleDeleteAccount} />;
    }

    if (view === 'meeting') {
      return (
        <MeetingDetail 
          meetingId={selectedMeetingId}
          onBack={handleBackToDashboard}
          showTranscript={showTranscript}
          onEndLiveMeeting={handleEndLiveMeeting}
          onRecordingProcessed={handleRecordingProcessed}
          recording={selectedMeetingId === 'recorded' ? lastRecording : null}
        />
      );
    }

    if (activeTab === 'meetings') {
      return <MyMeetings key={meetingsQuery} onSelectMeeting={handleSelectMeeting} initialQuery={meetingsQuery} onRecordFirstMeeting={() => setIsNewMeetingOpen(true)} />;
    }

    if (activeTab === 'calendar') {
      return <MyCalendar />;
    }

    if (activeTab === 'action-items') {
      return <MyActionItems />;
    }

    if (activeTab === 'apps') {
      return <LinkedApps />;
    }

    if (activeTab === 'usage') {
      return (
        <SubscriptionUsage
          onUpgrade={() => navigateTo('upgrade')}
          planId={currentPlanId}
          billing={currentBilling}
          paymentMethod={paymentMethod}
          onChangePayment={setPaymentMethod}
          onCancelPlan={handleCancelPlan}
        />
      );
    }

    if (activeTab === 'upgrade') {
      return (
        <UpgradePlan
          onBack={() => setActiveTab(upgradeReturnTab)}
          onSuccess={handlePlanUpgraded}
          currentPlanId={currentPlanId}
        />
      );
    }

    if (activeTab === 'members') {
      return <MemberManagement initialDepartment={initialDepartment} />;
    }

    if (activeTab === 'roles') {
      return <RoleManagement />;
    }

    if (activeTab === 'company') {
      return <CompanyManagement onManageMembers={handleManageMembers} />;
    }

    if (activeTab === 'templates') {
      return <Templates />;
    }

    if (activeTab === 'ai-config') {
      return <AIConfiguration />;
    }

    if (activeTab === 'ai-analytics') {
      return <AIAnalytics />;
    }

    if (activeTab === 'analytics-dashboard') {
      return <AnalyticsDashboard />;
    }

    if (activeTab === 'reports') {
      return <Reports />;
    }

    if (activeTab === 'notifications') {
      return <Notifications />;
    }

    if (activeTab === 'more') {
      return (
        <MoreMenu
          onSelect={navigateTo}
          planId={currentPlanId}
          notificationCount={notificationCount}
          isAdmin
          deviceName={pairedDevice?.name}
          deviceStatus={deviceStatus}
          onAddDevice={() => setIsAddDeviceOpen(true)}
        />
      );
    }

    // Default to Dashboard view
    return (
      <Dashboard 
        onSelectMeeting={handleSelectMeeting} 
        activeMeeting={activeMeeting} 
        onOpenTranscript={handleOpenTranscript}
        onStopRecording={handleStopRecording}
        onStartInPerson={() => requireAIConsent(() => setIsMicRecordOpen(true))}
        onStartOnline={(url) => requireAIConsent(() => handleStartLiveRecording(url))}
        onStartTour={() => setIsTourOpen(true)}
        // "Record in person" goes straight to the recording screen on phones too
        onOpenRecordFlow={() => requireAIConsent(() => setIsMicRecordOpen(true))}
        launcherMode={launcherMode}
        onLauncherModeChange={setLauncherMode}
        pairedDevice={pairedDevice}
        deviceStatus={connectedDevice ? 'connected' : isReconnecting ? 'connecting' : 'disconnected'}
        onConnectDevice={handleReconnectDevice}
        onForgetDevice={handleForgetDevice}
        onDisconnectDevice={handleDisconnectDevice}
        onRecordWithDevice={() => requireAIConsent(() => setIsDeviceRecordOpen(true))}
        devicePendingCount={deviceRecordings.length}
        onSyncDevice={() => requireAIConsent(() => setIsDeviceSyncOpen(true))}
        onViewAll={(query) => {
          setMeetingsQuery(query ?? '');
          navigateTo('meetings');
        }}
        lastOpenedMeetingId={lastOpenedMeetingId}
        onRecordFirstMeeting={() => setIsNewMeetingOpen(true)}
      />
    );
  };

  if (!isAuthenticated) {
    return (
      <>
        <Toaster position="top-center" theme="light" />
        <Login onLogin={handleLogin} />
      </>
    );
  }

  return (
    <div className="flex h-screen w-full bg-gradient-to-br from-[#eff6ff] via-[#f8fafc] to-[#eff6ff] font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      <Toaster position="top-center" theme="light" />
      <OfflineBanner />

      {/* Modals */}
      <TourGuide isOpen={isTourOpen} steps={tourSteps} onClose={handleCloseTour} />

      <RecordFlow
        isOpen={isRecordFlowOpen}
        onClose={() => setIsRecordFlowOpen(false)}
        onStartRecording={() => handleStartLiveRecording()}
        onFinishRecording={() => handleRecordingProcessed({ seconds: 0, source: 'External device', date: new Date() })}
      />

      <AddDeviceFlow
        isOpen={isAddDeviceOpen}
        onClose={() => setIsAddDeviceOpen(false)}
        pairedDevice={pairedDevice}
        pairedStatus={connectedDevice ? 'connected' : isReconnecting ? 'connecting' : 'disconnected'}
        onReconnect={() => {
          handleReconnectDevice();
          setView('dashboard');
          setActiveTab('dashboard');
        }}
        onConnected={handleDeviceConnected}
      />

      <DeviceRecordFlow
        isOpen={isMicRecordOpen}
        onClose={() => setIsMicRecordOpen(false)}
        onFinished={handleRecordingProcessed}
      />

      {connectedDevice && (
        <DeviceSyncFlow
          isOpen={isDeviceSyncOpen}
          device={connectedDevice}
          recordings={deviceRecordings}
          onClose={() => setIsDeviceSyncOpen(false)}
          onSynced={handleRecordingSynced}
          onOpenRecording={handleOpenSyncedRecording}
        />
      )}

      {connectedDevice && (
        <DeviceRecordFlow
          isOpen={isDeviceRecordOpen}
          device={connectedDevice}
          onClose={() => setIsDeviceRecordOpen(false)}
          onFinished={handleRecordingProcessed}
        />
      )}

      <NewMeetingSheet
        isOpen={isNewMeetingOpen}
        onClose={() => setIsNewMeetingOpen(false)}
        onInPerson={() => requireAIConsent(() => setIsMicRecordOpen(true))}
        deviceName={pairedDevice?.name}
        deviceStatus={deviceStatus}
        onRecordWithDevice={() => requireAIConsent(() => setIsDeviceRecordOpen(true))}
        onAddDevice={() => setIsAddDeviceOpen(true)}
        onOnline={(url) => requireAIConsent(() => handleStartLiveRecording(url))}
        onUpload={(file) =>
          requireAIConsent(() => {
            toast.success('Generating notes from ' + file.name);
            handleRecordingProcessed({
              title: file.name.replace(/\.[^.]+$/, ''),
              seconds: 0,
              source: 'Upload',
              date: new Date(),
            });
          })
        }
      />

      <AIPrivacyModal
        isOpen={pendingAIAction !== null}
        onAccept={handleAcceptAIConsent}
        onDecline={handleDeclineAIConsent}
      />

      <InsertLinkModal 
        isOpen={isLinkModalOpen} 
        onClose={() => setIsLinkModalOpen(false)}
        onSubmit={handleInsertLink}
      />

      <RecordMeetingModal
        isOpen={isRecordModalOpen}
        onClose={() => setIsRecordModalOpen(false)}
        onFinish={handleFinishRecording}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* The meeting page has its own top bar on phones */}
        <div className={view === 'meeting' ? 'hidden lg:block' : undefined}>
        <Header
          onInsertLink={() => requireAIConsent(() => setIsLinkModalOpen(true))}
          onRecordMeeting={() => requireAIConsent(() => setIsRecordModalOpen(true))}
          onOpenProfile={() => setView('profile')}
          onAddDevice={() => setIsAddDeviceOpen(true)}
          onLogout={handleLogout}
        />
        </div>
        
        {/* Dynamic Content */}
        <main className="flex-1 flex overflow-hidden">
          {renderContent()}
        </main>

        {/* The meeting page is full screen with its own back button */}
        {view !== 'meeting' && (
          <BottomNav
            active={bottomNavTab}
            onSelect={(tab) => {
              // The nav opens My Meetings unfiltered
              if (tab === 'meetings') setMeetingsQuery('');
              navigateTo(tab);
            }}
            onNewMeeting={() => {
              setShowRecordHint(false);
              setIsNewMeetingOpen(true);
            }}
            showRecordHint={showRecordHint}
            hasUnread={notificationCount > 0}
          />
        )}
      </div>
    </div>
  );
}
