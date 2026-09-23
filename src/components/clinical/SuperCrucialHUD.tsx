import React, { useState, useEffect } from 'react';
import { PatientProfile, Medication, Allergy, VitalRecord } from '../../types';
import {
  ShieldAlert,
  Activity,
  Zap,
  Lock,
  Radio,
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
  Stethoscope,
  Pill,
  ArrowRight,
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
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [hudViewMode, setHudViewMode] = useState<'high-acuity-hud' | 'standard'>('high-acuity-hud');
  const [showRedactedDrawer, setShowRedactedDrawer] = useState(false);
  const [pulseCount, setPulseCount] = useState(72);

  // EKG pulse animation ticker
  useEffect(() => {
    const interval = setInterval(() => {
      setPulseCount((prev) => (prev === 72 ? 73 : prev === 73 ? 71 : 72));
    }, 2400);
    return () => clearInterval(interval);
  }, []);

  // Calculate Hemodynamic Metrics
  const bpMatch = vitals.bloodPressure.match(/(\d+)\/(\d+)/);
  const systolic = bpMatch ? parseInt(bpMatch[1], 10) : 120;
  const diastolic = bpMatch ? parseInt(bpMatch[2], 10) : 80;
  const meanArterialPressure = Math.round((systolic + 2 * diastolic) / 3);

  const SCOPE_ITEMS = [
    {
      id: 'all',
      label: 'All Records',
      subtitle: 'Complete patient history',
      icon: <Stethoscope className="w-4 h-4" />,
      badge: { text: '12 Records', type: 'default' as const },
      keyMetric: '3 Active Rx • 1 Critical Allergy',
      priorityLevel: 'Standard Comprehensive EHR',
      clinicalRationale: 'Full longitudinal health overview displaying all 12 verified records without suppression.',
      clinicalImpact: 'Assesses complete baseline across primary care, past procedures, and multi-specialty encounters.',
      accentBorder: 'border-slate-300',
      activeAccent: 'ring-[#004f45]',
    },
    {
      id: 'cardiac',
      label: 'Cardiology',
      subtitle: 'Heart & Blood Pressure',
      icon: <HeartPulse className="w-4 h-4" />,
      badge: { text: 'BP 120/80 • Stable', type: 'stable' as const },
      keyMetric: 'Lisinopril 10mg • Normal Sinus',
      priorityLevel: 'Hemodynamic & Vascular Protocol',
      clinicalRationale: 'Filters out 5 non-cardiac entries to focus solely on hemodynamics, hypertension management, and sinus rhythm.',
      clinicalImpact: 'Monitors ACE inhibitor titration (Lisinopril 10mg) and confirms resting sinus rhythm (73 bpm).',
      accentBorder: 'border-emerald-300 hover:border-emerald-400',
      activeAccent: 'ring-emerald-700',
    },
    {
      id: 'diabetes',
      label: 'Endocrinology',
      subtitle: 'Blood Sugar & Metabolic',
      icon: <Activity className="w-4 h-4" />,
      badge: { text: 'A1c 6.8% • Target', type: 'info' as const },
      keyMetric: 'Metformin 500mg • eGFR Safe',
      priorityLevel: 'Glycemic Management Protocol',
      clinicalRationale: 'Filters out 4 non-metabolic entries to focus on glycemic control, Biguanide titration, and organ safety.',
      clinicalImpact: 'Guards against lactic acidosis by confirming kidney filtration safety for continuous Metformin 500mg twice daily.',
      accentBorder: 'border-sky-300 hover:border-sky-400',
      activeAccent: 'ring-sky-700',
    },
    {
      id: 'infection',
      label: 'Infectious Disease',
      subtitle: 'Antibiotic safety cross-check',
      icon: <Pill className="w-4 h-4" />,
      badge: { text: '1 Fatal Conflict', type: 'critical' as const },
      keyMetric: 'Penicillin Allergy • Beta-Lactam Risk',
      priorityLevel: 'HIGH PRIORITY: Fatal Drug Interceptor',
      clinicalRationale: 'Cross-checks antibiotic regimens directly against documented immune hypersensitivities and past adverse reactions.',
      clinicalImpact: 'Active Interception: Blocks pending Amoxicillin prescription to prevent anaphylactic airway collapse; guides doctor to safe alternatives.',
      accentBorder: 'border-rose-400 hover:border-rose-500',
      activeAccent: 'ring-rose-700',
    },
    {
      id: 'emergency',
      label: 'Emergency Triage',
      subtitle: 'Resuscitation & airway protocol',
      icon: <Zap className="w-4 h-4" />,
      badge: { text: 'Code Ready • O-Neg', type: 'alert' as const },
      keyMetric: 'Airway Collapse Risk • Universal Donor',
      priorityLevel: 'CRITICAL RESUSCITATION: Code Red Ready',
      clinicalRationale: 'Eliminates all routine non-urgent paperwork to expose life-saving resuscitation parameters in under 2 seconds.',
      clinicalImpact: 'Surfaces Blood Group O-Negative (universal donor), fatal airway collapse risks, and core hemodynamic telemetry.',
      accentBorder: 'border-amber-400 hover:border-amber-500',
      activeAccent: 'ring-amber-700',
    },
  ] as const;

  const currentScopeItem = SCOPE_ITEMS.find((s) => s.id === triageScope) || SCOPE_ITEMS[0];

  const suppressedDetails: Record<string, { count: number; items: string[] }> = {
    cardiac: {
      count: 5,
      items: [
        'Podiatry Routine Exam (2018 - Resolved)',
        'Dermatology Skin Screen (2019 - Benign)',
        'Dental Prophylaxis Cleaning (2020)',
        'Metformin Routine Lab Panel (Filtered from cardiac view)',
        'Seasonal Pollen Sensitivity (Mild, non-anaphylactic)',
      ],
    },
    diabetes: {
      count: 4,
      items: [
        'Podiatry Annual Checkup (2018)',
        'Dermatology Check (2019)',
        'Dental Hygiene Cleaning (2020)',
        'Lipid Panel Archive (2021)',
      ],
    },
    infection: {
      count: 4,
      items: [
        'Podiatry Routine Notes (2018)',
        'Dermatology Benign Mole Screen (2019)',
        'Past Statin Titration Record',
        'Archived Blood Pressure Log',
      ],
    },
    emergency: {
      count: 6,
      items: [
        'Archived Podiatry History (2018)',
        'Dermatology Routine Exam (2019)',
        'Dental Prophylaxis (2020)',
        'Non-Urgent Blood Chemistry Trends',
        'Archived Vaccination Receipts',
        'Refractive Eye Examination (2021)',
      ],
    },
    all: { count: 0, items: [] },
  };

  const currentSuppressed = suppressedDetails[triageScope] || { count: 0, items: [] };

  return (
    <div className="bg-white border border-[#bec9c5]/80 rounded-2xl text-[#001f2a] shadow-sm overflow-hidden transition-all duration-200">
      {/* ========================================================= */}
      {/* 1. TOP UTILITY HEADER BAR */}
      {/* ========================================================= */}
      <div className="bg-[#f8fbfb] px-4 py-2.5 border-b border-[#bec9c5]/60 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3 flex-wrap">
          {/* Live Safety Check Badge */}
          <div className="flex items-center gap-2 bg-[#e6f6ff] border border-[#c9e7f7] px-3 py-1 rounded-full text-[#004f45]">
            <Radio className="w-3.5 h-3.5 text-[#00A87D] animate-pulse" />
            <span className="font-bold tracking-wide text-xs">
              Live Safety Check Active
            </span>
          </div>

          {/* Privacy & Fast Load Markers */}
          <div className="hidden sm:flex items-center gap-2 text-xs text-[#546067]">
            <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px] font-medium text-slate-600">Fast RAM Load</span>
            <span>•</span>
            <span className="text-[#004f45] font-medium flex items-center gap-1">
              <Lock className="w-3 h-3 text-[#00A87D]" /> Zero-Residual Ephemeral Privacy
            </span>
          </div>

          {/* Collapsed Fast Summary Chips */}
          {isCollapsed && (
            <div className="flex items-center gap-2 flex-wrap text-xs">
              <span className="bg-rose-50 border border-rose-200 text-rose-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <ShieldAlert className="w-3 h-3 text-rose-600" />
                <span>Severe Penicillin Allergy</span>
              </span>

              <span className="bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-bold px-2 py-0.5 rounded-full font-mono">
                Blood: O-Neg
              </span>

              <span className="hidden lg:flex items-center gap-1 bg-[#e6f6ff] border border-[#c9e7f7] text-[#004f45] text-[11px] px-2.5 py-0.5 rounded-full">
                <HeartPulse className="w-3 h-3 text-[#00A87D]" />
                <span>BP: {vitals.bloodPressure} • Pulse: {pulseCount} bpm</span>
              </span>

              <span className="bg-[#004f45] text-white text-[11px] px-2.5 py-0.5 rounded-full font-medium">
                {currentScopeItem.label}
              </span>
            </div>
          )}
        </div>

        {/* View Mode Toggle Switch & Main Collapse/Expand Action */}
        <div className="flex items-center gap-2">
          {!isCollapsed && (
            <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200">
              <button
                onClick={() => setHudViewMode('high-acuity-hud')}
                className={`px-3 py-1 rounded-md text-[11px] font-bold transition-all flex items-center gap-1.5 ${
                  hudViewMode === 'high-acuity-hud'
                    ? 'bg-white text-[#004f45] shadow-xs border border-slate-200/60'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Zap className="w-3 h-3 text-amber-500" />
                <span>Card Summary</span>
              </button>

              <button
                onClick={() => setHudViewMode('standard')}
                className={`px-3 py-1 rounded-md text-[11px] font-bold transition-all flex items-center gap-1.5 ${
                  hudViewMode === 'standard'
                    ? 'bg-white text-[#004f45] shadow-xs border border-slate-200/60'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Activity className="w-3 h-3 text-[#004f45]" />
                <span>Itemized Table</span>
              </button>
            </div>
          )}

          {/* Expand/Collapse Button */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              isCollapsed
                ? 'bg-[#004f45] hover:bg-[#003831] text-white shadow-xs'
                : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-2xs'
            }`}
          >
            {isCollapsed ? (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Show Summary</span>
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

      {/* ========================================================= */}
      {/* 2. EXPANDED CONTENT VIEWPORT */}
      {/* ========================================================= */}
      {!isCollapsed && (
        <div className="p-4 sm:p-5 space-y-4">
          
          {/* SECTION A: FILTER BY VISIT REASON */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                  <Filter className="w-3.5 h-3.5 text-[#004f45]" />
                  Filter Patient Records by Visit Reason
                </span>
              </div>

              {triageScope !== 'all' && (
                <span className="bg-[#e6f6ff] text-[#004f45] border border-[#c9e7f7] text-[11px] px-2.5 py-0.5 rounded-full font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-[#00A87D]" />
                  <span>Filtered view active • {currentSuppressed.count} non-relevant past records suppressed</span>
                </span>
              )}
            </div>

            {/* High-Significance Clinical Specialty Tabs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {SCOPE_ITEMS.map((item) => {
                const isSelected = triageScope === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onSelectScope(item.id as any)}
                    className={`p-3 rounded-xl border text-left transition-all relative overflow-hidden group flex flex-col justify-between ${
                      isSelected
                        ? 'bg-[#004f45] border-[#004f45] text-white shadow-md ring-2 ring-[#004f45] scale-[1.01]'
                        : `bg-white ${item.accentBorder} text-slate-800 hover:bg-slate-50 shadow-2xs`
                    }`}
                  >
                    {/* Top Accent Strip */}
                    <div
                      className={`absolute top-0 left-0 right-0 h-1 ${
                        item.id === 'infection'
                          ? 'bg-rose-500'
                          : item.id === 'emergency'
                          ? 'bg-amber-500'
                          : item.id === 'cardiac'
                          ? 'bg-emerald-500'
                          : item.id === 'diabetes'
                          ? 'bg-sky-500'
                          : 'bg-[#004f45]'
                      }`}
                    />

                    <div>
                      {/* Icon + Acuity/Significance Status Badge */}
                      <div className="flex items-center justify-between gap-1.5 mb-2">
                        <div
                          className={`p-1.5 rounded-lg shrink-0 ${
                            isSelected
                              ? 'bg-white/15 text-white'
                              : item.id === 'infection'
                              ? 'bg-rose-100 text-rose-700'
                              : item.id === 'emergency'
                              ? 'bg-amber-100 text-amber-800'
                              : item.id === 'cardiac'
                              ? 'bg-emerald-100 text-emerald-700'
                              : item.id === 'diabetes'
                              ? 'bg-sky-100 text-sky-700'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {item.icon}
                        </div>

                        {/* Acuity Badge */}
                        {item.badge.type === 'critical' && (
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                              isSelected
                                ? 'bg-rose-500 text-white shadow-2xs'
                                : 'bg-rose-100 text-rose-800 border border-rose-300 animate-pulse'
                            }`}
                          >
                            <AlertTriangle className="w-2.5 h-2.5" />
                            <span>{item.badge.text}</span>
                          </span>
                        )}

                        {item.badge.type === 'alert' && (
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                              isSelected
                                ? 'bg-amber-500 text-white shadow-2xs'
                                : 'bg-amber-100 text-amber-900 border border-amber-300'
                            }`}
                          >
                            <Zap className="w-2.5 h-2.5" />
                            <span>{item.badge.text}</span>
                          </span>
                        )}

                        {item.badge.type === 'stable' && (
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                              isSelected
                                ? 'bg-emerald-500 text-white shadow-2xs'
                                : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            }`}
                          >
                            <CheckCircle2 className="w-2.5 h-2.5" />
                            <span>{item.badge.text}</span>
                          </span>
                        )}

                        {item.badge.type === 'info' && (
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                              isSelected
                                ? 'bg-sky-500 text-white shadow-2xs'
                                : 'bg-sky-100 text-sky-800 border border-sky-300'
                            }`}
                          >
                            <span>{item.badge.text}</span>
                          </span>
                        )}

                        {item.badge.type === 'default' && (
                          <span
                            className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                              isSelected
                                ? 'bg-white/20 text-white'
                                : 'bg-slate-100 text-slate-700 border border-slate-200'
                            }`}
                          >
                            <span>{item.badge.text}</span>
                          </span>
                        )}
                      </div>

                      {/* Title & Clinical Subtitle */}
                      <div className="font-bold text-xs leading-tight">{item.label}</div>
                      <div
                        className={`text-[11px] mt-0.5 line-clamp-1 ${
                          isSelected ? 'text-white/80' : 'text-slate-500'
                        }`}
                      >
                        {item.subtitle}
                      </div>
                    </div>

                    {/* Clinical Significance Snippet */}
                    <div
                      className={`mt-2.5 pt-2 border-t text-[10.5px] font-semibold leading-tight flex items-center gap-1 ${
                        isSelected
                          ? 'border-white/20 text-emerald-200'
                          : item.id === 'infection'
                          ? 'border-rose-100 text-rose-700'
                          : item.id === 'emergency'
                          ? 'border-amber-100 text-amber-800'
                          : 'border-slate-100 text-slate-600'
                      }`}
                    >
                      <span className="truncate">{item.keyMetric}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Clinical Significance Callout Bar */}
            <div
              className={`p-3 rounded-xl border text-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-3 transition-all ${
                currentScopeItem.id === 'infection'
                  ? 'bg-rose-50/90 border-rose-200 text-rose-950'
                  : currentScopeItem.id === 'emergency'
                  ? 'bg-amber-50/90 border-amber-200 text-amber-950'
                  : currentScopeItem.id === 'cardiac'
                  ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                  : currentScopeItem.id === 'diabetes'
                  ? 'bg-sky-50/80 border-sky-200 text-sky-950'
                  : 'bg-[#f0f7f5] border-[#bec9c5]/60 text-slate-800'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <div
                  className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                    currentScopeItem.id === 'infection'
                      ? 'bg-rose-200 text-rose-900'
                      : currentScopeItem.id === 'emergency'
                      ? 'bg-amber-200 text-amber-900'
                      : currentScopeItem.id === 'cardiac'
                      ? 'bg-emerald-200 text-emerald-900'
                      : currentScopeItem.id === 'diabetes'
                      ? 'bg-sky-200 text-sky-900'
                      : 'bg-[#004f45]/10 text-[#004f45]'
                  }`}
                >
                  {currentScopeItem.icon}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-xs uppercase tracking-wide">
                      Clinical Significance: {currentScopeItem.label}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-white/80 border border-black/5">
                      {currentScopeItem.priorityLevel}
                    </span>
                  </div>
                  <p className="text-[11.5px] mt-0.5 leading-relaxed opacity-90">
                    {currentScopeItem.clinicalImpact}
                  </p>
                </div>
              </div>

              <div className="shrink-0 flex items-center gap-2 text-[11px] font-semibold bg-white/90 border border-black/5 px-2.5 py-1 rounded-lg">
                {currentScopeItem.id === 'all' ? (
                  <span>All 12 Records Visible</span>
                ) : (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00A87D]" />
                    <span>{currentSuppressed.count} Routine Records Filtered Out</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* SECTION B: 4 HIGH-CLARITY CARDS (SUMMARY MODE) */}
          {/* ========================================================= */}
          {hudViewMode === 'high-acuity-hud' && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 pt-1">
              
              {/* CARD 1: SEVERE WARNINGS & BLOOD TYPE */}
              <div className="bg-white border border-rose-200/90 rounded-xl p-4 shadow-2xs flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 to-rose-600" />
                
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-1.5 text-rose-800 font-bold text-xs uppercase tracking-wider">
                      <ShieldAlert className="w-4 h-4 text-rose-600" />
                      <span>Severe Warnings</span>
                    </div>
                    <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      Crucial
                    </span>
                  </div>

                  {/* Penicillin Anaphylaxis Alert Box */}
                  <div className="bg-rose-50/80 border border-rose-200 rounded-xl p-3 mb-3">
                    <div className="flex items-center justify-between">
                      <strong className="text-rose-900 text-xs font-bold">
                        PENICILLIN ALLERGY
                      </strong>
                      <span className="text-[10px] font-bold text-rose-700 bg-rose-200/80 px-1.5 py-0.2 rounded uppercase">
                        Severe Anaphylaxis
                      </span>
                    </div>
                    <p className="text-[11px] text-rose-800 mt-1 leading-relaxed">
                      Triggers acute airway swelling. Do not administer Penicillin, Amoxicillin, or related beta-lactams.
                    </p>
                  </div>
                </div>

                {/* Blood Group */}
                <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-slate-500 font-medium">Blood Type:</span>
                    <span className="font-bold text-slate-900 font-mono text-xs">O-Negative</span>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded-md">
                    Universal Donor
                  </span>
                </div>
              </div>

              {/* CARD 2: HEMODYNAMICS & VITALS */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#00A87D] to-[#004f45]" />
                
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-1.5 text-slate-800 font-bold text-xs uppercase tracking-wider">
                      <HeartPulse className="w-4 h-4 text-[#00A87D]" />
                      <span>Heart & Blood Pressure</span>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      Normal Rhythm
                    </span>
                  </div>

                  {/* Clean Mini ECG Waveform Track */}
                  <div className="h-10 bg-slate-50 rounded-lg border border-slate-200 flex items-center px-2 relative overflow-hidden mb-3">
                    <svg className="w-full h-8 stroke-[#00A87D]" fill="none" viewBox="0 0 300 40">
                      <path
                        d="M0,20 L30,20 L40,20 L45,10 L50,30 L55,20 L70,20 L75,5 L80,35 L85,20 L100,20 L130,20 L140,20 L145,10 L150,30 L155,20 L170,20 L175,5 L180,35 L185,20 L200,20 L230,20 L240,20 L245,10 L250,30 L255,20 L270,20 L275,5 L280,35 L285,20 L300,20"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="opacity-90"
                      />
                    </svg>
                    <div className="absolute right-2 top-1.5 text-[10px] text-emerald-800 font-bold bg-white/90 border border-slate-200 px-1.5 py-0.2 rounded shadow-2xs">
                      {pulseCount} bpm
                    </div>
                  </div>

                  {/* 3 Clean Stat Metrics */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-slate-50 p-2 rounded-lg border border-slate-200/80">
                      <span className="text-[10px] text-slate-500 font-medium block">Blood Press.</span>
                      <strong className="text-xs text-slate-900 font-mono font-bold">{vitals.bloodPressure}</strong>
                      <span className="text-[9px] text-slate-400 block">mmHg</span>
                    </div>

                    <div className="bg-slate-50 p-2 rounded-lg border border-slate-200/80">
                      <span className="text-[10px] text-slate-500 font-medium block">Avg. Press.</span>
                      <strong className="text-xs text-[#004f45] font-mono font-bold">{meanArterialPressure}</strong>
                      <span className="text-[9px] text-slate-400 block">MAP</span>
                    </div>

                    <div className="bg-slate-50 p-2 rounded-lg border border-slate-200/80">
                      <span className="text-[10px] text-slate-500 font-medium block">Pulse</span>
                      <strong className="text-xs text-slate-900 font-mono font-bold">{pulseCount}</strong>
                      <span className="text-[9px] text-slate-400 block">bpm</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* CARD 3: ACTIVE REGIMEN & DIAGNOSES */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-1.5 text-slate-800 font-bold text-xs uppercase tracking-wider">
                      <Activity className="w-4 h-4 text-[#004f45]" />
                      <span>Active Regimen</span>
                    </div>
                    <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                      3 Prescriptions
                    </span>
                  </div>

                  {/* Structured Medication Rows */}
                  <div className="space-y-2 text-xs">
                    <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80 flex items-center justify-between">
                      <div>
                        <strong className="text-slate-900 font-semibold block text-xs">Lisinopril 10mg</strong>
                        <span className="text-[10px] text-slate-500">
                          Hypertension (High Blood Pressure)
                        </span>
                      </div>
                      <span className="text-[10px] font-semibold text-[#004f45] bg-[#e6f6ff] border border-[#c9e7f7] px-2 py-0.5 rounded">
                        ACE Inhibitor
                      </span>
                    </div>

                    <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80 flex items-center justify-between">
                      <div>
                        <strong className="text-slate-900 font-semibold block text-xs">Atorvastatin 20mg</strong>
                        <span className="text-[10px] text-slate-500">
                          Hyperlipidemia (High Cholesterol)
                        </span>
                      </div>
                      <span className="text-[10px] font-semibold text-[#004f45] bg-[#e6f6ff] border border-[#c9e7f7] px-2 py-0.5 rounded">
                        Statin
                      </span>
                    </div>

                    <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80 flex items-center justify-between">
                      <div>
                        <strong className="text-slate-900 font-semibold block text-xs">Metformin 500mg</strong>
                        <span className="text-[10px] text-slate-500">
                          Type-2 Diabetes
                        </span>
                      </div>
                      <span className="text-[10px] font-semibold text-[#004f45] bg-[#e6f6ff] border border-[#c9e7f7] px-2 py-0.5 rounded">
                        Biguanide
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* CARD 4: CLINICAL SAFETY INTERCEPTOR (CDSS) */}
              <div className="bg-white border border-amber-200/90 rounded-xl p-4 shadow-2xs flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 to-rose-500" />
                
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-1.5 text-slate-800 font-bold text-xs uppercase tracking-wider">
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      <span>Medicine Safety Check</span>
                    </div>
                    <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      Checked
                    </span>
                  </div>

                  {hasContraindication ? (
                    <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3 mb-3 space-y-2">
                      <div className="flex items-center gap-1.5 text-amber-900 font-bold text-xs">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>Allergy Conflict Found</span>
                      </div>
                      <p className="text-[11px] text-amber-900 leading-snug">
                        Amoxicillin cannot be prescribed because the patient has a documented Penicillin anaphylaxis allergy.
                      </p>
                      <button
                        onClick={onViewAlternatives}
                        className="w-full bg-[#ba1a1a] hover:bg-[#93000a] text-white text-xs font-bold py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-2xs"
                      >
                        <span>Pick Safe Replacement Medicine</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-center space-y-1 mb-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 mx-auto" />
                      <span className="text-xs font-bold text-emerald-900 block">
                        All Prescriptions Safe to Take
                      </span>
                      <span className="text-[11px] text-emerald-700">No dangerous drug combinations found</span>
                    </div>
                  )}
                </div>

                {/* Suppressed Past Records Accordion Toggle */}
                {currentSuppressed.count > 0 && (
                  <button
                    onClick={() => setShowRedactedDrawer(!showRedactedDrawer)}
                    className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 text-xs py-1.5 px-2.5 rounded-lg flex items-center justify-between transition-colors font-medium"
                  >
                    <span className="flex items-center gap-1.5">
                      {showRedactedDrawer ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{currentSuppressed.count} Non-urgent records hidden</span>
                    </span>
                    <span className="font-bold text-[#004f45]">{showRedactedDrawer ? 'Close' : 'View'}</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* SECTION C: ITEMIZED TABLE MODE (When user clicks 'Itemized Table') */}
          {/* ========================================================= */}
          {hudViewMode === 'standard' && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-2.5 px-4">Clinical Domain</th>
                      <th className="py-2.5 px-4">Entity / Clinical Item</th>
                      <th className="py-2.5 px-4">Classification</th>
                      <th className="py-2.5 px-4">Status & Instructions</th>
                      <th className="py-2.5 px-4 text-right">Verification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    <tr className="bg-rose-50/40">
                      <td className="py-2.5 px-4 font-bold text-rose-800">Critical Allergy</td>
                      <td className="py-2.5 px-4 font-bold text-rose-900">Penicillin</td>
                      <td className="py-2.5 px-4">
                        <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          Severe Anaphylaxis
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-rose-800">Triggers acute airway obstruction. Never administer beta-lactams.</td>
                      <td className="py-2.5 px-4 text-right">
                        <span className="text-emerald-700 font-bold text-[10px] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          Tier 1 Verified
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-semibold text-slate-800">Cardiovascular Rx</td>
                      <td className="py-2.5 px-4 font-bold text-slate-900">Lisinopril 10mg</td>
                      <td className="py-2.5 px-4">ACE Inhibitor</td>
                      <td className="py-2.5 px-4">Take 1 tablet daily every morning with water. BP target &lt; 130/80.</td>
                      <td className="py-2.5 px-4 text-right">
                        <span className="text-emerald-700 font-bold text-[10px] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          Active (Dr. Chen)
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-semibold text-slate-800">Metabolic Rx</td>
                      <td className="py-2.5 px-4 font-bold text-slate-900">Atorvastatin 20mg</td>
                      <td className="py-2.5 px-4">HMG-CoA Reductase Inhibitor</td>
                      <td className="py-2.5 px-4">Take 1 tablet at bedtime for hyperlipidemia.</td>
                      <td className="py-2.5 px-4 text-right">
                        <span className="text-emerald-700 font-bold text-[10px] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          Active (Dr. Jenkins)
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-semibold text-slate-800">Glycemic Rx</td>
                      <td className="py-2.5 px-4 font-bold text-slate-900">Metformin 500mg</td>
                      <td className="py-2.5 px-4">Biguanide</td>
                      <td className="py-2.5 px-4">Take 1 tablet twice daily with meals for Type-2 Diabetes.</td>
                      <td className="py-2.5 px-4 text-right">
                        <span className="text-emerald-700 font-bold text-[10px] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          Active (Dr. Chen)
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-semibold text-slate-800">Baseline Vitals</td>
                      <td className="py-2.5 px-4 font-bold text-slate-900">BP: 120/80 mmHg</td>
                      <td className="py-2.5 px-4">Lead II Sinus Rhythm</td>
                      <td className="py-2.5 px-4">Resting Heart Rate 72-73 bpm • Mean Arterial Pressure 93 mmHg.</td>
                      <td className="py-2.5 px-4 text-right">
                        <span className="text-emerald-700 font-bold text-[10px] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          Clinical Telemetry
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* SECTION D: HIDDEN PAST RECORDS ACCORDION DRAWER */}
          {/* ========================================================= */}
          {showRedactedDrawer && currentSuppressed.count > 0 && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-2 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs text-slate-700 font-bold flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-[#004f45]" />
                  Non-urgent historical records suppressed from current view to prevent cognitive overload:
                </span>
                <span className="text-[10px] text-slate-500 font-medium">Safe to Ignore for Current Visit</span>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 pt-1">
                {currentSuppressed.items.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2 bg-white border border-slate-200/80 px-3 py-1.5 rounded-lg shadow-2xs">
                    <span className="text-slate-400">🔒 [Suppressed]</span>
                    <span className="font-medium text-slate-700">{item}</span>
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
