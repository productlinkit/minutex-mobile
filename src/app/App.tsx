import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { MeetingDetail } from './components/MeetingDetail';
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
import { Toaster, toast } from 'sonner';

// Consent for sending meeting content to third-party AI providers
const AI_CONSENT_KEY = 'minutex.aiConsent';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [view, setView] = useState<'dashboard' | 'meeting' | 'profile'>('dashboard');
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(null);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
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

  // Subscription plan state (shared across Sidebar, Subscription & Usage, Upgrade)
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
    setIsAuthenticated(true);
    toast.success("Welcome back, Alex!");
  };

  const handleDeleteAccount = () => {
    try {
      localStorage.removeItem(AI_CONSENT_KEY);
    } catch {
      // nothing stored
    }
    setAiConsent(false);
    setActiveMeeting(null);
    setCurrentPlanId('free');
    setCurrentBilling('monthly');
    setPaymentMethod(null);
    setIsAuthenticated(false);
    setView('dashboard');
    setActiveTab('dashboard');
    toast.success('Your account and all of its data have been deleted.');
  };

  const handleLogout = () => {
      setIsAuthenticated(false);
      setView('dashboard');
      setActiveTab('dashboard');
  };

  const handleSelectMeeting = (id: string) => {
    setSelectedMeetingId(id);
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
  const handleRecordingProcessed = () => {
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
        />
      );
    }

    if (activeTab === 'meetings') {
      return <MyMeetings onSelectMeeting={handleSelectMeeting} />;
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
          onUpgrade={() => setActiveTab('upgrade')}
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
          onBack={() => setActiveTab('usage')}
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

    // Default to Dashboard view
    return (
      <Dashboard 
        onSelectMeeting={handleSelectMeeting} 
        activeMeeting={activeMeeting} 
        onOpenTranscript={handleOpenTranscript}
        onStopRecording={handleStopRecording}
        onStartInPerson={() => requireAIConsent(() => handleStartLiveRecording())}
        onStartOnline={(url) => requireAIConsent(() => handleStartLiveRecording(url))}
      />
    );
  };

  if (!isAuthenticated) {
    return (
      <>
        <Toaster position="bottom-right" theme="light" />
        <Login onLogin={handleLogin} />
      </>
    );
  }

  return (
    <div className="flex h-screen w-full bg-gradient-to-br from-[#eff6ff] via-[#f8fafc] to-[#eff6ff] font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      <Toaster position="bottom-right" theme="light" />
      
      {/* Modals */}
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

      {/* Left Sidebar */}
      <Sidebar
        activeTab={activeTab}
        planId={currentPlanId}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          // Clear filter when manually navigating
          if (tab !== 'members') setInitialDepartment(undefined);
          // Always reset to dashboard view (which handles tab content) when navigation changes
          setView('dashboard');
        }}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          onInsertLink={() => requireAIConsent(() => setIsLinkModalOpen(true))}
          onRecordMeeting={() => requireAIConsent(() => setIsRecordModalOpen(true))}
          onOpenProfile={() => setView('profile')}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onOpenNotifications={() => {
            setActiveTab('notifications');
            setView('dashboard');
          }}
          onLogout={handleLogout}
          notificationCount={2}
        />
        
        {/* Dynamic Content */}
        <main className="flex-1 flex overflow-hidden">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
