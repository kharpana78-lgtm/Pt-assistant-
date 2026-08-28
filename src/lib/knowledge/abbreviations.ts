/**
 * KNOWLEDGE LAYER — medical & physiotherapy abbreviation intelligence.
 * The assistant expands every common shorthand (English or Arabic letters)
 * before reasoning, so "ACL", "CVA", "TKR" or "الاربعة" are all understood.
 */

export interface Abbreviation {
  key: string;
  full: string;
  ar: string;
  cat: "ortho" | "neuro" | "sport" | "medical" | "modality" | "assessment" | "pharma";
  /** Optional deep bilingual explanation. */
  explain?: string;
}

const raw: Array<[string, string, string, Abbreviation["cat"]]> = [
  // Knee / lower limb
  ["ACL", "Anterior Cruciate Ligament", "الرباط الصليبي الأمامي", "sport"],
  ["PCL", "Posterior Cruciate Ligament", "الرباط الصليبي الخلفي", "sport"],
  ["MCL", "Medial Collateral Ligament", "الرباط الجانبي الإنسي", "sport"],
  ["LCL", "Lateral Collateral Ligament", "الرباط الجانبي الوحشي", "sport"],
  ["ITB", "Iliotibial Band", "الشريط الحرقفي الظنبوبي", "sport"],
  ["TKR", "Total Knee Replacement", "تغيير مفصل الركبة الكلي", "ortho"],
  ["TKA", "Total Knee Arthroplasty", "رأب مفصل الركبة الكلي", "ortho"],
  ["UKA", "Unicompartmental Knee Arthroplasty", "رأب نصف مفصل الركبة", "ortho"],
  ["OCD", "Osteochondritis Dissecans", "التهاب العظم والغضروف المفصلي", "ortho"],
  ["PFPS", "Patellofemoral Pain Syndrome", "متلازمة الألم الرضفي الفخذي", "sport"],
  ["OA", "Osteoarthritis", "خشونة / التهاب المفاصل التنكسي", "ortho"],
  ["RA", "Rheumatoid Arthritis", "التهاب المفاصل الروماتويدي", "ortho"],
  // Hip & spine
  ["THR", "Total Hip Replacement", "تغيير مفصل الفخذ الكلي", "ortho"],
  ["THA", "Total Hip Arthroplasty", "رأب مفصل الفخذ الكلي", "ortho"],
  ["NOF", "Neck of Femur (fracture)", "كسر عنق عظمة الفخذ", "ortho"],
  ["DDH", "Developmental Dysplasia of the Hip", "خلل التنسج الوركي التطوري", "ortho"],
  ["LBP", "Low Back Pain", "ألم أسفل الظهر", "ortho"],
  ["IVD", "Intervertebral Disc", "القرص بين الفقرات (الانزلاق الغضروفي)", "ortho"],
  ["LDH", "Lumbar Disc Herniation", "انزلاق غضروفي قطني", "ortho"],
  ["CDH", "Cervical Disc Herniation", "انزلاق غضروفي عنقي", "ortho"],
  ["CES", "Cauda Equina Syndrome", "متلازمة ذيل الفرس", "neuro"],
  ["SCI", "Spinal Cord Injury", "إصابة الحبل الشوكي", "neuro"],
  ["ASIA", "American Spinal Injury Association (impairment scale)", "مقياس جمعية إصابات الحبل الشوكي", "neuro"],
  // Shoulder / upper limb
  ["RC", "Rotator Cuff", "الكمة المدورة", "ortho"],
  ["RCT", "Rotator Cuff Tear", "قطع الكمة المدورة", "ortho"],
  ["SLAP", "Superior Labrum Anterior to Posterior (lesion)", "إصابة الشفا العلوية", "sport"],
  ["TOS", "Thoracic Outlet Syndrome", "متلازمة مخرج الصدر", "ortho"],
  ["TE", "Tennis Elbow (Lateral Epicondylitis)", "مرفق التنس", "sport"],
  ["GE", "Golfer's Elbow (Medial Epicondylitis)", "مرفق الجولف", "sport"],
  ["CTS", "Carpal Tunnel Syndrome", "متلازمة النفق الرسغي", "ortho"],
  ["TFCC", "Triangular Fibrocartilage Complex", "الغضروف الليفي الثلاثي بالرسغ", "sport"],
  ["FOOSH", "Fall On OutStretched Hand", "السقوط على اليد الممدودة", "ortho"],
  ["ORIF", "Open Reduction Internal Fixation", "التثبيت الجراحي للكسور", "ortho"],
  // Neuro
  ["CVA", "Cerebrovascular Accident (Stroke)", "الجلطة / السكتة الدماغية", "neuro"],
  ["TIA", "Transient Ischemic Attack", "النوبة الإقفارية العابرة", "neuro"],
  ["HMI", "Hemiplegia", "الشلل النصفي", "neuro"],
  ["CP", "Cerebral Palsy", "الشلل الدماغي", "neuro"],
  ["MS", "Multiple Sclerosis", "التصلب المتعدد", "neuro"],
  ["PD", "Parkinson's Disease", "مرض الشلل الرعاش", "neuro"],
  ["GBS", "Guillain-Barré Syndrome", "متلازمة جيلان باريه", "neuro"],
  ["ALS", "Amyotrophic Lateral Sclerosis", "التصلب الجانبي الضموري", "neuro"],
  ["TBI", "Traumatic Brain Injury", "إصابة الدماغ الرضية", "neuro"],
  ["GCS", "Glasgow Coma Scale", "مقياس جلاسكو للغيبوبة", "neuro"],
  ["UMN", "Upper Motor Neuron", "العصبون الحركي العلوي", "neuro"],
  ["LMN", "Lower Motor Neuron", "العصبون الحركي السفلي", "neuro"],
  ["BPPV", "Benign Paroxysmal Positional Vertigo", "الدوار الموضعي الانتيابي الحميد", "neuro"],
  ["VE", "Vestibular Rehabilitation", "تأهيل الجهاز الدهليزي", "neuro"],
  // Muscle / grading
  ["ROM", "Range of Motion", "مدى الحركة", "assessment"],
  ["AROM", "Active Range of Motion", "مدى الحركة النشط", "assessment"],
  ["PROM", "Passive Range of Motion", "مدى الحركة السلبي", "assessment"],
  ["MMT", "Manual Muscle Testing", "الاختبار اليدوي للعضلات", "assessment"],
  ["GONI", "Goniometry", "قياس الزوايا المفصلية", "assessment"],
  ["MAS", "Modified Ashworth Scale (spasticity)", "مقياس أشورث المعدل للتشنج", "assessment"],
  ["NRS", "Numeric Rating Scale (pain)", "المقياس الرقمي للألم", "assessment"],
  ["VAS", "Visual Analogue Scale", "المقياس البصري التناظري", "assessment"],
  ["LEFS", "Lower Extremity Functional Scale", "مقياس وظيفة الطرف السفلي", "assessment"],
  ["DASH", "Disabilities of Arm, Shoulder and Hand", "مقياس إعاقة الذراع والكتف واليد", "assessment"],
  ["NDI", "Neck Disability Index", "مؤشر إعاقة الرقبة", "assessment"],
  ["ODI", "Oswestry Disability Index", "مؤشر أوزويستري لإعاقة الظهر", "assessment"],
  ["FIM", "Functional Independence Measure", "مقياس الاستقلال الوظيفي", "assessment"],
  ["BI", "Barthel Index", "مؤشر بارتيل", "assessment"],
  ["TUG", "Timed Up and Go test", "اختبار قمْ وامشِ متزامناً", "assessment"],
  ["BBS", "Berg Balance Scale", "مقياس بيرج للتوازن", "assessment"],
  ["UPDRS", "Unified Parkinson's Disease Rating Scale", "المقياس الموحد لمرض باركنسون", "assessment"],
  ["EDSS", "Expanded Disability Status Scale (MS)", "مقياس الإعاقة الموسع للتصلب المتعدد", "assessment"],
  // Modalities
  ["TENS", "Transcutaneous Electrical Nerve Stimulation", "التحفيز الكهربائي عبر الجلد", "modality"],
  ["IFC", "Interferential Current", "التيار التداخلي", "modality"],
  ["US", "Therapeutic Ultrasound", "الموجات فوق الصوتية العلاجية", "modality"],
  ["SWT", "Shock Wave Therapy", "العلاج بالموجات التصادمية", "modality"],
  ["LLLT", "Low Level Laser Therapy", "الليزر منخفض الشدة", "modality"],
  ["EMS", "Electrical Muscle Stimulation", "التحفيز الكهربائي للعضلات", "modality"],
  ["NMES", "Neuromuscular Electrical Stimulation", "التحفيز الكهربائي العصبي العضلي", "modality"],
  ["FES", "Functional Electrical Stimulation", "التحفيز الكهربائي الوظيفي", "modality"],
  ["CPM", "Continuous Passive Motion", "الحركة السلبية المستمرة", "modality"],
  ["BW", "Body Weight", "وزن الجسم", "medical"],
  ["NWB", "Non Weight Bearing", "عدم تحمل الوزن", "ortho"],
  ["PWB", "Partial Weight Bearing", "تحمل جزئي للوزن", "ortho"],
  ["WBAT", "Weight Bearing As Tolerated", "تحمل الوزن حسب الاحتمال", "ortho"],
  ["FWB", "Full Weight Bearing", "تحمل كامل للوزن", "ortho"],
  ["AFO", "Ankle Foot Orthosis", "جبيرة القدم والكاحل", "ortho"],
  ["ADL", "Activities of Daily Living", "أنشطة الحياة اليومية", "medical"],
  ["ICF", "International Classification of Functioning", "التصنيف الدولي للأداء والإعاقة", "medical"],
  ["MET", "Muscle Energy Technique", "تقنية طاقة العضلات", "modality"],
  ["MWM", "Mobilization With Movement (Mulligan)", "التحريك مع الحركة (موليجان)", "modality"],
  ["SNAG", "Sustained Natural Apophyseal Glides", "انزلاقات المفاصل الوجهية المستمرة", "modality"],
  ["PNF", "Proprioceptive Neuromuscular Facilitation", "التسهيل العصبي العضلي المستقبل", "modality"],
  ["KINESIO", "Kinesiology Taping", "التثبيت بشريط الحركة", "modality"],
  ["SOAP", "Subjective, Objective, Assessment, Plan", "صيغة التوثيق السريري", "assessment"],
  // Medical / pharma
  ["NSAID", "Non-Steroidal Anti-Inflammatory Drug", "مضادات الالتهاب غير الستيرويدية", "pharma"],
  ["DMARD", "Disease-Modifying Antirheumatic Drug", "الأدوية المعدلة لأمراض الروماتيزم", "pharma"],
  ["LD", "Levodopa", "ليفودوبا (علاج باركنسون)", "pharma"],
  ["HTN", "Hypertension", "ارتفاع ضغط الدم", "medical"],
  ["DM", "Diabetes Mellitus", "السكري", "medical"],
  ["COPD", "Chronic Obstructive Pulmonary Disease", "الانسداد الرئوي المزمن", "medical"],
  ["DVT", "Deep Vein Thrombosis", "الجلطة الوريدية العميقة", "medical"],
  ["MI", "Myocardial Infarction", "الجلطة القلبية", "medical"],
  ["BMI", "Body Mass Index", "مؤشر كتلة الجسم", "medical"],
  ["BMR", "Basal Metabolic Rate", "معدل الأيض الأساسي", "medical"],
  ["TDEE", "Total Daily Energy Expenditure", "إجمالي استهلاك الطاقة اليومي", "medical"],
  ["HR", "Heart Rate", "معدل ضربات القلب", "medical"],
  ["BP", "Blood Pressure", "ضغط الدم", "medical"],
  ["SpO2", "Oxygen Saturation", "تشبع الأكسجين", "medical"],
];

import { EXTRA_ABBREVIATIONS } from "@/lib/knowledge/deep";

export const ABBREVIATIONS: Abbreviation[] = [
  ...raw.map(([key, full, ar, cat]) => ({ key, full, ar, cat })),
  ...EXTRA_ABBREVIATIONS,
];

const lookup = new Map<string, Abbreviation>();
for (const a of ABBREVIATIONS) lookup.set(a.key.toUpperCase(), a);

/** Arabic slang shortcuts doctors type quickly. */
const AR_SLANG: Record<string, string> = {
  "الاربعة": "ACL",
  "الاربعة الصليبي": "ACL",
  "الصليبي": "ACL",
  "الغضروف": "IVD",
  "غضروف الركبة": "meniscus",
  "الانزلاق": "IVD",
  "الشلل النصفي": "CVA",
  "الرعاش": "PD",
  "باركنسون": "PD",
  "الخشونة": "OA",
  "الماء على الركبة": "Knee effusion",
  "عصب مقروص": "radiculopathy",
  "قرصة عصب": "radiculopathy",
  "العصب اللي بينرفز": "radiculopathy",
  "تنميل": "paresthesia",
  "كتفه اتخلع": "shoulder dislocation",
  "الكتف واقع": "shoulder subluxation",
  "مش قادر يمشي": "gait impairment",
  "رجله بتخونه": "giving way",
  "ضهره بيوجعه": "low back pain",
  "دوخه": "vertigo",
  "دوار": "vertigo",
};

export function expandAbbreviation(term: string): Abbreviation | null {
  const t = term.trim().toUpperCase();
  if (lookup.has(t)) return lookup.get(t)!;
  return null;
}

export function expandArabicSlang(text: string): string {
  let out = text;
  for (const [k, v] of Object.entries(AR_SLANG)) {
    if (out.includes(k)) out = out.split(k).join(`${k} (${v})`);
  }
  return out;
}

export function findAbbreviationsIn(text: string): Abbreviation[] {
  const found: Abbreviation[] = [];
  for (const a of ABBREVIATIONS) {
    const re = new RegExp(`(^|[^A-Za-z])${a.key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^A-Za-z])`, "i");
    if (a.key.length >= 2 && re.test(text)) found.push(a);
  }
  return found.slice(0, 12);
}
