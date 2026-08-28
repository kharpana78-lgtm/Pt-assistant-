/**
 * KNOWLEDGE LAYER — clinical assessments library.
 * Organized by specialty (neuro / ortho / sport / cardio / pediatric),
 * each with Arabic step-by-step procedure, positive signs and interpretation.
 * References: Magee "Orthopedic Physical Assessment", Clarkson "Musculoskeletal
 * Assessment", Sullivan & Schmitz "Physical Rehabilitation", APTA guides.
 */

export interface Assessment {
  id: string;
  name: string;
  arName: string;
  cat: "neuro" | "ortho" | "sport" | "cardio" | "pediatric" | "geriatric" | "womens";
  region: string;
  purpose: string;
  stepsAr: string[];
  positive: string;
  interpretation: string;
  tags: string[];
}

import { EXTRA_ASSESSMENTS, EXTRA_ASSESSMENTS_PART2 } from "@/lib/knowledge/deep";

const BASE_ASSESSMENTS: Assessment[] = [
  // ================= NEURO =================
  {
    id: "asia", name: "ASIA Impairment Scale (AIS)", arName: "مقياس آسيا لإصابة الحبل الشوكي",
    cat: "neuro", region: "Spinal cord",
    purpose: "Classify completeness and level of spinal cord injury (A–E).",
    stepsAr: [
      "افحص 28 نقطة حسية (Dermatomes) من C2 إلى S4-5 على الجانبين: لمس خفيف (Light touch) ووخز الدبوس (Pin prick) بدرجة 0-2.",
      "افحص 10 مجموعات عضلية رئيسية (Myotomes) من C5 (ثني المرفق) إلى S1 (الدوس على البنزين) بدرجة 0-5.",
      "حدد المستوى الحسي والحركي لكل جانب، ثم المستوى العصبي الكلي (NLI).",
      "افحص الجزء السليم جزئياً (Zone of partial preservation) في الإصابات الكاملة.",
      "صنّف: A كاملة، B حسية فقط، C حركية أقل من نصف العضلات أقل من الدرجة 3، D أكثر من نصف العضلات 3 فأعلى، E طبيعية.",
    ],
    positive: "أي درجة أقل من E مع غياب الحس والحركة في S4-S5 يعني إصابة كاملة أو غير كاملة حسب التصنيف.",
    interpretation: "AIS A = إصابة كاملة. B/C = توقع شفاء حركي محدود، D = توقع شفاء جيد وظيفياً. حدد مستوى الإصابة لاختيار برنامج التأهيل والأجهزة المساعدة المناسبة.",
    tags: ["spinal cord", "paraplegia", "tetraplegia", "sci", "حبل شوكي", "شلل"],
  },
  {
    id: "berg", name: "Berg Balance Scale", arName: "مقياس بيرج للتوازن",
    cat: "neuro", region: "Balance",
    purpose: "Quantify static & dynamic balance (stroke, elderly, PD). 14 items, 0–56.",
    stepsAr: [
      "اطلب من المريض أداء 14 مهمة بالتدريج: الجلوس بدون سند، الوقوف من الجلوس، الوقوف بعينين مغمضتين، الوقوف بقدمين متلاصقتين.",
      "ثم المهام الديناميكية: الالتفات للخلف، الوصول للأمام، التقاط شيء من الأرض، وضع قدم على درجة، الوقوف على قدم واحدة.",
      "سجّل لكل مهمة من 0 (غير قادر) إلى 4 (مستقل 10 ثوانٍ أو أكثر حسب المهمة).",
      "اجمع النقاط من 56 وقارن بالقيم الطبيعية.",
    ],
    positive: "أقل من 45 = خطر سقوط مرتفع. أقل من 36 = يحتاج تقييماً متقدماً وتدخلات توازن مكثفة.",
    interpretation: "41-56 خطر سقوط منخفض، 21-40 متوسط، 0-20 مرتفع. استخدمه قبل وبعد البرنامج لقياس التقدم (فرق 6 نقاط = تغير حقيقي).",
    tags: ["balance", "fall risk", "stroke", "توازن", "سقوط"],
  },
  {
    id: "ashworth", name: "Modified Ashworth Scale", arName: "مقياس أشورث المعدل للتشنج",
    cat: "neuro", region: "Tone",
    purpose: "Grade spasticity 0–4 in UMN lesions (stroke, CP, SCI, MS).",
    stepsAr: [
      "ضع المريض في استرخاء والمفصل في الوضع المتوسط.",
      "حرّك المفصل بسرعة (خلال ثانية واحدة) عبر المدى الكامل ثم أعده.",
      "اشعر بالمقاومة: 0 = لا زيادة، 1 = مسكة بسيطة في نهاية المدى (Catch)، +1 = مسكة + مقاومة بسيطة، 2 = زيادة ملحوظة في معظم المدى، 3 = صعوبة كبيرة في الحركة السلبية، 4 = المفصل متصلب.",
      "كرر على المجموعات الرئيسية: مرفق، رسغ، ركبة، كاحل.",
    ],
    positive: "درجة 2 أو أكثر تعني تشنجاً مؤثراً وظيفياً يستدعي علاجاً (إطالات، FES، جبائر، تحويل للعلاج الدوائي).",
    interpretation: "راقب التغير مع العلاج؛ التحسن درجة واحدة يعتبر ذا دلالة. دوّن المفصل والوضع الذي قيس فيه.",
    tags: ["spasticity", "tone", "تشجن", "spasm", "اشورث"],
  },
  {
    id: "tug", name: "Timed Up & Go (TUG)", arName: "اختبار قم وامشِ",
    cat: "neuro", region: "Functional mobility",
    purpose: "Screen functional mobility & fall risk in seconds.",
    stepsAr: [
      "اجلس المريض على كرسي بارتفاع 46 سم وظهره مسنود.",
      "ضع علامة على بعد 3 أمتار.",
      "اطلب منه: قم، امشِ لسرعتك الطبيعية إلى العلامة، استدر، عد واجلس.",
      "سجّل الوقت بالثواني من كلمة (انطلق) حتى الجلوس الكامل.",
    ],
    positive: "أكثر من 13.5 ثانية = خطر سقوط مرتفع. أكثر من 20 ثانية = يحتاج مساعدة في الحركة خارج المنزل.",
    interpretation: "أقل من 10 ثوانٍ = حركة طبيعية. 10-19 = تنقل جيد. 20-29 = تنقل متغير. 30+ = اعتماد كبير.",
    tags: ["mobility", "fall", "elderly", "مشي", "سقوط"],
  },
  {
    id: "updrs", name: "MDS-UPDRS (Parkinson)", arName: "المقياس الموحد لباركنسون",
    cat: "neuro", region: "Parkinson's",
    purpose: "Track Parkinson's severity: motor + non-motor, stages I–V (Hoehn & Yahr).",
    stepsAr: [
      "الجزء الأول: الأسئلة عن الأعراض غير الحركية (نوم، مزاج، إمساك).",
      "الجزء الثاني: تأثير الأعراض على أنشطة الحياة اليومية.",
      "الجزء الثالث: الفحص الحركي — الكلام، تعبير الوجه، الصلابة (Rigidity)، نقر الأصابع، حركة اليد، الرعشة (راحة ووضعية)، النهوض من الكرسي، المشي، التجمّد (Freezing)، الثبات.",
      "صنّف المرحلة: I جانب واحد، II جانبان بدون اختلال توازن، III اختلال توازن مع استقلال، IV يحتاج مساعدة، V ملازم للكرسي/السرير.",
    ],
    positive: "وجود تجمّد المشي (Freezing) أو اختلال الثبات في المرحلة III يعني أولوية تمارين الإشارات السمعية/البصرية وتدريب التوازن.",
    interpretation: "استخدم الدرجة لتوجيه شدة التمرين وتوثيق الاستجابة للدواء (قِس في On/Off phases).",
    tags: ["parkinson", "رعاش", "تجمد", "freezing"],
  },
  {
    id: "brunnstrom", name: "Brunnstrom Stages of Motor Recovery", arName: "مراحل برونستروم للتعافي الحركي",
    cat: "neuro", region: "Stroke",
    purpose: "Stage motor recovery post-stroke (I flaccid → VI near-normal).",
    stepsAr: [
      "المرحلة 1: ارتخاء كامل بلا حركة إرادية.",
      "المرحلة 2: ظهور الأنماط التآزرية الأساسية (Synergies) وأول حركات لاإرادية.",
      "المرحلة 3: سيطرة على التآزر مع ذروة التشنج — اطلب ثني المرفق مع القبضة.",
      "المرحلة 4: حركات خارج التآزر (يد خلف الظهر، ثني كتف 90 بمرفق ممدود).",
      "المرحلة 5: حركات أكثر استقلالاً (رفع الذراع فوق الرأس، قبضة أسطوانية).",
      "المرحلة 6: حركة شبه طبيعية لكل مفصل منفرداً.",
    ],
    positive: "بقاء المريض في مرحلة 2-3 بعد 6 أسابيع يستدعي تكثيف العلاج وتقييم التشنج والكهرباء الوظيفية.",
    interpretation: "وجّه العلاج حسب المرحلة: مراحل مبكرة = تحفيز ومنع مضاعفات، مراحل متأخرة = مهام وظيفية ودقة.",
    tags: ["stroke", "hemiplegia", "برونستروم", "جلطة"],
  },
  // ================= ORTHO =================
  {
    id: "lachman", name: "Lachman Test", arName: "اختبار لاكمان",
    cat: "ortho", region: "Knee",
    purpose: "Most sensitive test for ACL integrity.",
    stepsAr: [
      "ضع الركبة في ثني 20-30 درجة والمريض مستلقٍ مسترخياً تماماً.",
      "ثبّت الفخذ بيدك اليمنى (للركبة اليمنى) وأمسك الساق باليد الأخرى تحت المفصل.",
      "اسحب عظمة الظنبوب للأمام بحزم وسرعة (Anterior translation).",
      "قارن بالجانب السليم: قدّر مقدار الإزاحة (ملم) ونهاية الحركة (Firm/Soft endpoint).",
    ],
    positive: "إزاحة أكثر من 5 ملم مع نهاية طرية (Soft endpoint) = قطع في الرباط الصليبي الأمامي.",
    interpretation: "حساسية أعلى من الدرج الأمامي خاصة في الإصابات الحادة (الألم يمنع الفحص الأخر). اطلب MRI للتأكيد وخطة الجراحة/التأهيل.",
    tags: ["acl", "knee", "رباط", "صليبي", "ركبة"],
  },
  {
    id: "drawer", name: "Anterior / Posterior Drawer Test", arName: "اختبار الدرج الأمامي والخلفي",
    cat: "ortho", region: "Knee",
    purpose: "ACL / PCL laxity at 90° flexion.",
    stepsAr: [
      "اجعل الركبة في ثني 90 درجة والقدم مثبتة على السرير.",
      "اجلس على قدم المريض لتثبيتها وضع إبهاميك على جانبي الشق المفصلي.",
      "اسحب الظنبوب للأمام (درج أمامي) ثم ادفعه للخلف (درج خلفي).",
      "قارن المقدار ونهاية الحركة بالجانب الآخر.",
    ],
    positive: "درج أمامي زائد = إصابة ACL؛ درج خلفي زائد (Sag sign) = إصابة PCL.",
    interpretation: "افحص أيضاً Sag Sign الخلفي: ادفع الركبة 90 ولاحظ سقوط الظنبوب للخلف — دليل إصابة PCL.",
    tags: ["acl", "pcl", "knee", "درج"],
  },
  {
    id: "mcmurray", name: "McMurray Test", arName: "اختبار ماكموراي",
    cat: "ortho", region: "Knee",
    purpose: "Meniscal tear provocation.",
    stepsAr: [
      "اثني الركبة كاملاً مع تثبيت الفخذ.",
      "للفحص الإنسي: دوّر الساق للخارج مع فتح الركبة (Valgus) أثناء المد.",
      "للوحشي: دوّر للداخل مع ضغط Valgus خفيف أثناء المد.",
      "استمع واشعر بـ (Click/Clunk) مع ألم على خط المفصل.",
    ],
    positive: "طقطقة مؤلمة + ألم موضعي على الشق المفصلي = تمزق غضروفي.",
    interpretation: "حساسية متوسطة؛ اجمعها مع Thessaly وMRI. مهم لقرار التحفظي مقابل الجراحة وخطة التحميل.",
    tags: ["meniscus", "غضروف", "knee", "ركبة"],
  },
  {
    id: "hawkins", name: "Hawkins-Kennedy & Neer Tests", arName: "اختبارات التصادم تحت الأخرمي",
    cat: "ortho", region: "Shoulder",
    purpose: "Subacromial impingement / rotator cuff irritation.",
    stepsAr: [
      "Hawkins: ارفع الذراع أماماً 90 درجة مع ثني المرفق 90، ثم دوّر الكتف داخلياً بقوة.",
      "Neer: ثبّت لوح الكتف وارفع الذراع قسرياً أمامياً مع تدوير داخلي.",
      "لاحظ ظهور الألم في المدى المتوسط (60-120) — Painful arc.",
      "كرر مع تخدير تحت الأخرمي لو لزم للتفريق بين التصادم والقطع.",
    ],
    positive: "ألم حاد مع أي من الاختبارين + قوس مؤلم = متلازمة تصادم؛ أضف Empty Can وDrop arm لتقييم الكفة المدورة.",
    interpretation: "إيجابية الاختبارات مع ضعف في المقاومة يشير لتمزق وليس التهاباً فقط — حول للتصوير وأعد خطة التحميل.",
    tags: ["shoulder", "impingement", "rotator cuff", "كتف", "كمة"],
  },
  {
    id: "slr", name: "Straight Leg Raise (Lasègue)", arName: "اختبار رفع الساق المستقيمة",
    cat: "ortho", region: "Lumbar",
    purpose: "Neural tension / L4-S1 disc herniation.",
    stepsAr: [
      "المريض مستلقٍ والركبة ممدودة بالكامل.",
      "ارفع الساق ببطء من الكعب مع ثني الورك حتى يظهر الألم.",
      "سجّل زاوية ظهور الألم: 30-70 درجة هو المدى الموجب.",
      "اثني الركبة: لو اختفى الألم يؤكد المصدر العصبي. جرّب Slump test أيضاً.",
    ],
    positive: "ألم ينتشر تحت الركبة (Radicular) بين 30-70 درجة = شد جذر العصب، غالباً انزلاق غضروفي.",
    interpretation: "Crossed SLR (ألم في الساق المريضة عند رفع السليمة) نوعي جداً للانزلاق. اجمع مع الفحص العصبي: الانعكاسات والإحساس بالديرماتوم.",
    tags: ["sciatica", "disc", "عصب النسا", "انزلاق", "ظهر"],
  },
  {
    id: "thomas", name: "Thomas Test", arName: "اختبار توماس",
    cat: "ortho", region: "Hip",
    purpose: "Fixed hip flexion contracture (iliopsoas tightness).",
    stepsAr: [
      "المريض مستلقٍ، اطلب ثني الركبة السليمة لصدره لتسوية الفقرات القطنية.",
      "ضع يدك تحت القطن — يجب أن يختفي التقوس.",
      "لاحظ الساق الممدودة: لو ارتفعت عن السرير يوجد قصر في قابضة الورك.",
      "قس زاوية الارتفاع بالزاوية (Goniometer).",
    ],
    positive: "ارتفاع الفخذ عن السرير = قصر Iliopsoas أو Rectus femoris (اثني الركبة للتمييز).",
    interpretation: "قصر قابضة الورك سبب شائع لألم الظهر والركبة — أضف إطالات وتحليل مشية للبرنامج.",
    tags: ["hip", "flexor", "حوض", "قصر"],
  },
  {
    id: "faber", name: "FABER (Patrick) Test", arName: "اختبار فابير / باتريك",
    cat: "ortho", region: "Hip / SIJ",
    purpose: "Hip joint or sacroiliac joint pathology.",
    stepsAr: [
      "ضع الكاحل على الركبة المقابلة (وضعية 4): Flexion, ABduction, External Rotation.",
      "اضغط بلطف على الركبة المنثنية مع تثبيت الحوض المقابل.",
      "ألم أمامي في الأربية = مفصل الورك.",
      "ألم خلفي في العجزي = المفصل الحرقفي العجزي (SIJ).",
    ],
    positive: "ألم يعيد الأعراض + محدودية النزول مقارنة بالجانب الآخر.",
    interpretation: "مع اختبارات SIJ الأخرى (Gaenslen, Compression) يوجه للتشخيص التفريقي بين الورك والعجزي الحرقفي.",
    tags: ["hip", "sij", "حوض", "مفصل عجزي"],
  },
  {
    id: "phalen", name: "Phalen & Tinel (Carpal Tunnel)", arName: "اختبارات النفق الرسغي",
    cat: "ortho", region: "Wrist",
    purpose: "Median nerve compression at the wrist.",
    stepsAr: [
      "Phalen: اطلب ثني الرسغين كاملاً بظهر اليدين متلاصقتين لمدة 60 ثانية.",
      "Tinel: انقر بمطرقة الانعكاس فوق النفق الرسغي.",
      "اسأل عن تنميل/وخز في الإبهام والسبابة والوسطى.",
      "افحص قوة المعارضة للإبهام وضمور ثمرة الإبهام في الحالات المزمنة.",
    ],
    positive: "تنميل في توزيع العصب الأوسط خلال دقيقة (Phalen) أو عند النقر (Tinel) = متلازمة النفق الرسغي.",
    interpretation: "درجات خفيفة: جبيرة ليلية + تعديل أنشطة. متقدمة مع ضمور: حوّل لدراسة توصيل عصبي واستشارة جراحية.",
    tags: ["carpal tunnel", "median nerve", "نفق رسغي", "رسغ"],
  },
  // ================= SPORT =================
  {
    id: "ybalance", name: "Y-Balance Test", arName: "اختبار التوازن على شكل Y",
    cat: "sport", region: "Lower limb",
    purpose: "Dynamic balance + limb asymmetry; injury risk screening.",
    stepsAr: [
      "قف على ساق واحدة ويدك على مركز الجهاز.",
      "ادفع المنزلق للأمام (Anterior) بأقصى مدى ثم ارجع.",
      "كرر للاتجاهين المائلين (Posteromedial, Posterolateral).",
      "قارن بين الطرفين: فرق أكثر من 4 سم أمامياً أو مركب أكثر من 6 سم = خطر إصابة.",
    ],
    positive: "عدم تماثل يتجاوز الحدود أو وصول أقل من المعدلات المرجعية حسب الطول.",
    interpretation: "استخدمه كمعيار للعودة للرياضة بعد إصابات الطرف السفلي (فرق أقل من 10% من الطبيعي).",
    tags: ["return to sport", "balance", "screening", "عودة للرياضة"],
  },
  {
    id: "hop", name: "Single Leg Hop Tests", arName: "اختبارات القفز على ساق واحدة",
    cat: "sport", region: "Knee/ACL rehab",
    purpose: "Functional limb symmetry before return to sport.",
    stepsAr: [
      "Single hop for distance: اقطف بأقصى مسافة على ساق واحدة، قس المسافة.",
      "Triple hop: ثلاث قفزات متتالية.",
      "Crossover hop: ثلاث قفزات متعرجة فوق خط.",
      "6-meter timed hop: زمن الجري 6 أمتار.",
      "احسب Limb Symmetry Index = (المصاب ÷ السليم) × 100.",
    ],
    positive: "LSI أقل من 90% يعني عدم جاهزية للعودة الكاملة للرياضة.",
    interpretation: "بطارية Hop + قياس قوة الفخذ الرباعي (قياسي 80-90%+) هي المعيار الذهبي للعودة بعد إعادة بناء ACL.",
    tags: ["acl", "return to sport", "ls", "قفز"],
  },
  {
    id: "apprehension", name: "Shoulder Apprehension & Relocation", arName: "اختبار الخلع الكتفي",
    cat: "sport", region: "Shoulder",
    purpose: "Anterior glenohumeral instability.",
    stepsAr: [
      "المريض مستلقٍ، ابعد الكتف 90 درجة ودوّره خارجياً ببطء.",
      "راقب تعبير الوجه وشعور المريض بـ(خوف) من الخلع.",
      "طبق ضغطاً خلفياً على رأس العضد (Relocation).",
      "زوال الشعور مع الضغط الخلفي يؤكد عدم الثبات الأمامي.",
    ],
    positive: "إحساس وشيك بالخلع يتحسن مع ضغط relocation.",
    interpretation: "بعد أول خلع: برنامج تثبيت عضلي 6-12 أسبوعاً قبل قرار الجراحة؛ المتكرر جراحياً غالباً.",
    tags: ["shoulder", "instability", "خلع", "كتف"],
  },
  {
    id: "thompson", name: "Thompson (Calf Squeeze) Test", arName: "اختبار طومسون لوتر أكيلس",
    cat: "sport", region: "Ankle",
    purpose: "Achilles tendon rupture.",
    stepsAr: [
      "المريض مستلقٍ على بطنه والقدمان خارج السرير.",
      "اعصر عضلة السمانة بقوة.",
      "راقب القدم: الطبيعي = ثني أخمصي تلقائي.",
      "لا حركة = قطع كامل في وتر أكيلس.",
    ],
    positive: "غياب الثني الأخمصي عند عصر السمانة.",
    interpretation: "قطع أكيلس: قرار جبس مقابل جراحة حسب العمر والنشاط — بروتوكول التأهيل يبدأ بالحماية ثم التحميل المتدرج.",
    tags: ["achilles", "وتر", "أكيلس", "قطع"],
  },
  {
    id: "ankle-drawer", name: "Anterior Ankle Drawer", arName: "درج الكاحل الأمامي",
    cat: "sport", region: "Ankle",
    purpose: "ATFL integrity after ankle sprain.",
    stepsAr: [
      "ثبّت الساق بيد واملأ الكعب باليد الأخرى.",
      "ضع الكاحل في ثني أخمصي بسيط 20 درجة.",
      "اسحب الكعب للأمام (ترجمة أمامية للظنبوب على الكاحل).",
      "قارن بالجانب الآخر: زيادة واضحة + نهاية طرية = إصابة ATFL.",
    ],
    positive: "ترجمة أمامية زائدة مقارنة بالسليم.",
    interpretation: "درّج الالتواء (I-II-III) لتحديد فترة الحماية والأجهزة؛ التأهيل المبكر بالحركة أفضل من الجبس الطويل للدرجات البسيطة.",
    tags: ["ankle sprain", "atfl", "التواء", "كاحل"],
  },
  // ================= CARDIO / GENERAL =================
  {
    id: "6mwt", name: "6-Minute Walk Test", arName: "اختبار المشي 6 دقائق",
    cat: "cardio", region: "Exercise capacity",
    purpose: "Functional aerobic capacity (cardiac, COPD, deconditioning).",
    stepsAr: [
      "جهز ممشى مستوياً بطول 30 متراً بعلامات.",
      "اطلب من المريض المشي بأقصى سرعة ممكنة لمدة 6 دقائق مع السماح بالتوقف.",
      "راقب تشبع الأكسجين والنبض والأعراض قبل وبعد.",
      "سجّل المسافة الكلية بالمتر.",
    ],
    positive: "أقل من 300 متر يرتبط بإنذار سيء في قصور القلب. انخفاض التشبع أكثر من 4% يستدعي التوقف.",
    interpretation: "فرق 30-50 متراً بعد البرنامج = تحسن سريري حقيقي. استخدمه لوصف شدة التمرين وتخطيط الجرعات.",
    tags: ["cardiac", "copd", "مشي", "لياقة"],
  },
  {
    id: "borg", name: "Borg RPE Scale", arName: "مقياس بورج للجهد",
    cat: "cardio", region: "Exertion",
    purpose: "Monitor exercise intensity subjectively (6-20 or 0-10 CR10).",
    stepsAr: [
      "اشرح المقياس: 6 بدون مجهود، 13 متوسط، 15 صعب، 19 أقصى مجهود.",
      "اسأل المريض أثناء التمرين: كم درجة مجهودك الآن؟",
      "استهدف عادة 11-15 للتدريب الهوائي المتوسط.",
      "وثّق القيمة مع النشاط لوصف الجرعة المنزلية.",
    ],
    positive: "قيمة فوق 17 مع مرضى القلب أو ما بعد الجراحة تعني تخفيف الشدة فوراً.",
    interpretation: "بديل ممتاز عند عدم توفر نبض دقيق أو مع أدوية حاصرة للبيتا.",
    tags: ["rpe", "شدة", "تمرين"],
  },
  // ================= PEDIATRIC =================
  {
    id: "gmfcs", name: "GMFCS (Cerebral Palsy)", arName: "تصنيف الوظيفة الحركية للشلل الدماغي",
    cat: "pediatric", region: "Pediatric neuro",
    purpose: "Classify CP mobility I (walks freely) → V (transported wheelchair).",
    stepsAr: [
      "حدد الفئة العمرية (تحت 2، 2-4، 4-6، 6-12، 12-18).",
      "لاحظ الحركة الذاتية وليس القدرات القصوى في العيادة.",
      "المستوى I-II: يمشي مع قيود، III: بأجهزة مساعدة، IV: حركة ذاتية محدودة بمعدات، V: اعتماد كامل.",
      "وثّق المستوى لبناء أهداف واقعية مع الأسرة.",
    ],
    positive: "تصنيف III فأعلى يتطلب خطة أجهزة مساعدة وتدريب أسرة مكثف.",
    interpretation: "المستوى يحدد أهداف التأهيل: I-II للاستقلالية في الأنشطة، IV-V لراحة الجلوس ومنع التشوهات.",
    tags: ["cerebral palsy", "اطفال", "شلل دماغي"],
  },
];

import { GENERATED_ASSESSMENTS } from "@/lib/knowledge/assessments-gen";

/** Hand-written first, then the structured regional library. Deduped by id. */
export const ASSESSMENTS: Assessment[] = (() => {
  const seen = new Set<string>();
  const out: Assessment[] = [];
  for (const a of [...BASE_ASSESSMENTS, ...EXTRA_ASSESSMENTS, ...EXTRA_ASSESSMENTS_PART2, ...GENERATED_ASSESSMENTS]) {
    if (seen.has(a.id)) continue;
    seen.add(a.id);
    out.push(a);
  }
  return out;
})();

export function searchAssessments(query: string): Assessment[] {
  const q = query.toLowerCase();
  const terms = q.split(/[\s,،.]+/).filter((t) => t.length > 1);
  return ASSESSMENTS.map((a) => {
    const hay = `${a.name} ${a.arName} ${a.purpose} ${a.region} ${a.tags.join(" ")}`.toLowerCase();
    let score = 0;
    for (const t of terms) if (hay.includes(t)) score += t.length;
    return { a, score };
  })
    .filter((x) => x.score > 0)
    .sort((x, y) => y.score - x.score)
    .map((x) => x.a)
    .slice(0, 6);
}
