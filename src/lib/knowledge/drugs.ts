/**
 * KNOWLEDGE LAYER — pharmacology for the physiotherapist.
 * Drug classes relevant to rehab practice with PT-specific cautions.
 */

export interface Drug {
  name: string;
  class: string;
  use: string;
  dose: string;
  ptNotes: string;
  sideEffects: string[];
  aliases: string[];
}

export const DRUGS: Drug[] = [
  { name: "Ibuprofen", class: "NSAID", use: "Pain & inflammation (OA, tendinopathy acute phase, post-op)",
    dose: "400-600 mg every 6-8h, max 2400 mg/day, short course",
    ptNotes: "May blunt tendon/bone healing if used long-term during loading phases; prefer paracetamol in bone-healing & tendon-loading periods; watch GI & renal risk.",
    sideEffects: ["GI ulcer/bleeding", "Renal impairment", "Fluid retention", "Cardiovascular risk long-term"],
    aliases: ["ibuprofen", "بروفين", "advil", "nsaid"] },
  { name: "Diclofenac", class: "NSAID", use: "Musculoskeletal pain; topical gel preferred for superficial joints",
    dose: "Oral 50-75 mg BID; topical gel 1% 3-4x/day",
    ptNotes: "Topical = first-line for knee/hand OA (fewer systemic effects). Oral form: highest CV risk among NSAIDs.",
    sideEffects: ["GI upset", "Hepatic enzyme elevation", "CV risk"],
    aliases: ["diclofenac", "فولتارين", "voltaren"] },
  { name: "Paracetamol (Acetaminophen)", class: "Analgesic", use: "First-line analgesic for OA and general pain",
    dose: "500-1000 mg every 6h, max 3-4 g/day",
    ptNotes: "Safer for bone/tendon healing than NSAIDs; often under-dosed — schedule doses in flares rather than PRN.",
    sideEffects: ["Hepatotoxicity in overdose"],
    aliases: ["paracetamol", "acetaminophen", "بنادول", "panadol"] },
  { name: "Celecoxib", class: "COX-2 NSAID", use: "Inflammation with lower GI risk",
    dose: "100-200 mg daily/BID",
    ptNotes: "GI-sparing option for elderly needing NSAIDs; avoid in sulfonamide allergy & significant CV disease.",
    sideEffects: ["CV risk", "Edema"], aliases: ["celecoxib", "celebrex", "سيليكوكسيب"] },
  { name: "Muscle relaxants (Cyclobenzaprine / Tizanidine / Baclofen)", class: "Muscle relaxant", use: "Acute muscle spasm (back/neck); Baclofen for central spasticity",
    dose: "Cyclobenzaprine 5-10 mg at night; Baclofen 5-20 mg TID titrated",
    ptNotes: "Sedation → schedule gait/balance sessions around dosing; Baclofen withdrawal is dangerous — never stop abruptly; useful timing: dose then stretch spastic muscles.",
    sideEffects: ["Drowsiness", "Dizziness", "Hypotension", "Dry mouth"],
    aliases: ["baclofen", "tizanidine", "cyclobenzaprine", "مرخي عضلات", "ليوريسال"] },
  { name: "Levodopa/Carbidopa", class: "Antiparkinsonian", use: "Parkinson's disease motor symptoms",
    dose: "Individualized; typically 25/100 mg TID titrated",
    ptNotes: "Schedule therapy in ON phase (60-90 min after dose); protein competes with absorption; watch orthostatic hypotension & dyskinesia during balance work.",
    sideEffects: ["Dyskinesia", "Orthostatic hypotension", "Nausea", "Hallucinations"],
    aliases: ["levodopa", "carbidopa", "سينيميت", "sinemet", "ليفودوبا"] },
  { name: "Gabapentin / Pregabalin", class: "Neuropathic analgesic", use: "Neuropathic pain (radiculopathy, SCI pain, diabetic neuropathy)",
    dose: "Gabapentin 300-3600 mg/day divided; Pregabalin 75-600 mg/day",
    ptNotes: "Dizziness & ataxia → fall-risk screening before gait sessions; titrate slowly; don't stop abruptly.",
    sideEffects: ["Dizziness", "Somnolence", "Peripheral edema", "Weight gain"],
    aliases: ["gabapentin", "pregabalin", "ليريكا", "lyrica", "جابابنتين"] },
  { name: "Amitriptyline / Duloxetine", class: "Antidepressant (neuropathic use)", use: "Chronic neuropathic pain, fibromyalgia adjunct",
    dose: "Amitriptyline 10-75 mg at night; Duloxetine 60-120 mg/day",
    ptNotes: "Amitriptyline: anticholinergic sedation in elderly (falls); Duloxetine preferred in older patients; both need 2-4 weeks for effect.",
    sideEffects: ["Sedation", "Dry mouth", "Serotonin syndrome risk with combinations"],
    aliases: ["amitriptyline", "duloxetine", "سيمبالتا", "amitriptyline"] },
  { name: "Corticosteroids (oral / injection)", class: "Corticosteroid", use: "Inflammatory flares, joint injections, radiculopathy",
    dose: "Per physician; intra-articular max 3-4/year per joint",
    ptNotes: "Post-injection: relative rest 48h then resume loading; repeated injections weaken tendon/cartilage; hyperglycemia in diabetics for days.",
    sideEffects: ["Tendon weakening", "Glucose spikes", "Skin depigmentation locally"],
    aliases: ["corticosteroid", "cortisone", "كورتيزون", "steroid injection"] },
  { name: "Warfarin / DOACs (Apixaban, Rivaroxaban)", class: "Anticoagulant", use: "DVT prophylaxis & treatment post-surgery",
    dose: "Apixaban 5 mg BID typical",
    ptNotes: "Avoid aggressive manual therapy & deep massage (hematoma risk); monitor for calf swelling/pain (DVT) or bleeding; compression & early mobilization per protocol.",
    sideEffects: ["Bleeding", "Bruising"],
    aliases: ["warfarin", "apixaban", "rivaroxaban", "مميع", "anticoagulant", "xarelto", "eliquis"] },
  { name: "Opioids (Tramadol / Codeine)", class: "Opioid analgesic", use: "Short-term severe pain control",
    dose: "Shortest course possible per physician",
    ptNotes: "Sedation, constipation, dependence; use movement & education as exit strategy; screen for drowsiness before balance training.",
    sideEffects: ["Sedation", "Constipation", "Dependence", "Nausea"],
    aliases: ["tramadol", "codeine", "ترامادول", "opioid"] },
  { name: "Bisphosphonates (Alendronate)", class: "Bone metabolism", use: "Osteoporosis, post-fragility fracture",
    dose: "Alendronate 70 mg weekly, upright 30 min",
    ptNotes: "Combine with progressive resistance + balance training for fall prevention; safe loading builds bone alongside medication.",
    sideEffects: ["Esophagitis", "Rare atypical femur fractures long-term"],
    aliases: ["alendronate", "bisphosphonate", "هشاشة", "fosamax"] },
];

export function searchDrugs(query: string): Drug[] {
  const q = query.toLowerCase();
  return DRUGS.filter((d) =>
    `${d.name} ${d.class} ${d.use} ${d.aliases.join(" ")}`.toLowerCase().includes(q),
  );
}

export const INTERACTIONS: Array<[string, string, string]> = [
  ["NSAID", "Anticoagulant", "Markedly increased bleeding risk — avoid combining; use paracetamol instead."],
  ["NSAID", "Corticosteroid", "Synergistic GI ulcer risk."],
  ["NSAID", "Antihypertensive", "NSAIDs blunt BP control and stress kidneys."],
  ["Levodopa", "High-protein meal", "Protein reduces levodopa absorption — time doses away from protein."],
  ["Gabapentin", "Opioid", "Additive sedation and respiratory depression — high fall risk."],
  ["Muscle relaxant", "Opioid", "Additive CNS depression; avoid driving/balance tasks after dosing."],
];
