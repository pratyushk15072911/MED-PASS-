import {
  PatientProfile,
  Medication,
  MedicationHistoryItem,
  Allergy,
  ClinicalDocument,
  AuditLogEvent,
  VitalRecord,
  PastVitalReading,
  AudioFeedbackNote,
} from '../types';
import pratyushPhoto from '../assets/images/patient_pratyush_1790192188507.jpg';
import eleanorPhoto from '../assets/images/patient_eleanor_1790192216749.jpg';
import emmaPhoto from '../assets/images/patient_emma_1790192232744.jpg';

export const PATIENTS: PatientProfile[] = [
  {
    id: 'patient-pratyush',
    name: 'Pratyush Kumar',
    age: 48,
    gender: 'Male',
    bloodType: 'O-Negative',
    relation: 'Myself (Pratyush)',
    isOrganDonor: true,
    photoUrl: pratyushPhoto,
    emergencyContact: {
      name: 'Mary Kumar',
      phone: '+1 (555) 234-8901',
      relation: 'Spouse',
    },
    primaryDoctor: {
      name: 'Dr. Sarah Jenkins',
      clinic: 'St. Mary’s General Hospital',
      phone: '+1 (555) 019-2834',
    },
    insuranceId: 'BCBS-883920194-A',
  },
  {
    id: 'patient-mom',
    name: 'Eleanor Kumar',
    age: 74,
    gender: 'Female',
    bloodType: 'A-Positive',
    relation: 'Mom',
    isOrganDonor: false,
    photoUrl: eleanorPhoto,
    emergencyContact: {
      name: 'Pratyush Kumar',
      phone: '+1 (555) 432-1098',
      relation: 'Son',
    },
    primaryDoctor: {
      name: 'Dr. Robert Chen',
      clinic: 'Geriatric Wellness Center',
      phone: '+1 (555) 912-4411',
    },
    insuranceId: 'MEDICARE-992384-E',
  },
  {
    id: 'patient-emma',
    name: 'Emma Kumar',
    age: 12,
    gender: 'Female',
    bloodType: 'O-Negative',
    relation: 'Emma',
    isOrganDonor: false,
    photoUrl: emmaPhoto,
    emergencyContact: {
      name: 'Pratyush Kumar',
      phone: '+1 (555) 432-1098',
      relation: 'Father',
    },
    primaryDoctor: {
      name: 'Dr. Kimberly Vance',
      clinic: 'Pediatric Care Associates',
      phone: '+1 (555) 877-3320',
    },
    insuranceId: 'CHIP-3320192-K',
  },
];

export const INITIAL_MEDICATIONS: Medication[] = [
  {
    id: 'med-1',
    name: 'Amoxicillin',
    genericName: 'Amoxicillin Trihydrate',
    dosage: '500mg',
    frequency: 'Every 8 hours (2x daily)',
    category: 'Antibiotic (Beta-Lactam)',
    prescribingDoctor: 'Dr. Sarah Jenkins',
    startDate: 'Oct 12, 2023',
    status: 'active',
    tier: 'tier1',
    tierLabel: 'Gold Tier Verified',
    instructions: 'Take with food and full glass of water. Complete full course.',
  },
  {
    id: 'med-2',
    name: 'Metformin',
    genericName: 'Metformin Hydrochloride',
    dosage: '1000mg',
    frequency: 'Twice daily with meals',
    category: 'Type 2 Diabetes',
    prescribingDoctor: 'Dr. Robert Chen',
    startDate: 'Jan 05, 2022',
    status: 'active',
    tier: 'tier1',
    tierLabel: 'Gold Tier Verified',
    instructions: 'Take with breakfast and dinner to reduce GI discomfort.',
  },
  {
    id: 'med-3',
    name: 'Lisinopril',
    genericName: 'Lisinopril Dihydrate',
    dosage: '10mg',
    frequency: 'Once daily (Morning)',
    category: 'Blood Pressure (ACE Inhibitor)',
    prescribingDoctor: 'Dr. Robert Chen',
    startDate: 'Mar 15, 2021',
    status: 'active',
    tier: 'tier2',
    tierLabel: 'Silver Tier Verified',
    instructions: 'Take in the morning with or without food. Monitor BP weekly.',
  },
];

export const MEDICATION_HISTORY: MedicationHistoryItem[] = [
  {
    id: 'hist-1',
    medication: 'Atorvastatin 20mg',
    statusLabel: 'Ended March 2024',
    goalStatus: 'Goal achieved',
    goalStatusColor: '#047857',
    period: 'June 2023 - March 2024',
    prescriber: 'Dr. Smith (Cardiology)',
    outcome: 'Target LDL reached (<70 mg/dL)',
    notes: 'Regimen completed as prescribed. No adverse effects reported during the course.',
    nextStepsLevel: 'Medium',
    clinicalReasoning: 'Potential for rebound hyperlipidemia if maintenance monitoring is missed.',
    nextStepsAction: 'Schedule follow-up lipid panel in 6 months to ensure maintenance of target levels.',
  },
  {
    id: 'hist-2',
    medication: 'Ibuprofen 400mg',
    statusLabel: 'Last filled Jan 2024',
    goalStatus: 'PRN (As needed)',
    goalStatusColor: '#546067',
    period: 'Jan 12, 2024 (30 tabs)',
    prescriber: 'Dr. Sarah Jenkins',
    outcome: 'Post-op pain management',
    notes: 'Regimen completed as prescribed. No adverse effects reported during the course.',
    nextStepsLevel: 'Low',
    clinicalReasoning: 'Risk of GI irritation; monitoring required to assess long-term NSAID dependency.',
    nextStepsAction: 'Patient to notify clinic if pain persists beyond 5 days; consider alternative analgesia if inflammation remains.',
  },
  {
    id: 'hist-3',
    medication: 'Amoxicillin 250mg',
    statusLabel: 'Dec 2023',
    goalStatus: '10-day course - Completed',
    goalStatusColor: '#546067',
    period: 'Dec 1 - Dec 10, 2023 (1 tab tid)',
    prescriber: 'Dr. Jameson',
    outcome: 'Full course completed - infection resolved',
    notes: 'Patient tolerated well with no gastrointestinal distress. Primary care follow-up confirmed resolution of symptoms.',
    nextStepsLevel: 'Low',
    clinicalReasoning: 'Standard acute course completed without complication; no ongoing risk factors identified.',
    nextStepsAction: 'No further follow-up required for this acute course.',
  },
];

export const INITIAL_ALLERGIES: Allergy[] = [
  {
    id: 'alg-1',
    allergen: 'Penicillin',
    severity: 'Severe',
    riskLabel: 'Severe Anaphylaxis Risk',
    tier: 'tier1',
    tierLabel: 'Gold Tier Verified',
    reactionDetails: 'Difficulty breathing, severe hives, swelling of face and throat. Immediate epinephrine required.',
    firstReported: 'Oct 12, 2018',
    source: 'Dr. A. Smith (Allergist)',
    category: 'Drug',
  },
  {
    id: 'alg-2',
    allergen: 'Latex',
    severity: 'Moderate',
    riskLabel: 'Moderate Sensitivity',
    tier: 'tier2',
    tierLabel: 'Silver Tier Advisory',
    reactionDetails: 'Contact dermatitis, redness, and itching at the site of contact. Avoid latex gloves and equipment.',
    firstReported: 'Mar 05, 2021',
    source: 'Patient Self-Report',
    category: 'Environmental',
  },
  {
    id: 'alg-3',
    allergen: 'Peanuts',
    severity: 'Moderate',
    riskLabel: 'Advisory / GI Distress',
    tier: 'tier2',
    tierLabel: 'Tier 2: Advisory / OCR',
    reactionDetails: 'Mild skin flushing and abdominal discomfort. No airway involvement observed.',
    firstReported: 'Aug 20, 2019',
    source: 'Clinic Visit (General)',
    category: 'Food',
  },
  {
    id: 'alg-4',
    allergen: 'Amoxicillin Intolerance',
    severity: 'Mild',
    riskLabel: 'Mild Intolerance',
    tier: 'tier2',
    tierLabel: 'Silver Tier Advisory',
    reactionDetails: 'Mild gastrointestinal upset and nausea. Not a true allergic reaction, but note for prescribing.',
    firstReported: 'Jan 14, 2023',
    source: 'Clinic Visit (General)',
    category: 'Drug',
  },
];

export const CLINICAL_DOCUMENTS: ClinicalDocument[] = [
  {
    id: 'doc-1',
    fileName: 'CBC_Panel_Kumar_P.pdf',
    type: 'Lab Result',
    dateUploaded: 'Oct 24, 2023',
    fileSize: '450 KB',
    provider: 'Quest Diagnostics',
    extractedEntities: ['Hemoglobin: 14.2 g/dL', 'WBC: 6.8 K/uL', 'Platelets: 240 K/uL', 'Hematocrit: 42.1%'],
    ocrConfidence: 98,
    verificationStatus: 'Verified',
    previewUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBMtj1daW1HUAIIUmY8ICXbA-b2NyC__sH4Jn4Ho79yW0L3Zht1GD4RDtZKFL2LUgXpDmLcsNfwMKKH-XxGGOCfBjly0Z6EyLTovPlNeMk8jAb53rPoe0dGI8ZXoMxtTM3O27tld74cds6PYHBN3tEqrQADcqnP-ct3sYTOoVXXffYC7Ly0bNt3pVl6nucErof5XSTNHyZtux3l-lZbDQ0QzvYAtLgH8GNPT8BbwVnMroubj0kNodJn',
    fullOcrText: `QUEST DIAGNOSTICS - CLINICAL REPORT
Patient: Pratyush Kumar | DOB: 12/05/1975 | Sex: M
Ordering Physician: Dr. Sarah Jenkins
Specimen Date: Oct 24, 2023 08:30 AM

COMPLETE BLOOD COUNT WITH DIFFERENTIAL:
- White Blood Cells (WBC): 6.8 K/uL [Normal: 4.0 - 11.0]
- Red Blood Cells (RBC): 4.85 M/uL [Normal: 4.30 - 5.90]
- Hemoglobin: 14.2 g/dL [Normal: 13.5 - 17.5]
- Hematocrit: 42.1% [Normal: 38.8 - 50.0]
- Platelets: 240 K/uL [Normal: 150 - 450]
Status: Verified by Clinical Pathologist`,
  },
  {
    id: 'doc-2',
    fileName: 'Handwritten_Prescription_May2024.jpg',
    type: 'Prescription',
    dateUploaded: 'May 14, 2024',
    fileSize: '1.2 MB',
    provider: 'St. Mary’s Hospital',
    extractedEntities: ['Rx: Amoxicillin 500mg', 'Disp: #30', 'Sig: 1 cap po tid x 10d', 'Refills: 0'],
    ocrConfidence: 94,
    verificationStatus: 'Verified',
    previewUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAL2EE2FMLy-pEYJk-oPult7npbnbbEQmrkDwqLmT6JbZg_uNdRYUZHa_BHqyeWvm7eEDS0OASPoPpH6Uj3EYIWb2f7YzKr0_6-beAAouLqVVMSJRoCYThYr4Dp5vriStpaZ0ovRluzLqPweUWBc_G7D2NGlPyHzimiDQnw1vsScZrs8f-rhOfm7DGOs1uHMVQNC38VzEIoGacPcVBH99fz1Gya8LWvRslmfFVJvfu8xOMJdX9LsSNT',
    fullOcrText: `ST. MARY'S GENERAL HOSPITAL - PRESCRIPTION PAD
Patient: Pratyush Kumar | DOB: 12/05/1975
Date: 14/05/2024

Rx: Amoxicillin 500mg caps
Disp: #30
Sig: 1 cap po tid x 10d
Refills: 0
Prescriber: Dr. Sarah Jenkins, MD (Lic #NY-992014)`,
  },
  {
    id: 'doc-3',
    fileName: 'Apollo_Hospital_Discharge.pdf',
    type: 'Discharge Summary',
    dateUploaded: 'Oct 20, 2023',
    fileSize: '890 KB',
    provider: 'Apollo Hospital Network',
    extractedEntities: ['Admission: Oct 18, 2023', 'Discharge: Oct 20, 2023', 'Primary: Acute Bronchitis', 'Secondary: T2D'],
    ocrConfidence: 99,
    verificationStatus: 'Verified',
    previewUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBMtj1daW1HUAIIUmY8ICXbA-b2NyC__sH4Jn4Ho79yW0L3Zht1GD4RDtZKFL2LUgXpDmLcsNfwMKKH-XxGGOCfBjly0Z6EyLTovPlNeMk8jAb53rPoe0dGI8ZXoMxtTM3O27tld74cds6PYHBN3tEqrQADcqnP-ct3sYTOoVXXffYC7Ly0bNt3pVl6nucErof5XSTNHyZtux3l-lZbDQ0QzvYAtLgH8GNPT8BbwVnMroubj0kNodJn',
    fullOcrText: `MEDPASS PATIENT DISCHARGE SUMMARY
Hospital: Apollo Medical Center
Patient: Pratyush Kumar | Age: 48 | Room: 412B
Discharge Date: Oct 20, 2023

1. DISCHARGE DIAGNOSES:
   - Acute Bronchitis (Resolved)
   - Type 2 Diabetes Mellitus (Stable on Metformin)
2. MEDICATION INSTRUCTIONS:
   - Amoxicillin 500mg tid x 5 remaining days
   - Metformin 1000mg bid with meals
   - Lisinopril 10mg qam
3. FOLLOW-UP APPOINTMENTS:
   - Primary Care Physician in 14 days
Status: Electronic Health Record Signed`,
  },
  {
    id: 'doc-4',
    fileName: 'Rx_Lisinopril_10mg.jpg',
    type: 'Prescription',
    dateUploaded: 'Oct 23, 2023',
    fileSize: '950 KB',
    provider: 'Patel Clinic Pharmacy',
    extractedEntities: ['Medication: Lisinopril', 'Dosage: 10mg', 'Prescriber: Dr. Chen'],
    ocrConfidence: 75,
    verificationStatus: 'Pending Review',
    previewUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAL2EE2FMLy-pEYJk-oPult7npbnbbEQmrkDwqLmT6JbZg_uNdRYUZHa_BHqyeWvm7eEDS0OASPoPpH6Uj3EYIWb2f7YzKr0_6-beAAouLqVVMSJRoCYThYr4Dp5vriStpaZ0ovRluzLqPweUWBc_G7D2NGlPyHzimiDQnw1vsScZrs8f-rhOfm7DGOs1uHMVQNC38VzEIoGacPcVBH99fz1Gya8LWvRslmfFVJvfu8xOMJdX9LsSNT',
    fullOcrText: `CLINIC RX SLIP
Patient: Pratyush Kumar
Rx: Lisinopril 10mg PO Daily
Quantity: 90 days supply
[OCR Note: Signature stamp slightly blurry, pending clinician review]`,
  },
  {
    id: 'doc-5',
    fileName: 'Discharge_Summary_09.pdf',
    type: 'Discharge Summary',
    dateUploaded: 'Oct 20, 2023',
    fileSize: '1.4 MB',
    provider: 'Urgent Care Center',
    extractedEntities: ['Diagnoses: Unspecified Upper Respiratory', 'Follow-up: 48h if fever persists'],
    ocrConfidence: 45,
    verificationStatus: 'Flagged',
    previewUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBMtj1daW1HUAIIUmY8ICXbA-b2NyC__sH4Jn4Ho79yW0L3Zht1GD4RDtZKFL2LUgXpDmLcsNfwMKKH-XxGGOCfBjly0Z6EyLTovPlNeMk8jAb53rPoe0dGI8ZXoMxtTM3O27tld74cds6PYHBN3tEqrQADcqnP-ct3sYTOoVXXffYC7Ly0bNt3pVl6nucErof5XSTNHyZtux3l-lZbDQ0QzvYAtLgH8GNPT8BbwVnMroubj0kNodJn',
    fullOcrText: `[Low Quality OCR Scan - 45% Confidence]
Emergency Department Summary
Patient: [DEGRADED TEXT] Kumar, P.
Findings: [ILLEGIBLE HANDWRITING]
Flag: Low optical clarity. Recommend clinician re-verification.`,
  },
];

export const AUDIT_LOGS: AuditLogEvent[] = [
  {
    id: 'log-1',
    eventType: 'EMERGENCY OVERRIDE',
    accessorName: 'Paramedic Unit #402',
    facilityLocation: 'Mobile Unit (Geo-tagged: I-95 Southbound)',
    timestamp: 'OCT 24, 2023 • 14:32 EST',
    sessionDuration: '14m 22s',
    dataAccessed: ['Blood Type & Allergies', 'Active Medications', 'Emergency Contacts'],
    securityStatus: 'RAM Purged Successfully',
    securityDetail: 'Confirmed at 14:46 EST via Protocol 7',
    isEmergency: true,
  },
  {
    id: 'log-2',
    eventType: 'CLINICAL REVIEW',
    accessorName: 'Dr. Sarah Jenkins',
    facilityLocation: 'Mercy General Hospital (Cardiology Dept)',
    timestamp: 'OCT 15, 2023 • 09:15 EST',
    sessionDuration: '45m 10s',
    dataAccessed: ['Recent EKG Results', 'Complete Blood Count (CBC)', 'Surgical History'],
    securityStatus: 'Session Timeout - Keys Revoked',
    securityDetail: 'Auto-terminated at 10:00 EST',
  },
  {
    id: 'log-3',
    eventType: 'PHARMACY FULFILLMENT',
    accessorName: 'Walgreens Pharmacy #892',
    facilityLocation: '123 Main St, Springfield',
    timestamp: 'SEP 28, 2023 • 16:40 EST',
    sessionDuration: '02m 45s',
    dataAccessed: ['Active Prescriptions', 'Allergy List (Cross-check)'],
    securityStatus: 'RAM Purged Successfully',
    securityDetail: 'Manual termination at 16:42 EST',
  },
];

export const PAST_BP_HEART_READINGS: PastVitalReading[] = [
  {
    id: 'bp-log-1',
    patientId: 'patient-pratyush',
    timestamp: 'Today (Sep 24, 2026) • 08:30 AM',
    date: 'Sep 24, 2026',
    time: '08:30 AM',
    lastCheckedDate: 'Sep 24, 2026',
    bloodPressure: '120/80',
    systolic: 120,
    diastolic: 80,
    heartRate: 72,
    bpStatus: 'Normal',
    hrStatus: 'Normal',
    source: 'Hospital Triage Telemetry',
    context: 'Resting triage baseline',
  },
  {
    id: 'bp-log-2',
    patientId: 'patient-pratyush',
    timestamp: 'Yesterday (Sep 23, 2026) • 07:15 PM',
    date: 'Sep 23, 2026',
    time: '07:15 PM',
    lastCheckedDate: 'Sep 23, 2026',
    bloodPressure: '122/82',
    systolic: 122,
    diastolic: 82,
    heartRate: 74,
    bpStatus: 'Normal',
    hrStatus: 'Resting',
    source: 'Smart Home BP Cuff',
    context: 'Evening post-dinner check',
  },
  {
    id: 'bp-log-3',
    patientId: 'patient-pratyush',
    timestamp: 'Sep 21, 2026 • 09:00 AM',
    date: 'Sep 21, 2026',
    time: '09:00 AM',
    lastCheckedDate: 'Sep 21, 2026',
    bloodPressure: '118/78',
    systolic: 118,
    diastolic: 78,
    heartRate: 68,
    bpStatus: 'Optimal',
    hrStatus: 'Resting',
    source: 'Cardiology Clinic Intake',
    context: 'Fasting morning examination',
  },
  {
    id: 'bp-log-4',
    patientId: 'patient-pratyush',
    timestamp: 'Sep 18, 2026 • 03:45 PM',
    date: 'Sep 18, 2026',
    time: '03:45 PM',
    lastCheckedDate: 'Sep 18, 2026',
    bloodPressure: '124/84',
    systolic: 124,
    diastolic: 84,
    heartRate: 78,
    bpStatus: 'Normal',
    hrStatus: 'Normal',
    source: 'Connected HealthKit',
    context: 'Post-walk telemetry sync',
  },
  {
    id: 'bp-log-5',
    patientId: 'patient-pratyush',
    timestamp: 'Sep 12, 2026 • 10:20 AM',
    date: 'Sep 12, 2026',
    time: '10:20 AM',
    lastCheckedDate: 'Sep 12, 2026',
    bloodPressure: '128/86',
    systolic: 128,
    diastolic: 86,
    heartRate: 82,
    bpStatus: 'Elevated',
    hrStatus: 'Elevated',
    source: 'St. Mary’s Outpatient Clinic',
    context: 'Pre-Lisinopril adjustment',
  },
  {
    id: 'bp-log-6',
    patientId: 'patient-pratyush',
    timestamp: 'Aug 29, 2026 • 02:15 PM',
    date: 'Aug 29, 2026',
    time: '02:15 PM',
    lastCheckedDate: 'Aug 29, 2026',
    bloodPressure: '132/88',
    systolic: 132,
    diastolic: 88,
    heartRate: 84,
    bpStatus: 'Elevated',
    hrStatus: 'Elevated',
    source: 'Emergency Triage Check',
    context: 'Mild headache assessment',
  },

  // Eleanor Kumar records
  {
    id: 'bp-log-eleanor-1',
    patientId: 'patient-mom',
    timestamp: 'Today (Sep 24, 2026) • 09:15 AM',
    date: 'Sep 24, 2026',
    time: '09:15 AM',
    lastCheckedDate: 'Sep 24, 2026',
    bloodPressure: '134/82',
    systolic: 134,
    diastolic: 82,
    heartRate: 68,
    bpStatus: 'Normal',
    hrStatus: 'Normal',
    source: 'Senior Care Clinic Telemetry',
    context: 'Routine morning vitals',
  },
  {
    id: 'bp-log-eleanor-2',
    patientId: 'patient-mom',
    timestamp: 'Sep 20, 2026 • 04:30 PM',
    date: 'Sep 20, 2026',
    time: '04:30 PM',
    lastCheckedDate: 'Sep 20, 2026',
    bloodPressure: '138/84',
    systolic: 138,
    diastolic: 84,
    heartRate: 70,
    bpStatus: 'Elevated',
    hrStatus: 'Normal',
    source: 'Home Telehealth Monitor',
    context: 'Afternoon resting check',
  },
  {
    id: 'bp-log-eleanor-3',
    patientId: 'patient-mom',
    timestamp: 'Sep 15, 2026 • 11:00 AM',
    date: 'Sep 15, 2026',
    time: '11:00 AM',
    lastCheckedDate: 'Sep 15, 2026',
    bloodPressure: '130/80',
    systolic: 130,
    diastolic: 80,
    heartRate: 66,
    bpStatus: 'Optimal',
    hrStatus: 'Resting',
    source: 'Geriatric Specialist Visit',
    context: 'Blood pressure stability verified',
  },

  // Emma Kumar records
  {
    id: 'bp-log-emma-1',
    patientId: 'patient-daughter',
    timestamp: 'Today (Sep 24, 2026) • 08:00 AM',
    date: 'Sep 24, 2026',
    time: '08:00 AM',
    lastCheckedDate: 'Sep 24, 2026',
    bloodPressure: '110/70',
    systolic: 110,
    diastolic: 70,
    heartRate: 64,
    bpStatus: 'Optimal',
    hrStatus: 'Athletic',
    source: 'Track & Field Sports Screen',
    context: 'Athletic pre-training baseline',
  },
  {
    id: 'bp-log-emma-2',
    patientId: 'patient-daughter',
    timestamp: 'Sep 19, 2026 • 03:00 PM',
    date: 'Sep 19, 2026',
    time: '03:00 PM',
    lastCheckedDate: 'Sep 19, 2026',
    bloodPressure: '112/72',
    systolic: 112,
    diastolic: 72,
    heartRate: 68,
    bpStatus: 'Normal',
    hrStatus: 'Normal',
    source: 'Pediatric Wellness Check',
    context: 'Annual physical examination',
  },
];

export const INITIAL_VITALS: VitalRecord = {
  bloodPressure: '120/80',
  bpStatus: 'Stable',
  hba1c: '5.8%',
  hba1cStatus: 'Normal',
  heartRate: 72,
  spO2: 99,
  weight: '178 lbs (80.7 kg)',
  temperature: '98.6°F (37.0°C)',
  lastCheckedDate: 'Sep 24, 2026 • 08:30 AM',
  pastReadings: PAST_BP_HEART_READINGS,
};

export const CHRONIC_CONDITIONS = [
  { name: 'Type 2 Diabetes', diagnosed: '2018', status: 'Managed via Metformin 1000mg bid' },
  { name: 'Appendectomy', diagnosed: '2015', status: 'Surgical Laparoscopic - Uncomplicated' },
  { name: 'Mild Hypertension', diagnosed: '2020', status: 'Controlled via Lisinopril 10mg' },
];

export const CLINICAL_ROLES = [
  { id: 'attending', label: 'Attending Physician', desc: 'Licensed independent practitioner with full prescribing authority' },
  { id: 'specialist', label: 'Specialist', desc: 'Board certified consultant in cardiology, oncology, etc.' },
  { id: 'rn', label: 'Registered Nurse', desc: 'Clinical bedside care, medication administration & triage' },
  { id: 'admin', label: 'Administrator', desc: 'Hospital records director, privacy officer & compliance' },
];

export const AREAS_OF_INTEREST = [
  'Cardiology & Cardiovascular Care',
  'Oncology & Hematology',
  'General Practice & Family Medicine',
  'Neurology & Neurocritical Care',
  'Pediatrics & Neonatal Care',
  'Emergency Medicine & Trauma Triage',
  'Endocrinology & Metabolic Disorders',
];

export const KBA_QUESTIONS = [
  'What city were you born in?',
  "What is your mother's maiden name?",
  'What was the name of your first pet?',
  'What high school did you attend?',
  'What was the make and model of your first car?',
];

export const INITIAL_AUDIO_FEEDBACK: AudioFeedbackNote[] = [
  {
    id: 'audio-note-1',
    authorRole: 'Doctor',
    authorName: 'Dr. Sarah Jenkins',
    title: 'Heart & Blood Pressure Clinic Directions',
    timestamp: 'Today • 10:15 AM',
    durationSeconds: 38,
    category: 'Visit Advice',
    transcript:
      'Hello Pratyush. Dr. Jenkins here from Cardiology. Your blood pressure today is holding steady at 120 over 80, which is great. Continue taking your Lisinopril 10 milligrams every morning with water. Remember to strictly avoid Amoxicillin and any Penicillin antibiotics due to your severe allergy. Continue taking Metformin with meals. Next checkup scheduled in 3 months.',
  },
  {
    id: 'audio-note-2',
    authorRole: 'Clinical AI',
    authorName: 'MedPass Assistant',
    title: 'Emergency Safety & Allergy Warning',
    timestamp: 'Yesterday • 4:30 PM',
    durationSeconds: 22,
    category: 'Allergy Caution',
    transcript:
      'Severe allergy warning for Pratyush Kumar: O-Negative blood group. Severe Penicillin allergy. In emergency situations, administer Azithromycin instead. Emergency contact is Mary Kumar.',
  },
];

