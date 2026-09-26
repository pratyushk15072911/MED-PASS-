import React, { useState } from 'react';
import { Allergy, PatientProfile } from '../../types';
import {
  AlertTriangle,
  ShieldCheck,
  Plus,
  Filter,
  CheckCircle2,
  Calendar,
  User,
  Search,
  Flame,
  AlertCircle,
  FileWarning,
} from 'lucide-react';
import { Medication } from '../../types';
import { DrugSafetyCheckpointPanel } from '../clinical/DrugSafetyCheckpointPanel';

interface AllergiesWarningsViewProps {
  allergies: Allergy[];
  patient: PatientProfile;
  medications?: Medication[];
  onAddAllergy: () => void;
  onOpenContraindication: () => void;
  onSelectAlternative?: (altName: string, dosage: string) => void;
  hasContraindication: boolean;
}

export const AllergiesWarningsView: React.FC<AllergiesWarningsViewProps> = ({
  allergies,
  patient,
  medications = [],
  onAddAllergy,
  onOpenContraindication,
  onSelectAlternative,
  hasContraindication,
}) => {
  const [filterSeverity, setFilterSeverity] = useState<'All' | 'Severe' | 'Moderate' | 'Mild'>('All');
  const [search, setSearch] = useState('');

  const filteredAllergies = allergies.filter((a) => {
    const matchesSev = filterSeverity === 'All' || a.severity === filterSeverity;
    const matchesSearch =
      a.allergen.toLowerCase().includes(search.toLowerCase()) ||
      a.reactionDetails.toLowerCase().includes(search.toLowerCase());
    return matchesSev && matchesSearch;
  });

  return (
    <div className="min-h-[calc(100vh-100px)] bg-[#f4faff] text-[#001f2a] pb-24">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-6 flex flex-col gap-6">
        {/* Header Title Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-[#bec9c5] rounded-2xl p-5 shadow-xs">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#ffdad6] text-[#ba1a1a] rounded-xl">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-serif text-2xl font-bold text-[#001f2a]">Allergies & Adverse Drug Reactions</h1>
                <p className="text-xs text-[#546067] mt-0.5">
                  Verified sensitivities and clinical contraindication registry for <strong>{patient.name}</strong>
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onAddAllergy}
              className="flex items-center gap-2 bg-[#004f45] hover:bg-[#003831] text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Add Allergy Record</span>
            </button>
          </div>
        </div>

        {/* Critical Alert Banner if Contraindication Exists */}
        {hasContraindication && (
          <div className="bg-[#ffdad6] border-2 border-[#ba1a1a] rounded-2xl p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="p-2 bg-[#ba1a1a] text-white rounded-xl mt-0.5">
                <Flame className="w-6 h-6 animate-bounce" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-widest font-mono font-bold text-[#ba1a1a]">
                  CRITICAL CONTRAINDICATION ALERT
                </span>
                <h2 className="font-serif text-base font-bold text-[#93000a] mt-0.5">
                  Penicillin Allergy matches Active Prescription (Amoxicillin 500mg)
                </h2>
                <p className="text-xs text-[#410002] mt-1 font-medium">
                  Patient exhibits high-risk anaphylaxis to Beta-Lactam antibiotics. Immediate clinical review required
                  to switch to macrolide or fluoroquinolone alternative.
                </p>
              </div>
            </div>

            <button
              onClick={onOpenContraindication}
              className="bg-[#ba1a1a] hover:bg-[#93000a] text-white text-xs font-bold px-4 py-2 rounded-xl uppercase tracking-wider transition-colors shadow-2xs shrink-0"
            >
              View Clinical Alternatives
            </button>
          </div>
        )}

        {/* Filter and Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white border border-[#bec9c5] rounded-xl p-3 shadow-2xs">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {(['All', 'Severe', 'Moderate', 'Mild'] as const).map((sev) => (
              <button
                key={sev}
                onClick={() => setFilterSeverity(sev)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  filterSeverity === sev
                    ? 'bg-[#004f45] text-white shadow-2xs'
                    : 'bg-[#f4faff] text-[#546067] hover:bg-[#e6f6ff] hover:text-[#001f2a]'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search allergens, reactions..."
              className="w-full pl-9 pr-3 py-1.5 bg-[#f4faff] border border-[#bec9c5] rounded-lg text-xs outline-none focus:border-[#004f45]"
            />
          </div>
        </div>

        {/* Allergies Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredAllergies.map((allergy) => {
            const isSevere = allergy.severity === 'Severe';
            return (
              <div
                key={allergy.id}
                className={`bg-white border rounded-2xl p-5 shadow-xs flex flex-col justify-between transition-all hover:shadow-md ${
                  isSevere ? 'border-[#ba1a1a]/50 ring-1 ring-[#ba1a1a]/10' : 'border-[#bec9c5]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`p-2 rounded-xl ${
                          isSevere ? 'bg-[#ffdad6] text-[#ba1a1a]' : 'bg-[#e6f6ff] text-[#004f45]'
                        }`}
                      >
                        {isSevere ? <AlertCircle className="w-5 h-5" /> : <FileWarning className="w-5 h-5" />}
                      </div>
                      <div>
                        <h3 className="font-serif text-lg font-bold text-[#001f2a]">{allergy.allergen}</h3>
                        <span className="text-xs text-[#546067] font-medium">{allergy.category} Sensitivity</span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                          isSevere ? 'bg-[#ba1a1a] text-white' : 'bg-[#ffdad6] text-[#ba1a1a]'
                        }`}
                      >
                        {allergy.severity} Risk
                      </span>
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded flex items-center gap-1 border ${
                          allergy.tier === 'tier1'
                            ? 'bg-[#daa520]/20 text-[#8b6508] border-[#daa520]/40'
                            : 'bg-gray-100 text-gray-700 border-gray-300'
                        }`}
                      >
                        <ShieldCheck className="w-3 h-3" />
                        {allergy.tierLabel}
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 bg-[#f4faff] border border-[#c9e7f7] rounded-xl mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#546067]">
                      REACTION PROFILE
                    </span>
                    <p className="text-xs text-[#001f2a] mt-1 font-medium leading-relaxed">
                      {allergy.reactionDetails}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#c9e7f7] flex items-center justify-between text-xs text-[#546067]">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#004f45]" />
                    <span>Reported: {allergy.firstReported}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-[#004f45]" />
                    <span>Source: {allergy.source}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Drug Safety Checkpoint: Cross-Reactivity & Google Search Intel */}
        <section id="allergies-drug-safety-checkpoint" className="mt-4">
          <DrugSafetyCheckpointPanel
            patient={patient}
            allergies={allergies}
            activeMedications={medications}
            userRole="doctor"
            onSelectAlternative={onSelectAlternative}
            defaultDrug={hasContraindication ? 'Amoxicillin' : ''}
          />
        </section>
      </div>
    </div>
  );
};
