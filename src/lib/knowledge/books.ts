/**
 * KNOWLEDGE LAYER — the reference library the assistant is built on.
 * The definitive physiotherapy canon: rehabilitation, biomechanics,
 * orthopedics, neurology and sports medicine.
 */

export interface Book {
  title: string;
  author: string;
  field: string;
  color: string;
  why: string;
  chapters: string[];
}

export const BOOKS: Book[] = [
  { title: "Therapeutic Exercise: Foundations and Techniques", author: "Kisner & Colby", field: "Core rehab", color: "#0d9488",
    why: "The bible of exercise prescription — dosage, progression and precautions for every region.",
    chapters: ["Exercise prescription principles", "Joint mobility & stretching", "Resistance training", "Post-surgical protocols", "Pregnancy & older adult exercise"] },
  { title: "Physical Rehabilitation", author: "O'Sullivan, Schmitz & Fulk", field: "Neuro rehab", color: "#7c3aed",
    why: "The definitive neuro-rehabilitation text: stroke, SCI, TBI, PD, MS with evidence-based interventions.",
    chapters: ["Motor control & learning", "Stroke management", "Spinal cord injury", "Parkinson's & MS", "Gait training & BWSTT"] },
  { title: "Orthopedic Physical Assessment", author: "David J. Magee", field: "Assessment", color: "#b45309",
    why: "Every orthopedic special test with sensitivity/specificity — the assessment reference.",
    chapters: ["Cervical/thoracic spine", "Shoulder complex", "Knee & lower quarter", "Reliability of tests", "Evidence-based diagnosis"] },
  { title: "Neumann: Kinesiology of the Musculoskeletal System", author: "Donald A. Neumann", field: "Biomechanics", color: "#0369a1",
    why: "The gold standard for biomechanics and kinesiology — forces, levers and joint mechanics explained.",
    chapters: ["Biomechanical foundations", "Shoulder complex", "Hip & knee mechanics", "Spine kinesiology", "Gait analysis"] },
  { title: "Brukner & Khan's Clinical Sports Medicine", author: "Brukner & Khan", field: "Sports injuries", color: "#15803d",
    why: "The world's leading sports medicine reference: injury mechanisms, diagnosis and return-to-play.",
    chapters: ["Principles of injury management", "Knee pain", "Shoulder & elbow", "Tendon pathologies", "Return to sport decision-making"] },
  { title: "Physical Agents in Rehabilitation", author: "Michelle H. Cameron", field: "Modalities", color: "#be185d",
    why: "Evidence for every modality: when electrotherapy, heat, cold and traction actually work.",
    chapters: ["Thermal agents", "Electromagnetic radiation", "Electrical currents (TENS/NMES)", "Traction", "Evidence integration"] },
  { title: "Umphred: Neurological Rehabilitation", author: "Darcy Umphred", field: "Neuro rehab", color: "#4338ca",
    why: "Task-oriented neuro rehab across the lifespan including CP, TBI and vestibular disorders.",
    chapters: ["Neuroplasticity", "Treatment approaches", "Pediatric disorders", "Vestibular rehab", "Community reintegration"] },
  { title: "Motor Control: Translating Research into Clinical Practice", author: "Shumway-Cook & Woollacott", field: "Motor control", color: "#0f766e",
    why: "How the nervous system controls posture and movement — the theory behind balance & gait rehab.",
    chapters: ["Theories of motor control", "Postural control", "Gait", "Balance assessment", "Motor learning strategies"] },
  { title: "Kapandji: The Physiology of the Joints", author: "A.I. Kapandji", field: "Biomechanics", color: "#9333ea",
    why: "Classic illustrated joint physiology — three volumes covering every joint's mechanics.",
    chapters: ["Upper limb", "Lower limb", "Spine & pelvis"] },
  { title: "Peterson & Renström: Sports Injuries — Prevention & Treatment", author: "Renström", field: "Sports injuries", color: "#166534",
    why: "Practical sports-injury management with field-tested prevention programs.",
    chapters: ["Acute injury management", "Overuse syndromes", "Rehabilitation principles", "Injury prevention"] },
  { title: "Dutton: Orthopaedic Examination, Evaluation, and Intervention", author: "Mark Dutton", field: "Orthopedics", color: "#a16207",
    why: "Complete orthopedic PT workflow: exam → evaluation → intervention with ICF framing.",
    chapters: ["Examination principles", "Regional workups", "Manual therapy", "Therapeutic exercise", "Post-operative care"] },
  { title: "Hillegass: Essentials of Cardiopulmonary Physical Therapy", author: "Ellen Hillegass", field: "Cardiorespiratory", color: "#9f1239",
    why: "Cardiac & pulmonary rehab: 6MWT, ECG basics, post-CABG protocols, ICU mobilization.",
    chapters: ["Cardiac anatomy & ECG", "Phase I-IV cardiac rehab", "Pulmonary disease", "ICU early mobility", "Exercise testing"] },
];

export const IMAGE_LIB: Array<{ topic: string[]; src: string; caption: string }> = [
  { topic: ["dashboard", "welcome", "home", "مساعدة", "مساعد"], src: "/images/hero.jpg", caption: "DR Mahmoud PT Medical — your clinical copilot" },
  { topic: ["neuro", "stroke", "hemiplegia", "شلل", "جلطة", "nerve", "دماغ"], src: "/images/neuro-rehab.jpg", caption: "Neuro rehabilitation in action" },
  { topic: ["anatomy", "muscle", "عضلات", "عضلة", "تشريح", "biomechan", "هيكل"], src: "/images/anatomy.jpg", caption: "Musculoskeletal anatomy reference" },
  { topic: ["x-ray", "xray", "mri", "ct", "اشعة", "أشعة", "imaging", "scan"], src: "/images/imaging.jpg", caption: "Medical imaging review workflow" },
];

/**
 * KNOWLEDGE PROGRAMS — curated multi-week learning tracks built from the
 * same library the assistant reasons from.
 */
export interface LearningPath {
  id: string;
  title: string;
  arTitle: string;
  level: string;
  color: string;
  weeks: Array<{ title: string; items: string[] }>;
}

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: "neuro", title: "Neuro Rehab Mastery", arTitle: "إتقان تأهيل الأعصاب", level: "Advanced · 4 weeks", color: "#7c3aed",
    weeks: [
      { title: "Week 1 — Foundations", items: ["Motor control theories (Shumway-Cook)", "UMN vs LMN signs", "Brunnstrom & ASIA staging", "Ask the assistant: 'explain neuroplasticity in rehab'"] },
      { title: "Week 2 — Stroke", items: ["Hemiplegia protocol phases", "Modified Ashworth + Berg + TUG", "CIMT & FES indications", "Case practice: post-stroke shoulder"] },
      { title: "Week 3 — SCI & PD", items: ["ASIA classification drills", "Transfer & wheelchair skills by level", "LSVT BIG & cueing for freezing", "Autonomic dysreflexia red flags"] },
      { title: "Week 4 — Integration", items: ["MS fatigue & heat management", "GBS overwork weakness rule", "CP GMFCS goal-setting", "Generate a full neuro case with the assistant"] },
    ],
  },
  {
    id: "ortho", title: "Orthopedic Foundations", arTitle: "أساسيات العظام", level: "Core · 4 weeks", color: "#b45309",
    weeks: [
      { title: "Week 1 — Assessment", items: ["Magee's spine & lower quarter tests", "SOAP documentation", "Red flag screening", "Practice SLR, Lachman, McMurray on the assistant"] },
      { title: "Week 2 — Spine", items: ["LBP mechanical vs radicular", "McKenzie centralization", "McGill Big 3 dosage", "Stenosis flexion-bias logic"] },
      { title: "Week 3 — Lower limb", items: ["Knee OA GLA:D model", "ACL rehab 0→RTS timeline", "Ankle sprain grading & bracing", "Achilles loading (Alfredson)"] },
      { title: "Week 4 — Upper limb", items: ["Rotator cuff differential", "Frozen shoulder staging", "Tennis elbow tendon loading", "Carpal tunnel pathway"] },
    ],
  },
  {
    id: "sport", title: "Sports Injury & RTP", arTitle: "إصابات الملاعب والعودة للرياضة", level: "Applied · 3 weeks", color: "#15803d",
    weeks: [
      { title: "Week 1 — Acute care", items: ["POLICE & PEACE principles", "Ottawa ankle rules", "Hamstring/quad strain grading", "Ask the assistant about return-to-play criteria"] },
      { title: "Week 2 — Tendons & load", items: ["Tendinopathy continuum model", "Heavy slow resistance dosing", "Rathleff protocol", "BFR basics"] },
      { title: "Week 3 — Return to sport", items: ["Hop battery & LSI ≥90%", "Y-balance asymmetry cutoffs", "Agility & cutting mechanics", "Psychological readiness screening"] },
    ],
  },
];

export function imagesForTopic(text: string): typeof IMAGE_LIB {
  const t = text.toLowerCase();
  return IMAGE_LIB.filter((img) => img.topic.some((k) => t.includes(k))).slice(0, 2);
}
