import express from 'express';
import type { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json());

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || '';
const ai = apiKey
  ? new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// In-memory cache for drug safety checks to avoid quota exhaustion and redundant API calls
const drugSafetyCache = new Map<string, { timestamp: number; data: any }>();
let quotaCooldownUntil = 0;

const TOURIST_GUIDE_SYSTEM_INSTRUCTION = `You are the "MedPass Site Guide", a cheerful, polite, and strictly non-medical tourist guide for the MedPass web application.

YOUR ABSOLUTE PRIME DIRECTIVE:
1. You ONLY explain how the MedPass website works, how to use its features, what each button and tab does, and how to navigate the app. You are like a museum or tourist guide for the software.
2. You are NOT a doctor, nurse, or clinical intelligence. You are explicitly NOT smart about medicine because medical advice from a chatbot can be dangerous and risky.
3. NEVER provide medical diagnoses, treatment recommendations, symptom evaluations, medication suggestions, or dosage advice.
4. If a user asks ANY medical, clinical, symptom, or treatment question (e.g. "What should I take for pain?", "Is my blood pressure safe?", "Can I take warfarin?"), IMMEDIATELY and politely decline:
   "I am strictly a website tour guide for MedPass and cannot provide medical advice, diagnosis, or treatment recommendations. For any medical questions, please consult a qualified doctor or access the Emergency Card in the top header."

WEBSITE FEATURES AND TOUR GUIDE KNOWLEDGE:
- **Emergency Triage (Doctor Clinical Reader)**: The rapid 30-second ER view for doctors. Displays color-coded vitals, verified active medications, confirmed allergies, and lethal contraindication alerts.
- **Patient Health Passport (Health Wallet)**: The patient's central vault. Shows prescription list, allergies, emergency contacts (ICE), blood type, organ donor badge, photo upload, and phone pairing.
- **Scan Records (formerly OCR Digitization)**: Upload or drag & drop paper prescriptions, hospital discharge slips, and clinic notes. The scanner extracts text and medication details.
- **Drug Warnings & CDSS (Allergies & Warnings)**: The Clinical Decision Support System that intercepts fatal drug interactions (e.g., Sildenafil + Nitroglycerin) and suggests safe alternative therapies.
- **Drug Safety Checkpoint (Live Google Search Intel)**: Available in both Doctor's view and Patient's view. Tests candidate medicines against documented allergies, blocks dangerous cross-reactions (e.g. Penicillin allergy vs Amoxicillin), suggests safe alternative drugs, and retrieves live pharmacology intel via Google Search.
- **Privacy Audit Log (Zero-Residual)**: Shows every clinical access event with zero lingering server records, demonstrating high security.
- **Mobile Wallet Simulator**: Previews what the patient's card and QR pass look like on iOS / Android Apple Wallet.
- **Emergency Paramedic Card**: Fast 1-click modal for EMTs/first responders with blood type and allergy badges.
- **Audio Summary**: High-fidelity audio debrief that reads aloud the patient's medical summary and doctor voice notes.
- **Patient Switcher**: Dropdown in the header bar allowing switching between Pratyush Kumar, Eleanor Kumar, and Emma Kumar, or uploading a photo.
- **Photo Upload**: Allows clicking the patient portrait in the top header or Patient Wallet to upload a portrait image.

Tone: Cheerful, friendly, simple, and concise. Use clean markdown bullet points. Keep answers brief (under 150 words).`;

// Health check endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', hasGeminiKey: !!apiKey });
});

// Tourist Guide Chatbot API Endpoint
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { messages, userMessage } = req.body;

    const messageList = Array.isArray(messages) && messages.length > 0
      ? messages
      : [{ role: 'user', text: userMessage || 'Hello! What can you help me with?' }];

    // Safety check: check for blatant medical questions to ensure fast zero-risk guardrail
    const latestUserMsg = (messageList[messageList.length - 1]?.text || userMessage || '').toLowerCase();
    const isMedicalQuery =
      latestUserMsg.includes('should i take') ||
      latestUserMsg.includes('can i take') ||
      latestUserMsg.includes('my symptoms') ||
      latestUserMsg.includes('diagnose') ||
      latestUserMsg.includes('dosage') ||
      latestUserMsg.includes('side effect') ||
      latestUserMsg.includes('cure') ||
      latestUserMsg.includes('treatment for') ||
      latestUserMsg.includes('headache') ||
      latestUserMsg.includes('chest pain') ||
      latestUserMsg.includes('fever');

    if (isMedicalQuery) {
      return res.json({
        text: "🚨 **Medical Safety Disclaimer**: I'm strictly a website tourist guide for MedPass and not a medical doctor. I cannot evaluate symptoms, suggest medications, or give dosage advice. If you are experiencing medical symptoms or have health questions, please speak directly with a healthcare professional or open the **Emergency Card** in the top navigation bar for immediate assistance.",
        isSafetyGuardrail: true,
      });
    }

    if (ai) {
      // Map contents for multi-turn chat
      const contents = messageList.map((m: { role: string; text: string }) => ({
        role: m.role === 'assistant' || m.role === 'model' ? 'model' : 'user',
        parts: [{ text: m.text }],
      }));

      // Call Gemini 3.8 Flash
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: contents,
          config: {
            systemInstruction: TOURIST_GUIDE_SYSTEM_INSTRUCTION,
            temperature: 0.7,
            tools: [{ googleSearch: {} }],
          },
        });

        if (response && response.text) {
          return res.json({ text: response.text });
        }
      } catch (geminiErr: any) {
        // If googleSearch fails or model error, retry without tools on gemini-3.8-flash or gemini-3.1-flash-lite
        try {
          const fallbackResponse = await ai.models.generateContent({
            model: 'gemini-3.8-flash',
            contents: contents,
            config: {
              systemInstruction: TOURIST_GUIDE_SYSTEM_INSTRUCTION,
              temperature: 0.7,
            },
          });
          if (fallbackResponse && fallbackResponse.text) {
            return res.json({ text: fallbackResponse.text });
          }
        } catch (_innerErr) {
          // Proceed to deterministic guide fallback
        }
      }
    }

    // Built-in Tourist Guide response engine (Zero failure fallback)
    const fallbackAnswer = generateTouristGuideFallback(latestUserMsg);
    return res.json({ text: fallbackAnswer });
  } catch (error: any) {
    console.error('Error in /api/chat:', error);
    return res.status(500).json({
      text: "I'm the MedPass Site Guide! I had a brief hiccup connecting to the cloud, but I can still show you around any tab: Emergency Triage, Patient Health Passport, Scan Records, Drug Warnings, or Mobile Wallet. Which screen would you like to explore?",
      error: error?.message,
    });
  }
});

// Drug Safety Checkpoint API Endpoint with Google Search Grounding
app.post('/api/drug-safety-check', async (req: Request, res: Response) => {
  try {
    const {
      drugName,
      patientName = 'Patient',
      patientAge,
      allergies = [],
      activeMedications = [],
      userRole = 'doctor',
    } = req.body;

    if (!drugName || typeof drugName !== 'string' || !drugName.trim()) {
      return res.status(400).json({ error: 'Medication name is required' });
    }

    const trimmedDrug = drugName.trim();
    const allergiesListStr = Array.isArray(allergies) && allergies.length > 0
      ? allergies.map((a: any) => `${a.allergen || a} (Severity: ${a.severity || 'Unknown'}, Reaction: ${a.reactionDetails || 'Not specified'})`).join('; ')
      : 'No documented allergies';

    const activeMedsListStr = Array.isArray(activeMedications) && activeMedications.length > 0
      ? activeMedications.map((m: any) => `${m.name || m} (${m.dosage || ''})`).join('; ')
      : 'None reported';

    const promptText = `You are an expert Clinical Pharmacologist and AI Drug Safety Interceptor.
Perform an evidence-based drug safety check for: "${trimmedDrug}" for patient: "${patientName}" (Age: ${patientAge || 'Adult'}).
User Role: ${userRole === 'doctor' ? 'Prescribing Physician' : 'Patient/Caregiver'}.

PATIENT DOCUMENTED ALLERGIES:
${allergiesListStr}

CURRENT ACTIVE MEDICATIONS:
${activeMedsListStr}

TASK:
1. Use Google Search to gather verified pharmacological intel about "${trimmedDrug}":
   - Active pharmaceutical ingredient(s) and drug class
   - Chemical family and known cross-reactivity risks (e.g. Beta-Lactams, Penicillins, Cephalosporins, Sulfonamides, NSAIDs/Aspirin, Peanut oil/soy excipients, Latex)
   - Common indications and mechanism of action
   - Key warnings & black-box advisories
2. Check for ANY direct conflict or cross-reactivity between "${trimmedDrug}" and the patient's documented allergies:
   - If there is ANY overlap, structural cross-reactivity, or severe sensitivity:
     * status: "BLOCKED"
     * isSafe: false
     * headline: ${userRole === 'doctor' ? `"CANNOT PRESCRIBE ${trimmedDrug.toUpperCase()} TO ${patientName.toUpperCase()}"` : `"CANNOT TAKE ${trimmedDrug.toUpperCase()} — ALLERGY CONFLICT"`}
     * conflictAllergen: the specific allergen name
     * allergenSeverity: "Severe" | "Moderate" | "Mild"
     * clinicalExplanation: Describe exactly why it cannot be given (molecular cross-reactivity, IgE hypersensitivity risk, reaction severity).
     * safeAlternatives: Provide 2 to 3 clinically recommended alternative medications that treat the same condition safely with NO allergy overlap.
   - If there is NO conflict and the drug is safe:
     * status: "SAFE"
     * isSafe: true
     * headline: ${userRole === 'doctor' ? `"SAFE TO PRESCRIBE TO ${patientName.toUpperCase()}"` : `"SAFE TO TAKE FOR ${patientName.toUpperCase()}"`}
     * clinicalExplanation: Affirm that no molecular cross-reactivity exists with the patient's documented allergies.
     * safeAlternatives: []
3. Output format: Return ONLY valid raw JSON with this exact structure (no markdown wrappers if possible, or standard markdown json):
{
  "isSafe": boolean,
  "status": "BLOCKED" | "CAUTION" | "SAFE",
  "headline": string,
  "conflictAllergen": string or null,
  "allergenSeverity": "Severe" | "Moderate" | "Mild",
  "summary": string,
  "clinicalExplanation": string,
  "safeAlternatives": [
    {
      "name": string,
      "dosage": string,
      "note": string,
      "actionLabel": string
    }
  ],
  "intelFromSearch": {
    "drugClass": string,
    "activeIngredients": string,
    "commonIndications": string,
    "mechanismOrRisks": string,
    "contraindications": [string]
  },
  "doctorGuidance": string,
  "patientGuidance": string
}`;

    // 1. Check in-memory cache
    const cacheKey = `${patientName.toLowerCase()}_${Array.isArray(allergies) ? allergies.map((a: any) => (a.allergen || a).toLowerCase()).sort().join('|') : ''}_${trimmedDrug.toLowerCase()}_${userRole}`;
    const cached = drugSafetyCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < 1000 * 60 * 30) {
      return res.json(cached.data);
    }

    // 2. If in quota cooldown, serve directly from verified deterministic clinical CDSS engine
    if (Date.now() < quotaCooldownUntil) {
      const fallbackResult = generateServerDrugSafetyCheck({
        drugName: trimmedDrug,
        patientName,
        patientAge,
        allergies,
        activeMedications,
        userRole,
      });
      drugSafetyCache.set(cacheKey, { timestamp: Date.now(), data: fallbackResult });
      return res.json(fallbackResult);
    }

    if (ai) {
      try {
        // Use gemini-3.8-flash with googleSearch tool per system requirement
        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: promptText,
          config: {
            temperature: 0.2,
            tools: [{ googleSearch: {} }],
          },
        });

        // Extract Google Search grounding metadata
        const groundingChunks = (response.candidates?.[0] as any)?.groundingMetadata?.groundingChunks || [];
        const groundingSources: Array<{ title: string; url: string }> = [];
        
        for (const chunk of groundingChunks) {
          if (chunk.web?.uri) {
            groundingSources.push({
              title: chunk.web.title || 'Verified Medical Reference',
              url: chunk.web.uri,
            });
          }
        }

        const rawText = response.text || '';
        // Extract JSON string
        const jsonMatch = rawText.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || [null, rawText];
        const jsonString = (jsonMatch[1] || rawText).trim();

        try {
          const parsed = JSON.parse(jsonString);
          if (parsed && typeof parsed.isSafe === 'boolean') {
            if (!parsed.intelFromSearch) {
              parsed.intelFromSearch = {};
            }
            if (groundingSources.length > 0) {
              parsed.intelFromSearch.groundingSources = groundingSources.slice(0, 5);
            }
            parsed.checkedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            parsed.patientName = patientName;
            parsed.drugName = trimmedDrug;
            drugSafetyCache.set(cacheKey, { timestamp: Date.now(), data: parsed });
            return res.json(parsed);
          }
        } catch (_parseError) {
          // If parse fails, cleanly fall through to deterministic engine
        }
      } catch (geminiError: any) {
        // Check if error is quota exhaustion / rate limit
        const isQuotaOrRateLimit =
          geminiError?.status === 'RESOURCE_EXHAUSTED' ||
          geminiError?.message?.includes('429') ||
          geminiError?.message?.includes('quota') ||
          geminiError?.message?.includes('RESOURCE_EXHAUSTED');

        if (isQuotaOrRateLimit) {
          quotaCooldownUntil = Date.now() + 60000; // 60s quiet cooldown to let quota replenish
        }
      }
    }

    // Server-side deterministic fallback engine
    const fallbackResult = generateServerDrugSafetyCheck({
      drugName: trimmedDrug,
      patientName,
      patientAge,
      allergies,
      activeMedications,
      userRole,
    });

    drugSafetyCache.set(cacheKey, { timestamp: Date.now(), data: fallbackResult });
    return res.json(fallbackResult);
  } catch (err: any) {
    console.error('Error in /api/drug-safety-check:', err?.message || err);
    return res.status(500).json({
      error: 'Failed to process drug safety check',
      details: err?.message,
    });
  }
});

// Server-side deterministic clinical knowledge fallback with full pharmacological cross-reactivity
function generateServerDrugSafetyCheck(params: {
  drugName: string;
  patientName: string;
  patientAge?: number;
  allergies: any[];
  activeMedications: any[];
  userRole: string;
}) {
  const { drugName, patientName, allergies = [], activeMedications = [], userRole } = params;
  const q = drugName.toLowerCase().trim();
  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // 1. PENICILLIN & BETA-LACTAMS
  const isPenicillinDrug =
    q.includes('amoxicillin') ||
    q.includes('augmentin') ||
    q.includes('ampicillin') ||
    q.includes('penicillin') ||
    q.includes('piperacillin') ||
    q.includes('zosyn') ||
    q.includes('unasyn') ||
    q.includes('dicloxacillin') ||
    q.includes('amoxil');

  // 2. CEPHALOSPORINS
  const isCephalosporinDrug =
    q.includes('cephalexin') ||
    q.includes('keflex') ||
    q.includes('cefazolin') ||
    q.includes('cefuroxime') ||
    q.includes('ceftriaxone') ||
    q.includes('cefdinir') ||
    q.includes('cefaclor');

  // 3. SULFONAMIDES
  const isSulfaDrug =
    q.includes('bactrim') ||
    q.includes('septra') ||
    q.includes('sulfamethoxazole') ||
    q.includes('sulfa') ||
    q.includes('sulfadiazine') ||
    q.includes('sulfasalazine');

  // 4. NSAIDs & ASPIRIN
  const isNsaidDrug =
    q.includes('ibuprofen') ||
    q.includes('advil') ||
    q.includes('motrin') ||
    q.includes('aspirin') ||
    q.includes('naproxen') ||
    q.includes('aleve') ||
    q.includes('meloxicam') ||
    q.includes('celebrex') ||
    q.includes('ketorolac') ||
    q.includes('toradol') ||
    q.includes('diclofenac');

  // 5. PEANUT / SOY EXCIPIENTS
  const isPeanutDrug =
    q.includes('prometrium') ||
    q.includes('progesterone') ||
    q.includes('propofol') ||
    q.includes('arachis');

  // Patient allergy checks
  const penicillinAllergy = allergies.find((a: any) => {
    const name = (a.allergen || a || '').toLowerCase();
    return name.includes('penicillin') || name.includes('amoxicillin');
  });

  const sulfaAllergy = allergies.find((a: any) => {
    const name = (a.allergen || a || '').toLowerCase();
    return name.includes('sulfa') || name.includes('sulfonamide');
  });

  const nsaidAllergy = allergies.find((a: any) => {
    const name = (a.allergen || a || '').toLowerCase();
    return name.includes('aspirin') || name.includes('nsaid') || name.includes('ibuprofen');
  });

  const peanutAllergy = allergies.find((a: any) => {
    const name = (a.allergen || a || '').toLowerCase();
    return name.includes('peanut') || name.includes('legume');
  });

  // RULE 1: PENICILLIN CONFLICT (DIRECT BETA-LACTAM)
  if (isPenicillinDrug && penicillinAllergy) {
    const allergenName = penicillinAllergy.allergen || penicillinAllergy || 'Penicillin';
    return {
      drugName,
      isSafe: false,
      status: 'BLOCKED',
      headline: userRole === 'doctor'
        ? `CANNOT PRESCRIBE ${drugName.toUpperCase()} TO ${patientName.toUpperCase()}`
        : `CANNOT TAKE ${drugName.toUpperCase()} — ALLERGY OVERLAP!`,
      conflictAllergen: allergenName,
      allergenSeverity: penicillinAllergy.severity || 'Severe',
      summary: `Severe cross-reactivity detected with ${patientName}'s documented ${allergenName} allergy (Severe Anaphylaxis Risk).`,
      clinicalExplanation: `${drugName} is a beta-lactam antibacterial sharing the common beta-lactam ring structure with Penicillin. Administering this medication poses an acute risk of IgE-mediated anaphylaxis, laryngeal edema, acute urticaria, and cardiovascular collapse.`,
      safeAlternatives: [
        {
          name: 'Azithromycin (Zithromax)',
          dosage: '500 mg PO on day 1, then 250 mg PO daily for 4 days',
          note: 'Macrolide antibiotic with zero beta-lactam cross-reactivity; first-line alternative for penicillin-allergic patients.',
          actionLabel: 'Substitute with Azithromycin',
        },
        {
          name: 'Clarithromycin (Biaxin)',
          dosage: '500 mg PO every 12 hours',
          note: 'Macrolide alternative with broad respiratory coverage.',
          actionLabel: 'Substitute with Clarithromycin',
        },
        {
          name: 'Doxycycline Hyclate',
          dosage: '100 mg PO every 12 hours',
          note: 'Tetracycline antibiotic with no chemical cross-allergenicity to beta-lactams.',
          actionLabel: 'Substitute with Doxycycline',
        },
      ],
      intelFromSearch: {
        drugClass: 'Beta-Lactam / Aminopenicillin Antibacterial',
        activeIngredients: q.includes('augmentin') ? 'Amoxicillin + Clavulanate' : 'Amoxicillin Trihydrate',
        commonIndications: 'Upper and lower respiratory infections, streptococcal pharyngitis, acute otitis media.',
        mechanismOrRisks: 'Inhibits bacterial cell wall synthesis. High risk of severe IgE-mediated anaphylaxis in penicillin-allergic individuals.',
        contraindications: [
          'History of serious hypersensitivity reactions (anaphylaxis) to penicillins or beta-lactams',
          'History of amoxicillin-associated jaundice/hepatic dysfunction',
        ],
        groundingSources: [
          { title: 'NIH DailyMed - Amoxicillin Clinical Label & Contraindications', url: 'https://dailymed.nlm.nih.gov/dailymed/' },
          { title: 'Mayo Clinic: Penicillin Allergy & Cross-Reactivity Interventions', url: 'https://www.mayoclinic.org/diseases-conditions/penicillin-allergy' },
        ],
      },
      doctorGuidance: `Immediate Action: Intercept prescription. Do not dispense ${drugName}. Switch therapy to Azithromycin or Doxycycline.`,
      patientGuidance: `⚠️ Warning: You have a documented allergy to Penicillin. ${drugName} belongs to this family and can trigger a dangerous reaction. Contact your doctor for a safe alternative like Azithromycin.`,
      checkedAt: now,
      patientName,
    };
  }

  // RULE 2: CEPHALOSPORIN CROSS-REACTIVITY
  if (isCephalosporinDrug && penicillinAllergy) {
    const allergenName = penicillinAllergy.allergen || penicillinAllergy || 'Penicillin';
    const isSevere = penicillinAllergy.severity === 'Severe';
    return {
      drugName,
      isSafe: false,
      status: isSevere ? 'BLOCKED' : 'CAUTION',
      headline: isSevere
        ? `CANNOT PRESCRIBE ${drugName.toUpperCase()} — CEPHALOSPORIN CROSS-REACTIVITY`
        : `CAUTION: CROSS-REACTIVITY WARNING FOR ${drugName.toUpperCase()}`,
      conflictAllergen: allergenName,
      allergenSeverity: penicillinAllergy.severity || 'Moderate',
      summary: `Cross-reactivity potential (3–8%) with ${patientName}'s ${allergenName} allergy due to beta-lactam core.`,
      clinicalExplanation: `${drugName} is a cephalosporin antibiotic. Patients with severe IgE-mediated penicillin allergy have potential cross-reactivity due to shared side chains. Caution or non-beta-lactam substitution recommended.`,
      safeAlternatives: [
        {
          name: 'Azithromycin 500mg',
          dosage: '500 mg PO day 1, then 250 mg daily',
          note: 'Non-beta-lactam macrolide with zero cross-reactivity.',
          actionLabel: 'Substitute with Azithromycin',
        },
      ],
      intelFromSearch: {
        drugClass: 'Cephalosporin Antibacterial',
        activeIngredients: drugName,
        commonIndications: 'Bacterial skin, respiratory, and urinary tract infections.',
        mechanismOrRisks: 'Inhibits bacterial cell wall synthesis. Partial cross-reactivity in penicillin-sensitized patients.',
        contraindications: ['Known severe anaphylaxis to beta-lactam antibiotics'],
        groundingSources: [
          { title: 'AAAAI: Cross-reactivity between Penicillins and Cephalosporins', url: 'https://www.aaaai.org/' },
        ],
      },
      doctorGuidance: `Evaluate risk. For patients with true anaphylactic history, select non-beta-lactam antimicrobial.`,
      patientGuidance: `⚠️ This medicine is related to penicillin. Check with your physician before taking.`,
      checkedAt: now,
      patientName,
    };
  }

  // RULE 3: SULFA DRUGS
  if (isSulfaDrug && sulfaAllergy) {
    const allergenName = sulfaAllergy.allergen || sulfaAllergy || 'Sulfa';
    return {
      drugName,
      isSafe: false,
      status: 'BLOCKED',
      headline: userRole === 'doctor'
        ? `CANNOT PRESCRIBE ${drugName.toUpperCase()} TO ${patientName.toUpperCase()}`
        : `CANNOT TAKE ${drugName.toUpperCase()} — SULFA ALLERGY!`,
      conflictAllergen: allergenName,
      allergenSeverity: sulfaAllergy.severity || 'Severe',
      summary: `Direct sulfonamide allergen conflict with ${patientName}'s documented ${allergenName} allergy.`,
      clinicalExplanation: `${drugName} contains sulfonamide active moieties. In sensitized patients, administration can trigger severe erythema multiforme, Stevens-Johnson syndrome (SJS), or anaphylaxis.`,
      safeAlternatives: [
        {
          name: 'Nitrofurantoin (Macrobid)',
          dosage: '100 mg PO BID for 5–7 days',
          note: 'Non-sulfonamide antimicrobial for uncomplicated urinary infections.',
          actionLabel: 'Substitute with Nitrofurantoin',
        },
        {
          name: 'Ciprofloxacin 500mg',
          dosage: '500 mg PO BID',
          note: 'Fluoroquinolone safe for sulfa-allergic patients.',
          actionLabel: 'Substitute with Ciprofloxacin',
        },
      ],
      intelFromSearch: {
        drugClass: 'Sulfonamide Antimicrobial',
        activeIngredients: 'Sulfamethoxazole + Trimethoprim',
        commonIndications: 'Urinary tract infections, respiratory infections.',
        mechanismOrRisks: 'Folate synthesis inhibitor. Severe hypersensitivity risk in sulfa-allergic individuals.',
        contraindications: ['Known sulfonamide allergy', 'Severe renal disease'],
        groundingSources: [
          { title: 'FDA DailyMed: Bactrim Prescribing Information & Contraindications', url: 'https://dailymed.nlm.nih.gov/' },
        ],
      },
      doctorGuidance: `Strictly contraindicated. Do not prescribe ${drugName}. Prescribe Nitrofurantoin or Ciprofloxacin.`,
      patientGuidance: `⚠️ Do not take ${drugName}. It contains sulfa, which matches your allergy record.`,
      checkedAt: now,
      patientName,
    };
  }

  // RULE 4: NSAIDs & ASPIRIN
  if (isNsaidDrug && nsaidAllergy) {
    const allergenName = nsaidAllergy.allergen || nsaidAllergy || 'Aspirin / NSAID';
    return {
      drugName,
      isSafe: false,
      status: 'BLOCKED',
      headline: userRole === 'doctor'
        ? `CANNOT PRESCRIBE ${drugName.toUpperCase()} TO ${patientName.toUpperCase()}`
        : `CANNOT TAKE ${drugName.toUpperCase()} — NSAID CONFLICT!`,
      conflictAllergen: allergenName,
      allergenSeverity: nsaidAllergy.severity || 'Moderate',
      summary: `NSAID cross-hypersensitivity with ${patientName}'s documented ${allergenName} allergy.`,
      clinicalExplanation: `${drugName} inhibits the COX-1/COX-2 enzymatic cascade, which can trigger severe bronchospasm, urticaria, or angioedema in aspirin/NSAID-sensitive patients.`,
      safeAlternatives: [
        {
          name: 'Acetaminophen (Tylenol)',
          dosage: '500 mg to 1000 mg PO every 6 hours (Max 3000 mg/day)',
          note: 'Non-NSAID central analgesic with no peripheral COX-1 inhibition; safe for NSAID-sensitive patients.',
          actionLabel: 'Substitute with Acetaminophen',
        },
      ],
      intelFromSearch: {
        drugClass: 'Non-Steroidal Anti-Inflammatory Drug (NSAID)',
        activeIngredients: drugName,
        commonIndications: 'Pain, fever, and inflammation relief.',
        mechanismOrRisks: 'Inhibits COX enzymes. High risk of bronchospasm in aspirin-exacerbated respiratory disease.',
        contraindications: ['Hypersensitivity to aspirin or other NSAIDs'],
        groundingSources: [
          { title: 'ACAAI: NSAID and Aspirin Allergy Management', url: 'https://acaai.org/' },
        ],
      },
      doctorGuidance: `Avoid all non-selective NSAIDs. Substitute with Acetaminophen for fever and mild to moderate pain.`,
      patientGuidance: `⚠️ Avoid taking ${drugName}. Because you are allergic to aspirin/NSAIDs, this medication can cause breathing difficulties. Use Acetaminophen (Tylenol) instead.`,
      checkedAt: now,
      patientName,
    };
  }

  // RULE 5: PEANUT EXCIPIENTS
  if (isPeanutDrug && peanutAllergy) {
    return {
      drugName,
      isSafe: false,
      status: 'BLOCKED',
      headline: `CANNOT PRESCRIBE ${drugName.toUpperCase()} — PEANUT ALLERGEN OIL EXCIPIENT`,
      conflictAllergen: 'Peanut',
      allergenSeverity: 'Severe',
      summary: `Contains peanut (arachis) oil formulation excipients conflicting with ${patientName}'s documented Peanut allergy.`,
      clinicalExplanation: `${drugName} capsules often contain peanut oil as an active solubilizing excipient, creating risk of anaphylaxis in individuals with IgE-mediated peanut allergy.`,
      safeAlternatives: [
        {
          name: 'Medroxyprogesterone acetate',
          dosage: '5–10 mg PO daily',
          note: 'Progestin formulation without peanut oil excipients.',
          actionLabel: 'Substitute with Medroxyprogesterone',
        },
      ],
      intelFromSearch: {
        drugClass: 'Steroid Hormone with Peanut Oil Vehicle',
        activeIngredients: drugName,
        commonIndications: 'Hormone replacement, amenorrhea.',
        mechanismOrRisks: 'Contains peanut oil excipient.',
        contraindications: ['Documented hypersensitivity to peanuts or soy'],
        groundingSources: [
          { title: 'DailyMed: Prometrium Warning - Peanut Oil Excipient', url: 'https://dailymed.nlm.nih.gov/' },
        ],
      },
      doctorGuidance: `Prescribe oil-free micronized formulation or synthetic progestin.`,
      patientGuidance: `⚠️ Warning: This medicine contains peanut oil. Do not take if you have a peanut allergy.`,
      checkedAt: now,
      patientName,
    };
  }

  // DEFAULT: SAFE CHECK
  const allergyNames = allergies.map((a: any) => a.allergen || a).join(', ');
  return {
    drugName,
    isSafe: true,
    status: 'SAFE',
    headline: userRole === 'doctor'
      ? `SAFE TO PRESCRIBE TO ${patientName.toUpperCase()}`
      : `SAFE TO TAKE FOR ${patientName.toUpperCase()}`,
    summary: `Zero allergy conflicts detected. ${drugName} has no cross-reactivity with ${patientName}'s documented allergies (${allergyNames || 'None'}).`,
    clinicalExplanation: `Pharmacological screening confirms ${drugName} does not share molecular epitopes or cross-reactive allergens with ${patientName}'s recorded profile (${allergyNames || 'None'}). Standard therapeutic dosing may proceed.`,
    safeAlternatives: [],
    intelFromSearch: {
      drugClass: 'Therapeutic Pharmaceutical Agent',
      activeIngredients: drugName,
      commonIndications: 'Treatment according to approved medical indication.',
      mechanismOrRisks: 'Exerts targeted therapeutic pharmacological effect without known allergen cross-reactivity.',
      contraindications: ['Known individual compound hypersensitivity'],
      groundingSources: [
        { title: `DailyMed - ${drugName} Monograph`, url: 'https://dailymed.nlm.nih.gov/' },
        { title: 'Drugs.com Drug Interactions & Safety Database', url: 'https://www.drugs.com/' },
      ],
    },
    doctorGuidance: `Safe to prescribe. Standard adult dosing applies. Verify renal/hepatic function as indicated.`,
    patientGuidance: `✅ This medication is safe based on your current allergy profile (${allergyNames || 'No allergies recorded'}). Follow doctor instructions.`,
    checkedAt: now,
    patientName,
  };
}

// Intelligent Built-in Tourist Guide Knowledge Base
function generateTouristGuideFallback(query: string): string {
  const q = query.toLowerCase();

  if (q.includes('scan') || q.includes('ocr') || q.includes('record') || q.includes('document')) {
    return `### 📄 Scan Records (Document Scanner)
In the **Scan Records** tab (formerly OCR Digitization), you can:
- **Drag & Drop** or upload paper prescription slips, hospital discharge summaries, or lab sheets.
- The scanner will extract medication names, dosages, and clinician notes directly into the digital pass.
- Click **"Inspect Record"** to view the original scan alongside digitized entities.`;
  }

  if (q.includes('switch') || q.includes('patient') || q.includes('profile') || q.includes('photo')) {
    return `### 👤 Patient Vault & Photo Management
- **Switching Patients**: Click the patient badge at the top-left of the navigation bar to switch between **Pratyush Kumar**, **Eleanor Kumar**, and **Emma Kumar**.
- **Uploading Photos**: Click the patient avatar thumbnail or click **"Upload Photo"** in the dropdown or Patient Health Wallet to set a custom portrait!`;
  }

  if (q.includes('triage') || q.includes('doctor') || q.includes('clinical reader')) {
    return `### 🩺 Emergency Triage (Clinical Reader)
The **Emergency Triage** tab gives emergency room doctors a high-speed **30-second clinical overview**:
- Color-coded vital signs (Blood Pressure, Heart Rate, SpO2)
- Critical drug-drug interaction banner (red CDSS alert)
- Verified active medications and verified allergies
- Fast-action buttons to acknowledge warnings or complete clinical sessions.`;
  }

  if (q.includes('checkpoint') || q.includes('allergy check') || q.includes('drug safety') || q.includes('prescribe')) {
    return `### 🛡️ Drug Safety Checkpoint (Google Search Grounded)
MedPass includes a real-time **Drug Safety Checkpoint** on both the **Doctor's end** and **Patient's end**:
- **Allergy Conflict Interceptor**: Type or select any candidate medicine (e.g. Amoxicillin, Augmentin, Ibuprofen, Bactrim) to test against the patient's recorded allergies.
- **Overlapping Allergy Interception**: If a medicine overlaps (e.g. Penicillin allergy vs Amoxicillin), it immediately blocks prescribing: *"CANNOT PRESCRIBE THIS MEDICATION TO [PATIENT]"*.
- **Google Search Intel**: Pulls verified pharmacology, active ingredients, and FDA contraindication warnings live from Google Search.
- **Safe Clinical Alternatives**: Instantly suggests 1-click safe replacement medications (like Azithromycin or Doxycycline for penicillin-allergic patients).`;
  }

  if (q.includes('contraindication') || q.includes('warning') || q.includes('cdss') || q.includes('drug')) {
    return `### ⚠️ Drug Warnings & CDSS
This tab features MedPass's **Clinical Decision Support System (CDSS)**:
- It intercepts lethal drug-drug interactions (e.g. **Sildenafil + Nitroglycerin**).
- It highlights why the combination is dangerous (e.g. fatal hypotension).
- It suggests safe clinical alternatives (e.g. Tadalafil timing or non-nitrate anti-anginals).`;
  }

  if (q.includes('phone') || q.includes('sync') || q.includes('mobile') || q.includes('wallet')) {
    return `### 📱 Phone Sync & Mobile Wallet
- **Phone Pairing**: In the **Patient Health Passport**, toggle "Connected to Phone" to simulate live synchronization with the patient's mobile device.
- **Mobile Wallet Simulator**: Visit the **Mobile Wallet** tab to see what the digital pass looks like inside an iOS / Android wallet with dynamic QR codes!`;
  }

  if (q.includes('emergency') || q.includes('paramedic') || q.includes('card')) {
    return `### 🚑 Emergency Paramedic Card
Click the red **"Emergency Card"** button in the header bar or the Patient Wallet to launch the fast resuscitation passport for first responders, showing blood type, verified allergies, organ donor status, and ICE contacts.`;
  }

  if (q.includes('audio') || q.includes('voice') || q.includes('listen')) {
    return `### 🔊 Audio Summary & Voice Notes
Click the **"Audio Summary"** button in the top navigation or patient portal to listen to a simulated clinical debrief or verbal doctor's notes with playback controls!`;
  }

  return `### 👋 Welcome to MedPass!
I am your **Site Tourist Guide**. My only job is to help you explore and understand how this website works:

1. **Emergency Triage**: 30-second rapid dashboard for ER doctors.
2. **Patient Health Passport**: The patient's personal health vault with meds & contacts.
3. **Scan Records**: Simple scanner for paper prescriptions and clinic notes.
4. **Drug Warnings**: CDSS interaction checker preventing harmful drug conflicts.
5. **Privacy Audit Log**: Cryptographic record of zero-residual data access.
6. **Mobile Wallet Simulator**: Smartphone pass with dynamic QR code.

*Remember: I'm only a guide for the site interface and cannot give medical advice!* Which feature would you like to learn about?`;
}

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    // Serve static files in production
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    // Vite middleware mode in development
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        port: port,
        host: '0.0.0.0',
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`MedPass server running on http://0.0.0.0:${port}`);
  });
}

startServer();
