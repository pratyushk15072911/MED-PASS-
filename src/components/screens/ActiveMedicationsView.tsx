import React, { useState } from 'react';
import { Medication, MedicationHistoryItem, PatientProfile } from '../../types';
import {
  Pill,
  Plus,
  Search,
  CheckCircle2,
  Calendar,
  User,
  Clock,
  FileDown,
  History,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';

interface ActiveMedicationsViewProps {
  medications: Medication[];
  history: MedicationHistoryItem[];
  patient: PatientProfile;
  onAddMedication: () => void;
  onOpenExportModal: () => void;
  hasContraindication: boolean;
  onOpenContraindication: () => void;
}

export const ActiveMedicationsView: React.FC<ActiveMedicationsViewProps> = ({
  medications,
  history,
  patient,
  onAddMedication,
  onOpenExportModal,
  hasContraindication,
  onOpenContraindication,
}) => {
  const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');
  const [search, setSearch] = useState('');

  const filteredMeds = medications.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.category.toLowerCase().includes(search.toLowerCase()) ||
      m.prescribingDoctor.toLowerCase().includes(search.toLowerCase())
  );

  const filteredHistory = history.filter(
    (h) =>
      h.medication.toLowerCase().includes(search.toLowerCase()) ||
      h.outcome.toLowerCase().includes(search.toLowerCase()) ||
      h.prescriber.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-[calc(100vh-100px)] bg-[#f4faff] text-[#001f2a] pb-24">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-6 flex flex-col gap-6">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-[#bec9c5] rounded-2xl p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#e6f6ff] text-[#004f45] rounded-xl">
              <Pill className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold text-[#001f2a]">Medications & Regimen</h1>
              <p className="text-xs text-[#546067] mt-0.5">
                Active prescriptions, verified dosages, and historical outcomes for <strong>{patient.name}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onOpenExportModal}
              className="flex items-center gap-1.5 border border-[#006a62] text-[#006a62] hover:bg-[#e6f6ff] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors"
            >
              <FileDown className="w-4 h-4" />
              <span>Export Rx Summary</span>
            </button>

            <button
              onClick={onAddMedication}
              className="flex items-center gap-2 bg-[#004f45] hover:bg-[#003831] text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Add Medication</span>
            </button>
          </div>
        </div>

        {/* Tab Selector & Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white border border-[#bec9c5] rounded-xl p-3 shadow-2xs">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('active')}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'active'
                  ? 'bg-[#004f45] text-white shadow-2xs'
                  : 'bg-[#f4faff] text-[#546067] hover:bg-[#e6f6ff] hover:text-[#001f2a]'
              }`}
            >
              <Pill className="w-3.5 h-3.5" />
              <span>Active Prescriptions ({medications.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'history'
                  ? 'bg-[#004f45] text-white shadow-2xs'
                  : 'bg-[#f4faff] text-[#546067] hover:bg-[#e6f6ff] hover:text-[#001f2a]'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Medication History ({history.length})</span>
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search medication, physician..."
              className="w-full pl-9 pr-3 py-1.5 bg-[#f4faff] border border-[#bec9c5] rounded-lg text-xs outline-none focus:border-[#004f45]"
            />
          </div>
        </div>

        {/* Tab 1: Active Medications */}
        {activeTab === 'active' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {filteredMeds.map((med) => {
              const isAmox = med.name.toLowerCase().includes('amoxicillin');
              return (
                <div
                  key={med.id}
                  className={`bg-white border rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-all ${
                    isAmox && hasContraindication ? 'border-[#ba1a1a] ring-1 ring-[#ba1a1a]/20' : 'border-[#bec9c5]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-serif text-lg font-bold text-[#001f2a]">{med.name}</h3>
                          <span className="font-mono text-sm font-bold text-[#004f45] bg-[#e6f6ff] px-2 py-0.5 rounded">
                            {med.dosage}
                          </span>
                        </div>
                        {med.genericName && (
                          <p className="text-[11px] text-[#546067] italic mt-0.5">{med.genericName}</p>
                        )}
                      </div>

                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded flex items-center gap-1 border ${
                          med.tier === 'tier1'
                            ? 'bg-[#daa520]/20 text-[#8b6508] border-[#daa520]/40'
                            : 'bg-gray-100 text-gray-700 border-gray-300'
                        }`}
                      >
                        <ShieldCheck className="w-3 h-3" />
                        {med.tierLabel}
                      </span>
                    </div>

                    {isAmox && hasContraindication && (
                      <div className="p-2.5 bg-[#ffdad6] border border-[#ba1a1a]/40 rounded-xl mb-3 flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-xs text-[#ba1a1a] font-bold">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <span>Contraindication Detected</span>
                        </div>
                        <button
                          onClick={onOpenContraindication}
                          className="text-[10px] uppercase font-bold text-[#ba1a1a] hover:underline"
                        >
                          Change
                        </button>
                      </div>
                    )}

                    <div className="space-y-2.5 bg-[#f4faff] border border-[#c9e7f7] rounded-xl p-3.5 text-xs mb-4">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-[#004f45] shrink-0" />
                        <span className="font-semibold text-[#001f2a]">{med.frequency}</span>
                      </div>
                      <div className="text-[#546067]">
                        <span className="font-bold text-[#001f2a]">Category: </span>
                        {med.category}
                      </div>
                      {med.instructions && (
                        <div className="text-[#001f2a] italic bg-white/80 p-2 rounded-lg border border-[#c9e7f7]">
                          "{med.instructions}"
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#c9e7f7] flex items-center justify-between text-xs text-[#546067]">
                    <div className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-[#004f45]" />
                      <span className="truncate max-w-[120px]">{med.prescribingDoctor}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#004f45]" />
                      <span>Started {med.startDate}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 2: History Timeline */}
        {activeTab === 'history' && (
          <div className="bg-white border border-[#bec9c5] rounded-2xl p-6 shadow-xs space-y-6">
            <h3 className="font-serif font-bold text-lg text-[#001f2a] border-b border-[#c9e7f7] pb-3">
              Historical Medication Discontinuations & Completed Courses
            </h3>

            <div className="space-y-6 relative pl-4">
              <div className="absolute left-[17px] top-3 bottom-3 w-[1px] bg-[#bec9c5]"></div>

              {filteredHistory.map((item) => (
                <div key={item.id} className="relative pl-7">
                  <div className="absolute left-0 top-1.5 w-4 h-4 rounded-full bg-[#004f45] border-2 border-white shadow-xs"></div>

                  <div className="bg-[#f4faff] border border-[#c9e7f7] rounded-xl p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                      <h4 className="font-serif font-bold text-base text-[#001f2a]">{item.medication}</h4>
                      <span className="text-xs font-mono font-bold bg-white text-[#546067] border border-[#bec9c5] px-2.5 py-0.5 rounded-full">
                        {item.statusLabel}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-[#047857] font-bold mb-2">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{item.goalStatus} • {item.outcome}</span>
                    </div>

                    <p className="text-xs text-[#546067] mb-3">{item.notes}</p>

                    <div className="bg-white border border-[#bec9c5]/60 rounded-lg p-3 text-xs">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-[#001f2a] uppercase tracking-wider text-[10px]">
                          Clinical Recommendation & Next Steps
                        </span>
                        <span className="text-[10px] font-bold bg-[#daa520]/20 text-[#8b6508] px-2 py-0.5 rounded">
                          {item.nextStepsLevel} Priority
                        </span>
                      </div>
                      <p className="italic text-[#546067] mb-1">{item.clinicalReasoning}</p>
                      <p className="font-semibold text-[#004f45]">{item.nextStepsAction}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
