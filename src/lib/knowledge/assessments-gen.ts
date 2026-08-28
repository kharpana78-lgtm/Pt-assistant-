/**
 * KNOWLEDGE LAYER — expanded assessment library.
 * Structured regional assessments with Arabic procedure, positive signs and
 * interpretation. Merges with the hand-written assessments for full coverage.
 * Row: [id, name, arName, cat, region, purpose, stepsAr[], positive, interpretation, tags[]]
 */

import type { Assessment } from "@/lib/knowledge/assessments";

type ARow = [string, string, string, Assessment["cat"], string, string, string[], string, string, string[]];

const A: ARow[] = [
  /* ---- cervical ---- */
  ["cervical-rom", "Cervical ROM", "قياس مدى الرقبة", "ortho", "Cervical", "Measure cervical range of motion.", ["قِس الدوران والميلان والمد والثني بالزاوية.", "قارن بالجانب الآخر وسجّل المحدودية."], "محدودية واضحة مقارنة بالطبيعي.", "المحدودية توجه لعضلات/مفاصل معينة وتتبّع التحسن.", ["neck", "rom", "رقبة"]],
  ["spurling", "Spurling Test", "اختبار سبورلنج", "ortho", "Cervical", "Provoke cervical radiculopathy.", ["أمل الرأس للجهة المؤلمة مع ضغط محوري لأسفل.", "راقب انتشار الألم للذراع."], "ألم ينتشر للذراع بنفس توزيع الأعراض.", "نوعية عالية للانضغاط الجذري العنقي.", ["neck", "radiculopathy", "رقبة"]],
  ["cervical-distraction", "Cervical Distraction", "السحب العنقي", "ortho", "Cervical", "Relieve radicular symptoms via distraction.", ["اسحب الرأس بلطف لأعلى.", "راقب تخفف الأعراض."], "تخفف الأعراض مع السحب.", "يدعم الانضغاط الجذري ويتنبأ باستجابة السحب.", ["neck", "distraction", "رقبة"]],
  ["vertebral-artery", "Vertebral Artery Test", "اختبار الشريان الفقاري", "ortho", "Cervical", "Screen vertebral artery before manipulation.", ["مد ودوران الرقبة مع ثبات.", "راقب دوخة أو أعراض عصبية."], "دوخة أو أعراض عصبية.", "إيجابي = ممنوع التلاعب وإحالة.", ["neck", "vascular", "رقبة"]],
  ["sharp-purser", "Sharp-Purser Test", "اختبار شارب بورسر", "ortho", "Cervical", "Screen atlantoaxial instability (RA).", ["ثني الرقبة مع تثبيت الفقرة وضغط للرأس للخلف.", "راقب أي حركة غير طبيعية."], "حركة غير طبيعية أو تخفف أعراض.", "عدم استقرار أطلسي محوري — حذر شديد.", ["neck", "instability", "رقبة"]],
  /* ---- shoulder ---- */
  ["shoulder-rom", "Shoulder ROM", "قياس مدى الكتف", "ortho", "Shoulder", "Measure shoulder range of motion.", ["قِس الثني والإبعاد والدوران الداخلي والخارجي.", "قارن بالجانب الآخر."], "محدودية واضحة.", "النمط الكبسولي يميز الكتف المتجمد.", ["shoulder", "rom", "كتف"]],
  ["neer", "Neer Test", "اختبار نير", "ortho", "Shoulder", "Provoke subacromial impingement.", ["ارفع الذراع قسرياً أمامياً مع تدوير داخلي.", "راقب الألم."], "ألم في المدى المتوسط.", "يدعم التصادم تحت الأخرمي.", ["shoulder", "impingement", "كتف"]],
  ["hawkins", "Hawkins Test", "اختبار هوكينز", "ortho", "Shoulder", "Provoke subacromial impingement.", ["ارفع الذراع 90 درجة مع تدوير داخلي.", "راقب الألم."], "ألم في المدى المتوسط.", "يدعم التصادم تحت الأخرمي.", ["shoulder", "impingement", "كتف"]],
  ["emptycan", "Empty Can Test", "اختبار العلبة الفارغة", "ortho", "Shoulder", "Test supraspinatus.", ["ارفع الذراع 90 درجة والإبهام لأسفل ضد مقاومة.", "قارن القوة."], "ضعف أو ألم مقاوم.", "استهداف فوق الشوكة.", ["shoulder", "rotator cuff", "كتف"]],
  ["drop-arm", "Drop Arm Test", "اختبار سقوط الذراع", "ortho", "Shoulder", "Test full-thickness rotator cuff tear.", ["ارفع ذراع المريض 90 درجة واطلب إنزالها ببطء.", "راقب السقوط المفاجئ."], "سقوط مفاجئ للذراع.", "يدعم القطع الكامل للكفة.", ["shoulder", "rotator cuff", "كتف"]],
  ["apprehension-relocation", "Apprehension & Relocation", "اختبار الخلع والرد", "ortho", "Shoulder", "Test anterior shoulder instability.", ["ابعد الكتف 90 درجة مع تدوير خارجي.", "طبق ضغط خلفي وراقب تخفف الخوف."], "خوف من الخلع يتخفف مع الضغط الخلفي.", "يدعم عدم الاستقرار الأمامي.", ["shoulder", "instability", "كتف"]],
  ["speed", "Speed Test", "اختبار سبيد", "ortho", "Shoulder", "Test biceps tendinopathy.", ["ارفع الذراع أمامياً ضد مقاومة مع مرفق ممدود.", "راقب الألم أمام الكتف."], "ألم أمام الكتف.", "يدعم اعتلال وتر البايسبس.", ["shoulder", "biceps", "كتف"]],
  /* ---- elbow ---- */
  ["elbow-rom", "Elbow ROM", "قياس مدى المرفق", "ortho", "Elbow", "Measure elbow range of motion.", ["قِس الثني والمد والدوران.", "قارن بالجانب الآخر."], "محدودية واضحة.", "تتبّع مدى المرفق بعد الإصابات.", ["elbow", "rom", "مرفق"]],
  ["cozen", "Cozen Test", "اختبار كوزن", "ortho", "Elbow", "Provoke lateral epicondylalgia.", ["بسط الرسغ ضد مقاومة مع مرفق ممدود.", "راقب الألم الوحشي."], "ألم وحشي بالمرفق.", "يدعم مرفق التنس.", ["elbow", "tennis elbow", "مرفق"]],
  ["mill", "Mill Test", "اختبار ميل", "ortho", "Elbow", "Provoke lateral epicondylalgia.", ["مد المرفق مع ثني الرسغ وتحريك الذراع.", "راقب الألم."], "ألم وحشي.", "يدعم مرفق التنس.", ["elbow", "tennis elbow", "مرفق"]],
  ["tinel-elbow", "Tinel at Elbow", "تينل عند المرفق", "ortho", "Elbow", "Provoke cubital tunnel.", ["انقر على العصب الزندي عند المرفق.", "راقب التنميل."], "تنميل في الإصبعين الأخيرين.", "يدعم متلازمة النفق المرفقي.", ["elbow", "cubital tunnel", "مرفق"]],
  /* ---- lumbar ---- */
  ["lumbar-rom", "Lumbar ROM (Schober)", "قياس مدى الظهر (شوبير)", "ortho", "Lumbar", "Measure lumbar flexion.", ["علّم 10سم فوق و5سم تحت السرة واطلب الثني.", "قِس الزيادة في المسافة."], "زيادة أقل من الطبيعي.", "يقيس مدى الثني القطني.", ["lumbar", "rom", "ظهر"]],
  ["slump", "Slump Test", "اختبار الانحناء", "ortho", "Lumbar", "Detect neural mechanosensitivity.", ["اجلس المريض منحني الظهر ومد الركبة وثني القدم.", "راقب الأعراض وتخففها مع تغيير وضع الرقبة."], "ألم يتغير مع وضع الرقبة.", "يدعم تهيج عصبي.", ["lumbar", "neural", "ظهر"]],
  ["femoral-stretch", "Femoral Nerve Stretch", "شد العصب الفخذي", "ortho", "Lumbar", "Detect upper lumbar radiculopathy.", ["على البطن مد الورك مع ثني الركبة.", "راقب الألم الأمامي للفخذ."], "ألم أمامي للفخذ.", "يدعم انضغاط جذري علوي (L2-L4).", ["lumbar", "neural", "ظهر"]],
  ["si-stress", "SI Joint Stress Tests", "اختبارات إجهاد المفصل العجزي", "ortho", "Lumbar", "Provoke sacroiliac pain.", ["طبق ضغط وتباعد على المفصل العجزي.", "راقب الألم العجزي."], "ألم عجزي يعيد الأعراض.", "يدعم خلل المفصل العجزي الحرقفي.", ["lumbar", "sij", "ظهر"]],
  ["core-endurance", "Trunk Muscle Endurance", "تحمل عضلات الجذع", "ortho", "Lumbar", "Measure trunk endurance.", ["قِس زمن الثبات في البلانك الأمامي والجانبي.", "قارن الأزمنة."], "زمن تحمل منخفض.", "ضعف التحمل الجذعي يرتبط بألم الظهر.", ["lumbar", "core", "ظهر"]],
  /* ---- hip ---- */
  ["hip-rom", "Hip ROM", "قياس مدى الورك", "ortho", "Hip", "Measure hip range of motion.", ["قِس الثني والمد والدوران الداخلي والخارجي.", "قارن بالجانب الآخر."], "محدودية واضحة خاصة الدوران الداخلي.", "فقدان الدوران الداخلي المبكر يميز خشونة الورك.", ["hip", "rom", "ورك"]],
  ["trendelenburg", "Trendelenburg Test", "اختبار ترندلنبرج", "ortho", "Hip", "Test gluteus medius.", ["اطلب الوقوف على ساق واحدة 30 ثانية.", "راقب سقوط الحوض."], "سقوط الحوض للجهة المرفوعة.", "ضعف الألوية الوسطى.", ["hip", "glute", "ورك"]],
  ["faber", "FABER Test", "اختبار فابر", "ortho", "Hip", "Differentiate hip vs SIJ.", ["ضع الكاحل على الركبة المقابلة واضغط.", "حدد مكان الألم."], "ألم أمامي = ورك؛ خلفي = عجزي عجزي.", "يفرق بين مصدر الألم.", ["hip", "sij", "ورك"]],
  ["thomas", "Thomas Test", "اختبار توماس", "ortho", "Hip", "Detect hip flexor tightness.", ["اسحب ركبة للصدر وراقب الساق الأخرى.", "قِس ارتفاع الفخذ."], "ارتفاع الفخذ عن السرير.", "قصر قابضة الورك.", ["hip", "flexor", "ورك"]],
  ["ober", "Ober Test", "اختبار أوبر", "ortho", "Hip", "Detect ITB tightness.", ["على الجنب ابعد الورك الأعلى واتركه ينزل.", "راقب بقاء الساق مرفوعة."], "الساق لا تنزل لمستوى الجسم.", "قصر الشريط الحرقفي الظنبوبي.", ["hip", "itb", "ورك"]],
  ["scour", "Hip Scour Test", "اختبار الكشط", "ortho", "Hip", "Provoke hip joint pathology.", ["ثني الورك مع ضغط ودوران.", "راقب الألم أو الطقطقة."], "ألم أو طقطقة.", "يدعم خلل مفصلي بالورك.", ["hip", "joint", "ورك"]],
  /* ---- knee ---- */
  ["knee-rom", "Knee ROM", "قياس مدى الركبة", "ortho", "Knee", "Measure knee range of motion.", ["قِس الثني والمد بالزاوية.", "قارن بالجانب الآخر."], "محدودية واضحة.", "تتبّع مدى الركبة بعد الإصابات.", ["knee", "rom", "ركبة"]],
  ["lachman", "Lachman Test", "اختبار لاكمان", "ortho", "Knee", "Test ACL integrity.", ["ثني الركبة 20-30 درجة واسحب الظنبوب للأمام.", "قارن الإزاحة ونهاية الحركة."], "إزادة زائدة مع نهاية طرية.", "أدق اختبار للرباط الصليبي الأمامي.", ["knee", "acl", "ركبة"]],
  ["pivot-shift", "Pivot Shift Test", "اختبار المحور", "ortho", "Knee", "Test ACL rotational instability.", ["مد الركبة مع تدوير داخلي وفتح.", "راقب القفزة."], "قفظة عند حوالي 30 درجة.", "يدعم قطع الرباط الصليبي الأمامي.", ["knee", "acl", "ركبة"]],
  ["thessaly", "Thessaly Test", "اختبار ثيسالي", "ortho", "Knee", "Provoke meniscal tear.", ["قف على ساق واحدة مع ثني 20 درجة ودوران.", "راقب الألم."], "ألم أو تقفيل.", "يدعم تمزق الغضروف الهلالي.", ["knee", "meniscus", "ركبة"]],
  ["mcmurray", "McMurray Test", "اختبار ماكموري", "ortho", "Knee", "Provoke meniscal tear.", ["ثني الركبة مع دوران ومد.", "راقب الطقطقة المؤلمة."], "طقطقة مؤلمة.", "يدعم تمزق الغضروف الهلالي.", ["knee", "meniscus", "ركبة"]],
  ["patellar-apprehension", "Patellar Apprehension", "اختبار قلق الرضفة", "ortho", "Knee", "Test patellar instability.", ["ادفع الرضفة وحشياً.", "راقب الخوف أو الدفاع."], "خوف أو دفاع.", "يدعم عدم استقرار الرضفة.", ["knee", "patella", "ركبة"]],
  ["patellar-grind", "Patellar Grind", "اختبار طحن الرضفة", "ortho", "Knee", "Provoke patellofemoral pain.", ["اضغط الرضفة للأسفل واطلب انقباض الرباعية.", "راقب الألم."], "ألم أمامي.", "يدعم الألم الرضفي الفخذي.", ["knee", "patellofemoral", "ركبة"]],
  ["q-angle", "Q-Angle", "قياس الزاوية ق", "ortho", "Knee", "Measure quadriceps angle.", ["قِس الزاوية بين الحرقفي والرضفة والظنبوب.", "قارن بالقيم الطبيعية."], "زاوية أكبر من الطبيعي.", "زاوية كبيرة ترتبط بالألم الرضفي.", ["knee", "alignment", "ركبة"]],
  /* ---- ankle ---- */
  ["ankle-rom", "Ankle ROM", "قياس مدى الكاحل", "ortho", "Ankle", "Measure ankle range of motion.", ["قِس الثني الظهري والأخمصي بالزاوية.", "قارن بالجانب الآخر."], "محدودية واضحة.", "تتبّع مدى الكاحل بعد الالتواء.", ["ankle", "rom", "كاحل"]],
  ["weight-bearing-lunge", "Weight-Bearing Lunge", "اندفاع تحميل الوزن", "ortho", "Ankle", "Measure dorsiflexion.", ["ادفع الركبة للأمام فوق الأصابع وقِس المسافة.", "قارن بالجانب الآخر."], "مسافة أقل من الطبيعي.", "محدودية الثني الظهري.", ["ankle", "dorsiflexion", "كاحل"]],
  ["squeezetest", "Squeeze Test", "اختبار الضغط", "ortho", "Ankle", "Provoke syndesmotic injury.", ["اضغط الظنبوب والشظوبة معاً.", "راقب الألم."], "ألم بين العظمتين.", "يدعم إصابة المفصل الظنبوبي الشظوبي.", ["ankle", "syndesmosis", "كاحل"]],
  ["silfverskiold", "Silfverskiold Test", "اختبار سيلفرشولد", "ortho", "Ankle", "Differentiate gastroc vs soleus tightness.", ["قِس الثني الظهري مع ركبة ممدودة ومثنية.", "قارن الفرق."], "الثني الظهري يتحسن مع ثني الركبة.", "قصر العضلة السمانية.", ["ankle", "calf", "كاحل"]],
  /* ---- neuro ---- */
  ["balance-berg", "Berg Balance Scale", "مقياس بيرج للتوازن", "neuro", "Balance", "Quantify balance (0-56).", ["نفذ 14 مهمة توازن.", "سجل درجة كل مهمة من 0-4."], "درجة أقل من 45 = خطر سقوط.", "يتتبع التوازن في العصبي والمسنين.", ["balance", "neuro", "توازن"]],
  ["gait-analysis", "Observational Gait Analysis", "تحليل المشي البصري", "neuro", "Gait", "Analyze gait deviations.", ["راقب مراحل المشي من الأمام والجانب.", "سجل الانحرافات."], "انحرافات واضحة في المشي.", "يوجه تدخلات المشي.", ["gait", "neuro", "مشي"]],
  ["tone-ashworth", "Modified Ashworth Scale", "مقياس أشورث المعدل", "neuro", "Tone", "Grade spasticity (0-4).", ["حرك المفصل بسرعة وراقب المقاومة.", "سجل الدرجة."], "درجة أعلى من 0.", "يقيس التشنج في العصبي.", ["tone", "spasticity", "تشنج"]],
  ["brunnstrom", "Brunnstrom Stages", "مراحل برونستروم", "neuro", "Stroke", "Stage stroke motor recovery (I-VI).", ["قيم الحركة الإرادية والتآزرية.", "حدد المرحلة."], "المرحلة الحالية.", "يوجه علاج الشلل النصفي.", ["stroke", "recovery", "جلطة"]],
  ["updrs", "MDS-UPDRS", "مقياس باركنسون الموحد", "neuro", "Parkinson", "Quantify Parkinson's severity.", ["نفذ بنود الحركة واللاحركة.", "سجل الدرجات."], "درجة أعلى = أشد.", "يتتبع شدة باركنسون.", ["parkinson", "severity", "باركنسون"]],
  ["tug-test", "Timed Up and Go", "اختبار قم وامشِ", "neuro", "Mobility", "Time functional mobility.", ["قم وامشِ 3 أمتار وعُد واجلس.", "سجل الوقت."], "أكثر من 13.5 ثانية = خطر سقوط.", "يقيس التنقل الوظيفي.", ["mobility", "fall risk", "تنقل"]],
  ["dix-hallpike", "Dix-Hallpike Test", "اختبار ديكس هولبايك", "neuro", "Vestibular", "Diagnose BPPV.", ["من الجلوس استلقِ بسرعة مع دوران الرأس 45 درجة.", "راقب الرأرأة والدوار."], "رأرأة ودوار.", "يشخص الدوار الموضعي الحميد.", ["vestibular", "bppv", "دوار"]],
  ["vor", "VOR Test", "اختبار المنعكس الدهليزي العيني", "neuro", "Vestibular", "Test vestibulo-ocular reflex.", ["ثبّت نظرك على هدف وحرك رأسك بسرعة.", "راقب القدرة على تثبيت النظر."], "عدم القدرة على تثبيت النظر.", "قصور المنعكس الدهليزي العيني.", ["vestibular", "vor", "دوار"]],
  /* ---- cardio ---- */
  ["6mwt", "6-Minute Walk Test", "اختبار المشي 6 دقائق", "cardio", "Exercise capacity", "Measure functional aerobic capacity.", ["اطلب المشي 6 دقائق بأقصى سرعة مريحة.", "سجل المسافة."], "مسافة أقل من الطبيعي.", "يقيس القدرة الهوائية الوظيفية.", ["cardio", "aerobic", "مشي"]],
  ["bp-exercise", "BP Response to Exercise", "استجابة الضغط للتمرين", "cardio", "Blood pressure", "Monitor BP during exercise.", ["قس الضغط قبل وأثناء وبعد التمرين.", "سجل الاستجابة."], "استجابة غير طبيعية.", "يراقب استجابة الضغط للتمرين.", ["cardio", "blood pressure", "ضغط"]],
  ["hr-recovery", "Heart Rate Recovery", "استعادة معدل القلب", "cardio", "Heart rate", "Measure HR recovery post-exercise.", ["قس النبض بعد التمرين بدقيقة.", "سجل الانخفاض."], "انخفاض أقل من الطبيعي.", "مؤشر على اللياقة القلبية.", ["cardio", "heart rate", "نبض"]],
  /* ---- pediatric ---- */
  ["gmfcs", "GMFCS", "تصنيف الوظيفة الحركية", "pediatric", "Pediatric", "Classify CP motor function (I-V).", ["صنف الحركة حسب العمر والوظيفة.", "حدد المستوى."], "المستوى الحالي.", "يوجه أهداف علاج الشلل الدماغي.", ["peds", "cp", "شلل دماغي"]],
  ["milestones", "Developmental Milestones", "المعالم النمائية", "pediatric", "Pediatric", "Assess developmental milestones.", ["قارن المهارات الحركية بالعمر المتوقع.", "سجل التأخر."], "تأخر واضح.", "يكشف التأخر النمائي.", ["peds", "milestones", "أطفال"]],
  /* ---- geriatric ---- */
  ["falls-risk", "Falls Risk Assessment", "تقييم خطر السقوط", "geriatric", "Falls", "Assess fall risk.", ["نفذ اختبارات التوازن والمشي.", "سجل عوامل الخطر."], "خطر سقوط مرتفع.", "يوجه الوقاية من السقوط.", ["falls", "geriatric", "سقوط"]],
  ["tinetti", "Tinetti Scale", "مقياس تينيتي", "geriatric", "Balance", "Assess balance & gait (0-28).", ["نفذ بنود التوازن والمشي.", "سجل الدرجة."], "أقل من 19 = خطر سقوط مرتفع.", "يقيس التوازن والمشي للمسنين.", ["balance", "gait", "توازن"]],
  ["frailty", "Frailty Assessment", "تقييم الوهن", "geriatric", "Frailty", "Assess frailty.", ["قيم القوة والمشي والنشاط.", "سجل المؤشرات."], "مؤشرات وهن.", "يكشف متلازمة الوهن.", ["frailty", "geriatric", "وهن"]],
  /* ---- womens ---- */
  ["pf-assessment", "Pelvic Floor Assessment", "تقييم قاع الحوض", "womens", "Pelvic", "Assess pelvic floor function.", ["قيم قوة وتوقيت قاع الحوض.", "سجل الوظيفة."], "ضعف أو فرط توتر.", "يوجه علاج قاع الحوض.", ["womens", "pelvic floor", "قاع الحوض"]],
  ["diastasis", "Diastasis Recti Assessment", "تقييم انفصال المستقيمة", "womens", "Pelvic", "Measure diastasis recti.", ["قِس المسافة بين عضلتي البطن.", "سجل العرض."], "مسافة أكبر من الطبيعي.", "يكشف انفصال عضلتي البطن.", ["womens", "diastasis", "بطن"]],
  /* ---- NEW BATCH ---- */
  ["shoulder-sulcus", "Sulcus Sign", "علامة الأخدود", "ortho", "Shoulder", "Test multidirectional shoulder instability.", ["اسحب الذراع لأسفل وراقب الأخدود.", "قارن بالجانب الآخر."], "ظهور أخدود تحت الأخرم.", "يدعم عدم استقرار متعدد الاتجاهات.", ["shoulder", "instability", "كتف"]],
  ["shoulder-hornblower", "Hornblower Sign", "علامة نافخ البوق", "ortho", "Shoulder", "Test teres minor.", ["ارفع الذراع 90 درجة مع تدوير خارجي ضد مقاومة.", "راقب الضعف."], "ضعف في التدوير الخارجي.", "يدعم إصابة تحت الكتف/العصب الإبطي.", ["shoulder", "rotator cuff", "كتف"]],
  ["knee-pivot-shift-alt", "Lachman Alternate", "لاكمان بديل", "ortho", "Knee", "Test ACL when guarding present.", ["نفذ لاكمان مع استرخاء أو تخدير.", "قارن الإزاحة."], "إزاحة زائدة.", "بديل للاكمان عند الشد العضلي.", ["knee", "acl", "ركبة"]],
  ["hip-fadir", "FADIR Test", "اختبار فادير", "ortho", "Hip", "Provoke femoroacetabular impingement.", ["ثني الورك 90 درجة مع تقريب وتدوير داخلي.", "راقب الألم."], "ألم أمامي بالورك.", "يدعم التصادم الفخذي الحقوقي.", ["hip", "fai", "ورك"]],
  ["hip-log-roll", "Log Roll Test", "اختبار التدحرج", "ortho", "Hip", "Detect hip joint pathology.", ["دحرج الساق داخلياً وخارجياً.", "راقب الألم."], "ألم في المفصل.", "يكشف خلل مفصل الورك.", ["hip", "joint", "ورك"]],
  ["ankle-anterior-drawer", "Ankle Anterior Drawer", "درج الكاحل الأمامي", "ortho", "Ankle", "Test ATFL integrity.", ["اسحب الكعب للأمام مع ثني أخمصي.", "قارن بالجانب الآخر."], "إزاحة زائدة.", "يدعم إصابة الرباط الأمامي.", ["ankle", "atfl", "كاحل"]],
  ["ankle-talar-tilt", "Talar Tilt Test", "اختبار ميل الكعب", "ortho", "Ankle", "Test calcaneofiberal ligament.", ["اقلب الكعب للداخل.", "قارن بالجانب الآخر."], "ميل زائد.", "يدعم إصابة الرباط العقبي الشظوبي.", ["ankle", "cfl", "كاحل"]],
  ["cervical-flexion-rotation", "Flexion Rotation Test", "اختبار الثني والدوران", "ortho", "Cervical", "Test C1-C2 dysfunction (headache).", ["ثني الرقبة ثم دوران.", "قارن المدى."], "محدودية في الثني والدوران.", "يكشف خلل فقرة الأطلس والمحور.", ["neck", "headache", "رقبة"]],
  ["lumbar-instability", "Lumbar Instability Assessment", "تقييم عدم استقرار القطنية", "ortho", "Lumbar", "Detect lumbar instability.", ["نفذ حركات مع مراقبة الانزلاق.", "راقب الأعراض."], "حركة غير طبيعية.", "يكشف عدم الاستقرار القطني.", ["lumbar", "instability", "ظهر"]],
  ["neuro-motor-control", "Motor Control Assessment", "تقييم التحكم الحركي", "neuro", "Motor control", "Assess motor control.", ["نفذ حركات متحكم بها.", "سجل الجودة."], "تحكم حركي ضعيف.", "يوجه تدريب التحكم الحركي.", ["motor control", "neuro", "تحكم حركي"]],
  ["neuro-sensation", "Sensory Assessment", "تقييم الإحساس", "neuro", "Sensation", "Assess sensation by dermatome.", ["اختبر اللمس والوخز بالديرماتوم.", "سجل النتائج."], "نقص إحساس بالديرماتوم.", "يكشف الانضغاط الجذري.", ["sensation", "dermatome", "إحساس"]],
  ["cardio-vo2", "VO2 Estimation", "تقدير الحد الأقصى للأكسجين", "cardio", "Exercise capacity", "Estimate VO2 max.", ["نفذ اختبار مشي/جري وقس النبض.", "احسب التقدير."], "قيمة أقل من الطبيعي.", "يقيس اللياقة الهوائية.", ["vo2", "aerobic", "لياقة"]],
  ["peds-gait-analysis", "Pediatric Gait Analysis", "تحليل مشي الأطفال", "pediatric", "Gait", "Analyze pediatric gait.", ["راقب مشي الطفل.", "سجل الانحرافات."], "انحرافات في المشي.", "يوجه علاج مشي الأطفال.", ["peds", "gait", "مشي"]],
  ["geriatric-grip-strength", "Grip Strength Test", "قياس قوة القبضة", "geriatric", "Strength", "Measure grip strength.", ["قِس قوة القبضة بالدينامومتر.", "قارن بالقيم الطبيعية."], "قوة قبضة منخفضة.", "مؤشر على الوهن والقوة العامة.", ["grip", "strength", "قوة"]],
  ["womens-pelvic-floor-endurance", "Pelvic Floor Endurance", "تحمل قاع الحوض", "womens", "Pelvic", "Measure pelvic floor endurance.", ["اطلب قبضة قاع الحوض وثبتها.", "سجل زمن الثبات."], "زمن تحمل منخفض.", "يقيس تحمل قاع الحوض.", ["pelvic floor", "endurance", "قاع الحوض"]],
];

export const GENERATED_ASSESSMENTS: Assessment[] = A.map(
  ([id, name, arName, cat, region, purpose, stepsAr, positive, interpretation, tags]) => ({
    id, name, arName, cat, region, purpose, stepsAr, positive, interpretation, tags,
  }),
);
