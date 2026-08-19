import React, { useState, useEffect } from 'react';
import { PatientProfile, Medication, Allergy, ClinicalDocument } from '../../types';
import { MedPassLogo, MedPassCrossIcon } from '../brand/MedPassLogo';
import { CaduceusSymbol } from '../brand/CaduceusSymbol';
import {
  Shield,
  QrCode,
  Camera,
  AlertTriangle,
  FileText,
  HeartPulse,
  RotateCcw,
  CheckCircle2,
  Copy,
  ChevronRight,
  Sparkles,
  Smartphone,
  Maximize2,
  Minimize2,
  Lock,
  Plus,
} from 'lucide-react';

interface MobileWalletSimulatorProps {
  patient: PatientProfile;
  allPatients: PatientProfile[];
  onSelectPatient: (p: PatientProfile) => void;
  medications: Medication[];
  allergies: Allergy[];
  documents: ClinicalDocument[];
  sessionCode: string;
  onRegenerateCode: () => void;
  onOpenQRModal: () => void;
  onOpenEmergencyCard: () => void;
  onOpenAddModal: () => void;
  onOpenDocument: (doc: ClinicalDocument) => void;
  onViewAllMeds: () => void;
  onViewAllAllergies: () => void;
  onViewAllDocs: () => void;
}

export const MobileWalletSimulator: React.FC<MobileWalletSimulatorProps> = ({
  patient,
  allPatients,
  onSelectPatient,
  medications,
  allergies,
  documents,
  sessionCode,
  onRegenerateCode,
  onOpenQRModal,
  onOpenEmergencyCard,
  onOpenAddModal,
  onOpenDocument,
  onViewAllMeds,
  onViewAllAllergies,
  onViewAllDocs,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(45);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'records' | 'scan' | 'emergency'>('home');
  const [isFramed, setIsFramed] = useState(true);
  const [isSimulatingScan, setIsSimulatingScan] = useState(false);

  // Rotating countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          onRegenerateCode();
          return 45;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [onRegenerateCode]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(sessionCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSimulateCameraScan = () => {
    setIsSimulatingScan(true);
    setTimeout(() => {
      setIsSimulatingScan(false);
      onOpenAddModal();
    }, 1200);
  };

  return (
    <div className="min-h-[calc(100vh-100px)] bg-[#f4faff] flex flex-col items-center py-6 px-4 pb-20">
      {/* Simulation Controls Bar */}
      <div className="w-full max-w-md mb-4 flex items-center justify-between bg-white border border-[#bec9c5] rounded-xl px-4 py-2 shadow-2xs">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#001f2a]">
          <Smartphone className="w-4 h-4 text-[#004f45]" />
          <span>Mobile Simulator (Live View)</span>
        </div>
        <button
          onClick={() => setIsFramed(!isFramed)}
          className="text-xs font-bold text-[#004f45] hover:bg-[#e6f6ff] px-2.5 py-1 rounded-lg border border-[#004f45]/30 flex items-center gap-1 transition-colors"
        >
          {isFramed ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          <span>{isFramed ? 'Unframe' : 'Frame Mockup'}</span>
        </button>
      </div>

      {/* Mobile Device Shell */}
      <div
        className={`w-full max-w-[400px] bg-white transition-all overflow-hidden flex flex-col ${
          isFramed
            ? 'rounded-[44px] border-[10px] border-[#1e293b] shadow-2xl ring-1 ring-black/10 min-h-[820px]'
            : 'rounded-2xl border border-[#bec9c5] shadow-md min-h-[700px]'
        }`}
      >
        {/* iOS Dynamic Island & Status Bar */}
        {isFramed && (
          <div className="w-full bg-[#1e293b] pt-3 pb-2 px-6 flex items-center justify-between text-white text-[11px] font-mono select-none">
            <span>9:41</span>
            <div className="w-20 h-4 bg-black rounded-full flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-[#10b981] ml-auto mr-2"></div>
            </div>
            <div className="flex items-center gap-1.5">
              <span>5G</span>
              <div className="w-4 h-2.5 border border-white rounded-xs p-0.5">
                <div className="w-full h-full bg-white"></div>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Header */}
        <div className="p-5 pb-3 bg-[#ffffff] border-b border-[#c9e7f7]/60">
          <div className="flex items-center justify-between mb-2">
            <MedPassLogo size="sm" showSubtitle={false} />
            <select
              value={patient.id}
              onChange={(e) => {
                const found = allPatients.find((p) => p.id === e.target.value);
                if (found) onSelectPatient(found);
              }}
              className="bg-[#f4faff] border border-[#bec9c5] text-xs font-bold rounded-lg px-2 py-1 text-[#004f45] outline-none"
            >
              {allPatients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.relation}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-medium text-[#546067]">Hello, {patient.name.split(' ')[0]} 👋</span>
              <h2 className="font-serif text-lg font-bold text-[#001f2a]">Health Wallet</h2>
            </div>
            <CaduceusSymbol size={28} color="#005A4E" className="opacity-70" />
          </div>

          <div className="mt-2 flex items-center justify-between text-[11px]">
            <span className="bg-[#e6f6ff] text-[#004f45] font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <Lock className="w-3 h-3" />
              <span>Zero-Residual Encrypted</span>
            </span>
            <span className="font-mono text-[#ba1a1a] font-bold">
              {patient.bloodType} • {patient.isOrganDonor ? 'Donor' : 'Standard'}
            </span>
          </div>
        </div>

        {/* Mobile Scrollable Body */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-[#f4faff]">
          {/* Main Handshake Passcode Card */}
          <div className="bg-white border-2 border-[#004f45] rounded-2xl p-4 shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-[#546067] uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#004f45]" />
                Doctor Handshake PIN
              </span>
              <span className="text-[10px] font-bold text-[#047857] bg-[#10b981]/15 px-2 py-0.5 rounded-full">
                Active ({secondsLeft}s)
              </span>
            </div>

            <div className="bg-[#f4faff] border border-[#004f45]/20 rounded-xl p-3 flex flex-col items-center my-1">
              <div className="font-mono text-3xl font-bold tracking-widest text-[#004f45]">
                {sessionCode.slice(0, 3)} - {sessionCode.slice(3)}
              </div>
              <p className="text-[10px] text-[#546067] mt-1">Read by physician via terminal or scanner</p>
            </div>

            <div className="flex items-center justify-between gap-2 mt-3 pt-2 border-t border-[#c9e7f7]">
              <button
                onClick={handleCopy}
                className="flex-1 py-1.5 bg-[#f4faff] hover:bg-[#e6f6ff] border border-[#bec9c5] rounded-lg text-xs font-semibold text-[#001f2a] flex items-center justify-center gap-1 transition-colors"
              >
                {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-[#047857]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy PIN'}</span>
              </button>

              <button
                onClick={onOpenQRModal}
                className="flex-1 py-1.5 bg-[#004f45] text-white hover:bg-[#003831] rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition-colors shadow-2xs"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Show QR</span>
              </button>
            </div>
          </div>

          {/* 4 Quick Actions (2x2 Grid) */}
          <div className="grid grid-cols-2 gap-3">
            {/* Snap Prescription */}
            <button
              onClick={handleSimulateCameraScan}
              disabled={isSimulatingScan}
              className="p-3.5 bg-white border border-[#bec9c5] rounded-xl flex flex-col items-start text-left hover:border-[#004f45] hover:shadow-xs transition-all active:scale-95"
            >
              <div className="p-2 bg-[#e6f6ff] text-[#004f45] rounded-lg mb-2">
                <Camera className={`w-5 h-5 ${isSimulatingScan ? 'animate-spin' : ''}`} />
              </div>
              <span className="font-bold text-xs text-[#001f2a]">
                {isSimulatingScan ? 'Scanning...' : 'Snap Prescription'}
              </span>
              <span className="text-[10px] text-[#546067] mt-0.5">Instant OCR Digitizer</span>
            </button>

            {/* Update Allergies */}
            <button
              onClick={onOpenAddModal}
              className="p-3.5 bg-white border border-[#bec9c5] rounded-xl flex flex-col items-start text-left hover:border-[#ba1a1a] hover:shadow-xs transition-all active:scale-95"
            >
              <div className="p-2 bg-[#ffdad6] text-[#ba1a1a] rounded-lg mb-2">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <span className="font-bold text-xs text-[#001f2a]">Update Allergies</span>
              <span className="text-[10px] text-[#546067] mt-0.5">Manage Anaphylaxis</span>
            </button>

            {/* Document Vault */}
            <button
              onClick={onViewAllDocs}
              className="p-3.5 bg-white border border-[#bec9c5] rounded-xl flex flex-col items-start text-left hover:border-[#004f45] hover:shadow-xs transition-all active:scale-95"
            >
              <div className="p-2 bg-[#e6f6ff] text-[#004f45] rounded-lg mb-2">
                <FileText className="w-5 h-5" />
              </div>
              <span className="font-bold text-xs text-[#001f2a]">Document Vault</span>
              <span className="text-[10px] text-[#546067] mt-0.5">{documents.length} PDF / JPG records</span>
            </button>

            {/* Emergency Card */}
            <button
              onClick={onOpenEmergencyCard}
              className="p-3.5 bg-[#ffdad6]/40 border border-[#ba1a1a]/40 rounded-xl flex flex-col items-start text-left hover:bg-[#ffdad6]/70 hover:shadow-xs transition-all active:scale-95"
            >
              <div className="p-2 bg-[#ffdad6] text-[#ba1a1a] rounded-lg mb-2">
                <HeartPulse className="w-5 h-5" />
              </div>
              <span className="font-bold text-xs text-[#ba1a1a]">Emergency Card</span>
              <span className="text-[10px] text-[#ba1a1a]/80 mt-0.5">1-Tap Resuscitation</span>
            </button>
          </div>

          {/* Quick Active Health List */}
          <div className="bg-white border border-[#bec9c5] rounded-2xl p-4 shadow-2xs">
            <div className="flex items-center justify-between mb-3 border-b border-[#c9e7f7] pb-2">
              <span className="font-bold text-xs text-[#001f2a]">Active Prescriptions</span>
              <button onClick={onViewAllMeds} className="text-[11px] font-bold text-[#004f45] hover:underline">
                View All
              </button>
            </div>

            <div className="space-y-2">
              {medications.map((m) => (
                <div
                  key={m.id}
                  className="p-2.5 bg-[#f4faff] border border-[#c9e7f7] rounded-xl flex items-center justify-between"
                >
                  <div>
                    <h4 className="font-bold text-xs text-[#001f2a]">{m.name} {m.dosage}</h4>
                    <p className="text-[10px] text-[#546067]">{m.frequency}</p>
                  </div>
                  <span className="text-[9px] font-bold bg-[#daa520]/20 text-[#8b6508] border border-[#daa520]/40 px-1.5 py-0.5 rounded">
                    {m.tier === 'tier1' ? 'Gold Tier' : 'Silver Tier'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Mobile Navigation Dock */}
        <div className="bg-white border-t border-[#bec9c5] px-4 py-2 flex items-center justify-around select-none">
          <button
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-1 text-[10px] font-semibold ${
              activeTab === 'home' ? 'text-[#004f45]' : 'text-[#546067]'
            }`}
          >
            <Shield className="w-5 h-5" />
            <span>Home</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('records');
              onViewAllMeds();
            }}
            className={`flex flex-col items-center gap-1 text-[10px] font-semibold ${
              activeTab === 'records' ? 'text-[#004f45]' : 'text-[#546067]'
            }`}
          >
            <FileText className="w-5 h-5" />
            <span>Records</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('scan');
              handleSimulateCameraScan();
            }}
            className="flex flex-col items-center gap-1 text-[10px] font-semibold text-[#004f45]"
          >
            <div className="w-10 h-10 -mt-5 bg-[#004f45] text-white rounded-full flex items-center justify-center shadow-md">
              <Camera className="w-5 h-5" />
            </div>
            <span>Scan</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('emergency');
              onOpenEmergencyCard();
            }}
            className={`flex flex-col items-center gap-1 text-[10px] font-semibold ${
              activeTab === 'emergency' ? 'text-[#ba1a1a]' : 'text-[#546067]'
            }`}
          >
            <HeartPulse className="w-5 h-5" />
            <span>Emergency</span>
          </button>
        </div>
      </div>
    </div>
  );
};
