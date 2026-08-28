/**
 * KNOWLEDGE LAYER — the full exercise library (all PT specialties).
 * Each entry: [id, name, arabic, region, how, dose, why, videoQuery].
 * Region tags drive case-matching: the engine picks the exercises that fit.
 */

export type ExRow = [string, string, string, string, string, string, string, string];

export const EX_ROWS: ExRow[] = [
  /* ============ CERVICAL / الرقبة ============ */
  ["chin-tuck", "Chin Tuck", "سحب الذقن", "cervical", "اسحب ذقنك للخلف كأنك تعمل ذقن مزدوجة بدون ميل الرأس.", "3×10 ثبات 5ث", "تفعيل المثبتات العنقية العميقة وعلاج الرقبة الوضعي.", "chin tuck exercise"],
  ["cervical-rotation", "Cervical Rotation", "دوران الرقبة", "cervical", "أدر رأسك لليمين واليسار ببطء لأقصى مدى مريح.", "3×10 لكل جهة", "استعادة دوران الرقبة وتقليل التيبس.", "neck rotation stretch"],
  ["cervical-sidebend", "Cervical Side Bending", "ميلان الرقبة الجانبي", "cervical", "أمل رأسك ناحية الكتف بدون رفع الكتف.", "3×10 لكل جهة", "إطالة العضلات الجانبية للرقبة.", "neck side bend stretch"],
  ["neck-extension", "Cervical Extension", "مد الرقبة", "cervical", "انظر لأعلى ببطء دون مبالغة.", "3×8", "عكس وضعيات الانحناء الأمامي المستمر.", "neck extension exercise"],
  ["levator-stretch", "Levator Scapulae Stretch", "إطالة الرافعة", "cervical", "أدر رأسك 45 درجة وانظر لإبطك واسحب بلطف.", "3×30ث لكل جهة", "علاج ألم الرقبة الخلفي الجانبي الشائع.", "levator scapulae stretch"],
  ["upper-trap-stretch", "Upper Trapezius Stretch", "إطالة الترابيزيوس العلوي", "cervical", "أمل رأسك بعيداً عن الكتف المشدود بلطف.", "3×30ث لكل جهة", "تخفيف شد الكتف العلوي المسبب للصداع.", "upper trapezius stretch"],
  ["dnf-curl", "Deep Neck Flexor Curl", "ثني المثبتات العميقة", "cervical", "على الظهر اسحب الذقن ثم ارفع الرأس سنتيمترات.", "3×10 ثبات", "تقوية المثبتات الأمامية للرقبة المزمنة.", "craniocervical flexion"],
  ["scap-squeeze", "Scapular Retraction", "عصر لوحي الكتف", "cervical", "اضغط لوحي كتفك للخلف وللأسفل.", "3×15", "تحسين وضعية الكتف ودعم الرقبة.", "scapular retraction"],
  ["neck-isometric", "Cervical Isometrics", "مقاومة الرقبة الثابتة", "cervical", "اضغط رأسك ضد يدك في 4 اتجاهات بدون حركة.", "4 اتجاهات×10 ثبات", "تقوية آمنة للرقبة الحساسة.", "neck isometric exercise"],

  /* ============ SHOULDER / الكتف ============ */
  ["pendulum", "Pendulum", "البندول", "shoulder", "انحنِ للأمام واترك ذراعك تتأرجح في دوائر.", "2×30ث", "حركة لطيفة للكتف المؤلم/المتجمد.", "pendulum shoulder exercise"],
  ["wall-walk", "Wall Walk", "مشي الأصابع على الحيطة", "shoulder", "امشِ بأصابعك لأعلى الحيطة قدر الإمكان.", "3×5", "استعادة مدى الكتف تدريجياً.", "finger walk wall shoulder"],
  ["band-er", "Band External Rotation", "دوران خارجي بالشرائط", "shoulder", "مرفقك لجسمك، اسحب الشريط للخارج.", "3×15", "تقوية تحت الشوكة أهم عضلة بالكفة.", "band external rotation shoulder"],
  ["band-ir", "Band Internal Rotation", "دوران داخلي بالشرائط", "shoulder", "مرفقك لجسمك، اسحب الشريط للداخل.", "3×15", "تقوية تحت الكتف لتوازن الكفة.", "band internal rotation shoulder"],
  ["prone-ytw", "Prone Y-T-W", "رفع واي تي دبليو", "shoulder", "على بطنك ارفع ذراعيك بأشكال Y ثم T ثم W.", "3×6 لكل شكل", "تقوية شاملة للكفة الخلفية واللوح.", "prone YTW exercise"],
  ["empty-can", "Empty Can", "العلبة الفارغة", "shoulder", "ارفع ذراعك 90 درجة أمامياً والإبهام لأسفل.", "3×10", "استهداف فوق الشوكة.", "empty can exercise"],
  ["shoulder-flexion", "Shoulder Flexion", "رفع الذراع أمامياً", "shoulder", "ارفع ذراعك أمامياً لأعلى مدى.", "3×10", "استعادة المدى الأمامي للكتف.", "shoulder flexion exercise"],
  ["shoulder-abduction", "Shoulder Abduction", "إبعاد الكتف", "shoulder", "ارفع ذراعك جانبياً حتى مستوى الكتف.", "3×10", "تقوية الدالية والمدى الجانبي.", "shoulder abduction exercise"],
  ["doorway-pec", "Doorway Pec Stretch", "إطالة الصدر بالباب", "shoulder", "ساعدك على إطار الباب وخطوة للأمام.", "3×30ث", "فتح الصدر لتحسين وضعية الكتف.", "doorway pectoral stretch"],
  ["sleeper-stretch", "Sleeper Stretch", "إطالة النائم", "shoulder", "على جنبك ادفع رسغك للأسفل بلطف.", "3×30ث", "استعادة الدوران الداخلي للكتف المتجمد.", "sleeper stretch shoulder"],
  ["serratus-punch", "Serratus Punch", "لكمة الترس الأمامي", "shoulder", "على الظهر ادفع كتفك للأعلى نحو السقف.", "3×15", "تثبيت لوح الكتف ومنع الجناح.", "serratus anterior punch"],
  ["shoulder-cars", "Shoulder CARs", "دوائر الكتف المتحكم بها", "shoulder", "دوائر بطيئة متحكم بها للكتف في كل الاتجاهات.", "2×5 لكل اتجاه", "تغذية المفصل والحفاظ على المدى.", "shoulder controlled articular rotations"],

  /* ============ ELBOW / المرفق ============ */
  ["wrist-ecce", "Wrist Extensor Eccentric", "بسط الرسغ اللامركزي", "elbow", "ساعد الرفع ثم انزل الوزن ببطء 3ث برسغك.", "3×15", "علاج مرفق التنس بالتحميل اللامركزي.", "eccentric wrist extension"],
  ["wrist-flex-stretch", "Wrist Flexor Stretch", "إطالة قابضات الرسغ", "elbow", "مد ذراعك واسحب أصابعك للخلف.", "3×30ث", "تخفيف شد مرفق الجولف.", "wrist flexor stretch"],
  ["grip-putty", "Grip Putty", "قبضة المعجون", "elbow", "اعصر معجون العلاج بأشكال مختلفة.", "3×2د", "بناء قوة القبضة بعد إصابات اليد.", "hand putty grip exercise"],
  ["elbow-flex-ext", "Elbow Flexion Extension", "ثني ومد المرفق", "elbow", "اثني ومد مرفقك لأقصى مدى.", "3×12", "استعادة مدى المرفق بعد التثبيت.", "elbow range of motion"],
  ["bicep-curl", "Bicep Curl", "ثني البايسبس", "elbow", "ارفع الوزن بثني المرفق ببطء.", "3×12", "تقوية البايسبس الوظيفية.", "bicep curl"],
  ["tricep-dip", "Tricep Extension", "مد الترايسبس", "elbow", "مد مرفقك ضد مقاومة.", "3×12", "تقوية الترايسبس للدفع.", "tricep extension"],
  ["median-nerve-glide", "Median Nerve Glide", "انزلاق العصب الأوسط", "elbow", "مد الذراع والرسغ للخلف وأمل الرأس بالتبادل.", "10 لطيفة", "علاج النفق الرسغي بالانزلاقات العصبية.", "median nerve glide"],

  /* ============ WRIST & HAND / الرسغ واليد ============ */
  ["tendon-glides", "Tendon Glides", "انزلاقات الأوتار", "wrist", "من القبضة الكاملة لأشكال الخطاف بالتتابع.", "3×10", "تحريك أوتار اليد بعد الجبائر.", "finger tendon gliding"],
  ["wrist-deviation", "Wrist Radial Ulnar Deviation", "ميلان الرسغ", "wrist", "أمل رسغك ناحية الإبهام ثم الخنصر.", "3×10", "استعادة ميلان الرسغ.", "wrist deviation exercise"],
  ["finger-abduction", "Finger Abduction", "إبعاد الأصابع", "wrist", "افرد أصابعك وأبعدها عن بعض.", "3×10", "تقوية عضلات اليد الجوهرية.", "finger abduction exercise"],
  ["thumb-opposition", "Thumb Opposition", "معارضة الإبهام", "wrist", "المس إبهامك لكل أصبع بالتتابع.", "3×10", "استعادة وظيفة الإبهام الدقيقة.", "thumb opposition exercise"],
  ["wrist-curl", "Wrist Curl", "ثني الرسغ بالوزن", "wrist", "اثني رسغك لأعلى ضد وزن خفيف.", "3×15", "تقوية قابضات الرسغ.", "wrist curl exercise"],
  ["ball-squeeze", "Ball Squeeze", "عصر الكرة", "wrist", "اعصر كرة إسفنجية بثبات.", "3×15 ثبات", "بناء قوة القبضة الوظيفية.", "hand ball squeeze exercise"],

  /* ============ THORACIC / الصدرية ============ */
  ["thoracic-ext-roller", "Thoracic Extension on Roller", "مد صدري على الأسطوانة", "thoracic", "ظهرك على فوم رول ومد جذعك للخلف.", "2×8", "عكس التحدب الوضعي.", "thoracic extension foam roller"],
  ["open-book", "Open Book", "الكتاب المفتوح", "thoracic", "على جنبك افتح ذراعك للخلف مع دوران الجذع.", "3×8 لكل جهة", "تحسين دوران الصدرية.", "open book thoracic mobility"],
  ["cat-camel", "Cat Camel", "القطة والجمل", "thoracic", "على اليدين قوّس الظهر لأعلى ثم لأسفل.", "2×10", "تسخين وحركة للعمود الفقري.", "cat camel exercise"],
  ["wall-angel", "Wall Angel", "ملائكة الحيطة", "thoracic", "ظهرك للحيطة وانزلق بذراعيك لأعلى وأسفل.", "3×8", "تحسين وضعية الكتف والصدرية.", "wall angels exercise"],
  ["thread-needle", "Thread the Needle", "تمرير الإبرة", "thoracic", "على الأربع مرر ذراعك تحت جسمك.", "3×8 لكل جهة", "دوران الصدرية اللطيف.", "thread the needle exercise"],

  /* ============ LUMBAR & CORE / القطنية والجذع ============ */
  ["mcgill-curlup", "McGill Curl-Up", "قيام ماكجيل", "lumbar", "على الظهر ارفع الرأس والكتفين سنتيمترات.", "3×8 ثبات 10ث", "تقوية البطن بدون ضغط الأقراص.", "mcgill curl up"],
  ["side-bridge", "Side Bridge", "الجسر الجانبي", "lumbar", "على الجنب ارفع الحوض على المرفق.", "3×20ث لكل جهة", "تثبيت جانبي للجذع (ماكجيل).", "side plank exercise"],
  ["bird-dog", "Bird Dog", "طائر الكلب", "lumbar", "على الأربع مد ذراع وساق معاً بثبات.", "3×8 لكل جهة", "تحكم جذري ضد الدوران.", "bird dog exercise"],
  ["press-up", "McKenzie Press-Up", "مد ماكنزي", "lumbar", "على البطن ارفع كتفيك بالذراعين والحوض ثابت.", "10 تكرارات", "مركزة ألم الساق في الانزلاق.", "mckenzie press up"],
  ["prone-lying", "Prone Lying", "الاستلقاء على البطن", "lumbar", "استلقِ على بطنك وارتخِ دقيقتين.", "3×2د", "استعادة المد القطني الطبيعي.", "prone lying mckenzie"],
  ["knee-to-chest", "Knee to Chest", "الركبة للصدر", "lumbar", "اسحب ركبة لصدر بلطف.", "3×20ث لكل ساق", "إطالة لطيفة للقطنية (لضيق القناة).", "knee to chest stretch"],
  ["pelvic-tilt", "Pelvic Tilt", "إمالة الحوض", "lumbar", "على الظهر امسح أسفل ظهرك بالأرض.", "3×15", "تفعيل الجذع وتقليل التقوس.", "pelvic tilt exercise"],
  ["dead-bug", "Dead Bug", "الحشرة الميتة", "lumbar", "على الظهر مد ذراع وساق معاً بثبات.", "3×8 لكل جهة", "ثبات جذري عميق.", "dead bug exercise"],
  ["glute-bridge", "Glute Bridge", "جسر الألوية", "lumbar", "ارفع حوضك لأعلى واضغط الألوية.", "3×15", "تقوية الألوية ودعم الظهر.", "glute bridge exercise"],
  ["single-leg-bridge", "Single Leg Bridge", "جسر بساق واحدة", "lumbar", "ارفع الحوض على ساق واحدة.", "3×10 لكل ساق", "تقوية ألوية متقدمة.", "single leg glute bridge"],
  ["hamstring-stretch", "Hamstring Stretch", "إطالة الخلفية", "lumbar", "اسحب ساقك الممدودة نحوك بلطف.", "3×30ث لكل ساق", "تخفيف شد الخلفية المسبب لألم الظهر.", "hamstring stretch"],
  ["piriformis-stretch", "Piriformis Stretch", "إطالة الكمثرية", "lumbar", "على الظهر ضع كاحل على ركبة واسحب.", "3×30ث لكل جهة", "تخفيف ألم الكمثرية الشبيه بالنسا.", "piriformis stretch"],

  /* ============ HIP / الورك ============ */
  ["clamshell", "Clamshell", "الصدفة", "hip", "على جنبك افتح الركبة العليا بدون ميل الحوض.", "3×15", "تقوية الألوية الوسطى للركبة والحوض.", "clamshell exercise"],
  ["hip-abduction-side", "Side Lying Hip Abduction", "إبعاد الورك الجانبي", "hip", "على جنبك ارفع الساق العليا مستقيمة.", "3×12", "تقوية المبعدات لخشونة الورك.", "side lying hip abduction"],
  ["hip-flexor-stretch", "Hip Flexor Stretch", "إطالة قابضة الورك", "hip", "ركبة أمام وركعة خلف وادفع الحوض.", "3×30ث لكل جهة", "تخفيف قصر القابضة المسبب لألم الظهر.", "hip flexor stretch kneeling"],
  ["hip-external-rotation", "Hip External Rotation", "دوران الورك الخارجي", "hip", "على الظهر أدر ساقك للخارج.", "3×12", "استعادة دوران الورك.", "hip external rotation exercise"],
  ["standing-hip-extension", "Standing Hip Extension", "مد الورك واقفاً", "hip", "ادفع ساقك للخلف بدون تقوس الظهر.", "3×12", "تقوية الألوية الكبرى.", "standing hip extension"],
  ["hip-adduction", "Hip Adduction", "تقريب الورك", "hip", "على جنبك ارفع الساق السفلى لأعلى.", "3×12", "تقوية المقربات.", "hip adduction exercise"],
  ["monster-walk", "Lateral Band Walk", "مشية الوحش الجانبية", "hip", "شريط فوق الركبتين وخطوات جانبية.", "3×10 خطوات", "تفعيل الألوية الوسطى الديناميكي.", "lateral band walk monster"],
  ["hip-90-90", "90/90 Hip Switch", "تبديل الورك 90/90", "hip", "اجلس 90/90 وبدّل بين الجانبين.", "2×8", "مرونة الورك الشاملة.", "90 90 hip stretch"],

  /* ============ KNEE / الركبة ============ */
  ["quad-sets", "Quad Sets", "انقباض الرباعية", "knee", "اضغط باطن الركبة للأرض وثبت.", "3×10 ثبات", "إيقاظ الرباعية بعد إصابات الركبة.", "quad sets exercise"],
  ["slr", "Straight Leg Raise", "رفع الساق المستقيمة", "knee", "ارفع ساقك الممدودة لارتفاع الركبة الأخرى.", "3×10", "تقوية الرباعية بدون حمل.", "straight leg raise"],
  ["heel-slides", "Heel Slides", "انزلاق الكعب", "knee", "اسحب كعبك ناحيتك بثني الركبة.", "3×10", "استعادة ثني الركبة تدريجياً.", "heel slides exercise"],
  ["mini-squat", "Mini Squat", "قرفصاء جزئية", "knee", "انزل لثني 30-60 درجة والركبة فوق القدم.", "3×12", "تحميل مغلق آمن للركبة.", "mini squat exercise"],
  ["step-up", "Step Up", "الصعود على درجة", "knee", "اصعد على درجة 15-20 سم ببطء.", "3×10 لكل ساق", "قوة وظيفية للسلالم.", "step up exercise"],
  ["tke", "Terminal Knee Extension", "مد الركبة النهائي", "knee", "مد ركبتك ضد شريط مثبت.", "3×15", "تقوية الرباعية النهائية المهمة.", "terminal knee extension band"],
  ["wall-sit", "Wall Sit", "الجلوس على الحيطة", "knee", "انزل على الحيطة لثني 45-60 درجة وثبت.", "3×30ث", "تحمل الرباعية الثابت.", "wall sit exercise"],
  ["leg-press", "Leg Press", "دفع الساق", "knee", "ادفع الوزن بساقيك على جهاز الدفع.", "3×12", "تقوية شاملة للطرف السفلي.", "leg press exercise"],
  ["hamstring-curl", "Hamstring Curl", "ثني الخلفية", "knee", "اثني ركبتك ضد مقاومة.", "3×12", "تقوية الخلفية لتوازن الركبة.", "hamstring curl exercise"],
  ["nordic-curl", "Nordic Hamstring Curl", "الشمالى للخلفية", "knee", "اثبت كاحليك وامل جذعك للأمام ببطء.", "3×5", "أقوى وقاية من شد الخلفية.", "nordic hamstring curl"],
  ["single-leg-squat", "Single Leg Squat", "قرفصاء بساق واحدة", "knee", "انزل على ساق واحدة مع تحكم.", "3×8 لكل ساق", "قوة وتحكم متقدم للركبة.", "single leg squat exercise"],
  ["calf-raise", "Calf Raise", "رفع الكعب", "knee", "اصعد على أصابعك 3ث وانزل 3ث.", "3×15", "بناء السمانة للركبة والمشي.", "calf raise exercise"],

  /* ============ ANKLE & FOOT / الكاحل والقدم ============ */
  ["ankle-alphabet", "Ankle Alphabet", "أبجدية الكاحل", "ankle", "ارسم الحروف بطرف قدمك في الهواء.", "2×الأبجدية", "استعادة كل اتجاهات الكاحل.", "ankle alphabet exercise"],
  ["ankle-4way", "4-Way Ankle Band", "مقاومة الكاحل الرباعية", "ankle", "شرائط: ثني أخمصي/ظهري/داخل/خارج.", "3×15 لكل اتجاه", "تقوية شاملة حول الكاحل.", "4 way ankle exercise"],
  ["single-leg-balance", "Single Leg Balance", "التوازن على ساق", "ankle", "قف على ساق واحدة وتقدم بإغلاق العين.", "3×45ث", "إعادة بناء الإدراك الحسي ومنع التكرار.", "single leg balance exercise"],
  ["towel-scrunch", "Towel Scrunch", "تجفيف المنشفة", "ankle", "اجمع منشفة بأصابع قدمك.", "3×2د", "تقوية عضلات القدم الجوهرية.", "towel scrunches foot"],
  ["eccentric-calf", "Alfredson Heel Drop", "نزلات ألفريدسون", "ankle", "على حافة درجة انزل بكعبك ببطء.", "3×15 مرتين يومياً", "علاج أكيلس بالتحميل اللامركزي.", "alfredson eccentric heel drop"],
  ["rathleff", "Rathleff Heel Raise", "رفع راثليف", "ankle", "منشفة تحت الأصابع وارفع الكعب 3-2-3ث.", "3×12 مع زيادة حمل", "علاج اللفافة الأخمصية عالي الحمل.", "rathleff protocol"],
  ["bent-knee-calf", "Bent Knee Calf Raise", "رفع كعب بركبة مثنية", "ankle", "ارفع كعبك وركبتك مثنية قليلاً.", "3×15", "استهداف العضلة النعلية.", "bent knee calf raise soleus"],
  ["foot-short", "Short Foot Exercise", "القدم القصيرة", "ankle", "اسحب مقدمة قدمك للخلف بدون ثني الأصابع.", "3×10 ثبات", "تفعيل قوس القدم.", "short foot exercise"],
  ["ankle-eversion", "Ankle Eversion", "قلب القدم للخارج", "ankle", "اقلب قدمك للخارج ضد شريط.", "3×15", "تقوية الشظوية لمنع الالتواء.", "ankle eversion band"],

  /* ============ NEURO / العصبي ============ */
  ["sit-to-stand", "Sit to Stand", "قيام وجلوس", "neuro", "قم واجلس من كرسي بتحكم.", "3×10", "أهم تمرين وظيفي للجلطة والمسنين.", "sit to stand exercise"],
  ["weight-shift", "Weight Shifting", "تحويل الوزن", "neuro", "على القدمين حوّل وزنك يمين ويسار.", "3×10", "تحسين توزيع الوزن بعد الشلل النصفي.", "weight shifting balance"],
  ["bridging-neuro", "Bridging", "الجسر", "neuro", "ارفع حوضك على القدمين.", "3×10", "تقوية الجذع والألوية للعصبي.", "bridging exercise stroke"],
  ["tandem-stance", "Tandem Stance", "الوقوف المتلاصق", "neuro", "قف بكعب قدم أمام أصابع الأخرى.", "3×30ث", "تدريب التوازن الثابت.", "tandem stance balance"],
  ["tandem-walk", "Tandem Walking", "المشي المتلاصق", "neuro", "امشِ بكعب قدم أمام أصابع الأخرى.", "3×10 خطوات", "توازن ديناميكي متقدم.", "tandem walking balance"],
  ["marching", "High Step Marching", "المشي بخطوات عالية", "neuro", "امشِ في المكان رافعاً ركبتيك.", "3×1د", "عكس صغر الخطوات في باركنسون.", "high stepping march"],
  ["mirror-therapy", "Mirror Therapy", "العلاج بالمرآة", "neuro", "حرك الطرف السليم أمام مرآة كأنه المصاب.", "15د يومياً", "إعادة تدريب الدماغ بعد الشلل النصفي.", "mirror therapy stroke"],
  ["facial-exercises", "Facial Retraining", "إعادة تدريب الوجه", "neuro", "أمام المرآة: رفع حاجب، إقفال عين، ابتسامة.", "3×5 لكل حركة", "علاج شلل الوجه (بيل).", "facial exercises bells palsy"],
  ["dual-task-walk", "Dual Task Walking", "المشي بمهمة مزدوجة", "neuro", "امشِ مع العد أو حمل شيء.", "3×2د", "تدريب انتباه مزدوج للعصبي.", "dual task walking"],

  /* ============ VESTIBULAR / الدهليزي ============ */
  ["gaze-stability", "Gaze Stabilization", "تثبيت النظر", "vestibular", "ثبّت نظرك على هدف وحرك رأسك يمين/يسار.", "3×1د", "إعادة تدريب المنعكس الدهليزي العيني.", "gaze stabilization exercise"],
  ["epley", "Epley Maneuver", "مناورة إيبلي", "vestibular", "سلسلة أوضاع استلقاء وتدوير رأس.", "جلسة واحدة", "إعادة تموضع بلورات الدوار الموضعي.", "epley maneuver"],
  ["brandt-daroff", "Brandt Daroff", "براندر داروف", "vestibular", "انتقالات جلوس جانبية متكررة.", "3×5 لكل جهة", "تعويد الدماغ على الدوار.", "brandt daroff exercise"],
  ["head-turns", "Head Turns", "دوران الرأس", "vestibular", "أدر رأسك يمين/يسار مع تثبيت النظر.", "3×10", "تحسين حركة الرأس الدهليزية.", "head turn vestibular exercise"],

  /* ============ CARDIO / القلب والصدر ============ */
  ["diaphragmatic-breathing", "Diaphragmatic Breathing", "التنفس الحجابي", "cardio", "يد على البطن، استنشق فتمتلئ البطن.", "5د مرتين يومياً", "أساس التأهيل الرئوي وتهدئة الأعصاب.", "diaphragmatic breathing exercise"],
  ["pursed-lip", "Pursed Lip Breathing", "الزفير بالشفايف المضمومة", "cardio", "استنشق من الأنف وازفر بشفايف مضمومة ببطء.", "5د", "تحسين الزفير في السدة الرئوية.", "pursed lip breathing"],
  ["walking-program", "Walking Program", "برنامج المشي", "cardio", "امشِ بسرعة معتدلة متدرجة.", "20-30د يومياً", "الأيروبيك الأساسي للتأهيل.", "walking exercise program"],
  ["incentive-spirometry", "Incentive Spirometry", "التنفس التحفيزي", "cardio", "استنشق بعمق في الجهاز لرفع المؤشر.", "10 تكرارات كل ساعة", "منع الالتهاب الرئوي بعد الجراحة.", "incentive spirometry"],
  ["active-cycle-breathing", "Active Cycle of Breathing", "دورة التنفس النشطة", "cardio", "تنفس متدرج مع زفير قوي لإخراج البلغم.", "3 دورات", "تنظيف الشعب الهوائية.", "active cycle breathing technique"],

  /* ============ GERIATRIC / المسنين ============ */
  ["chair-stand", "Chair Stand", "القيام من الكرسي", "geriatric", "قم من الكرسي بدون استخدام اليدين.", "3×8", "قوة وظيفية للمسنين.", "chair stand test exercise"],
  ["heel-toe-walk", "Heel Toe Walk", "المشي على الكعب والأصابع", "geriatric", "امشِ على الكعبين ثم الأصابع.", "3×10 خطوات", "توازن وقوة للمسنين.", "heel toe walking"],
  ["step-over", "Step Over Obstacles", "الخطو فوق عوائق", "geriatric", "اخطُ فوق عوائق صغيرة.", "3×10", "تدريب تجاوز العوائق للمسنين.", "step over obstacles exercise"],
  ["backward-walking", "Backward Walking", "المشي للخلف", "geriatric", "امشِ للخلف ببطء بأمان.", "3×10 خطوات", "توازن متقدم ووقاية السقوط.", "backward walking exercise"],

  /* ============ MORE SHOULDER / كتف إضافي ============ */
  ["shoulder-clock", "Shoulder Clock", "ساعة الكتف", "shoulder", "على الحيطة حرك إصبعك في أرقام الساعة.", "2×دورة كاملة", "مدى كتف متحكم به في كل الاتجاهات.", "shoulder clock exercise"],
  ["cross-body-stretch", "Cross Body Stretch", "إطالة عبر الجسم", "shoulder", "اسحب ذراعك عبر صدرك بلطف.", "3×30ث", "إطالة الكفة الخلفية للكتف.", "cross body shoulder stretch"],
  ["shoulder-shrugs", "Shoulder Shrugs", "هز الكتفين", "shoulder", "ارفع كتفيك لأذنيك ثم أنزلهما ببطء.", "3×15", "إرخاء وتفعيل الترابيزيوس العلوي.", "shoulder shrugs exercise"],
  ["band-pulldown", "Band Pull Down", "سحب الشريط لأسفل", "shoulder", "اسحب شريطاً علوياً لمرفقيك.", "3×12", "تقوية العريضة الظهرية.", "band lat pulldown"],
  ["pushup-plus", "Push-Up Plus", "ضغط مع زيادة", "shoulder", "تمرين ضغط مع دفع إضافي في الأعلى.", "3×10", "تقوية الترس الأمامي والثبات الكتفي.", "push up plus exercise"],
  ["codman", "Codman Circles", "دوائر كودمان", "shoulder", "دوائر كتف متدرجة على منضدة.", "2×10", "حركة كتف لطيفة بعد الإصابة.", "codman pendulum circles"],
  ["shoulder-ladder", "Shoulder Ladder", "سلم الكتف", "shoulder", "تسلق بأصابعك على سلم حيطة.", "3×5", "استعادة مدى الكتف تدريجياً.", "finger ladder shoulder"],

  /* ============ MORE KNEE / ركبة إضافي ============ */
  ["patellar-mob", "Patellar Mobilization", "تحريك الرضفة", "knee", "حرك رضفتك في 4 اتجاهات بلطف.", "2×10 لكل اتجاه", "منع التصاقات الرضفة بعد الجراحة.", "patellar mobilization"],
  ["bike-stationary", "Stationary Bike", "الدراجة الثابتة", "knee", "بدل على دراجة ثابتة بمقاومة خفيفة.", "10-20د", "أيروبيك منخفض الحمل للركبة.", "stationary bike knee"],
  ["lateral-stepdown", "Lateral Step Down", "نزول جانبي", "knee", "انزل جانبياً من درجة بتحكم.", "3×10 لكل ساق", "قوة وتحكم في النزول للركبة.", "lateral step down exercise"],
  ["quad-ham-balance", "Quad Ham Balance", "توازن الرباعية والخلفية", "knee", "قارن قوة الرباعية والخلفية وقوِّ الضعيف.", "حسب الاحتياج", "توازن عضلي يقي إصابات الركبة.", "quad hamstring ratio"],
  ["bfr-walk", "BFR Walking", "مشي بتقييد التدفق", "knee", "امشِ بأحزمة تقييد تدفق خفيفة.", "10-15د", "تقوية بحمل منخفض بعد الجراحة.", "blood flow restriction walking"],
  ["pool-walking", "Pool Walking", "المشي في الماء", "knee", "امشِ في حمام السباحة.", "15-20د", "تحمل وزني مخفف للركبة الخشنة.", "pool walking exercise"],
  ["figure-8-walk", "Figure 8 Walk", "مشي شكل 8", "knee", "امشِ في مسار على شكل رقم 8.", "3×دورتين", "تدريب تغيير اتجاه للركبة.", "figure 8 walking exercise"],

  /* ============ MORE HIP & CORE / ورك وجذع إضافي ============ */
  ["lunge", "Forward Lunge", "الاندفاع الأمامي", "hip", "اخطُ للأمام وانزل بركبتك 90 درجة.", "3×10 لكل ساق", "قوة وورك وركبة وظيفية.", "forward lunge exercise"],
  ["reverse-lunge", "Reverse Lunge", "الاندفاع الخلفي", "hip", "اخطُ للخلف وانزل بتحكم.", "3×10 لكل ساق", "قوة ألوية مع حماية الركبة.", "reverse lunge exercise"],
  ["romanian-deadlift", "Romanian Deadlift", "الديدلفت الروماني", "hip", "انحنِ للأمام بوركك مع ظهر مستقيم.", "3×10", "تقوية الخلفية والألوية.", "romanian deadlift"],
  ["hip-thrust", "Hip Thrust", "دفع الورك", "hip", "ارفع وركك من على مقعد بالكتفين.", "3×12", "أقوى تمرين للألوية الكبرى.", "hip thrust exercise"],
  ["plank", "Front Plank", "البلانك الأمامي", "lumbar", "ثبت جسمك مستقيماً على الساعدين.", "3×30ث", "ثبات جذري شامل.", "plank exercise"],
  ["pallof-press", "Pallof Press", "ضغط بالوف", "lumbar", "ادفع شريطاً جانبياً للأمام وقاوم الدوران.", "3×10 لكل جهة", "ثبات جذري ضد الدوران.", "pallof press exercise"],
  ["farmer-carry", "Farmer Carry", "حمل الفلاح", "lumbar", "امشِ حاملاً وزنين ثقيلين.", "3×30ث", "ثبات جذري وقوة وظيفية.", "farmer carry exercise"],

  /* ============ MORE NEURO / عصبي إضافي ============ */
  ["reaching-tasks", "Reaching Tasks", "مهام الوصول", "neuro", "امدد ذراعك لأهداف في اتجاهات مختلفة.", "3×10", "تدريب وظيفي للطرف العلوي بعد الجلطة.", "reaching exercise stroke"],
  ["grasp-release", "Grasp and Release", "قبض وإفلات", "neuro", "اقبض وأفلت أشياء بأحجام مختلفة.", "3×10", "استعادة وظيفة اليد بعد الشلل.", "grasp release exercise"],
  ["standing-balance-foam", "Balance on Foam", "التوازن على إسفنج", "neuro", "قف على سطح إسفنجي طري.", "3×30ث", "تحدي توازن متقدم.", "balance foam exercise"],
  ["obstacle-course", "Obstacle Course", "مسار العوائق", "neuro", "امشِ عبر مسار عوائق متنوع.", "3×دورة", "مشي وظيفي متعدد التحديات.", "obstacle course gait"],
  ["stair-training", "Stair Training", "تدريب السلالم", "neuro", "اصعد وانزل السلالم بتحكم.", "3×دورة", "وظيفة أساسية للعصبي والمسنين.", "stair climbing training"],
  ["treadmill-walk", "Treadmill Walking", "المشي على السير", "neuro", "امشِ على سير كهربائي بسرعة مضبوطة.", "10-20د", "مشي متكرر عالي الجرعة.", "treadmill walking rehab"],
  ["arm-ergometry", "Arm Ergometry", "دراجة الذراعين", "neuro", "بدل بيدك على دراجة الذراعين.", "10-15د", "أيروبيك للطرف العلوي للعصبي.", "arm ergometer exercise"],

  /* ============ WOMEN'S HEALTH / صحة المرأة ============ */
  ["kegel", "Kegel Exercise", "تمارين كيجل", "womens", "اقبض عضلات قاع الحوض وثبت ثم أرخِ.", "3×10 ثبات", "علاج السلس وتقوية قاع الحوض.", "kegel exercise"],
  ["pelvic-floor-relax", "Pelvic Floor Relaxation", "إرخاء قاع الحوض", "womens", "تنفس عميق مع إرخاء قاع الحوض.", "5د", "علاج فرط توتر قاع الحوض.", "pelvic floor relaxation"],
  ["prenatal-squat", "Prenatal Squat", "قرفصاء الحمل", "womens", "قرفصاء آمنة أثناء الحمل.", "3×10", "تقوية آمنة للحامل.", "pregnancy squat exercise"],
  ["bird-dog-pregnancy", "Bird Dog (Pregnancy)", "طائر الكلل للحامل", "womens", "على الأربع مد ذراع وساق بتحكم.", "3×8", "ثبات جذري آمن للحامل.", "bird dog pregnancy"],

  /* ============ POST-OP / ما بعد الجراحة ============ */
  ["ankle-pumps", "Ankle Pumps", "مضخات الكاحل", "postop", "حرك قدمك لأعلى وأسفل بعد الجراحة.", "20 كل ساعة", "منع الجلطات بعد الجراحة/الرقود.", "ankle pumps exercise"],
  ["quad-sets-postop", "Quad Sets Post-Op", "انقباض الرباعية بعد الجراحة", "postop", "اضغط باطن الركبة بعد جراحة الركبة.", "3×10", "إيقاظ الرباعية بعد الجراحة.", "quad sets after knee surgery"],
  ["shoulder-pendulum-postop", "Pendulum Post-Op", "البندول بعد جراحة الكتف", "postop", "بندول لطيف بعد جراحة الكتف.", "2×30ث", "حركة آمنة بعد جراحة الكتف.", "pendulum after shoulder surgery"],
  ["deep-breathing-postop", "Deep Breathing Post-Op", "تنفس عميق بعد الجراحة", "postop", "تنفس عميق بعد جراحات الصدر/البطن.", "10 كل ساعة", "منع مضاعفات الرئة بعد الجراحة.", "deep breathing after surgery"],

  /* ============ FLEXIBILITY / مرونة عامة ============ */
  ["hip-flexor-90-90", "Hip Flexor 90-90 Stretch", "إطالة القابضة 90-90", "hip", "وضعية 90-90 مع ميل للأمام.", "2×30ث لكل جهة", "مرونة قابضة الورك العميقة.", "90 90 hip flexor stretch"],
  ["quad-stretch-standing", "Standing Quad Stretch", "إطالة الرباعية واقفاً", "hip", "اسحب كعبك لأليتك واقفاً.", "3×30ث لكل ساق", "إطالة الرباعية.", "standing quad stretch"],
  ["itb-stretch", "ITB Stretch", "إطالة الشريط الظنبوبي", "hip", "اخط ساقك للخلف وأمل جذعك بعيداً.", "3×30ث", "إطالة الشريط الحرقفي الظنبوبي.", "IT band stretch"],
  ["lat-stretch", "Lat Stretch", "إطالة العريضة", "thoracic", "مد ذراعك على الحيطة وامل بعيداً.", "3×30ث", "مرونة العريضة الظهرية.", "lat stretch exercise"],
  ["wrist-flexor-stretch", "Wrist Flexor Stretch", "إطالة قابضات الرسغ", "wrist", "مد الذراع واسحب الأصابع للخلف.", "3×30ث", "مرونة الرسغ.", "wrist flexor stretch"],
  ["calf-stretch-wall", "Wall Calf Stretch", "إطالة السمانة بالحيطة", "ankle", "ادفع الحيطة بساق ممدودة خلفك.", "3×30ث", "إطالة السمانة للأكيلس.", "wall calf stretch"],

  /* ============ ADDITIONAL / إضافي شامل ============ */
  ["shoulder-ir-stretch", "Shoulder IR Stretch", "إطالة الدوران الداخلي", "shoulder", "مد ذراعك خلف ظهرك وارفعه بلطف.", "3×30ث", "استعادة الدوران الداخلي للكتف.", "shoulder internal rotation stretch"],
  ["thoracic-rotation-prone", "Prone Thoracic Rotation", "دوران صدري على البطن", "thoracic", "على البطن أدر جذعك وجانبك للأعلى.", "3×8 لكل جهة", "مرونة الصدرية للدوران.", "prone thoracic rotation"],
  ["hip-airplane", "Hip Airplane", "طائرة الورك", "hip", "على ساق واحدة امل جذعك للأمام مع فتح الذراعين.", "2×5 لكل ساق", "توازن وورك متقدم.", "hip airplane exercise"],
  ["copenhagen-plank", "Copenhagen Plank", "بلانك كوبنهاجن", "hip", "بلانك جانبي بساقك العليا على مقعد.", "3×15ث", "تقوية المقربات للوقاية.", "copenhagen plank exercise"],
  ["soleus-raise", "Soleus Raise", "رفع النعلية", "ankle", "ارفع كعبك وركبتك مثنية 45 درجة.", "3×15", "استهداف النعلية للعدائين.", "soleus raise exercise"],
  ["toe-yoga", "Toe Yoga", "يوغا الأصابع", "ankle", "ارفع إبهامك وحده ثم الباقي.", "3×10", "تحكم دقيق بأصابع القدم.", "toe yoga exercise"],
  ["neck-retraction-prone", "Prone Neck Retraction", "سحب الرقبة على البطن", "cervical", "على البطن اسحب ذقنك للخلف.", "3×10", "تقوية المثبتات العنقية.", "prone cervical retraction"],
  ["wrist-radial-dev", "Radial Deviation Strength", "قوة الميلان الكعبري", "wrist", "امل رسغك ناحية الإبهام ضد وزن.", "3×12", "تقوية ميلان الرسغ الكعبري.", "radial deviation exercise"],
  ["hip-clock", "Hip Clock", "ساعة الورك", "hip", "على ساق واحدة حرك ساقك الأخرى في أرقام الساعة.", "2×نصف دورة", "مدى وورك متحكم به.", "hip clock exercise"],
  ["single-leg-rdl", "Single Leg RDL", "ديدلفت بساق واحدة", "hip", "على ساق واحدة انحنِ للأمام مع مد الأخرى.", "3×8 لكل ساق", "قوة خلفية وتوازن.", "single leg romanian deadlift"],
  ["band-row", "Band Row", "سحب الشريط", "shoulder", "اسحب شريطاً نحو صدرك.", "3×12", "تقوية الظهر واللوح.", "band row exercise"],
  ["wall-slide", "Wall Slide", "انزلاق الحيطة", "thoracic", "ظهرك للحيطة وانزلق لأسفل كقرفصاء.", "3×10", "قوة ووضعية للجذع.", "wall slide exercise"],
  ["ankle-dorsiflexion-mob", "Ankle Dorsiflexion Mobility", "مرونة الثني الظهري", "ankle", "ادفع ركبتك للأمام فوق أصابع قدمك.", "3×10", "مرونة الثني الظهري للمشي.", "ankle dorsiflexion mobility"],
  ["glute-med-kickback", "Glute Med Kickback", "رفسة الألوية الوسطى", "hip", "على الأربع ارفع ساقك جانبياً.", "3×12", "تقوية الألوية الوسطى.", "glute med kickback"],
  ["chest-opener", "Chest Opener", "فتح الصدر", "thoracic", "شبك يديك خلفك وارفعهما بلطف.", "3×30ث", "فتح الصدر وعكس الانحناء.", "chest opener stretch"],
  ["balance-head-turn", "Balance with Head Turns", "توازن مع دوران الرأس", "vestibular", "قف على ساق وأدر رأسك يمين/يسار.", "3×20ث", "توازن مع تحدٍ دهليزي.", "balance head turns"],

  /* ============ NEW BATCH / دفعة جديدة شاملة ============ */
  ["cervical-chin-tuck-prone", "Prone Chin Tuck", "سحب الذقن على البطن", "cervical", "على بطنك اسحب ذقنك للخلف ضد الجاذبية.", "3×10", "تقوية المثبتات العنقية العميقة.", "prone chin tuck exercise"],
  ["scapular-clock", "Scapular Clock", "ساعة لوح الكتف", "shoulder", "حرك لوح كتفك في أرقام الساعة.", "2×دورة", "تحكم في لوح الكتف.", "scapular clock exercise"],
  ["prone-snow-angel", "Prone Snow Angel", "ملاك الثلج على البطن", "shoulder", "على بطنك حرك ذراعيك كملاك الثلج.", "3×8", "تقوية الكفة الخلفية واللوح.", "prone snow angel"],
  ["banded-pullover", "Band Pullover", "سحب الشريط فوق الرأس", "shoulder", "اسحب شريطاً من فوق الرأس لأسفل.", "3×12", "تقوية العريضة الظهرية.", "band pullover exercise"],
  ["wrist-radial-dev-strength", "Radial Deviation Strength", "قوة الميلان الكعبري", "wrist", "امل رسغك ناحية الإبهام ضد وزن.", "3×12", "تقوية ميلان الرسغ.", "radial deviation strength"],
  ["lumbar-rotation-stretch", "Lumbar Rotation Stretch", "إطالة الدوران القطني", "lumbar", "على الظهر أدر ركبتيك للجانبين.", "3×30ث لكل جهة", "مرونة الدوران القطني.", "lumbar rotation stretch"],
  ["hip-clock-exercise", "Hip Clock Exercise", "ساعة الورك", "hip", "على ساق واحدة حرك الأخرى في أرقام الساعة.", "2×نصف دورة", "مدى وورك متحكم به.", "hip clock exercise"],
  ["knee-extension-mob", "Knee Extension Mobility", "مرونة مد الركبة", "knee", "مد ركبتك تماماً مع ضغط لطيف.", "3×10", "استعادة مد الركبة.", "knee extension mobility"],
  ["single-leg-hop", "Single Leg Hop", "القفز على ساق واحدة", "knee", "اقفز على ساق واحدة بتحكم.", "3×8", "قوة انفجارية للركبة.", "single leg hop exercise"],
  ["ankle-eversion-strength", "Ankle Eversion Strength", "قوة قلب القدم", "ankle", "اقلب قدمك للخارج ضد شريط.", "3×15", "تقوية الشظوية.", "ankle eversion strength"],
  ["toe-walking", "Toe Walking", "المشي على الأصابع", "ankle", "امشِ على أصابع قدميك.", "3×10 خطوات", "قوة السمانة والتوازن.", "toe walking exercise"],
  ["neuro-arm-ergometry", "Arm Ergometry", "دراجة الذراعين", "neuro", "بدل بيدك على دراجة الذراعين.", "10-15د", "أيروبيك للطرف العلوي.", "arm ergometry exercise"],
  ["neuro-stepper", "Recumbent Stepper", "الدراجة المائلة", "neuro", "بدل على دراجة مائلة.", "10-15د", "أيروبيك آمن للعصبي.", "recumbent stepper exercise"],
  ["vestibular-walking", "Vestibular Walking", "المشي الدهليزي", "vestibular", "امشِ مع إدارة الرأس يمين/يسار.", "3×2د", "تدريب دهليزي أثناء المشي.", "vestibular walking exercise"],
  ["cardio-step-test", "Step Aerobic", "الأيروبيك بالدرجة", "cardio", "اصعد وانزل على درجة بإيقاع.", "10-15د", "أيروبيك بالدرجة.", "step aerobic exercise"],
  ["peds-tummy-time", "Tummy Time", "وقت البطن للرضع", "peds", "ضع الرضيع على بطنه تحت الإشراف.", "عدة مرات يومياً", "تطوير الحركة للرضع.", "tummy time exercise"],
  ["peds-supported-standing", "Supported Standing", "الوقوف المدعوم", "peds", "ساعد الطفل على الوقوف بدعم.", "عدة مرات", "تطوير الوقوف للأطفال.", "supported standing children"],
  ["geriatric-sit-stand-power", "Sit-Stand Power", "قوة القيام والجلوس", "geriatric", "قم واجلس بسرعة متحكم بها.", "3×8", "قوة وظيفية للمسنين.", "sit stand power exercise"],
  ["geriatric-obstacle-walk", "Obstacle Walking", "المشي بين العوائق", "geriatric", "امشِ بين عوائق آمنة.", "3×دورة", "تدريب تجاوز العوائق.", "obstacle walking elderly"],
  ["womens-diaphragm-breathing", "Diaphragmatic Breathing (Pelvic)", "التنفس الحجابي للحوض", "womens", "تنفس حجابي مع إرخاء قاع الحوض.", "5د", "تنسيق التنفس مع قاع الحوض.", "diaphragmatic breathing pelvic floor"],
  ["postop-shoulder-er", "Post-Op Shoulder ER", "دوران خارجي بعد جراحة الكتف", "postop", "دوران خارجي لطيف بعد جراحة الكتف.", "3×10", "استعادة الدوران بعد الجراحة.", "post shoulder surgery external rotation"],
  ["postop-hip-abduction", "Post-Op Hip Abduction", "إبعاد الورك بعد الجراحة", "postop", "إبعاد الورك بلطف بعد الجراحة.", "3×10", "تقوية المبعدات بعد جراحة الورك.", "post hip surgery abduction"],
  ["flexibility-cat-cow", "Cat Cow Stretch", "إطالة القطة والبقرة", "lumbar", "على الأربع قوّس الظهر لأعلى ولأسفل.", "2×10", "مرونة العمود الفقري.", "cat cow stretch"],
  ["flexibility-child-pose", "Child Pose", "وضعية الطفل", "lumbar", "اجلس على كعبيك وامتد للأمام.", "3×30ث", "إطالة لطيفة للظهر.", "child pose stretch"],
  ["flexibility-worlds-greatest", "World's Greatest Stretch", "أعظم إطالة", "lumbar", "اندفاع مع دوران وامتداد.", "2×5 لكل جهة", "إطالة شاملة للجسم.", "worlds greatest stretch"],
];
