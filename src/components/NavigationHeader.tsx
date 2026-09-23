import React, { useState } from 'react';
import { AppScreen, PatientProfile } from '../types';
import { MedPassLogo, MedPassCrossIcon } from './brand/MedPassLogo';
import { CaduceusSymbol } from './brand/CaduceusSymbol';
import {
  Stethoscope,
  Wallet,
  Smartphone,
  Pill,
  AlertTriangle,
  FileSearch,
  ShieldCheck,
  UserCheck,
  HeartPulse,
  Plus,
  FileDown,
  Timer,
  ChevronDown,
  CheckCircle2,
  Lock,
  RotateCcw,
  Volume2,
  Sparkles,
  User,
  Film,
} from 'lucide-react';

interface NavigationHeaderProps {
  currentScreen: AppScreen;
  onSelectScreen: (screen: AppScreen) => void;
  currentPatient: PatientProfile;
  allPatients: PatientProfile[];
  onSelectPatient: (patient: PatientProfile) => void;
  sessionTimeLeft: number;
  onResetSession: () => void;
  onOpenAddModal: () => void;
  onOpenExportModal: () => void;
  onOpenEmergencyCard: () => void;
  hasContraindication: boolean;
  onOpenContraindication: () => void;
  onOpenAudioModal: () => void;
  onOpenOnboarding: () => void;
  onOpenLoginModal?: () => void;
  onReplayIntro?: () => void;
}

export const NavigationHeader: React.FC<NavigationHeaderProps> = ({
  currentScreen,
  onSelectScreen,
  currentPatient,
  allPatients,
  onSelectPatient,
  sessionTimeLeft,
  onResetSession,
  onOpenAddModal,
  onOpenExportModal,
  onOpenEmergencyCard,
  hasContraindication,
  onOpenContraindication,
  onOpenAudioModal,
  onOpenOnboarding,
  onOpenLoginModal,
  onReplayIntro,
}) => {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const navItems: { id: AppScreen; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'clinical-reader', label: '30s Clinical Reader', icon: <Stethoscope className="w-4 h-4" /> },
    { id: 'health-passport', label: 'Health Passport', icon: <Wallet className="w-4 h-4" /> },
    { id: 'mobile-wallet', label: 'Mobile Wallet', icon: <Smartphone className="w-4 h-4" /> },
    { id: 'active-medications', label: 'Active Meds', icon: <Pill className="w-4 h-4" /> },
    { id: 'allergies-warnings', label: 'Allergies & Warnings', icon: <AlertTriangle className="w-4 h-4" /> },
    { id: 'document-digitization', label: 'OCR Digitization', icon: <FileSearch className="w-4 h-4" /> },
    { id: 'privacy-audit-logs', label: 'Audit Logs', icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'clinical-onboarding', label: 'Onboarding Flow', icon: <UserCheck className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#ffffff] border-b border-[#bec9c5]/60 shadow-xs">
      {/* Top Global Command Bar */}
      <div className="max-w-[1500px] mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Brand & Ephemeral Indicator */}
        <div className="flex items-center gap-4">
          <div
            onClick={() => onSelectScreen('clinical-reader')}
            className="cursor-pointer group"
          >
            <MedPassLogo size="md" />
          </div>

          {/* Ephemeral Session Status Chip with Caduceus */}
          <div className="hidden sm:flex items-center gap-2 bg-[#e6f6ff] text-[#004f45] px-3 py-1 rounded-full border border-[#c9e7f7] text-xs font-medium">
            <CaduceusSymbol size={16} color="#005A4E" className="shrink-0" />
            <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse"></span>
            <span className="uppercase tracking-wider text-[11px] font-bold font-mono">Verified Session</span>
          </div>

          {hasContraindication && (
            <button
              onClick={onOpenContraindication}
              className="flex items-center gap-1.5 bg-[#ffdad6] text-[#ba1a1a] hover:bg-[#ffcdcc] px-2.5 py-1 rounded-full text-xs font-bold transition-colors animate-bounce shadow-xs"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Contraindication Active</span>
            </button>
          )}
        </div>

        {/* Center: Patient Card & Session Timer */}
        <div className="flex items-center gap-3">
          {/* Patient Selector */}
          <div className="relative">
            <button
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="flex items-center gap-2 bg-[#f4faff] hover:bg-[#e6f6ff] border border-[#bec9c5] px-3 py-1.5 rounded-lg text-xs transition-colors"
            >
              <div className="w-5 h-5 rounded-full bg-[#004f45] text-white flex items-center justify-center text-[10px] font-bold">
                {currentPatient.name.charAt(0)}
              </div>
              <div className="flex flex-col text-left">
                <span className="font-semibold text-[#001f2a] flex items-center gap-1.5">
                  {currentPatient.name} ({currentPatient.gender.charAt(0)}, {currentPatient.age}y)
                  <ChevronDown className="w-3.5 h-3.5 text-[#546067]" />
                </span>
                <span className="text-[10px] text-[#ba1a1a] font-bold">
                  {currentPatient.bloodType} • {currentPatient.isOrganDonor ? 'Donor' : 'Standard'}
                </span>
              </div>
            </button>

            {profileDropdownOpen && (
              <div className="absolute top-full mt-1.5 left-0 w-64 bg-white border border-[#bec9c5] rounded-xl shadow-xl z-50 p-1.5 animate-in fade-in zoom-in-95">
                <div className="px-3 py-2 text-[11px] font-semibold text-[#546067] uppercase tracking-wider border-b border-[#e6f6ff]">
                  Switch Patient Vault
                </div>
                {allPatients.map((patient) => (
                  <button
                    key={patient.id}
                    onClick={() => {
                      onSelectPatient(patient);
                      setProfileDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between p-2.5 rounded-lg text-left text-xs hover:bg-[#f4faff] transition-colors ${
                      patient.id === currentPatient.id ? 'bg-[#e6f6ff] font-semibold text-[#004f45]' : 'text-[#001f2a]'
                    }`}
                  >
                    <div className="flex flex-col">
                      <span>{patient.name}</span>
                      <span className="text-[11px] text-[#546067]">
                        {patient.relation} • {patient.bloodType}
                      </span>
                    </div>
                    {patient.id === currentPatient.id && <CheckCircle2 className="w-4 h-4 text-[#004f45]" />}
                  </button>
                ))}

                {onOpenLoginModal && (
                  <div className="pt-1.5 mt-1 border-t border-[#e6f6ff]">
                    <button
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        onOpenLoginModal();
                      }}
                      className="w-full flex items-center justify-center gap-1.5 p-2 rounded-lg text-xs font-bold text-[#004f45] bg-[#e6f6ff] hover:bg-[#c9e7f7] transition-colors"
                    >
                      <User className="w-3.5 h-3.5" />
                      <span>Edit Profile / Switch Account</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Session Timer Widget */}
          <div className="flex items-center gap-2 bg-[#f4faff] border border-[#bec9c5] px-3 py-1.5 rounded-lg text-xs">
            <Timer className="w-3.5 h-3.5 text-[#004f45]" />
            <div className="flex flex-col">
              <span className="text-[9px] text-[#546067] uppercase tracking-wider font-semibold">RAM Purge in</span>
              <span className="font-mono font-bold text-[#004f45] leading-none">{formatTime(sessionTimeLeft)}</span>
            </div>
            <button
              onClick={onResetSession}
              title="Extend Ephemeral Session"
              className="p-1 hover:bg-[#e6f6ff] rounded text-[#546067] hover:text-[#004f45] transition-colors ml-1"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Audio Feedback & Summary Button */}
          <button
            onClick={onOpenAudioModal}
            className="flex items-center gap-1.5 bg-[#e6f6ff] hover:bg-[#c9e7f7] text-[#004f45] border border-[#004f45]/30 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-2xs"
            title="Listen to or Download Audio Summary & Doctor Voice Notes"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Audio Summary</span>
          </button>

          {/* Replay Cinematic Intro */}
          {onReplayIntro && (
            <button
              onClick={onReplayIntro}
              className="flex items-center gap-1.5 bg-[#f4faff] hover:bg-[#e6f6ff] text-[#004f45] border border-[#004f45]/30 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors"
              title="Watch MedPass Cinematic Opening Animation"
            >
              <Film className="w-3.5 h-3.5 text-[#004f45]" />
              <span className="hidden lg:inline">Intro</span>
            </button>
          )}

          {/* Onboarding Tour Button */}
          <button
            onClick={onOpenOnboarding}
            className="flex items-center gap-1.5 bg-[#f4faff] hover:bg-[#e6f6ff] text-[#001f2a] border border-[#bec9c5] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
            title="Open Interactive Onboarding Walkthrough"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#004f45]" />
            <span className="hidden md:inline">Quick Tour</span>
          </button>

          <button
            onClick={onOpenEmergencyCard}
            className="flex items-center gap-1.5 bg-[#ffdad6] hover:bg-[#ffcdcc] text-[#ba1a1a] border border-[#ba1a1a]/30 px-3 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-colors shadow-2xs"
          >
            <HeartPulse className="w-3.5 h-3.5" />
            <span>Emergency Card</span>
          </button>

          <button
            onClick={onOpenExportModal}
            className="hidden md:flex items-center gap-1.5 border border-[#006a62] text-[#006a62] hover:bg-[#e6f6ff] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Export PDF</span>
          </button>

          <button
            onClick={onOpenAddModal}
            className="flex items-center gap-1.5 bg-[#004f45] hover:bg-[#003831] text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Record</span>
          </button>
        </div>
      </div>

      {/* Screen Navigation Tabs */}
      <div className="border-t border-[#bec9c5]/40 bg-[#f4faff] overflow-x-auto scrollbar-none">
        <div className="max-w-[1500px] mx-auto px-4 flex items-center gap-1.5 py-1.5">
          {navItems.map((item) => {
            const isActive = currentScreen === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === 'clinical-onboarding') {
                    onOpenOnboarding();
                  } else {
                    onSelectScreen(item.id);
                  }
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#004f45] text-white shadow-xs font-semibold'
                    : 'text-[#546067] hover:text-[#001f2a] hover:bg-[#e6f6ff]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.id === 'allergies-warnings' && hasContraindication && (
                  <span className="w-2 h-2 rounded-full bg-[#ba1a1a]"></span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
