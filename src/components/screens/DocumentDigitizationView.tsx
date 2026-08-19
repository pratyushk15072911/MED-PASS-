import React, { useState } from 'react';
import { ClinicalDocument, PatientProfile } from '../../types';
import {
  FileSearch,
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Eye,
  Sparkles,
  Search,
  Filter,
  Check,
  RefreshCw,
  Tag,
  ShieldCheck,
} from 'lucide-react';

interface DocumentDigitizationViewProps {
  documents: ClinicalDocument[];
  patient: PatientProfile;
  onOpenDocument: (doc: ClinicalDocument) => void;
  onAddDocument: (newDoc: ClinicalDocument) => void;
}

export const DocumentDigitizationView: React.FC<DocumentDigitizationViewProps> = ({
  documents,
  patient,
  onOpenDocument,
  onAddDocument,
}) => {
  const [filterType, setFilterType] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);

  const simulateUpload = (fileName: string) => {
    setIsScanning(true);
    setScanProgress(10);

    const interval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsScanning(false);
          // Add newly scanned doc
          const newDoc: ClinicalDocument = {
            id: `doc-${Date.now()}`,
            fileName: fileName || 'Scanned_Document_New.pdf',
            type: fileName.toLowerCase().includes('rx') ? 'Prescription' : 'Lab Result',
            dateUploaded: 'Just now',
            fileSize: '1.1 MB',
            provider: 'Clinical Reader OCR Engine',
            extractedEntities: ['Patient: ' + patient.name, 'Date: Today', 'Entity Confidence: High', 'Status: OCR Extracted'],
            ocrConfidence: 96,
            verificationStatus: 'Verified',
            previewUrl:
              'https://lh3.googleusercontent.com/aida-public/AB6AXuBMtj1daW1HUAIIUmY8ICXbA-b2NyC__sH4Jn4Ho79yW0L3Zht1GD4RDtZKFL2LUgXpDmLcsNfwMKKH-XxGGOCfBjly0Z6EyLTovPlNeMk8jAb53rPoe0dGI8ZXoMxtTM3O27tld74cds6PYHBN3tEqrQADcqnP-ct3sYTOoVXXffYC7Ly0bNt3pVl6nucErof5XSTNHyZtux3l-lZbDQ0QzvYAtLgH8GNPT8BbwVnMroubj0kNodJn',
            fullOcrText: `OPTICAL CHARACTER RECOGNITION EXTRACTION\nFile: ${fileName}\nSubject: ${patient.name}\nConfidence: 96%\nExtracted Medical Entities: Verified\nTimestamp: ${new Date().toLocaleString()}`,
          };
          onAddDocument(newDoc);
          return 100;
        }
        return prev + 25;
      });
    }, 300);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      simulateUpload(e.dataTransfer.files[0].name);
    }
  };

  const filteredDocs = documents.filter((doc) => {
    const matchesType = filterType === 'All' || doc.type === filterType;
    const matchesSearch =
      doc.fileName.toLowerCase().includes(search.toLowerCase()) ||
      doc.provider.toLowerCase().includes(search.toLowerCase()) ||
      doc.extractedEntities.some((ent) => ent.toLowerCase().includes(search.toLowerCase()));
    return matchesType && matchesSearch;
  });

  return (
    <div className="min-h-[calc(100vh-100px)] bg-[#f4faff] text-[#001f2a] pb-24">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-6 flex flex-col gap-6">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-[#bec9c5] rounded-2xl p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#e6f6ff] text-[#004f45] rounded-xl">
              <FileSearch className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold text-[#001f2a]">Document Digitization & OCR Studio</h1>
              <p className="text-xs text-[#546067] mt-0.5">
                AI optical entity extraction, provenance audit trails, and clinical document repository
              </p>
            </div>
          </div>

          <button
            onClick={() => simulateUpload('New_Prescription_Scan.jpg')}
            className="flex items-center gap-2 bg-[#004f45] hover:bg-[#003831] text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload Document</span>
          </button>
        </div>

        {/* Drag & Drop OCR Upload Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`bg-white border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
            isDragging ? 'border-[#004f45] bg-[#e6f6ff]' : 'border-[#bec9c5] hover:border-[#004f45]'
          }`}
        >
          {isScanning ? (
            <div className="max-w-md mx-auto flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#e6f6ff] text-[#004f45] flex items-center justify-center animate-spin">
                <RefreshCw className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-base text-[#001f2a]">Running Neural OCR Entity Extractor...</h3>
              <p className="text-xs text-[#546067]">
                Parsing medication names, dosages, signatures, and lab reference values
              </p>
              <div className="w-full h-2.5 bg-[#c9e7f7] rounded-full overflow-hidden mt-2">
                <div
                  className="h-full bg-[#004f45] transition-all duration-300 rounded-full"
                  style={{ width: `${scanProgress}%` }}
                ></div>
              </div>
              <span className="text-xs font-mono font-bold text-[#004f45]">{scanProgress}% Processed</span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className="p-4 bg-[#f4faff] text-[#004f45] border border-[#c9e7f7] rounded-2xl">
                <UploadCloud className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-lg text-[#001f2a]">
                  Drag & Drop Clinical PDF or Prescription Scan
                </h3>
                <p className="text-xs text-[#546067] mt-1">
                  Supports High-Res JPG, PNG, PDF discharge notes, lab results, and pharmacy slips (up to 25MB)
                </p>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <label className="cursor-pointer bg-[#004f45] hover:bg-[#003831] text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs inline-flex items-center gap-1.5">
                  <UploadCloud className="w-4 h-4" />
                  <span>Choose Local File</span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        simulateUpload(e.target.files[0].name);
                      }
                    }}
                  />
                </label>
                <button
                  onClick={() => simulateUpload('Rx_Handwritten_Demo.jpg')}
                  className="bg-[#f4faff] border border-[#bec9c5] hover:bg-[#e6f6ff] text-[#004f45] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors"
                >
                  Load Sample Prescription
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white border border-[#bec9c5] rounded-xl p-3 shadow-2xs">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {['All', 'Prescription', 'Lab Result', 'Discharge Summary'].map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  filterType === type
                    ? 'bg-[#004f45] text-white shadow-2xs'
                    : 'bg-[#f4faff] text-[#546067] hover:bg-[#e6f6ff] hover:text-[#001f2a]'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search file name, entities..."
              className="w-full pl-9 pr-3 py-1.5 bg-[#f4faff] border border-[#bec9c5] rounded-lg text-xs outline-none focus:border-[#004f45]"
            />
          </div>
        </div>

        {/* Documents Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDocs.map((doc) => {
            const isVerified = doc.verificationStatus === 'Verified';
            const isFlagged = doc.verificationStatus === 'Flagged';

            return (
              <div
                key={doc.id}
                className="bg-white border border-[#bec9c5] rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                {/* Top Image Preview Banner */}
                <div
                  onClick={() => onOpenDocument(doc)}
                  className="h-36 bg-[#e6f6ff] relative overflow-hidden flex items-center justify-center cursor-pointer group"
                >
                  <div
                    className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
                    style={{ backgroundImage: `url(${doc.previewUrl})` }}
                  />
                  <div className="absolute top-2.5 right-2.5 z-10">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs uppercase border ${
                        isVerified
                          ? 'bg-[#10b981]/20 text-[#047857] border-[#10b981]/40'
                          : isFlagged
                          ? 'bg-[#ffdad6] text-[#ba1a1a] border-[#ba1a1a]/40'
                          : 'bg-[#daa520]/20 text-[#8b6508] border-[#daa520]/40'
                      }`}
                    >
                      {doc.verificationStatus} ({doc.ocrConfidence}%)
                    </span>
                  </div>

                  <div className="z-10 p-3 bg-white/80 backdrop-blur-xs rounded-xl shadow-xs group-hover:scale-110 transition-transform">
                    <FileText className="w-8 h-8 text-[#004f45]" />
                  </div>
                </div>

                {/* Body Details */}
                <div className="p-4 flex flex-col gap-3 flex-1 justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="font-serif font-bold text-sm text-[#001f2a] truncate">{doc.fileName}</h3>
                      <span className="text-[10px] font-semibold text-[#546067] shrink-0">{doc.fileSize}</span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-[#546067] mb-2">
                      <span className="bg-[#e6f6ff] text-[#004f45] px-2 py-0.5 rounded text-[10px] font-bold">
                        {doc.type}
                      </span>
                      <span>•</span>
                      <span>{doc.dateUploaded}</span>
                    </div>

                    {/* Extracted Entities Chips */}
                    <div className="bg-[#f4faff] border border-[#c9e7f7] rounded-xl p-2.5 mb-2">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#546067] mb-1.5 flex items-center gap-1">
                        <Tag className="w-3 h-3 text-[#004f45]" />
                        <span>Extracted Medical Entities</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {doc.extractedEntities.map((entity, i) => (
                          <span
                            key={i}
                            className="bg-white border border-[#c9e7f7] text-[#001f2a] text-[10px] font-medium px-2 py-0.5 rounded-md"
                          >
                            {entity}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#c9e7f7] flex items-center justify-between">
                    <span className="text-[11px] text-[#546067] truncate max-w-[150px]">
                      Source: {doc.provider}
                    </span>
                    <button
                      onClick={() => onOpenDocument(doc)}
                      className="text-xs font-bold text-[#004f45] hover:bg-[#e6f6ff] px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Inspect OCR</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
