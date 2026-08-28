/**
 * KNOWLEDGE LAYER — condition intelligence.
 * Each condition carries weighted keywords (EN + AR) used by the reasoning
 * engine to score differentials from free-text case details, plus red flags,
 * recommended assessments and the linked treatment protocol id.
 */

export interface Condition {
  id: string;
  name: string;
  ar: string;
  cat: "neuro" | "ortho" | "sport" | "medical" | "pediatric";
  summary: string;
  keywords: Record<string, number>;
  redFlags?: string[];
  assessmentIds: string[];
  protocolId: string;
  prognosis?: string;
}

const k = (list: Array<[string, number]>) => Object.fromEntries(list);

export const CONDITIONS: Condition[] = [
  {
    id: "acl-tear", name: "ACL Tear", ar: "قطع الرباط الصليبي الأمامي", cat: "sport",
    summary: "Twisting knee injury with pop, rapid swelling, giving-way; confirm with Lachman/MRI; rehab or reconstruction pathway.",
    keywords: k([["acl", 10], ["cruciate", 8], ["صليبي", 10], ["الاربعة", 8], ["giving way", 6], ["انقلاب الركبة", 6], ["pop", 4], ["hemarthrosis", 5], ["twisting", 3], ["قطع", 2]]),
    assessmentIds: ["lachman", "drawer", "mcmurray", "hop", "ybalance"],
    protocolId: "acl", prognosis: "Conservative 6-12 wks structured rehab; post-ACLR return to sport 9-12 months with ≥90% limb symmetry.",
  },
  {
    id: "meniscus", name: "Meniscal Tear", ar: "تمزق الغضروف الهلالي", cat: "sport",
    summary: "Joint-line pain, catching/locking, effusion; McMurray/Thessaly; degenerative vs traumatic pathways.",
    keywords: k([["meniscus", 10], ["meniscal", 10], ["غضروف", 6], ["هلالي", 8], ["locking", 7], ["catching", 6], ["تقفيل", 5], ["joint line", 4]]),
    assessmentIds: ["mcmurray", "thomas"], protocolId: "meniscus",
  },
  {
    id: "ankle-sprain", name: "Lateral Ankle Sprain", ar: "التواء الكاحل الوحشي", cat: "sport",
    summary: "Inversion injury, ATFL most common; grade I-III; early protected motion beats prolonged immobilization.",
    keywords: k([["ankle sprain", 10], ["التواء", 8], ["كاحل", 5], ["ankle", 4], ["inversion", 6], ["atfl", 8], ["جزع", 7]]),
    assessmentIds: ["ankle-drawer", "ybalance"], protocolId: "ankle-sprain",
  },
  {
    id: "rotator-cuff", name: "Rotator Cuff Tendinopathy / Tear", ar: "إصابة الكمة المدورة", cat: "ortho",
    summary: "Painful arc, night pain, weakness with overhead; impingement tests; load management + progressive cuff loading.",
    keywords: k([["rotator cuff", 10], ["كمة", 8], ["مدورة", 6], ["impingement", 7], ["تصادم", 7], ["shoulder pain", 5], ["كتف", 4], ["night pain", 4], ["overhead", 3]]),
    assessmentIds: ["hawkins", "apprehension"], protocolId: "rotator-cuff",
  },
  {
    id: "frozen-shoulder", name: "Adhesive Capsulitis (Frozen Shoulder)", ar: "الكتف المتجمد", cat: "ortho",
    summary: "Progressive stiffness then pain then thawing; capsular pattern (ER > ABD > IR); diabetes is a risk factor.",
    keywords: k([["frozen shoulder", 10], ["كتف متجمد", 10], ["adhesive capsulitis", 9], ["capsular pattern", 6], ["تيبس الكتف", 8]]),
    assessmentIds: ["hawkins"], protocolId: "frozen-shoulder",
  },
  {
    id: "tennis-elbow", name: "Lateral Epicondylalgia (Tennis Elbow)", ar: "مرفق التنس", cat: "sport",
    summary: "Lateral elbow pain with gripping; extensor tendon loading program (eccentric/isometric progressions).",
    keywords: k([["tennis elbow", 10], ["مرفق التنس", 10], ["lateral epicondyl", 9], ["grip pain", 5], ["epicondylitis", 6]]),
    assessmentIds: [], protocolId: "tennis-elbow",
  },
  {
    id: "knee-oa", name: "Knee Osteoarthritis", ar: "خشونة الركبة", cat: "ortho",
    summary: "Degenerative joint pain, morning stiffness <30 min, crepitus; exercise is first-line (strength + aerobic), weight loss, TKA when end-stage.",
    keywords: k([["osteoarthritis", 9], ["خشونة", 10], ["oa", 5], ["crepitus", 5], ["degenerative", 4], ["تيبس الصباح", 3], ["tkr", 6], ["tk", 3]]),
    assessmentIds: ["thomas", "tug", "6mwt"], protocolId: "knee-oa", prognosis: "GLA:D-style program reduces surgery need; post-TKR protocol 12+ weeks.",
  },
  {
    id: "low-back", name: "Mechanical Low Back Pain / Disc Herniation", ar: "ألم الظهر الميكانيكي / انزلاق غضروفي", cat: "ortho",
    summary: "LBP ± radiculopathy; SLR/Slump; stay active, directional preference (McKenzie), graded exposure; screen cauda equina.",
    keywords: k([["low back", 9], ["اسفل الظهر", 9], ["lbp", 8], ["انزلاق", 8], ["غضروفي", 7], ["sciatica", 8], ["عرق النسا", 9], ["النسا", 6], ["disc", 5], ["herniat", 6], ["radicul", 6], ["انزلاق غضروفي", 10]]),
    redFlags: ["Saddle anesthesia / خدر منطقة السرج", "Bladder or bowel dysfunction / اضطراب البول أو البراز", "Progressive leg weakness / ضعف متزايد بالساقين", "Fever, night pain, unexplained weight loss"],
    assessmentIds: ["slr", "thomas"], protocolId: "low-back",
  },
  {
    id: "neck", name: "Neck Pain / Cervical Radiculopathy", ar: "آلام الرقبة / انضغاط جذري عنقي", cat: "ortho",
    summary: "Neck pain ± arm radiation; Spurling/distraction; deep neck flexor training + posture + manual therapy.",
    keywords: k([["neck pain", 9], ["رقبة", 8], ["cervical", 7], ["عنق", 5], ["spurling", 7], ["صداع الرقبة", 4]]),
    redFlags: ["Myelopathy signs: hand clumsiness + gait disturbance", "History of trauma with severe pain"],
    assessmentIds: [], protocolId: "neck",
  },
  {
    id: "achilles", name: "Achilles Tendinopathy / Rupture", ar: "إصابة وتر أكيلس", cat: "sport",
    summary: "Posterior heel pain or acute rupture (Thompson test); heavy slow resistance / Alfredson eccentric loading.",
    keywords: k([["achilles", 10], ["أكيلس", 10], ["اكيلس", 9], ["thompson", 6], ["وتر", 3], ["heel pain", 4], ["كعب", 3]]),
    assessmentIds: ["thompson"], protocolId: "achilles",
  },
  {
    id: "stroke", name: "Stroke / Hemiplegia (CVA)", ar: "الجلطة الدماغية / الشلل النصفي", cat: "neuro",
    summary: "UMN pattern hemiparesis; Brunnstrom staging; task-specific training, CIMT, FES, spasticity management; most recovery in first 3 months.",
    keywords: k([["stroke", 10], ["cva", 10], ["جلطة", 10], ["سكتة", 9], ["hemiplegia", 10], ["hemiparesis", 9], ["شلل نصفي", 10], ["نصفي", 5], ["facial droop", 5]]),
    redFlags: ["Sudden severe headache / صداع مفاجئ شديد", "Decreased consciousness", "New onset within hours — emergency thrombolysis window"],
    assessmentIds: ["ashworth", "berg", "tug", "brunnstrom"], protocolId: "stroke", prognosis: "Greatest gains in first 3-6 months; task-specific high-repetition practice drives neuroplasticity.",
  },
  {
    id: "sci", name: "Spinal Cord Injury (Paraplegia / Tetraplegia)", ar: "إصابة الحبل الشوكي", cat: "neuro",
    summary: "Classify with ASIA; prevent pressure sores, contractures, DVT; transfer training, wheelchair skills, gait options by level.",
    keywords: k([["spinal cord", 10], ["حبل شوكي", 10], ["paraplegia", 10], ["شلل سفلي", 10], ["tetraplegia", 9], ["quadriplegia", 9], ["شلل رباعي", 9], ["asia", 4], ["sci", 5]]),
    redFlags: ["Autonomic dysreflexia in lesions ≥T6: sudden hypertension + headache", "Respiratory compromise in cervical lesions"],
    assessmentIds: ["asia", "berg"], protocolId: "sci",
  },
  {
    id: "parkinson", name: "Parkinson's Disease", ar: "مرض باركنسون (الشلل الرعاش)", cat: "neuro",
    summary: "Bradykinesia, resting tremor, rigidity, postural instability; LSVT BIG, cueing for freezing, balance + dual-task training.",
    keywords: k([["parkinson", 10], ["باركنسون", 10], ["رعاش", 8], ["parkinsonism", 8], ["bradykinesia", 7], ["بطء الحركة", 6], ["freezing", 6], ["تجمد", 6], ["shuffling", 5], ["levodopa", 5]]),
    assessmentIds: ["updrs", "tug", "berg"], protocolId: "parkinson", prognosis: "Progressive; 2.5 h/week exercise is neuroprotective; cueing strategies reduce falls.",
  },
  {
    id: "ms", name: "Multiple Sclerosis", ar: "التصلب المتعدد", cat: "neuro",
    summary: "Relapsing-remitting demyelination; fatigue management, heat sensitivity (Uhthoff), progressive resistance + aerobic training.",
    keywords: k([["multiple sclerosis", 10], ["ms", 4], ["تصلب متعدد", 10], ["تصلب متناثر", 8], ["demyelination", 6], ["uhthoff", 7], ["edss", 6]]),
    assessmentIds: ["6mwt", "berg", "tug"], protocolId: "ms",
  },
  {
    id: "gbs", name: "Guillain-Barré Syndrome", ar: "متلازمة جيلان باريه", cat: "neuro",
    summary: "Ascending LMN paralysis post-infection; monitor respiration; gentle ROM early, progressive strengthening in recovery, watch overwork weakness.",
    keywords: k([["guillain", 10], ["باريه", 9], ["gb", 5], ["ascending paralysis", 8], ["شلل صاعد", 8]]),
    redFlags: ["FVC <20 ml/kg or bulbar signs — ICU monitoring"],
    assessmentIds: ["asia"], protocolId: "gbs",
  },
  {
    id: "cp", name: "Cerebral Palsy", ar: "الشلل الدماغي", cat: "pediatric",
    summary: "Non-progressive motor disorder; GMFCS classification; stretching, strengthening, gait training, orthoses, family-centered goals.",
    keywords: k([["cerebral palsy", 10], ["شلل دماغي", 10], ["اطفال", 3], ["gmfcs", 7], ["spastic diplegia", 7]]),
    assessmentIds: ["gmfcs", "berg"], protocolId: "cp",
  },
  {
    id: "fracture-rehab", name: "Post-Fracture / Post-ORIF Rehab", ar: "تأهيل ما بعد الكسور والتثبيت", cat: "ortho",
    summary: "Protect fixation, respect weight-bearing status, restore ROM/strength progressively based on bone healing timeline.",
    keywords: k([["fracture", 9], ["كسر", 9], ["orif", 8], ["plate", 4], ["screw", 3], ["جبيرة", 4], ["cast", 4], ["تثبيت", 4]]),
    assessmentIds: ["thomas"], protocolId: "fracture",
  },
  {
    id: "scoliosis", name: "Scoliosis", ar: "الجنف (انحناء العمود الفقري)", cat: "ortho",
    summary: "Lateral spinal curvature with rotation — adolescent idiopathic most common; screen with Adam's forward bend & Cobb angle; Schroth-based exercises + bracing for progression; adult degenerative form treated with stabilization & graded activity.",
    keywords: k([["scoliosis", 10], ["جنف", 10], ["سكوليوز", 9], ["انحناء العمود", 7], ["انحراف العمود", 6], ["cobb", 6], ["اعوجاج الظهر", 7], ["ميلان الظهر", 6]]),
    redFlags: ["Rapid progression or night pain in adolescents → screen tumor/infection", "Neurological signs → MRI before any manual work"],
    assessmentIds: ["adams"], protocolId: "scoliosis",
    prognosis: "Curves <25° monitored; 25-45° bracing + specific exercises; >45-50° surgical consult. Exercise improves function at every degree.",
  },
  {
    id: "kyphosis", name: "Hyperkyphosis", ar: "التحدب (زيادة التقوس الصدري)", cat: "ortho",
    summary: "Excessive thoracic curvature: postural (corrects actively) vs structural (Scheuermann's); extension mobility + postural strength; screen osteoporosis & fractures in elderly kyphosis.",
    keywords: k([["kyphosis", 10], ["تحدب", 10], ["كيفوز", 9], ["كيبوز", 8], ["scheuermann", 8], ["شويرمان", 8], ["انحناء الظهر", 6], ["حدبة", 7], ["الظهر المقوس", 6]]),
    redFlags: ["Sudden kyphosis in elderly → vertebral compression fracture until proven otherwise"],
    assessmentIds: [], protocolId: "kyphosis",
  },
  {
    id: "carpal-tunnel", name: "Carpal Tunnel Syndrome", ar: "متلازمة النفق الرسغي", cat: "ortho",
    summary: "Median nerve compression at the wrist: nocturnal tingling in thumb/index/middle; Phalen + Tinel + ULTT1; night splint + nerve glides + load modification; thenar wasting or constant numbness → electrodiagnostics & surgical referral.",
    keywords: k([["carpal tunnel", 10], ["نفق رسغي", 10], ["النفق الرسغي", 10], ["متلازمة النفق", 9], ["تنميل الاصابع", 7], ["تنميل الايد", 7], ["تنميل اليد", 7], ["خدر الاصابع", 6], ["العصب الاوسط", 6], ["رسغ اليد", 4]]),
    redFlags: ["Thenar muscle wasting or constant numbness → electrodiagnostics + surgical referral"],
    assessmentIds: ["phalen", "ultt1"], protocolId: "carpal-tunnel",
  },
  {
    id: "whiplash", name: "Whiplash-Associated Disorder", ar: "إصابة التسارع العنقية (الويبلاتش)", cat: "ortho",
    summary: "Acceleration-deceleration neck injury (typically MVC); early active mobility beats collar rest; education + graded ROM + strength; persistent cases need psychologically-informed care.",
    keywords: k([["whiplash", 10], ["ويبلاتش", 9], ["اصابة تسارع", 7], ["حادثة سيارة", 8], ["حادث سيارة", 8], ["تصادم سيارة", 7], ["صدمة الرقبة", 6], ["حادث مرور", 6]]),
    redFlags: ["Apply Canadian C-Spine Rule first — fracture signs demand imaging before any therapy"],
    assessmentIds: [], protocolId: "whiplash",
  },
  {
    id: "torticollis", name: "Acute Torticollis", ar: "الصعر (تيبس الرقبة الحاد)", cat: "ortho",
    summary: "Acute painful neck rotation/tilt from muscle spasm or facet lock; gentle mobility + heat + graded ROM; resolves in days-weeks; atypical features (fever, trauma, neuro) need medical screen.",
    keywords: k([["torticollis", 10], ["صعر", 10], ["رقبة ملتوية", 8], ["رقبته ملتوية", 7], ["مش قادر يلتفت", 7], ["شد في الرقبة", 6], ["تيبس الرقبة المفاجئ", 6], ["نام غلط", 5]]),
    assessmentIds: [], protocolId: "torticollis",
  },
  {
    id: "rheumatoid", name: "Rheumatoid Arthritis", ar: "التهاب المفاصل الروماتويدي", cat: "medical",
    summary: "Autoimmune inflammatory arthritis: symmetric small-joint synovitis, morning stiffness >45 min, flares; protect inflamed joints, gentle ROM in flares, graded strength/aerobic in remission; screen cervical instability.",
    keywords: k([["rheumatoid", 10], ["روماتويد", 10], ["راوماتويد", 9], ["التهاب مفاصل روماتويدي", 10], ["روماتيزم", 6], ["ra", 4], ["synovitis", 5], ["dmard", 6]]),
    redFlags: ["Long-standing RA + neck pain/neuro signs → atlantoaxial instability screen before any cervical handling"],
    assessmentIds: ["berg", "tug"], protocolId: "rheumatoid", prognosis: "DMARDs control disease; PT maintains function & protects joints — aerobic exercise reduces fatigue significantly.",
  },
  {
    id: "bells-palsy", name: "Bell's Palsy", ar: "شلل بيل (العصب السابع)", cat: "neuro",
    summary: "Acute peripheral facial nerve palsy (forehead included); protect the eye early, facial re-education exercises; corticosteroids within 72h improve outcomes.",
    keywords: k([["bell", 9], ["بيل", 9], ["facial palsy", 10], ["شلل الوجه", 10], ["العصب السابع", 8], ["عصب الوجه", 8], ["facial nerve", 7], ["تدلي الفم", 6], ["وجه مائل", 6]]),
    redFlags: ["Forehead-sparing facial weakness → central (stroke) until proven otherwise", "Vesicles in ear + facial palsy (Ramsay Hunt) → antivirals urgent"],
    assessmentIds: [], protocolId: "bells-palsy", prognosis: "85% recover substantially within 3 months; early eye protection prevents corneal damage.",
  },
  {
    id: "pfps", name: "Patellofemoral Pain Syndrome", ar: "متلازمة الألم الرضفي الفخذي", cat: "sport",
    summary: "Anterior knee pain with loading (stairs, squatting, sitting); hip + knee strengthening, taping and load modification; the most common anterior knee pain in young adults.",
    keywords: k([["patellofemoral", 10], ["رضفي", 9], ["pfps", 9], ["anterior knee pain", 8], ["ألم أمام الركبة", 9], ["علامة السينما", 6], ["movie sign", 5], ["chondromalacia", 6], ["لين الغضروف", 7]]),
    assessmentIds: ["patellar-apprehension", "trendelenburg"], protocolId: "pfps",
  },
  {
    id: "hip-oa", name: "Hip Osteoarthritis", ar: "خشونة مفصل الفخذ", cat: "ortho",
    summary: "Groin pain radiating to knee, morning stiffness <30 min, loss of internal rotation first; strength + aerobic program, prehab before THA when end-stage.",
    keywords: k([["hip oa", 10], ["خشونة الفخذ", 10], ["hip osteoarthritis", 9], ["خشونة الورك", 9], ["خشونه في مفصل الفخذ", 11], ["خشونة في الورك", 10], ["مفصل الفخذ", 8], ["groin pain", 7], ["ألم الأربية", 8], ["hip joint", 6]]),
    assessmentIds: ["faber", "trendelenburg", "tug"], protocolId: "hip-oa",
  },
  {
    id: "fibromyalgia", name: "Fibromyalgia", ar: "الألم الليفي العضلي", cat: "medical",
    summary: "Central sensitization syndrome: widespread pain >3 months, fatigue, unrefreshing sleep; graded aerobic exercise is the strongest evidence-based treatment.",
    keywords: k([["fibromyalgia", 10], ["فيبروميالجيا", 10], ["ألم منتشر", 7], ["widespread pain", 8], ["الليفي العضلي", 9]]),
    assessmentIds: ["borg"], protocolId: "fibromyalgia",
  },
  {
    id: "shin-splints", name: "Medial Tibial Stress Syndrome", ar: "متلازمة إجهاد الظنبوب (شن سبلنتس)", cat: "sport",
    summary: "Diffuse medial tibial border pain in runners/recruits from load errors; correct training errors, calf & foot strengthening; focal pain → rule out stress fracture.",
    keywords: k([["shin splint", 10], ["شن سبلنتس", 10], ["medial tibial", 8], ["ظنبوب", 5], ["ألم الساق مع الجري", 7], ["stress reaction", 5]]),
    redFlags: ["Focal pinpoint tibial pain persisting at rest → stress fracture screen (MRI)"],
    assessmentIds: [], protocolId: "shin-splints",
  },
  {
    id: "plantar-fasciitis", name: "Plantar Fasciopathy", ar: "التهاب اللفافة الأخمصية", cat: "sport",
    summary: "First-step heel pain; Rathleff high-load protocol, calf + foot intrinsic strengthening, taping, load management.",
    keywords: k([["plantar", 10], ["fasciitis", 9], ["لفافة", 7], ["اخمصية", 7], ["first step pain", 6], ["heel", 3], ["كعب", 3]]),
    assessmentIds: [], protocolId: "plantar",
  },
];

export function conditionById(id: string): Condition | undefined {
  return CONDITIONS.find((c) => c.id === id);
}

export function normalizeAr(text: string): string {
  return text
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    // strip attached Arabic definite article so "الكتف المتجمد" matches "كتف متجمد"
    .replace(/(^|\s)ال/g, "$1");
}

/** Score every condition against a free-text case description. */
export function scoreConditions(text: string): Array<{ condition: Condition; score: number; matched: string[] }> {
  const norm = normalizeAr(text.toLowerCase());
  const results = CONDITIONS.map((c) => {
    let score = 0;
    const matched: string[] = [];
    for (const [kw, w] of Object.entries(c.keywords)) {
      const nkw = normalizeAr(kw.toLowerCase());
      if (nkw.length >= 2 && norm.includes(nkw)) {
        score += w;
        matched.push(kw);
      }
    }
    return { condition: c, score, matched };
  });
  return results.filter((r) => r.score > 0).sort((a, b) => b.score - a.score);
}
