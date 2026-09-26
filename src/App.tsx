import React, { useState, useEffect } from 'react';
import {
  AppScreen,
  PatientProfile,
  Medication,
  Allergy,
  MedicationHistoryItem,
  ClinicalDocument,
  AuditLogEvent,
  VitalRecord,
  PastVitalReading,
  AudioFeedbackNote,
} from './types';
import {
  PATIENTS,
  INITIAL_MEDICATIONS,
  INITIAL_ALLERGIES,
  MEDICATION_HISTORY,
  CLINICAL_DOCUMENTS,
  AUDIT_LOGS,
  INITIAL_VITALS,
  INITIAL_AUDIO_FEEDBACK,
} from './data/mockData';
import { NavigationHeader } from './components/NavigationHeader';
import { DoctorClinicalDashboard } from './components/screens/DoctorClinicalDashboard';
import { PatientHealthWallet } from './components/screens/PatientHealthWallet';
import { MobileWalletSimulator } from './components/screens/MobileWalletSimulator';
import { AllergiesWarningsView } from './components/screens/AllergiesWarningsView';
import { ActiveMedicationsView } from './components/screens/ActiveMedicationsView';
import { DocumentDigitizationView } from './components/screens/DocumentDigitizationView';
import { PrivacyAuditLogsView } from './components/screens/PrivacyAuditLogsView';
import { ClinicalOnboardingView } from './components/screens/ClinicalOnboardingView';
import { ContraindicationModal } from './components/modals/ContraindicationModal';
import { DocumentViewerModal } from './components/modals/DocumentViewerModal';
import { EmergencyCardModal } from './components/modals/EmergencyCardModal';
import { AddRecordModal } from './components/modals/AddRecordModal';
import { QRCodeModal } from './components/modals/QRCodeModal';
import { ExportPDFModal } from './components/modals/ExportPDFModal';
import { AudioFeedbackModal } from './components/modals/AudioFeedbackModal';
import { OnboardingFlowModal } from './components/onboarding/OnboardingFlowModal';
import { PatientLoginRegisterModal } from './components/auth/PatientLoginRegisterModal';
import { EntryAnimationOverlay } from './components/entry/EntryAnimationOverlay';
import { TouristGuideChatbot } from './components/chat/TouristGuideChatbot';

export const App: React.FC = () => {
  // Entry Animation on Opening Application
  const [isEntryAnimationActive, setIsEntryAnimationActive] = useState(true);

  // Navigation State
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('clinical-reader');


  // Patients State
  const [allPatients, setAllPatients] = useState<PatientProfile[]>(PATIENTS);
  const [currentPatient, setCurrentPatient] = useState<PatientProfile>(PATIENTS[0]);

  // Clinical Data State
  const [medications, setMedications] = useState<Medication[]>(INITIAL_MEDICATIONS);
  const [allergies, setAllergies] = useState<Allergy[]>(INITIAL_ALLERGIES);
  const [history, setHistory] = useState<MedicationHistoryItem[]>(MEDICATION_HISTORY);
  const [documents, setDocuments] = useState<ClinicalDocument[]>(CLINICAL_DOCUMENTS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEvent[]>(AUDIT_LOGS);
  const [vitals, setVitals] = useState<VitalRecord>(INITIAL_VITALS);
  const [audioNotes, setAudioNotes] = useState<AudioFeedbackNote[]>(INITIAL_AUDIO_FEEDBACK);

  const handleAddVitalReading = (newReading: PastVitalReading) => {
    setVitals((prev) => ({
      ...prev,
      bloodPressure: newReading.bloodPressure,
      heartRate: newReading.heartRate,
      bpStatus: newReading.bpStatus === 'Caution' ? 'Elevated' : 'Stable',
      lastCheckedDate: newReading.lastCheckedDate || newReading.timestamp,
      pastReadings: [newReading, ...(prev.pastReadings || [])],
    }));
  };

  // CDSS Alert State
  const [hasContraindication, setHasContraindication] = useState(true);

  // Ephemeral Session Timer (15 minutes = 900 seconds)
  const [sessionTimeLeft, setSessionTimeLeft] = useState(868); // ~14m 28s initial

  // Rotating 6-Digit Handshake Access Code
  const [sessionCode, setSessionCode] = useState('847291');
  const [codeTimer, setCodeTimer] = useState(525); // 08:45

  // Modals
  const [isContraindicationOpen, setIsContraindicationOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<ClinicalDocument | null>(null);
  const [isEmergencyCardOpen, setIsEmergencyCardOpen] = useState(false);
  const [isAddRecordOpen, setIsAddRecordOpen] = useState(false);
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [isExportPDFOpen, setIsExportPDFOpen] = useState(false);
  const [isAudioModalOpen, setIsAudioModalOpen] = useState(false);
  const [audioModalTab, setAudioModalTab] = useState<'summary' | 'doctor-feedback' | 'vault'>('summary');
  const [isPatientLoginOpen, setIsPatientLoginOpen] = useState(false);

  // Startup Onboarding Flow (Opens automatically right after entry animation or via Quick Tour)
  const [isOnboardingModalOpen, setIsOnboardingModalOpen] = useState(false);

  const handleSavePatientProfile = (newProfile: PatientProfile) => {
    setCurrentPatient(newProfile);
    setAllPatients((prev) => {
      const exists = prev.some((p) => p.id === newProfile.id);
      if (exists) {
        return prev.map((p) => (p.id === newProfile.id ? newProfile : p));
      }
      return [newProfile, ...prev];
    });
  };

  // Countdown timer effect for clinical reader session
  useEffect(() => {
    const interval = setInterval(() => {
      setSessionTimeLeft((prev) => (prev > 0 ? prev - 1 : 900));
      setCodeTimer((prev) => (prev > 0 ? prev - 1 : 600));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleRegenerateCode = () => {
    const random6 = Math.floor(100000 + Math.random() * 900000).toString();
    setSessionCode(random6);
    setCodeTimer(600);
  };

  const handleResetSession = () => {
    setSessionTimeLeft(900);
  };

  const handleCompleteSession = () => {
    // Add audit log for completed session
    const newLog: AuditLogEvent = {
      id: `log-${Date.now()}`,
      eventType: 'CLINICAL REVIEW',
      accessorName: 'Dr. Sarah Jenkins',
      facilityLocation: 'St. Mary’s General Hospital',
      timestamp: `JUST NOW • ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      sessionDuration: `${Math.floor((900 - sessionTimeLeft) / 60)}m ${(900 - sessionTimeLeft) % 60}s`,
      dataAccessed: ['Prescriptions', 'Allergies', 'Vitals', 'History Timeline'],
      securityStatus: 'RAM Purged Successfully',
      securityDetail: 'Protocol 7 zero-residual memory wipe confirmed',
    };
    setAuditLogs([newLog, ...auditLogs]);
    alert('Consultation Completed! Cryptographic keys revoked. Browser RAM purged with zero residual.');
    setSessionTimeLeft(900);
    setCurrentScreen('privacy-audit-logs');
  };

  const handleSelectAlternativeMed = (altMedName: string, dosage: string) => {
    // Replace Amoxicillin with the selected alternative (e.g. Azithromycin)
    setMedications((prev) =>
      prev.map((m) =>
        m.name.includes('Amoxicillin')
          ? {
              ...m,
              name: altMedName.split(' ')[0],
              genericName: altMedName,
              dosage: dosage.split(' ')[0],
              category: 'Non-Beta-Lactam Antibiotic',
              instructions: dosage,
              tierLabel: 'Gold Tier Verified',
            }
          : m
      )
    );
    setHasContraindication(false);
    alert(`Swapped prescription to ${altMedName}. Contraindication resolved!`);
  };

  const handleAddMedication = (newMed: Medication) => {
    setMedications([newMed, ...medications]);
  };

  const handleAddAllergy = (newAlg: Allergy) => {
    setAllergies([newAlg, ...allergies]);
  };

  const handleAddDocument = (newDoc: ClinicalDocument) => {
    setDocuments([newDoc, ...documents]);
  };

  const handleNavigateSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#f4faff] text-[#001f2a] flex flex-col font-sans selection:bg-[#004f45]/20 selection:text-[#004f45]">
      {/* Global Navigation Bar */}
      <NavigationHeader
        currentScreen={currentScreen}
        onSelectScreen={setCurrentScreen}
        currentPatient={currentPatient}
        allPatients={allPatients}
        onSelectPatient={setCurrentPatient}
        onUpdatePatient={handleSavePatientProfile}
        sessionTimeLeft={sessionTimeLeft}
        onResetSession={handleResetSession}
        onOpenAddModal={() => setIsAddRecordOpen(true)}
        onOpenExportModal={() => setIsExportPDFOpen(true)}
        onOpenEmergencyCard={() => setIsEmergencyCardOpen(true)}
        hasContraindication={hasContraindication}
        onOpenContraindication={() => setIsContraindicationOpen(true)}
        onOpenAudioModal={() => {
          setAudioModalTab('summary');
          setIsAudioModalOpen(true);
        }}
        onOpenOnboarding={() => setIsOnboardingModalOpen(true)}
        onOpenLoginModal={() => setIsPatientLoginOpen(true)}
        onReplayIntro={() => setIsEntryAnimationActive(true)}
      />

      {/* Main Screen Content Viewport */}
      <main className="flex-1">
        {currentScreen === 'clinical-reader' && (
          <DoctorClinicalDashboard
            patient={currentPatient}
            medications={medications}
            allergies={allergies}
            history={history}
            vitals={vitals}
            documents={documents}
            sessionTimeLeft={sessionTimeLeft}
            hasContraindication={hasContraindication}
            onAcknowledgeContraindication={() => setHasContraindication(false)}
            onViewAlternatives={() => setIsContraindicationOpen(true)}
            onSelectAlternative={handleSelectAlternativeMed}
            onCompleteSession={handleCompleteSession}
            onOpenDocument={(doc) => setSelectedDocument(doc)}
            onNavigateSection={handleNavigateSection}
            onAddRecord={() => setIsAddRecordOpen(true)}
            onAddVitalReading={handleAddVitalReading}
            audioNotes={audioNotes}
            onOpenAudioModal={(tab) => {
              if (tab) setAudioModalTab(tab);
              setIsAudioModalOpen(true);
            }}
          />
        )}

        {currentScreen === 'health-passport' && (
          <PatientHealthWallet
            patient={currentPatient}
            allPatients={allPatients}
            onSelectPatient={setCurrentPatient}
            onUpdatePatient={handleSavePatientProfile}
            medications={medications}
            allergies={allergies}
            documents={documents}
            auditLogs={auditLogs}
            vitals={vitals}
            onAddVitalReading={handleAddVitalReading}
            onOpenAddModal={() => setIsAddRecordOpen(true)}
            onOpenDocument={(doc) => setSelectedDocument(doc)}
            onOpenQRModal={() => setIsQRModalOpen(true)}
            onOpenEmergencyCard={() => setIsEmergencyCardOpen(true)}
            onViewAllMeds={() => setCurrentScreen('active-medications')}
            onViewAllAllergies={() => setCurrentScreen('allergies-warnings')}
            onViewAllLogs={() => setCurrentScreen('privacy-audit-logs')}
            onViewAllDocs={() => setCurrentScreen('document-digitization')}
            onSelectAlternative={handleSelectAlternativeMed}
            sessionCode={sessionCode}
            onRegenerateCode={handleRegenerateCode}
            sessionSeconds={codeTimer}
            onOpenAudioModal={() => {
              setAudioModalTab('summary');
              setIsAudioModalOpen(true);
            }}
          />
        )}

        {currentScreen === 'mobile-wallet' && (
          <MobileWalletSimulator
            patient={currentPatient}
            allPatients={allPatients}
            onSelectPatient={setCurrentPatient}
            medications={medications}
            allergies={allergies}
            documents={documents}
            sessionCode={sessionCode}
            onRegenerateCode={handleRegenerateCode}
            audioNotes={audioNotes}
          />
        )}

        {currentScreen === 'active-medications' && (
          <ActiveMedicationsView
            medications={medications}
            history={history}
            patient={currentPatient}
            onAddMedication={() => setIsAddRecordOpen(true)}
            onOpenExportModal={() => setIsExportPDFOpen(true)}
            hasContraindication={hasContraindication}
            onOpenContraindication={() => setIsContraindicationOpen(true)}
          />
        )}

        {currentScreen === 'allergies-warnings' && (
          <AllergiesWarningsView
            allergies={allergies}
            patient={currentPatient}
            medications={medications}
            onAddAllergy={() => setIsAddRecordOpen(true)}
            onOpenContraindication={() => setIsContraindicationOpen(true)}
            onSelectAlternative={handleSelectAlternativeMed}
            hasContraindication={hasContraindication}
          />
        )}

        {currentScreen === 'document-digitization' && (
          <DocumentDigitizationView
            documents={documents}
            patient={currentPatient}
            onOpenDocument={(doc) => setSelectedDocument(doc)}
            onAddDocument={handleAddDocument}
          />
        )}

        {currentScreen === 'privacy-audit-logs' && (
          <PrivacyAuditLogsView auditLogs={auditLogs} patient={currentPatient} />
        )}

        {currentScreen === 'clinical-onboarding' && (
          <ClinicalOnboardingView onCompleteOnboarding={() => setCurrentScreen('clinical-reader')} />
        )}
      </main>

      {/* Global Interactive Modals */}
      <ContraindicationModal
        isOpen={isContraindicationOpen}
        onClose={() => setIsContraindicationOpen(false)}
        onSelectAlternative={handleSelectAlternativeMed}
      />

      <DocumentViewerModal
        isOpen={!!selectedDocument}
        document={selectedDocument}
        onClose={() => setSelectedDocument(null)}
      />

      <EmergencyCardModal
        isOpen={isEmergencyCardOpen}
        onClose={() => setIsEmergencyCardOpen(false)}
        patient={currentPatient}
        allergies={allergies}
        medications={medications}
      />

      <AddRecordModal
        isOpen={isAddRecordOpen}
        onClose={() => setIsAddRecordOpen(false)}
        patient={currentPatient}
        onAddMedication={handleAddMedication}
        onAddAllergy={handleAddAllergy}
      />

      <QRCodeModal
        isOpen={isQRModalOpen}
        onClose={() => setIsQRModalOpen(false)}
        patient={currentPatient}
        sessionCode={sessionCode}
        onRegenerateCode={handleRegenerateCode}
        sessionSeconds={codeTimer}
      />

      <ExportPDFModal
        isOpen={isExportPDFOpen}
        onClose={() => setIsExportPDFOpen(false)}
        patient={currentPatient}
        medications={medications}
        allergies={allergies}
        vitals={vitals}
      />

      {/* Audio Feedback & Voice Notes Modal (Listen & Download) */}
      <AudioFeedbackModal
        isOpen={isAudioModalOpen}
        onClose={() => setIsAudioModalOpen(false)}
        patient={currentPatient}
        medications={medications}
        allergies={allergies}
        vitals={vitals}
        audioNotes={audioNotes}
        onSaveDoctorFeedback={(newNote) => setAudioNotes([newNote, ...audioNotes])}
        initialTab={audioModalTab}
      />

      {/* Onboarding Flow On Startup of Website & Mobile App */}
      <OnboardingFlowModal
        isOpen={isOnboardingModalOpen}
        onClose={() => setIsOnboardingModalOpen(false)}
        onSelectScreen={setCurrentScreen}
        initialMode={currentScreen === 'mobile-wallet' ? 'mobile' : 'website'}
      />

      {/* Patient Profile Setup / Login Starting from What's your name? */}
      <PatientLoginRegisterModal
        isOpen={isPatientLoginOpen}
        onClose={() => setIsPatientLoginOpen(false)}
        currentPatient={currentPatient}
        allPatients={allPatients}
        onSelectPatient={setCurrentPatient}
        onSaveNewPatient={handleSavePatientProfile}
      />

      {/* Cinematic Opening Entry Animation matching medical telemetry sequence */}
      {isEntryAnimationActive && (
        <EntryAnimationOverlay
          onComplete={() => {
            setIsEntryAnimationActive(false);
            setIsOnboardingModalOpen(true);
          }}
        />
      )}

      {/* Non-Medical Site Tourist Guide Chatbot */}
      <TouristGuideChatbot
        onNavigateScreen={setCurrentScreen}
        onOpenEmergencyCard={() => setIsEmergencyCardOpen(true)}
      />
    </div>
  );
};
export default App;
