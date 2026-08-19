import React, { useState, useEffect } from 'react';
import { PatientProfile, Medication, Allergy, VitalRecord } from '../../types';
import {
  ShieldAlert,
  Activity,
  Zap,
  Lock,
  Cpu,
  Radio,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  HeartPulse,
  Filter,
  Sparkles,
  Info,
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
} from 'lucide-react';

interface SuperCrucialHUDProps {
  patient: PatientProfile;
  medications: Medication[];
  allergies: Allergy[];
  vitals: VitalRecord;
  triageScope: 'all' | 'cardiac' | 'diabetes' | 'infection' | 'emergency';
  onSelectScope: (scope: 'all' | 'cardiac' | 'diabetes' | 'infection' | 'emergency') => void;
  hasContraindication: boolean;
  onViewAlternatives: () => void;
}

export const SuperCrucialHUD: React.FC<SuperCrucialHUDProps> = ({
  patient,
  medications,
  allergies,
  vitals,
  triageScope,
  onSelectScope,
  hasContraindication,
  onViewAlternatives,
}) => {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(true);
  const [hudViewMode, setHudViewMode] = useState<'standard' | 'high-acuity-hud'>('high-acuity-hud');
  const [showRedactedDrawer, setShowRedactedDrawer] = useState(false);
  const [pulseCount, setPulseCount] = useState(72);

  // EKG pulse animation ticker
  useEffect(() => {
    const interval = setInterval(() => {
      setPulseCount((prev) => (prev === 72 ? 73 : prev === 73 ? 71 : 72));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // Calculate Hemodynamic Metrics
  const bpMatch = vitals.bloodPressure.match(/(\d+)\/(\d+)/);
  const systolic = bpMatch ? parseInt(bpMatch[1], 10) : 128;
  const diastolic = bpMatch ? parseInt(bpMatch[2], 10) : 82;
  const meanArterialPressure = Math.round((systolic + 2 * diastolic) / 3);
  const pulsePressure = systolic - diastolic;
  const shockIndex = (pulseCount / systolic).toFixed(2); // Normal is 0.5 - 0.7

  const SCOPE_ITEMS = [
    {
      id: 'all',
      label: 'All Records',
      code: 'ALL',
      description: 'Complete patient history',
      icon: '🌐',
    },
    {
      id: 'cardiac',
      label: 'Chest Pain / Heart',
      code: 'HEART',
      description: 'Heart medicines, blood pressure, and tests',
      icon: '🫀',
    },
    {
      id: 'diabetes',
      label: 'Diabetes Check',
      code: 'SUGAR',
      description: 'Blood sugar medicines and test history',
      icon: '🩺',
    },
    {
      id: 'infection',
      label: 'Infection / Antibiotics',
      code: 'INFECTION',
      description: 'Checks safe antibiotics without allergy clash',
      icon: '💊',
    },
    {
      id: 'emergency',
      label: 'Emergency Quick Info',
      code: 'EMERGENCY',
      description: 'Blood type, severe allergies, and vital signs only',
      icon: '⚡',
    },
  ] as const;

  const currentScopeItem = SCOPE_ITEMS.find((s) => s.id === triageScope) || SCOPE_ITEMS[0];

  const suppressedDetails: Record<string, { count: number; items: string[] }> = {
    cardiac: {
      count: 5,
      items: [
        'Foot Clinic Visit (2018 - Healed)',
        'Skin Check (2019 - Normal)',
        'Dental Cleaning (2020)',
        'Diabetes Medicine (Hidden from heart view)',
        'Mild Spring Pollen Allergy',
      ],
    },
    diabetes: {
      count: 4,
      items: [
        'Foot Clinic Visit (2018)',
        'Skin Check (2019)',
        'Dental Visit (2020)',
        'Cholesterol Labs Summary',
      ],
    },
    infection: {
      count: 4,
      items: [
        'Foot Clinic Visit (2018)',
        'Skin Check (2019)',
        'Cholesterol Medicine History',
        'Past Blood Pressure Pills',
      ],
    },
    emergency: {
      count: 6,
      items: [
        'Foot Clinic Notes (2018)',
        'Skin Exam Notes (2019)',
        'Dental Cleaning Notes (2020)',
        'Non-Urgent Lab Trends',
        'Old Vaccine Receipts',
        'Eye Glasses Prescription',
      ],
    },
    all: { count: 0, items: [] },
  };

  const currentSuppressed = suppressedDetails[triageScope] || { count: 0, items: [] };

  return (
    <div className="bg-[#001f2a] border-2 border-[#004f45] rounded-2xl text-white shadow-xl overflow-hidden relative transition-all duration-200">
      {/* Background Micro-Grid */}
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(#00d2b4 1px, transparent 1px), radial-gradient(#00d2b4 1px, #001f2a 1px)',
          backgroundSize: '24px 24px',
          backgroundPosition: '0 0, 12px 12px',
        }}
      />

      {/* Top Bar (Always Visible) */}
      <div className="bg-[#00141c] px-4 py-2.5 border-b border-[#004f45]/50 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 bg-[#004f45]/30 border border-[#00a896]/50 px-2.5 py-1 rounded-md text-[#a0f2e1]">
            <Radio className="w-3.5 h-3.5 text-[#00d2b4] animate-pulse" />
            <span className="font-bold tracking-wide">
              Live Safety Check Active
            </span>
          </div>

          {/* Collapsed Fast Summary Chips */}
          {isCollapsed && (
            <div className="flex items-center gap-2 flex-wrap text-xs">
              <span className="bg-[#ba1a1a]/40 border border-[#ff5449]/70 text-[#ffb4ab] text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1">
                <ShieldAlert className="w-3 h-3 text-[#ff5449]" />
                <span>Severe Penicillin Allergy</span>
              </span>

              <span className="bg-[#002b3b] border border-[#00a896]/40 text-yellow-300 text-[10px] font-bold px-2 py-0.5 rounded font-mono">
                Blood: O-Neg
              </span>

              <span className="hidden lg:flex items-center gap-1 bg-[#002b3b] border border-[#00a896]/40 text-[#a0f2e1] text-[10px] px-2 py-0.5 rounded">
                <HeartPulse className="w-3 h-3 text-[#00d2b4]" />
                <span>BP: {vitals.bloodPressure} • Pulse: {pulseCount} bpm</span>
              </span>

              <span className="bg-[#004f45] text-[#a0f2e1] text-[10px] px-2 py-0.5 rounded flex items-center gap-1">
                <span>{currentScopeItem.icon} {currentScopeItem.label}</span>
              </span>
            </div>
          )}

          <div className="hidden xl:flex items-center gap-2 text-[11px] text-[#8aa0a6]">
            <span>Fast Load</span>
            <span>•</span>
            <span className="text-[#00d2b4] flex items-center gap-1">
              <Lock className="w-3 h-3" /> Private & Protected
            </span>
          </div>
        </div>

        {/* View Mode Toggle Switch & Main Collapse/Expand Action */}
        <div className="flex items-center gap-2">
          {!isCollapsed && (
            <div className="flex items-center gap-1 bg-[#002b3b] p-0.5 rounded-lg border border-[#004f45]">
              <button
                onClick={() => setHudViewMode('high-acuity-hud')}
                className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all flex items-center gap-1 ${
                  hudViewMode === 'high-acuity-hud'
                    ? 'bg-[#00a896] text-white shadow-sm'
                    : 'text-[#8aa0a6] hover:text-white'
                }`}
              >
                <Zap className="w-3 h-3 text-yellow-300" />
                <span>Summary</span>
              </button>

              <button
                onClick={() => setHudViewMode('standard')}
                className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all flex items-center gap-1 ${
                  hudViewMode === 'standard'
                    ? 'bg-[#00a896] text-white shadow-sm'
                    : 'text-[#8aa0a6] hover:text-white'
                }`}
              >
                <Cpu className="w-3 h-3" />
                <span>Full List</span>
              </button>
            </div>
          )}

          {/* Expand/Collapse Button */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              isCollapsed
                ? 'bg-[#00a896] hover:bg-[#00d2b4] text-[#001f2a] shadow-md'
                : 'bg-[#002b3b] hover:bg-[#00384a] text-[#a0f2e1] border border-[#004f45]'
            }`}
          >
            {isCollapsed ? (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Show Key Summary</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Hide Summary</span>
                <ChevronUp className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Expanded Content Viewport */}
      {!isCollapsed && (
        <div className="p-4 space-y-4 animate-in fade-in slide-in-from-top-3 duration-200">
          {/* Scoping Pill Selector Grid */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-[11px] uppercase tracking-wider text-[#a0f2e1] font-bold flex items-center gap-1.5">
                  <Filter className="w-3.5 h-3.5 text-[#00d2b4]" />
                  What is this doctor visit for? (Filter records)
                </span>
              </div>

              {triageScope !== 'all' && (
                <span className="bg-[#004f45] text-[#a0f2e1] border border-[#00d2b4]/40 text-[10px] px-2 py-0.5 rounded flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-[#00d2b4]" />
                  <span>Showing important records only • {currentSuppressed.count} unneeded past notes hidden</span>
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              {SCOPE_ITEMS.map((item) => {
                const isSelected = triageScope === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onSelectScope(item.id as any)}
                    className={`p-2.5 rounded-xl border text-left transition-all relative overflow-hidden group ${
                      isSelected
                        ? 'bg-gradient-to-br from-[#004f45] to-[#003831] border-[#00d2b4] text-white shadow-lg ring-1 ring-[#00d2b4]'
                        : 'bg-[#002b3b]/60 border-[#004f45]/70 text-[#c2d7dc] hover:bg-[#003d52] hover:border-[#00a896]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm">{item.icon}</span>
                      <span
                        className={`text-[9px] px-1.5 py-0.2 rounded font-bold ${
                          isSelected
                            ? 'bg-[#00d2b4] text-[#001f2a]'
                            : 'bg-[#001f2a] text-[#8aa0a6]'
                        }`}
                      >
                        {item.code}
                      </span>
                    </div>
                    <div className="font-bold text-xs leading-tight">{item.label}</div>
                    <div className="text-[10px] text-[#8aa0a6] mt-0.5 line-clamp-1">
                      {item.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* HIGH-ACUITY CRUCIAL HUD */}
          {hudViewMode === 'high-acuity-hud' && (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3.5 pt-1">
              {/* 1. LETHAL CONSTRAINTS & ALLERGY RADAR */}
              <div className="bg-[#002735] border border-[#ba1a1a]/60 rounded-xl p-3.5 relative overflow-hidden shadow-inner">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#ba1a1a] via-[#ff5449] to-[#ba1a1a]" />
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5 text-[#ff897d] font-bold text-xs uppercase tracking-wider">
                    <ShieldAlert className="w-4 h-4 text-[#ff5449]" />
                    <span>Severe Warnings</span>
                  </div>
                  <span className="bg-[#ba1a1a] text-white text-[9px] px-1.5 py-0.5 rounded font-bold">
                    Crucial
                  </span>
                </div>

                <div className="space-y-2">
                  {/* Penicillin Anaphylaxis */}
                  <div className="bg-[#3b0906]/80 border border-[#ba1a1a] rounded-lg p-2.5">
                    <div className="flex items-center justify-between">
                      <strong className="text-[#ffdad6] text-xs font-bold">
                        PENICILLIN ALLERGY
                      </strong>
                      <span className="text-[10px] font-bold text-[#ff5449] animate-pulse">
                        SEVERE
                      </span>
                    </div>
                    <p className="text-[11px] text-[#ffb4ab] mt-0.5 leading-snug">
                      Causes throat swelling. Never give Penicillin, Amoxicillin, or related drugs.
                    </p>
                  </div>

                  {/* Blood Group */}
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#004f45]/50 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-[#8aa0a6]">Blood Type:</span>
                      <span className="font-bold text-yellow-300">O-Negative</span>
                    </div>
                    <div className="text-[10px] text-[#8aa0a6] bg-[#001f2a] px-2 py-0.5 rounded">
                      Universal Donor
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. REAL-TIME HEMODYNAMICS & EKG PULSE */}
              <div className="bg-[#002735] border border-[#004f45] rounded-xl p-3.5 relative overflow-hidden shadow-inner flex flex-col justify-between">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#00d2b4] via-[#a0f2e1] to-[#00a896]" />
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5 text-[#a0f2e1] font-bold text-xs uppercase tracking-wider">
                      <HeartPulse className="w-4 h-4 text-[#00d2b4]" />
                      <span>Heart & Blood Pressure</span>
                    </div>
                    <span className="text-[10px] text-[#00d2b4] bg-[#004f45]/60 px-1.5 py-0.5 rounded">
                      Normal Rhythm
                    </span>
                  </div>

                  {/* Animated EKG SVG Waveform */}
                  <div className="h-10 bg-[#00141c] rounded-lg border border-[#004f45]/60 flex items-center px-2 relative overflow-hidden mb-2">
                    <svg className="w-full h-8 stroke-[#00d2b4]" fill="none" viewBox="0 0 300 40">
                      <path
                        d="M0,20 L30,20 L40,20 L45,10 L50,30 L55,20 L70,20 L75,5 L80,35 L85,20 L100,20 L130,20 L140,20 L145,10 L150,30 L155,20 L170,20 L175,5 L180,35 L185,20 L200,20 L230,20 L240,20 L245,10 L250,30 L255,20 L270,20 L275,5 L280,35 L285,20 L300,20"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="opacity-80"
                      />
                    </svg>
                    <div className="absolute right-2 top-1 text-[9px] text-[#00d2b4] font-bold">
                      {pulseCount} bpm
                    </div>
                  </div>

                  {/* Calculated Telemetry Grid */}
                  <div className="grid grid-cols-3 gap-1.5 text-center">
                    <div className="bg-[#001b24] p-1.5 rounded border border-[#004f45]/40">
                      <span className="text-[9px] text-[#8aa0a6] block">Blood Press.</span>
                      <strong className="text-xs text-white">{vitals.bloodPressure}</strong>
                    </div>
                    <div className="bg-[#001b24] p-1.5 rounded border border-[#004f45]/40">
                      <span className="text-[9px] text-[#8aa0a6] block">Avg. Pressure</span>
                      <strong className="text-xs text-[#00d2b4]">{meanArterialPressure}</strong>
                    </div>
                    <div className="bg-[#001b24] p-1.5 rounded border border-[#004f45]/40">
                      <span className="text-[9px] text-[#8aa0a6] block">Heart Rate</span>
                      <strong className="text-xs text-white">{pulseCount} bpm</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. CHRONIC BURDEN & PAIRED RX MATRIX */}
              <div className="bg-[#002735] border border-[#004f45] rounded-xl p-3.5 shadow-inner">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5 text-[#a0f2e1] font-bold text-xs uppercase tracking-wider">
                    <Activity className="w-4 h-4 text-[#00d2b4]" />
                    <span>Illnesses & Medicines</span>
                  </div>
                  <span className="text-[9px] text-[#8aa0a6]">3 Active</span>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="bg-[#001b24] p-2 rounded-lg border border-[#004f45]/40 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-[#8aa0a6] uppercase block font-semibold">
                        High Blood Pressure
                      </span>
                      <strong className="text-white">Lisinopril 10mg</strong>
                    </div>
                    <span className="text-[9px] bg-[#004f45] text-[#a0f2e1] px-1.5 py-0.5 rounded">
                      BP Pill
                    </span>
                  </div>

                  <div className="bg-[#001b24] p-2 rounded-lg border border-[#004f45]/40 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-[#8aa0a6] uppercase block font-semibold">
                        High Cholesterol
                      </span>
                      <strong className="text-white">Atorvastatin 20mg</strong>
                    </div>
                    <span className="text-[9px] bg-[#004f45] text-[#a0f2e1] px-1.5 py-0.5 rounded">
                      Statin
                    </span>
                  </div>

                  <div className="bg-[#001b24] p-2 rounded-lg border border-[#004f45]/40 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-[#8aa0a6] uppercase block font-semibold">
                        Type-2 Diabetes
                      </span>
                      <strong className="text-white">Metformin 500mg</strong>
                    </div>
                    <span className="text-[9px] bg-[#004f45] text-[#a0f2e1] px-1.5 py-0.5 rounded">
                      Sugar Pill
                    </span>
                  </div>
                </div>
              </div>

              {/* 4. SAFETY INTERCEPTOR */}
              <div className="bg-[#002735] border border-[#004f45] rounded-xl p-3.5 shadow-inner flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5 text-[#a0f2e1] font-bold text-xs uppercase tracking-wider">
                      <Sparkles className="w-4 h-4 text-yellow-300" />
                      <span>Medicine Safety Check</span>
                    </div>
                    <span className="bg-[#00d2b4]/20 text-[#00d2b4] text-[9px] px-1.5 py-0.5 rounded font-bold">
                      Checked
                    </span>
                  </div>

                  {hasContraindication ? (
                    <div className="bg-[#3b0906]/80 border border-[#ba1a1a] rounded-lg p-2.5 space-y-1.5 mb-2">
                      <div className="flex items-center gap-1.5 text-[#ff897d] font-bold text-[11px]">
                        <AlertTriangle className="w-3.5 h-3.5 text-[#ff5449]" />
                        <span>Allergy Conflict Found!</span>
                      </div>
                      <p className="text-[10px] text-[#ffdad6] leading-snug">
                        Amoxicillin cannot be given because the patient has a severe Penicillin allergy.
                      </p>
                      <button
                        onClick={onViewAlternatives}
                        className="w-full bg-[#ba1a1a] hover:bg-[#93000a] text-white text-[10px] font-bold py-1 rounded transition-colors uppercase tracking-wider"
                      >
                        Pick Safe Replacement Medicine
                      </button>
                    </div>
                  ) : (
                    <div className="bg-[#003831] border border-[#00a896] rounded-lg p-2.5 text-center space-y-1 mb-2">
                      <CheckCircle2 className="w-4 h-4 text-[#00d2b4] mx-auto" />
                      <span className="text-[11px] font-bold text-[#a0f2e1] block">
                        All Prescriptions Safe to Take
                      </span>
                      <span className="text-[9px] text-[#8aa0a6]">No dangerous drug combinations</span>
                    </div>
                  )}
                </div>

                {/* Hidden Past Records Toggle */}
                {currentSuppressed.count > 0 && (
                  <button
                    onClick={() => setShowRedactedDrawer(!showRedactedDrawer)}
                    className="w-full bg-[#001f2a] hover:bg-[#00141c] border border-[#004f45] text-[#8aa0a6] hover:text-[#a0f2e1] text-[10px] py-1.5 px-2 rounded-lg flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-1">
                      {showRedactedDrawer ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      <span>{currentSuppressed.count} Hidden Past Records</span>
                    </span>
                    <span>{showRedactedDrawer ? 'Close' : 'View'}</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* HIDDEN PAST RECORDS DRAWER */}
          {showRedactedDrawer && currentSuppressed.count > 0 && (
            <div className="bg-[#00141c] border border-[#004f45] rounded-xl p-3 text-xs space-y-2 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="flex items-center justify-between border-b border-[#004f45]/60 pb-1.5">
                <span className="text-[11px] text-[#a0f2e1] font-bold flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-[#00d2b4]" />
                  Non-urgent past records hidden to keep your screen clear
                </span>
                <span className="text-[10px] text-[#8aa0a6]">Protected</span>
              </div>
              <ul className="space-y-1 text-[10px] text-[#8aa0a6]">
                {currentSuppressed.items.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2 bg-[#001f2a] px-2.5 py-1 rounded">
                    <span className="text-[#00d2b4]">🔒 [Hidden]</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

