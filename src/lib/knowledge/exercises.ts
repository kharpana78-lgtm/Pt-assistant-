/**
 * KNOWLEDGE LAYER — the specific exercise library.
 * Every exercise carries HOW to perform it, the DOSAGE, WHY it fits, and a
 * video link. Condition programs chain exercises by phase — no generic advice.
 */

export interface Exercise {
  id: string;
  name: string;
  ar: string;
  how: string;
  dose: string;
  why: string;
  video: string;
  region?: string;
}

const yt = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

const E = (id: string, name: string, ar: string, how: string, dose: string, why: string, q: string): Exercise => ({
  id, name, ar, how, dose, why, video: yt(q),
});

export const EXERCISES: Record<string, Exercise> = {
  quadsets: E("quadsets", "Quad Sets", "انقباض الرباعية الثابت", "اقعد والرجل ممدودة، اضغط باطن الركبة للسرير وشد صابونة الركبة لأعلى، اثبت.", "3×10 ثبات، يومياً", "بيوقظ الرباعية بعد الإصابة (التثبيط المفصلي) من غير حمل على المفصل.", "quad sets exercise knee"),
  slr: E("slr", "Straight Leg Raise", "رفع الساق المستقيمة", "الرجل ممدودة تماماً، ارفعها لارتفاع الركبة التانية ببطء وانزل ببطء.", "3×10 يومياً", "تقوية الرباعية بدون حمل على الركبة — أساسي بعد إصابات الركبة.", "straight leg raise"),
  heelslides: E("heelslides", "Heel Slides", "انزلاق الكعب", "على الظهر، اسحب كعبك ناحيتك بثني الركبة لأقصى مدى مريح وارجع.", "3×10", "استعادة ثني الركبة تدريجياً بعد الإصابة أو الجراحة.", "heel slides knee"),
  minisquat: E("minisquat", "Mini Squat", "قرفصاء جزئية", "امسك مسند، انزل لثني 30-60 درجة والركبة فوق القدم، واطلع.", "3×12", "تحميل مغلق آمن يبني قوة الرباعية والألوية مع حماية المفصل.", "mini squat physiotherapy"),
  stepup: E("stepup", "Step-Ups", "الصعود على درجة", "اصعد على درجة 15-20 سم بالرجل المصابة، تحكم في النزول ببطء.", "3×10 لكل رجل", "بناء قوة وظيفية للسلالم مع تحكم عصبي عضلي.", "step up exercise rehab"),
  bridge: E("bridge", "Glute Bridge", "جسر الألوية", "على الظهر والركب مثنية، ارفع حوضك لخط مستقيم واضغط الألوية.", "3×12", "تقوية الألوية والباسطة — أساس الظهر والحوض والمشي.", "glute bridge"),
  sidebridge: E("sidebridge", "Side Bridge", "الجسر الجانبي", "على الجنب، ارفع الحوض على المرفق والركبتين (أو القدم للتقدم).", "3×15-20 ثانية", "تثبيت جانبي للجذع — من تمارين ماكجيل الثلاثة للظهر.", "side plank mcgill"),
  birddog: E("birddog", "Bird Dog", "طائر الكلب", "على اليدين والركبتين، مد ذراع وساق معاً بثبات بدون ميل للحوض.", "3×8 لكل جهة", "تحكم جذري معاكس للدوران — ماكجيل للظهر.", "bird dog exercise"),
  mcgillcurlup: E("mcgillcurlup", "McGill Curl-Up", "قيام ماكجيل", "على الظهر، يد تحت القطن، ارفع الرأس والكتفين سنتيمترات قليلة.", "3×8 ثبات 10 ثواني", "تقوية البطن بدون ضغط على الأقراص — ماكجيل.", "mcgill curl up"),
  pressup: E("pressup", "Prone Press-Up", "مد ماكنزي", "على البطن، ارفع كتفيك بالذراعين والحوض ثابت (مثل الكوبرا اللطيفة).", "10 تكرارات كل 2-3 ساعات", "تمرين ماكنزي الاتجاهي — بيمركز ألم الساق للظهر في الانزلاق.", "mckenzie press up"),
  proneonbows: E("proneonbows", "Prone on Elbows", "الارتكاز على المرفقين", "على البطن، ارتكز على مرفقيك وارتخِ دقيقة.", "3×1 دقيقة", "مد لطيف يعكس وضعيات الجلوس ويفتح الأمام.", "prone on elbows"),
  cathamel: E("cathamel", "Cat-Camel", "القطة والجمل", "على اليدين والركبتين، قوّس الظهر لأعلى ثم لأسفل ببطء.", "2×10", "حركة فقرية لطيفة بدون حمل — تسخين العمود.", "cat camel exercise"),
  chintuck: E("chintuck", "Chin Tuck", "سحب الذقن", "اجلس طويلاً، اسحب ذقنك للخلف (كأنك تعمل ذقناً مزدوجة) بدون ميلان.", "3×10 ثبات 5 ثواني", "تفعيل المثبتات العنقية العميقة — أساس علاج الرقبة الوضعي.", "chin tuck exercise"),
  dnc: E("dnc", "Deep Neck Flexor Curl", "ثني المثبتات العنقية", "على الظهر، اسحب الذقن ثم ارفع الرأس سنتيمترات عن السرير.", "3×10", "تقوية المثبتات العنقية الأمامية للرقبة المزمنة.", "craniocervical flexion exercise"),
  thoracicext: E("thoracicext", "Thoracic Extension over Roll", "مد صدري على الأسطوانة", "الظهر على فوم رول، ادعم رأسك ومد جذعك للخلف فوق الرول.", "2×8 على 3 مستويات", "استعادة المد الصدري المفقود من الجلوس — عكس التحدب.", "thoracic extension foam roller"),
  doorwaypec: E("doorwaypec", "Doorway Pec Stretch", "إطالة الصدر في الباب", "ساعدك على إطار الباب، خطوة للأمام حتى تشعر بإطالة الصدر.", "3×30 ثانية", "تقصير الصدر يجر الكتفين للأمام — الإطالة تفتح الوضع.", "doorway pec stretch"),
  scapsqueeze: E("scapsqueeze", "Scapular Squeeze", "عصر لوحي الكتف", "اضغط لوحي كتفك للخلف وللأسفل بدون رفع الكتفين.", "3×12", "تثبيت لوح الكتف — أساس أي برنامج كتف.", "scapular squeeze exercise"),
  bander: E("bander", "Band External Rotation", "دوران خارجي بالشرائط", "مرفقك لجسمك 90 درجة، اسحب الشريط للخارج بدون رفع المرفق.", "3×15", "تقوية تحت الشوكة — أهم عضلة في الكفة المدورة.", "band external rotation shoulder"),
  wallwalk: E("wallwalk", "Wall Walk", "مشي الأصابع على الحيطة", "واجه الحيطة وامشِ بأصابعك لأعلى قدر الإمكان ثم انزل.", "3×5", "استعادة مدى الكتف تدريجياً في التجمد بدون عنف.", "wall walk shoulder"),
  pendulum: E("pendulum", "Pendulum", "البندول", "انحنِ للأمام واترك ذراعك تتأرجح بحرية في دوائر صغيرة.", "2×30 ثانية", "حركة لطيفة تحافظ على المدى في المرحلة المؤلمة للكتف.", "pendulum shoulder exercise"),
  proneYTW: E("proneYTW", "Prone Y-T-W Raises", "رفع واي تي دبليو", "على بطنك على حافة السرير، ارفع ذراعيك بأشكال Y ثم T ثم W.", "3×6 لكل شكل", "تقوية شاملة للوح والكفة الخلفية.", "prone YTW exercise"),
  wallec: E("wristecc", "Wrist Extensor Eccentric", "بسط الرسغ اللامركزي", "ساعد رفع الوزن بيدك التانية، ثم انزل الوزن ببطء 3 ثواني برسغك فقط.", "3×15 يومياً", "بروتوكول مرفق التنس — التحميل اللامركزي يبني الوتر.", "eccentric wrist extension tennis elbow"),
  nerveglidemedian: E("nerveglidemedian", "Median Nerve Glide", "انزلاق العصب الأوسط", "مد ذراعك جانباً والرسغ للخلف، أمل رأسك بعيداً ثم قريباً بالتبادل.", "10 تكرارات لطيفة", "انزلاقات عصبية للنفق الرسغي — تفك الالتصاقات بدون شد.", "median nerve glide"),
  sciaticglide: E("sciaticglide", "Sciatic Nerve Glide", "انزلاق العصب الوركي", "على الظهر، ارفع فخذك 90 درجة ثم مد الركبة وارجعها بالتبادل مع القدم.", "10 تكرارات لطيفة", "انزلاقات للعرق — تحرك العصب بدون استثارة.", "sciatic nerve flossing"),
  tendonhug: E("tendonhug", "Tendon Glides", "انزلاقات الأوتار", "من القبضة الكاملة للمسطحة لأشكال الخطاف المتتالية.", "3×10", "تحريك أوتار اليد بعد الإصابات والجبائر.", "tendon gliding exercises hand"),
  gripputy: E("gripputy", "Grip Putty", "قبضة المعجون", "اعصر معجون العلاج بأصابعك بأشكال مختلفة.", "3×2 دقيقة", "بناء قوة القبض الدقيقة بعد إصابات اليد والنفق الرسغي.", "hand putty grip exercise"),
  alph: E("alph", "Ankle Alphabet", "أبجدية الكاحل", "ارسم حروف الأبجدية بطرف قدمك في الهواء.", "2×الأبجدية", "استعادة كل اتجاهات الكاحل بعد الالتواء بدون حمل.", "ankle alphabet exercise"),
  singlelegbalance: E("singlelegbalance", "Single Leg Balance", "التوازن على ساق", "قف على الرجل المصابة، تقدم: عين مغلقة ثم سطح طري.", "3×30-45 ثانية", "إعادة بناء الإدراك الحسي — العلاج الحقيقي لمنع تكرار الالتواء.", "single leg balance rehab"),
  band4way: E("band4way", "4-Way Ankle Bands", "مقاومة الكاحل الرباعية", "شرائط مقاومة: ثني أخمصي، ظهري، للداخل، للخارج.", "3×15 لكل اتجاه", "تقوية شاملة حول الكاحل بعد الالتواء.", "4 way ankle exercise band"),
  calfraise: E("calfraise", "Calf Raises", "رفع الكعب", "على حافة درجة، اصعد على أصابعك 3 ثوانٍ وانزل 3 ثوانٍ.", "3×15 ثنائي ثم أحادي", "بناء السمانة — أساس أكيلس والمشي.", "calf raises"),
  alfredson: E("alfredson", "Alfredson Heel Drops", "نزلات ألفريدسون", "على حافة درجة بالرجل المصابة فقط، انزل بكعبك تحت المستوى ببطء.", "3×15 مرتين يومياً 12 أسبوعاً", "بروتوكول أكيلس الشهير — التحميل اللامركزي يشفي الوتر.", "alfredson eccentric heel drop"),
  towelscrunch: E("towelscrunch", "Towel Scrunches", "تجعيد المنشفة", "اجمع منشفة بأصابع قدمك وأنت قاعد.", "3×2 دقيقة", "تقوية عضلات القدم الجوهرية — مساندة اللفافة الأخمصية.", "towel scrunches foot"),
  rathleff: E("rathleff", "Rathleff Heel Raises", "رفع راثليف", "منشفة تحت الأصابع، ارفع كعبك 3 ثوانٍ فوق وثبت 2 وانزل 3.", "3×12 ثم تزويد حمل بحقيبة", "بروتوكول اللفافة الأخمصية عالي الحمل — أحدث دليل.", "rathleff protocol plantar fasciitis"),
  stsit: E("stsit", "Sit-to-Stand", "قيام وجلوس", "من كرسي، قم واجلس ببطء مع التحكم بدون استخدام اليدين قدر الإمكان.", "3×10", "أهم تمرين وظيفي للمسنين وللركبة والورك.", "sit to stand exercise"),
  march: E("march", "High-Step Marching", "المشي بخطوات عالية", "امشِ في المكان رافعاً ركبتيك بشكل مبالغ مع مرجحة الذراعين.", "3×1 دقيقة", "تمرين سعة كبيرة لباركنسون — يعكس صغر الخطوات.", "high stepping march parkinsons"),
  tandemwalk: E("tandemwalk", "Heel-to-Toe Walk", "المشي المتلاصق", "امشِ بكعب قدم أمام أصابع الأخرى على خط مستقيم.", "3×10 خطوات", "تدريب توازن ديناميكي — وقاية السقوط.", "tandem walking balance"),
  facials: E("facials", "Facial Retraining", "إعادة تدريب الوجه", "أمام المرآة: رفع حاجب، إقفال عين، ابتسامة نصفية بالتساوي ببطء.", "3×5 لكل حركة", "حركات انتقائية دقيقة لشلل بيل بدون إجبار.", "facial exercises bells palsy"),
  diaphragmatic: E("diaphragmatic", "Diaphragmatic Breathing", "التنفس الحجابي", "يد على بطنك، استنشق فتمتلئ البطن، ازفر ببطء ضعف المدة.", "5 دقائق مرتين يومياً", "أساس كل تأهيل رئضي ويهدئ الجهاز العصبي.", "diaphragmatic breathing exercise"),
  clams: E("clams", "Clamshells", "الصدفة", "على الجنب والركبتين مثنية، افتح الركبة العليا بدون ميل الحوض.", "3×15", "تقوية الألوية الوسطى — مفتاح الركبة والحوض.", "clamshell exercise"),
  hipabd: E("hipabd", "Side-Lying Hip Abduction", "إبعاد الورك الجانبي", "على الجنب، ارفع الرجل العليا مستقيمة بدون ميل للجذع.", "3×12", "تقوية المبعدات للألم الجانبي للورك وخشونة الورك.", "side lying hip abduction"),
  hipflexorstretch: E("hipflexorstretch", "Half-Kneeling Hip Flexor Stretch", "إطالة قابضة الورك", "ركبة أمام وركعة خلف، ادفع الحوض للأمام بدون تقوس الظهر.", "3×30 ثانية", "قصر القابضة يجهد الظهر والركبة — الإطالة تحررهما.", "hip flexor stretch half kneeling"),
  hamecc: E("hamecc", "Nordic Hamstring Curl", "الشمالية للخلفية", "ثبت كاحليك وامل جذعك للأمام ببطء مقاوماً بالساقين.", "3×5-8", "أقوى دليل للوقاية من شد الخلفية — تقللها 50%.", "nordic hamstring curl"),
  tbandwalk: E("tbandwalk", "Lateral Band Walks", "مشية الشريط الجانبية", "شريط فوق الركبتين، خطوات جانبية بركبتين نصف مثنية.", "3×10 خطوات لكل جهة", "تفعيل الألوية الوسطى الديناميكي — وقاية ركبة ورياضة.", "lateral band walk"),
  wallangel: E("wallangel", "Wall Angels", "ملائكة الحيطة", "ظهرك للحيطة، انزلق بذراعيك لأعلى وأسفل مع التلامس.", "3×8", "حركة كتف ووضعية للتحدب والتيبس العلوي.", "wall angels exercise"),
  epleydesc: E("epleydesc", "Epley Maneuver", "مناورة إيبلي", "سلسلة أوضاع استلقاء وتدوير رأس لمدة 30 ثانية لكل وضع — نفذها مع المعالج أول مرة.", "جلسة واحدة غالباً تكفي", "إعادة تموضع بلورات الأذن — علاج الدوار الموضعي الشافي.", "epley maneuver"),
};

export interface ConditionProgram {
  conditionId: string;
  phases: Array<{ label: string; items: string[] }>;
}

export const PROGRAMS: ConditionProgram[] = [
  { conditionId: "acl-tear", phases: [
    { label: "الحماية والتنشيط (أسبوع 0-2)", items: ["quadsets", "slr", "heelslides"] },
    { label: "القوة والتحكم (أسبوع 3-10)", items: ["minisquat", "stepup", "singlelegbalance", "bridge"] },
    { label: "العودة للنشاط (شهر 3+)", items: ["stepup", "tbandwalk", "singlelegbalance"] },
  ]},
  { conditionId: "knee-oa", phases: [
    { label: "البداية (أسبوع 1-4)", items: ["quadsets", "slr", "heelslides", "stsit"] },
    { label: "التقوية (أسبوع 4-12)", items: ["minisquat", "stepup", "bridge", "clams"] },
    { label: "الصيانة", items: ["stsit", "calfraise", "tandemwalk"] },
  ]},
  { conditionId: "frozen-shoulder", phases: [
    { label: "المرحلة المؤلمة", items: ["pendulum", "scapsqueeze"] },
    { label: "المرحلة المتجمدة", items: ["wallwalk", "pendulum", "doorwaypec"] },
    { label: "التحسن", items: ["wallwalk", "bander", "proneYTW"] },
  ]},
  { conditionId: "rotator-cuff", phases: [
    { label: "تهدئة (أسبوع 0-3)", items: ["pendulum", "scapsqueeze"] },
    { label: "التحميل (أسبوع 3-10)", items: ["bander", "proneYTW", "scapsqueeze"] },
    { label: "العودة (أسبوع 10+)", items: ["bander", "proneYTW", "wallwalk"] },
  ]},
  { conditionId: "low-back", phases: [
    { label: "الحادة (يوم 0-14)", items: ["pressup", "proneonbows", "cathamel"] },
    { label: "التثبيت (أسبوع 2-8)", items: ["mcgillcurlup", "sidebridge", "birddog"] },
    { label: "البناء (أسبوع 6+)", items: ["bridge", "birddog", "stsit"] },
  ]},
  { conditionId: "neck", phases: [
    { label: "التهدئة", items: ["chintuck", "doorwaypec"] },
    { label: "التقوية", items: ["chintuck", "dnc", "scapsqueeze", "wallangel"] },
  ]},
  { conditionId: "stroke", phases: [
    { label: "المبكرة", items: ["bridge", "stsit"] },
    { label: "التعافي", items: ["stsit", "bridge", "singlelegbalance"] },
    { label: "الوظيفية", items: ["stsit", "tandemwalk", "march"] },
  ]},
  { conditionId: "parkinson", phases: [
    { label: "برنامج يومي", items: ["march", "tandemwalk", "stsit", "bridge"] },
  ]},
  { conditionId: "ankle-sprain", phases: [
    { label: "الحماية (يوم 0-5)", items: ["alph"] },
    { label: "التحميل (أسبوع 1-4)", items: ["band4way", "calfraise", "singlelegbalance"] },
    { label: "العودة (أسبوع 3+)", items: ["singlelegbalance", "calfraise", "tandemwalk"] },
  ]},
  { conditionId: "tennis-elbow", phases: [
    { label: "التسكين", items: ["gripputy"] },
    { label: "التحميل اللامركزي", items: ["wristecc", "gripputy"] },
  ]},
  { conditionId: "carpal-tunnel", phases: [
    { label: "البرنامج الكامل", items: ["nerveglidemedian", "tendonhug", "gripputy"] },
  ]},
  { conditionId: "achilles", phases: [
    { label: "التحميل الأساسي", items: ["calfraise", "alfredson"] },
    { label: "العودة للعدو", items: ["alfredson", "calfraise", "singlelegbalance"] },
  ]},
  { conditionId: "plantar-fasciitis", phases: [
    { label: "البرنامج", items: ["rathleff", "towelscrunch", "calfraise"] },
  ]},
  { conditionId: "whiplash", phases: [
    { label: "الحركة المبكرة", items: ["chintuck", "cathamel"] },
    { label: "التقوية", items: ["chintuck", "dnc", "scapsqueeze"] },
  ]},
  { conditionId: "torticollis", phases: [
    { label: "البرنامج", items: ["chintuck", "doorwaypec", "cathamel"] },
  ]},
  { conditionId: "hip-oa", phases: [
    { label: "البداية", items: ["bridge", "clams", "hipabd"] },
    { label: "التقوية", items: ["stsit", "hipabd", "clams", "stepup"] },
  ]},
  { conditionId: "sci", phases: [
    { label: "حسب المستوى — أمثلة عامة", items: ["bridge", "stsit"] },
  ]},
  { conditionId: "ms", phases: [
    { label: "برنامج بارد متدرج", items: ["bridge", "stsit", "tandemwalk"] },
  ]},
  { conditionId: "bells-palsy", phases: [
    { label: "البرنامج", items: ["facials"] },
  ]},
  { conditionId: "kyphosis", phases: [
    { label: "البرنامج", items: ["thoracicext", "wallangel", "doorwaypec", "proneYTW"] },
  ]},
];

export function programFor(conditionId: string): ConditionProgram | undefined {
  return PROGRAMS.find((p) => p.conditionId === conditionId);
}

export function exerciseById(id: string): Exercise | undefined {
  return EXERCISES[id];
}

import { normalizeAr } from "@/lib/knowledge/conditions";
import { EX_ROWS } from "@/lib/knowledge/exercises-lib";

/* Merge the large region-tagged library into EXERCISES (no overwrites). */
for (const [id, name, ar, region, how, dose, why, q] of EX_ROWS) {
  if (!EXERCISES[id]) {
    EXERCISES[id] = { id, name, ar, how, dose, why, video: yt(q), region };
  }
}

export interface ExerciseWithRegion extends Exercise { region?: string }

/** Exercises that fit a region/case — used to build case-specific programs. */
export function exercisesForRegion(label: string, limit = 6): Exercise[] {
  const l = normalizeAr(label.toLowerCase());
  const regionMap: Array<[RegExp, string]> = [
    [/(رقبه|رقبة|عنق|عنقي|cervical|neck)/, "cervical"],
    [/(كتف|كتفه|shoulder)/, "shoulder"],
    [/(مرفق|مرفقه|كوع|elbow)/, "elbow"],
    [/(رسغ|رسغه|يد|يده|اصابع|أصابع|اصبع|إصبع|wrist|hand)/, "wrist"],
    [/(صدري|تحدب|صدر|thoracic)/, "thoracic"],
    [/(ظهر|قطني|انزلاق|عرق|النسا|بطن|جذع|lumbar|back|core)/, "lumbar"],
    [/(ورك|فخذ|مفصل الفخذ|الحوض|الويه|الوية|hip)/, "hip"],
    [/(ركبه|ركبة|صليبي|غضروف الركبة|خشونة الركبة|knee)/, "knee"],
    [/(كاحل|كاحله|قدم|قدمه|اكليس|أكيلس|اكيلس|لفافة|كعب|ankle|foot)/, "ankle"],
    [/(جلطه|جلطة|شلل|باركنسون|عصبي|دماغ|مخ|توازن|سقوط|مشي|مسن|مسنة|مسنين|مريض|مريضة|مصاب|مصابة|neuro|stroke)/, "neuro"],
    [/(دوار|دوخه|دوخة|دهليزي|اذن|أذن|اثنين|vestibular)/, "vestibular"],
    [/(قلب|رئة|رئه|تنفس|صدرية|صدريه|نفسي|مسن|ايروبيك|مشي|cardio|pulmonary)/, "cardio"],
    [/(مسن|مسنه|مسنة|عجوز|عجوزة|كبير|كبيره|كبار|سقوط|توازن|مشي|مسنين|كبار السن|الوقايه|الوقاية|هشاشه|هشاشة|osteoporosis|geriatric|elderly)/, "geriatric"],
  ];
  const matchedRegions = new Set<string>();
  for (const [re, region] of regionMap) if (re.test(l)) matchedRegions.add(region);
  if (matchedRegions.size === 0) return [];
  const pool = Object.values(EXERCISES).filter((ex) => {
    const r = (ex as ExerciseWithRegion).region;
    return r && matchedRegions.has(r);
  });
  return pool.slice(0, limit);
}

export function findExerciseByName(text: string): Exercise | undefined {
  const t = normalizeAr(text.toLowerCase());
  let best: { ex: Exercise; score: number } | null = null;
  for (const ex of Object.values(EXERCISES)) {
    let score = 0;
    if (t.includes(normalizeAr(ex.name.toLowerCase()))) score = ex.name.length;
    else if (t.includes(normalizeAr(ex.ar))) score = ex.ar.length;
    else if (t.includes(ex.id)) score = ex.id.length;
    else {
      // partial word match: "الجسر" should hit "جسر الألوية"
      const words = normalizeAr(ex.ar).split(/\s+/).filter((w) => w.length >= 3);
      for (const w of words) {
        if (t.includes(w)) { score = Math.max(score, w.length); break; }
      }
    }
    if (score > 2 && score > (best?.score ?? 0)) best = { ex, score };
  }
  return best?.ex;
}
