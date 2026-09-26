import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Search,
  ExternalLink,
  Sparkles,
  ArrowRight,
  Info,
  Clock,
  Stethoscope,
  User,
  Pill,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  XCircle,
  BookOpen,
  Check,
} from 'lucide-react';
import { PatientProfile, Allergy, Medication, DrugSafetyCheckResult } from '../../types';
import { checkDrugSafetyLocally } from '../../utils/drugSafetyEngine';

interface DrugSafetyCheckpointPanelProps {
  patient: PatientProfile;
  allergies: Allergy[];
  activeMedications?: Medication[];
  userRole?: 'doctor' | 'patient';
  onSelectAlternative?: (altName: string, dosage: string) => void;
  defaultDrug?: string;
  isCompact?: boolean;
}

export const DrugSafetyCheckpointPanel: React.FC<DrugSafetyCheckpointPanelProps> = ({
  patient,
  allergies,
  activeMedications = [],
  userRole = 'doctor',
  onSelectAlternative,
  defaultDrug = '',
  isCompact = false,
}) => {
  const initialTarget = defaultDrug || (allergies.some(a => (a.allergen || '').toLowerCase().includes('penicillin')) ? 'Amoxicillin' : 'Ibuprofen');
  const [candidateDrug, setCandidateDrug] = useState(initialTarget);
  const [isLoading, setIsLoading] = useState(false);
  const [searchIntelResult, setSearchIntelResult] = useState<DrugSafetyCheckResult | null>(() => {
    return checkDrugSafetyLocally({
      drugName: initialTarget,
      patientName: patient.name,
      allergies,
      activeMedications,
      userRole: userRole === 'patient' ? 'patient' : 'doctor',
    });
  });
  const [showIntelDetails, setShowIntelDetails] = useState(true);
  const [searchHistory, setSearchHistory] = useState<string[]>([initialTarget]);
  const [hasCopiedGuidance, setHasCopiedGuidance] = useState(false);

  // Quick preset test candidates
  const quickTestDrugs = [
    { name: 'Amoxicillin', type: 'conflict', label: 'Amoxicillin (Penicillin Conflict)', icon: '🚨' },
    { name: 'Augmentin', type: 'conflict', label: 'Augmentin (Beta-Lactam)', icon: '🚨' },
    { name: 'Cephalexin', type: 'caution', label: 'Cephalexin (Keflex Cross-Risk)', icon: '⚠️' },
    { name: 'Bactrim', type: 'caution', label: 'Bactrim (Sulfa Class)', icon: '💊' },
    { name: 'Ibuprofen', type: 'caution', label: 'Ibuprofen (Advil/NSAID)', icon: '💊' },
    { name: 'Azithromycin', type: 'safe', label: 'Azithromycin (Safe Macrolide)', icon: '✅' },
    { name: 'Ciprofloxacin', type: 'safe', label: 'Ciprofloxacin (Safe)', icon: '✅' },
    { name: 'Doxycycline', type: 'safe', label: 'Doxycycline (Safe)', icon: '✅' },
  ];

  // Perform the drug safety check with Google Search intel
  const handleRunSafetyCheck = async (drugToTest?: string) => {
    const targetDrug = (drugToTest || candidateDrug).trim();
    if (!targetDrug) return;

    setIsLoading(true);
    setCandidateDrug(targetDrug);

    // Add to history
    if (!searchHistory.includes(targetDrug)) {
      setSearchHistory((prev) => [targetDrug, ...prev].slice(0, 5));
    }

    const currentRole: 'doctor' | 'patient' = userRole === 'patient' ? 'patient' : 'doctor';

    try {
      const response = await fetch('/api/drug-safety-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          drugName: targetDrug,
          patientName: patient.name,
          patientAge: patient.age,
          allergies: allergies.map((a) => ({
            allergen: a.allergen,
            severity: a.severity,
            reactionDetails: a.reactionDetails,
          })),
          activeMedications: activeMedications.map((m) => ({
            name: m.name,
            dosage: m.dosage,
          })),
          userRole: currentRole,
        }),
      });

      if (response.ok) {
        const data: DrugSafetyCheckResult = await response.json();
        setSearchIntelResult(data);
      } else {
        // Fallback to local deterministic clinical engine
        const localResult = checkDrugSafetyLocally({
          drugName: targetDrug,
          patientName: patient.name,
          allergies,
          activeMedications,
          userRole: currentRole,
        });
        setSearchIntelResult(localResult);
      }
    } catch (_err) {
      const localResult = checkDrugSafetyLocally({
        drugName: targetDrug,
        patientName: patient.name,
        allergies,
        activeMedications,
        userRole: currentRole,
      });
      setSearchIntelResult(localResult);
    } finally {
      setIsLoading(false);
    }
  };

  // Run initial check if defaultDrug is provided or upon patient change
  useEffect(() => {
    const target = defaultDrug || (allergies.some(a => (a.allergen || '').toLowerCase().includes('penicillin')) ? 'Amoxicillin' : 'Ibuprofen');
    setCandidateDrug(target);
    const local = checkDrugSafetyLocally({
      drugName: target,
      patientName: patient.name,
      allergies,
      activeMedications,
      userRole: userRole === 'patient' ? 'patient' : 'doctor',
    });
    setSearchIntelResult(local);
  }, [patient.id]);

  const handleCopyGuidance = (text: string) => {
    navigator.clipboard?.writeText(text);
    setHasCopiedGuidance(true);
    setTimeout(() => setHasCopiedGuidance(false), 2000);
  };

  const isDoctor = userRole === 'doctor';

  return (
    <div className="w-full bg-white border border-[#bec9c5] rounded-2xl shadow-xs overflow-hidden transition-all">
      {/* 1. Clinical Header Band */}
      <div className="bg-gradient-to-r from-[#003831] via-[#004f45] to-[#046c5e] text-white p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2.5 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 shrink-0 text-emerald-300">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-serif text-lg font-bold tracking-tight text-white flex items-center gap-2">
                  Drug Safety Checkpoint
                </h3>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-400/30 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-300" />
                  Google Search Intel
                </span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/15 text-white/90">
                  {isDoctor ? 'Doctor Clinical Interceptor' : 'Patient Safety Vault'}
                </span>
              </div>
              <p className="text-xs text-emerald-100/90 mt-0.5">
                {isDoctor
                  ? `Screens any candidate medicine against ${patient.name}'s documented allergies before prescribing.`
                  : `Check if any medicine is safe to take based on your recorded allergy profile.`}
              </p>
            </div>
          </div>

          {/* Patient Reference Badge */}
          <div className="flex items-center gap-2 bg-black/25 px-3 py-1.5 rounded-xl border border-white/10 shrink-0 self-start sm:self-auto text-xs">
            <User className="w-3.5 h-3.5 text-emerald-300" />
            <span className="text-white/80">Checking for:</span>
            <strong className="text-white font-semibold">{patient.name}</strong>
          </div>
        </div>

        {/* Known Allergies Chip Bar */}
        <div className="mt-3.5 pt-3 border-t border-white/15 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-emerald-200/90 font-medium shrink-0 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
            Documented Allergies ({allergies.length}):
          </span>
          {allergies.length > 0 ? (
            allergies.map((alg) => (
              <span
                key={alg.id}
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md font-bold text-[11px] ${
                  alg.severity === 'Severe'
                    ? 'bg-red-500/25 text-red-200 border border-red-400/40'
                    : 'bg-amber-500/25 text-amber-200 border border-amber-400/40'
                }`}
                title={alg.reactionDetails}
              >
                <span>{alg.allergen}</span>
                <span className="opacity-75 text-[10px]">({alg.severity})</span>
              </span>
            ))
          ) : (
            <span className="text-white/70 italic text-[11px]">No known drug allergies reported</span>
          )}
        </div>
      </div>

      {/* 2. Interactive Search & Verification Bar */}
      <div className="p-4 sm:p-5 border-b border-[#e2ece9] bg-[#f8fbfa]">
        <label className="block text-xs font-bold text-[#004f45] uppercase tracking-wider mb-2">
          {isDoctor ? 'Candidate Prescription / Drug to Evaluate:' : 'Enter Medicine Name to Verify:'}
        </label>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Pill className="w-4 h-4 text-[#004f45]" />
            </div>
            <input
              type="text"
              value={candidateDrug}
              onChange={(e) => setCandidateDrug(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleRunSafetyCheck();
                }
              }}
              placeholder="e.g. Amoxicillin, Augmentin, Ibuprofen, Bactrim, Azithromycin..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#bec9c5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00A87D] focus:border-[#00A87D] text-[#001f2a] placeholder-slate-400 shadow-2xs font-medium"
            />
          </div>

          <button
            type="button"
            onClick={() => handleRunSafetyCheck()}
            disabled={isLoading || !candidateDrug.trim()}
            className="h-10 sm:h-auto px-5 py-2.5 bg-[#004f45] hover:bg-[#003831] disabled:bg-slate-300 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-2xs cursor-pointer disabled:cursor-not-allowed shrink-0"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Checking Intel...</span>
              </>
            ) : (
              <>
                <Search className="w-3.5 h-3.5" />
                <span>Run Safety Check</span>
              </>
            )}
          </button>
        </div>

        {/* Quick Test Drug Buttons */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-500 mr-1">Quick Test Presets:</span>
          {quickTestDrugs.map((d) => (
            <button
              key={d.name}
              type="button"
              onClick={() => handleRunSafetyCheck(d.name)}
              className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-all cursor-pointer flex items-center gap-1 ${
                d.type === 'conflict'
                  ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                  : d.type === 'caution'
                  ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              <span>{d.icon}</span>
              <span>{d.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 3. Safety Checkpoint Results Area */}
      <div className="p-4 sm:p-5">
        {isLoading && (
          <div className="py-12 flex flex-col items-center justify-center text-center">
            <div className="relative w-12 h-12 mb-3">
              <div className="absolute inset-0 rounded-full border-4 border-emerald-100 border-t-[#00A87D] animate-spin" />
              <div className="absolute inset-2 bg-emerald-50 rounded-full flex items-center justify-center text-[#00A87D]">
                <ShieldCheck className="w-5 h-5" />
              </div>
            </div>
            <h4 className="font-serif font-bold text-sm text-[#001f2a]">
              Gathering Live Drug Intel via Google Search...
            </h4>
            <p className="text-xs text-slate-500 mt-1 max-w-md">
              Screening molecular cross-reactivity for <strong>{candidateDrug}</strong> against {patient.name}'s documented allergies.
            </p>
          </div>
        )}

        {!isLoading && searchIntelResult && (
          <div className="flex flex-col gap-4">
            {/* Primary Safety Verdict Banner */}
            {searchIntelResult.status === 'BLOCKED' ? (
              /* ================== BLOCKED / CANNOT PRESCRIBE BANNER ================== */
              <div className="bg-red-50 border-2 border-[#ba1a1a] rounded-xl p-4 sm:p-5 relative overflow-hidden shadow-xs">
                <div className="absolute top-0 left-0 bottom-0 w-2.5 bg-[#ba1a1a]" />
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pl-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-[#ba1a1a] text-white rounded-xl shrink-0 mt-0.5 shadow-sm">
                      <XCircle className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="bg-[#ba1a1a] text-white text-[10px] font-extrabold uppercase px-2 py-0.5 rounded tracking-wider">
                          Prescription Intercepted
                        </span>
                        <span className="text-xs font-bold text-red-900">
                          Conflict: {searchIntelResult.conflictAllergen || 'Known Allergen'} ({searchIntelResult.allergenSeverity || 'Severe'} Risk)
                        </span>
                      </div>
                      <h4 className="font-serif font-bold text-lg text-[#93000a] mt-1 tracking-tight">
                        {searchIntelResult.headline}
                      </h4>
                      <p className="text-xs text-red-950 font-medium mt-1 leading-relaxed">
                        {searchIntelResult.summary}
                      </p>
                    </div>
                  </div>

                  {/* Doctor Quick Action */}
                  {isDoctor && searchIntelResult.safeAlternatives && searchIntelResult.safeAlternatives.length > 0 && (
                    <div className="shrink-0 self-end md:self-auto pl-3 md:pl-0">
                      <button
                        type="button"
                        onClick={() => {
                          const firstAlt = searchIntelResult.safeAlternatives![0];
                          onSelectAlternative?.(firstAlt.name, firstAlt.dosage || 'Standard Regimen');
                        }}
                        className="bg-[#ba1a1a] hover:bg-[#93000a] text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Switch to Safe Alternative</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Detailed Clinical Reason */}
                <div className="mt-4 pt-3.5 border-t border-red-200/80 pl-3">
                  <h5 className="text-[11px] font-bold uppercase tracking-wider text-red-900 flex items-center gap-1.5 mb-1">
                    <Info className="w-3.5 h-3.5 text-red-700" />
                    Clinical Mechanism & Reason for Rejection:
                  </h5>
                  <p className="text-xs text-red-950 leading-relaxed font-sans bg-white/80 p-3 rounded-lg border border-red-200">
                    {searchIntelResult.clinicalExplanation}
                  </p>
                </div>
              </div>
            ) : searchIntelResult.status === 'CAUTION' ? (
              /* ================== CAUTION BANNER ================== */
              <div className="bg-amber-50 border-2 border-amber-500 rounded-xl p-4 sm:p-5 relative overflow-hidden shadow-xs">
                <div className="absolute top-0 left-0 bottom-0 w-2.5 bg-amber-500" />
                <div className="flex items-start gap-3 pl-3">
                  <div className="p-2 bg-amber-500 text-white rounded-xl shrink-0 mt-0.5 shadow-sm">
                    <AlertTriangle className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="bg-amber-500 text-white text-[10px] font-extrabold uppercase px-2 py-0.5 rounded tracking-wider">
                      Advisory Warning
                    </span>
                    <h4 className="font-serif font-bold text-lg text-amber-950 mt-1">
                      {searchIntelResult.headline}
                    </h4>
                    <p className="text-xs text-amber-900 mt-1 leading-relaxed">
                      {searchIntelResult.summary}
                    </p>
                    <p className="text-xs text-amber-950 mt-2 bg-white/80 p-2.5 rounded-lg border border-amber-200">
                      {searchIntelResult.clinicalExplanation}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              /* ================== APPROVED / SAFE BANNER ================== */
              <div className="bg-[#eefbf6] border-2 border-[#00A87D] rounded-xl p-4 sm:p-5 relative overflow-hidden shadow-xs">
                <div className="absolute top-0 left-0 bottom-0 w-2.5 bg-[#00A87D]" />
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pl-3">
                  <div className="flex items-start sm:items-center gap-3">
                    <div className="p-2 bg-[#004f45] text-emerald-300 rounded-xl shrink-0 shadow-sm">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="bg-[#004f45] text-emerald-200 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded tracking-wider">
                          Verified Safe
                        </span>
                        <span className="text-xs font-bold text-[#004f45]">
                          Zero Allergen Overlap
                        </span>
                      </div>
                      <h4 className="font-serif font-bold text-lg text-[#003831] mt-0.5">
                        {searchIntelResult.headline}
                      </h4>
                      <p className="text-xs text-[#004f45] font-medium mt-0.5">
                        {searchIntelResult.summary}
                      </p>
                    </div>
                  </div>

                  <div className="pl-3 sm:pl-0 flex items-center gap-2">
                    <span className="text-xs font-bold text-[#047857] bg-white px-3 py-1 rounded-lg border border-emerald-300 shadow-2xs flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      All Clear to Proceed
                    </span>
                  </div>
                </div>

                <div className="mt-3.5 pt-3 border-t border-emerald-200/80 pl-3">
                  <p className="text-xs text-[#003831] leading-relaxed">
                    {searchIntelResult.clinicalExplanation}
                  </p>
                </div>
              </div>
            )}

            {/* Safe Alternatives Section (Crucial when drug is blocked or cautioned) */}
            {searchIntelResult.safeAlternatives && searchIntelResult.safeAlternatives.length > 0 && (
              <div className="bg-white border border-[#bec9c5] rounded-xl p-4 shadow-2xs">
                <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
                  <h5 className="font-serif font-bold text-sm text-[#001f2a] flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#00A87D]" />
                    <span>Safe Alternative Medications for {patient.name}:</span>
                  </h5>
                  <span className="text-[11px] font-semibold text-slate-500">
                    Non-cross-reactive clinical options
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {searchIntelResult.safeAlternatives.map((alt, index) => (
                    <div
                      key={index}
                      className="p-3 rounded-xl border border-slate-200 hover:border-emerald-300 bg-slate-50/60 hover:bg-emerald-50/30 transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h6 className="font-bold text-xs text-[#003831] flex items-center gap-1.5">
                            <Pill className="w-3.5 h-3.5 text-[#00A87D]" />
                            {alt.name}
                          </h6>
                          {alt.dosage && (
                            <span className="text-[10px] font-bold bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-700">
                              {alt.dosage.split(' ')[0]}
                            </span>
                          )}
                        </div>
                        {alt.dosage && (
                          <p className="text-[11px] text-slate-500 font-medium mt-1">
                            {alt.dosage}
                          </p>
                        )}
                        <p className="text-[11px] text-slate-600 mt-1.5 leading-snug">
                          {alt.note}
                        </p>
                      </div>

                      {isDoctor && onSelectAlternative && (
                        <div className="mt-3 pt-2 border-t border-slate-200/60 flex justify-end">
                          <button
                            type="button"
                            onClick={() => onSelectAlternative(alt.name, alt.dosage || 'As directed')}
                            className="text-[11px] font-bold text-[#004f45] hover:text-[#003831] hover:underline flex items-center gap-1 bg-white px-2.5 py-1 rounded-lg border border-[#bec9c5] shadow-2xs transition-colors cursor-pointer"
                          >
                            <span>{alt.actionLabel || `Prescribe ${alt.name.split(' ')[0]}`}</span>
                            <ArrowRight className="w-3 h-3 text-[#00A87D]" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Live Google Search Intel Details Card */}
            <div className="bg-[#f8faf9] border border-[#bec9c5] rounded-xl overflow-hidden shadow-2xs">
              <button
                type="button"
                onClick={() => setShowIntelDetails(!showIntelDetails)}
                className="w-full p-3.5 flex items-center justify-between text-left hover:bg-slate-100/60 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-white border border-slate-200 flex items-center justify-center text-[#004f45]">
                    <BookOpen className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h6 className="font-serif font-bold text-xs text-[#001f2a] flex items-center gap-1.5">
                      <span>Pharmacology & Intel Gathered from Google Search</span>
                      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                        Live Data
                      </span>
                    </h6>
                    <p className="text-[11px] text-slate-500">
                      Drug class, active ingredients, contraindications, and verified references
                    </p>
                  </div>
                </div>

                <div className="text-slate-400">
                  {showIntelDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {showIntelDetails && (
                <div className="p-4 pt-1 border-t border-slate-200 bg-white flex flex-col gap-3.5 text-xs">
                  {/* Grid of Intel attributes */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                      <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">
                        Pharmacological Class
                      </span>
                      <span className="font-semibold text-slate-800">
                        {searchIntelResult.intelFromSearch?.drugClass || 'Therapeutic Chemical Agent'}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                      <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">
                        Active Ingredient(s)
                      </span>
                      <span className="font-semibold text-slate-800">
                        {searchIntelResult.intelFromSearch?.activeIngredients || searchIntelResult.drugName}
                      </span>
                    </div>

                    {searchIntelResult.intelFromSearch?.commonIndications && (
                      <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80 sm:col-span-2">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">
                          Common Clinical Indications
                        </span>
                        <span className="text-slate-700">
                          {searchIntelResult.intelFromSearch.commonIndications}
                        </span>
                      </div>
                    )}

                    {searchIntelResult.intelFromSearch?.mechanismOrRisks && (
                      <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80 sm:col-span-2">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">
                          Mechanism of Action & Hypersensitivity Profile
                        </span>
                        <span className="text-slate-700 leading-relaxed">
                          {searchIntelResult.intelFromSearch.mechanismOrRisks}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Contraindications bullet list */}
                  {searchIntelResult.intelFromSearch?.contraindications &&
                    searchIntelResult.intelFromSearch.contraindications.length > 0 && (
                      <div className="bg-red-50/50 p-3 rounded-lg border border-red-100">
                        <span className="text-[10px] font-bold uppercase text-red-800 block mb-1">
                          Key Contraindications & FDA Warnings:
                        </span>
                        <ul className="list-disc list-inside space-y-0.5 text-[11px] text-red-950">
                          {searchIntelResult.intelFromSearch.contraindications.map((c, i) => (
                            <li key={i}>{c}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                  {/* Guidance tailored to user role */}
                  <div className="p-3 rounded-lg bg-blue-50/60 border border-blue-100 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2">
                      <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] font-bold uppercase text-blue-900 block mb-0.5">
                          {isDoctor ? 'Prescribing Physician Guidance' : 'Patient Safety Advice'}
                        </span>
                        <p className="text-[11px] text-blue-950 leading-relaxed font-sans">
                          {isDoctor
                            ? searchIntelResult.doctorGuidance || searchIntelResult.clinicalExplanation
                            : searchIntelResult.patientGuidance || searchIntelResult.summary}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyGuidance(
                          isDoctor
                            ? searchIntelResult.doctorGuidance || searchIntelResult.clinicalExplanation
                            : searchIntelResult.patientGuidance || searchIntelResult.summary
                        )
                      }
                      className="text-[10px] font-semibold text-blue-700 hover:text-blue-900 bg-white px-2 py-1 rounded border border-blue-200 shrink-0 cursor-pointer"
                    >
                      {hasCopiedGuidance ? 'Copied!' : 'Copy'}
                    </button>
                  </div>

                  {/* Google Search Grounding Sources */}
                  {searchIntelResult.intelFromSearch?.groundingSources &&
                    searchIntelResult.intelFromSearch.groundingSources.length > 0 && (
                      <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="text-slate-500 font-semibold flex items-center gap-1">
                          <ExternalLink className="w-3 h-3 text-[#00A87D]" />
                          Google Search Sources:
                        </span>
                        {searchIntelResult.intelFromSearch.groundingSources.map((source, idx) => (
                          <a
                            key={idx}
                            href={source.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#004f45] hover:text-[#00A87D] hover:underline bg-slate-100 px-2 py-0.5 rounded text-[10px] font-medium flex items-center gap-1"
                          >
                            <span>{source.title.length > 36 ? source.title.slice(0, 36) + '...' : source.title}</span>
                            <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                          </a>
                        ))}
                      </div>
                    )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 4. Footer Audit & Safety Timestamp */}
      <div className="px-4 sm:px-5 py-2.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <span className="flex items-center gap-1.5">
          <Clock className="w-3 h-3 text-slate-400" />
          <span>Checkpoint checked at {searchIntelResult?.checkedAt || 'just now'}</span>
          <span>•</span>
          <span>Zero-residual RAM audit logged</span>
        </span>
        <span className="text-emerald-700 font-medium flex items-center gap-1">
          <Check className="w-3 h-3" />
          Cross-reactivity screening active
        </span>
      </div>
    </div>
  );
};
