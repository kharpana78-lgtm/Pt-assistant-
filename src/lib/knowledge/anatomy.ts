/**
 * KNOWLEDGE LAYER — anatomy intelligence.
 * The assistant can explain any listed structure: attachments, innervation,
 * action, clinical relevance. Source: Gray's Anatomy, Moore Clinically
 * Oriented Anatomy, Netter.
 */

export interface Structure {
  name: string;
  ar: string;
  region: string;
  type: "muscle" | "nerve" | "ligament" | "bone" | "disc";
  attachments?: string;
  innervation?: string;
  action?: string;
  clinical: string;
  aliases: string[];
}

export const STRUCTURES: Structure[] = [
  { name: "Quadriceps Femoris", ar: "العضلة الرباعية للفخذ", region: "Thigh", type: "muscle",
    attachments: "Rectus femoris: AIIS → tibial tuberosity via patellar tendon; vasti: femur → tibial tuberosity",
    innervation: "Femoral nerve (L2-L4)", action: "Knee extension; rectus also hip flexion",
    clinical: "Quad inhibition after knee injury/surgery is treated with NMES; strength is the #1 predictor of function after TKR/ACL.",
    aliases: ["quad", "quadriceps", "فخذ", "رباعية", "vastus", "rectus femoris"] },
  { name: "Hamstrings", ar: "العضلات الخلفية للفخذ", region: "Thigh", type: "muscle",
    attachments: "Ischial tuberosity → tibia/fibula (biceps, semitendinosus, semimembranosus)",
    innervation: "Tibial division of sciatic nerve (L5-S2), except short head of biceps (common peroneal)",
    action: "Knee flexion + hip extension",
    clinical: "Most common muscle injury in sprinting sports; eccentric Nordic curls reduce injury risk ~50%. Used as ACL graft.",
    aliases: ["hamstring", "خلفية", "biceps femoris", "semitendinosus"] },
  { name: "Rotator Cuff (SITS)", ar: "الكفة المدورة", region: "Shoulder", type: "muscle",
    attachments: "Supraspinatus, Infraspinatus, Teres minor, Subscapularis → humeral tuberosities",
    innervation: "Suprascapular (C5-C6), axillary, subscapular nerves",
    action: "Depresses humeral head + rotates (abd, ER, IR)",
    clinical: "Supraspinatus most commonly torn; empty-can test; night pain hallmark. Loaded rehab before surgery for degenerative tears.",
    aliases: ["sits", "supraspinatus", "infraspinatus", "subscapularis", "teres", "كمة", "مدورة"] },
  { name: "Gluteus Medius", ar: "العضلة الألوية الوسطى", region: "Hip", type: "muscle",
    attachments: "Ilium → greater trochanter", innervation: "Superior gluteal nerve (L4-S1)",
    action: "Hip abduction + pelvic stabilization in stance",
    clinical: "Weakness → Trendelenburg gait; key target in knee OA, PFPS, ITB syndrome and hip rehab.",
    aliases: ["glute", "trendelenburg", "الوية", "وسطي"] },
  { name: "Iliopsoas", ar: "العضلة الحرقفية القطنية", region: "Hip", type: "muscle",
    attachments: "T12-L5 vertebrae + iliac fossa → lesser trochanter", innervation: "Femoral nerve + direct L1-L3",
    action: "Primary hip flexor",
    clinical: "Shortness mimics lumbar hyperlordosis/back pain — screen with Thomas test; stretch + hip flexor strengthening.",
    aliases: ["psoas", "iliacus", "حرقفية", "قطنية", "hip flexor"] },
  { name: "Gastrocnemius-Soleus", ar: "عضلة السمانة", region: "Leg", type: "muscle",
    attachments: "Femoral condyles (gastroc) / tibia-fibula (soleus) → calcaneus via Achilles",
    innervation: "Tibial nerve (S1-S2)", action: "Plantarflexion; soleus dominates in stance",
    clinical: "Calf tightness linked to plantar fasciopathy & Achilles issues; soleus is key for running propulsion.",
    aliases: ["calf", "soleus", "gastrocnemius", "سمانة"] },
  { name: "Tibialis Anterior", ar: "العضلة الظنبوبية الأمامية", region: "Leg", type: "muscle",
    attachments: "Lateral tibia → medial cuneiform/1st metatarsal", innervation: "Deep peroneal nerve (L4-L5)",
    action: "Dorsiflexion + inversion",
    clinical: "Foot drop after stroke/L5 lesion → AFO or FES; shin splints involve this compartment.",
    aliases: ["tibialis", "ظنبوبية", "foot drop"] },
  { name: "Multifidus & Transversus Abdominis", ar: "متعددة الفتلات والمستعرضة البطنية", region: "Spine", type: "muscle",
    attachments: "Deep segmental spinal & abdominal wall muscles", innervation: "Dorsal rami / T7-L1",
    action: "Segmental spinal stability & intra-abdominal pressure",
    clinical: "Atrophy in chronic LBP; retraining with drawing-in maneuver and McGill Big 3 is first-line.",
    aliases: ["multifidus", "transversus", "core", "تثبيت", "core stability"] },
  { name: "Anterior Cruciate Ligament", ar: "الرباط الصليبي الأمامي", region: "Knee", type: "ligament",
    attachments: "Anterior tibia → medial femoral condyle", innervation: "—",
    action: "Resists anterior tibial translation & rotation",
    clinical: "Lachman = best clinical test; rupture → giving way; reconstruction + 9-12 month RTS rehab.",
    aliases: ["acl", "صليبي", "الاربعة"] },
  { name: "Achilles Tendon", ar: "وتر أكيلس", region: "Ankle", type: "ligament",
    attachments: "Gastroc-soleus → calcaneus", innervation: "—",
    action: "Strongest tendon; plantarflexion power",
    clinical: "Tendinopathy = load management (Alfredson/Rathleff style); rupture = positive Thompson test.",
    aliases: ["achilles", "اكيلس", "أكيلس"] },
  { name: "Median Nerve", ar: "العصب الأوسط", region: "Upper limb", type: "nerve",
    attachments: "Brachial plexus C5-T1 → hand", innervation: "Itself",
    action: "Forearm pronation, wrist/finger flexion, thenar muscles; sensation thumb/index/middle",
    clinical: "Carpal tunnel = most common entrapment; Phalen/Tinel; ULTT1 reproduces symptoms.",
    aliases: ["median", "أوسط", "carpal tunnel"] },
  { name: "Sciatic Nerve", ar: "العصب الوركي (النسا)", region: "Lower limb", type: "nerve",
    attachments: "L4-S3 → splits to tibial & common peroneal at knee", innervation: "Itself",
    action: "All leg muscles below knee + foot sensation",
    clinical: "Disc herniation compresses L5/S1 roots → sciatica; SLR/Slump tests; McKenzie centralization.",
    aliases: ["sciatic", "نسا", "sciatica"] },
  { name: "Common Peroneal Nerve", ar: "العصب الشظوي المشترك", region: "Lower limb", type: "nerve",
    attachments: "Wraps fibular neck", innervation: "Itself",
    action: "Dorsiflexion & eversion + dorsal foot sensation",
    clinical: "Vulnerable at fibular head (cast pressure, leg crossing, knee dislocation) → foot drop.",
    aliases: ["peroneal", "fibular", "شظوي", "foot drop"] },
  { name: "Intervertebral Disc", ar: "القرص بين الفقرات", region: "Spine", type: "disc",
    attachments: "Annulus fibrosus + nucleus pulposus between vertebral bodies", innervation: "Sinuvertebral (outer annulus)",
    action: "Load transmission & spinal motion",
    clinical: "Posterolateral herniation most common at L4-5/L5-S1; centralization with directional exercise; cauda equina = emergency.",
    aliases: ["disc", "انزلاق", "غضروف", "nucleus", "annulus"] },
  { name: "Meniscus", ar: "الغضروف الهلالي", region: "Knee", type: "disc",
    attachments: "Medial & lateral C-shaped fibrocartilage on tibial plateau", innervation: "Peripheral third vascular",
    action: "Shock absorption, load distribution, stability",
    clinical: "McMurray/Thessaly tests; red-zone tears can be repaired; degenerative tears respond to exercise therapy first.",
    aliases: ["meniscus", "meniscal", "هلالي", "غضروف الركبة"] },
  { name: "Brachial Plexus", ar: "الضفيرة العضدية", region: "Upper limb", type: "nerve",
    attachments: "C5-T1 roots → trunks → divisions → cords → terminal nerves", innervation: "Whole upper limb",
    action: "Motor + sensory supply of the arm",
    clinical: "Erb's (C5-6) waiter's tip vs Klumpke (C8-T1); traction injuries in birth/trauma; TOS screening.",
    aliases: ["plexus", "ضفيرة", "عضدية", "erb", "klumpke"] },
];

export function findStructure(query: string): Structure | null {
  const q = query.toLowerCase();
  let best: { s: Structure; score: number } | null = null;
  for (const s of STRUCTURES) {
    const hay = `${s.name} ${s.ar} ${s.aliases.join(" ")}`.toLowerCase();
    let score = 0;
    if (hay.includes(q) && q.length > 2) score = q.length;
    else for (const alias of s.aliases) if (alias.length > 2 && (q.includes(alias) || alias.includes(q))) score = Math.max(score, alias.length);
    if (score > (best?.score ?? 0)) best = { s, score };
  }
  return best && best.score >= 3 ? best.s : null;
}
