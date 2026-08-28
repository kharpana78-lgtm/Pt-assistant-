/**
 * KNOWLEDGE LAYER — the physiotherapy topic encyclopedia (400+ entries).
 * Every entry is searchable in Arabic & English and feeds the assistant's
 * answers, stickies, handwritten notes and protocol selection.
 * Format: [english, arabic, category, brief (AR), technique-ids]
 */

export interface Topic {
  en: string;
  ar: string;
  cat: string;
  brief: string;
  tech: string[];
}

type Row = [string, string, string, string, string];

const R: Row[] = [
  /* ================= CERVICAL (26) ================= */
  ["Cervicogenic headache", "الصداع عنقي المنشأ", "cervical", "صداع يبدأ من الرقبة ويتحسن بعلاج الفقرات العنقية العلوية والعضلات.", "maitland,exercise"],
  ["Cervical radiculopathy", "الانضغاط الجذري العنقي", "cervical", "ألم وتنميل ينتشر للذراع من جذر عصبي عنقي — سبورلنج موجب.", "mckenzie,traction,neurodyn"],
  ["Cervical myelopathy", "اعتلال النخاع العنقي", "cervical", "ضغط على الحبل الشوكي العنقي: خبط باليدين واضطراب مشي — إحالة عاجلة بلا تلاعب.", ""],
  ["Whiplash-associated disorder", "إصابة التسارع العنقية", "cervical", "إصابة تسارع وتباطؤ: حركة مبكرة وطمأنة أفضل من الجبيرة.", "exercise,maitland"],
  ["Acute torticollis", "الصعر الحاد", "cervical", "تيبس رقبة مفاجئ بعد نوم غلط — حرارة وحركة لطيفة أيام ويخف.", "softtissue,exercise"],
  ["Cervical facet syndrome", "متلازمة المفاصل الوجهية العنقية", "cervical", "ألم موضعي يزداد مع المد والميلان الخلفي.", "maitland,exercise"],
  ["Cervical disc herniation", "انزلاق غضروفي عنقي", "cervical", "قرص عنقي يضغط جذراً أو نخاعاً — اتجاهي ماكنزي مع الحذر.", "mckenzie,traction"],
  ["Cervical instability", "عدم الثبات العنقي", "cervical", "ارتخاء أربطة عنقية (روماتويد/داون): تقوية لطيفة بلا تلاعب.", "exercise"],
  ["Text neck / postural neck pain", "ألم الرقبة الوضعي", "cervical", "ألم من الأوضاع الثابتة — تعديل بيئة العمل وتقوية المثبتات.", "exercise,softtissue"],
  ["Thoracic outlet syndrome", "متلازمة مخرج الصدر", "cervical", "انضغاع الضفيرة أو الأوعية بين الرقبة والصدر — اختبار روز.", "exercise,neurodyn"],
  ["Cervical stenosis", "ضيق القناة العنقية", "cervical", "ضيق القناة: أعراض نخاعية مع المشي — مرونة وتوازن بلا مد قسري.", "exercise"],
  ["Long thoracic nerve palsy", "شلل العصب الصدري الطويل", "cervical", "جحوظ لوح الكتف (الكتف المجنح) — تقوية الترس الأمامي تدريجياً.", "exercise"],
  ["Dorsal scapular nerve entrapment", "انحشار العصب الكتفي الظهري", "cervical", "ألم على الحافة الإنسية للوح — انزلاقات عصبية وتفريغ عضلي.", "neurodyn,softtissue"],
  ["Occipital neuralgia", "ألم العصب القذالي", "cervical", "ألم حارق من قاعدة الجمجمة — تفريغ عضلات تحت القذال وتمارين.", "softtissue,exercise"],
  ["Cervical spondylosis", "تنكس الفقرات العنقية", "cervical", "تنكس عام بالأقراص والمفاصل العنقية — حركة وتقوية وتعليم.", "maitland,exercise"],
  ["Rib dysfunction (cervicothoracic)", "خلل وظيفة الضلع العلوي", "cervical", "ألم حاد عند مفصل الضلع الفقري — تحريك واستنشاق عميق.", "maitland,exercise"],
  ["Post-cervical surgery rehab", "تأهيل ما بعد جراحات العنق", "cervical", "بعد الدمج/القرص الصناعي: تدرج حذر وفق قيود الجراح.", "exercise"],
  ["Spinal cord injury — cervical", "إصابة الحبل الشوكي العنقية", "cervical", "شلل رباعي: تنفس وتحويلات وكرسي وفق مستوى الإصابة.", "exercise"],
  ["Rheumatoid cervical involvement", "إصابة الروماتويد العنقية", "cervical", "خطر عدم استقرار الأطلس المحوري — فحص قبل أي علاج يدوي.", ""],
  ["Cervical dystonia (spasmodic)", "خلل التوتر العنقي", "cervical", "انقباضات لاإرادية لعضلات الرقبة — بوتوكس مع تمارين لطيفة.", "exercise,softtissue"],
  ["Vertebrobasilar insufficiency screen", "فحص قصور الشريان الفقاري", "cervical", "اختبارات سلامة الشرايين قبل أي معالجة عنقية دوران.", ""],
  ["Craniocervical instability", "عدم استقرار قذالي عنقي", "cervical", "مرتبط بمتلازمات فرط المرونة — تثبيت وتقوية عميقة فقط.", "exercise"],
  ["Neck pain with referred shoulder pain", "ألم رقبة منتقل للكتف", "cervical", "مصدر عنقي لألم الكتف — افحص الرقبة قبل الكتف دائماً.", "mckenzie,maitland"],
  ["Post-concussion neck syndrome", "رقبة ما بعد الارتجاج", "cervical", "ألم رقبة ودوخة بعد ارتجاج — علاج متزامن دهليزي وعنقي.", "vestibular,exercise"],
  ["Cervical rib", "الضلع العنقي الزائد", "cervical", "ضلع زائد قد يسبب متلازمة مخرج الصدر — تمارين ووضع.", "exercise"],
  ["Military/occupational neck strain", "إجهاد الرقبة المهني", "cervical", "من الوضعيات الثابتة الطويلة — فواصل حركة وتقوية.", "exercise,softtissue"],

  /* ================= SHOULDER (30) ================= */
  ["Frozen shoulder", "الكتف المتجمد", "shoulder", "ثلاث مراحل: مؤلمة فمتيبسة فتحسن — علاج حسب المرحلة.", "maitland,exercise"],
  ["Rotator cuff tear", "قطع الكفة المدورة", "shoulder", "قطع جزئي أو كامل — التحميل المتدرج أولاً والرضي للجراحة.", "exercise,maitland"],
  ["Rotator cuff tendinopathy", "اعتلال الكفة المدورة", "shoulder", "ألم فوق الرأس وليلي — ثباتات ثم تحميل تدريجي.", "exercise,softtissue"],
  ["Subacromial impingement", "التصادم تحت الأخرمي", "shoulder", "انضغاط الأوتار تحت العظم — هوكينز ونير موجبان.", "exercise,mulligan"],
  ["Subacromial bursitis", "التهاب الجراب تحت الأخرمي", "shoulder", "التهاب مصاحب غالباً لاعتلال الأوتار — تسكين ثم تحميل.", "exercise"],
  ["Calcific tendinopathy", "الاعتلال التكلسي", "shoulder", "ترسب كالسيوم في الوتر — موجات تصادمية مع تمارين.", "exercise"],
  ["SLAP lesion", "إصابة الشفا العلوية", "shoulder", "تمزق الشفا من الأمام للخلف — في الرياضيين خاصة.", "exercise"],
  ["Shoulder instability", "عدم ثبات الكتف", "shoulder", "خلع متكرر أو ارتخاء — تقوية ديناميكية أو جراحة.", "exercise"],
  ["First-time shoulder dislocation", "الخلع الأول للكتف", "shoulder", "بعد الرد: حماية ثم تأهيل تدريجي 6-12 أسبوعاً.", "exercise"],
  ["AC joint dysfunction", "خلل المفصل الأخرمي الترقوي", "shoulder", "ألم أعلى الكتف مع الحركات العرضية — تعديل وتحميل.", "exercise,taping"],
  ["Bicipital tendinopathy", "اعتلال وتر العضلة ذات الرأسين", "shoulder", "ألم أمامي بالكتف مع ييدسون — تحميل تدريجي.", "exercise,softtissue"],
  ["Scapular dyskinesis", "خلل حركة لوح الكتف", "shoulder", "حركة لوح شاذة ترافق إصابات الكتف — تصحيح بالنمط.", "exercise"],
  ["Suprascapular neuropathy", "اعتلال العصب فوق الكتفي", "shoulder", "ضعف وضمور فوق/تحت الشوكة — انزلاقات عصبية وتحميل.", "neurodyn,exercise"],
  ["Parsonage-Turner syndrome", "التهاب الضفيرة العصبي الحاد", "shoulder", "ألم حاد مفاجئ ثم ضعف وضمور — تأهيل طويل الأمد.", "exercise"],
  ["Adhesive capsulitis in diabetes", "الكتف المتجمد مع السكري", "shoulder", "السكري يضاعف الاحتمال ويبطئ الشفاء — توقعات صادقة.", "maitland,exercise"],
  ["Pectoralis major tear", "قطع العضلة الصدرية", "shoulder", "إصابة رفع أثقال — الجراحة للنشطين ثم تأهيل.", "exercise"],
  ["Latissimus dorsi strain", "شد العضلة العريضة الظهرية", "shoulder", "ألم جانبي مع السحب والرمي — تحميل متدرج.", "exercise"],
  ["Quadrilateral space syndrome", "متلازمة الحيز الرباعي", "shoulder", "انضغاط العصب الإبطي — ألم وضعف دالية.", "neurodyn,exercise"],
  ["Swimmer's shoulder", "كتف السباح", "shoulder", "إفراط سباحة — تصحيح التقنية مع تحميل الكتف.", "exercise"],
  ["Thrower's shoulder (GIRD)", "كتف الرامي", "shoulder", "نقص دوران داخلي لدى الرماة — إطالات النائم.", "exercise,softtissue"],
  ["Shoulder osteoarthritis", "خشونة الكتف", "shoulder", "تنكس المفصل الحق العضدي — حركة وتقوية وتبديل عند النهاية.", "maitland,exercise"],
  ["Post-shoulder arthroplasty", "بعد تغيير مفصل الكتف", "shoulder", "قيود حسب الجراح ثم تدرج مدى وقوة على مدى شهور.", "exercise"],
  ["Post-proximal humerus fracture", "بعد كسر أعلى العضد", "shoulder", "حماية الالتئام ثم مدى فظاهرة قوة تدريجياً.", "exercise"],
  ["Clavicle fracture rehab", "تأهيل كسر الترقوة", "shoulder", "تحفظي غالباً — مدى مبكر وتقوية بعد الالتئام.", "exercise"],
  ["Scapular fracture rehab", "تأهيل كسر لوح الكتف", "shoulder", "نادر — حماية قصيرة ثم تحريك وتقوية.", "exercise"],
  ["Post-mastectomy shoulder", "كتف بعد استئصال الثدي", "shoulder", "مدى مبكر مع العناية بالذراع المتورم.", "exercise"],
  ["Shoulder pain in hemiplegia", "كتف الشلل النصفي", "shoulder", "خلع جزئي وألم — وضعيات صحيحة وتحفيز وظيفي بلا شد.", "exercise"],
  ["Little League shoulder", "كتف ناشئي البيسبول", "shoulder", "إصابة لوح النمو لدى الناشئين — راحة ثم تدرج.", "exercise"],
  ["Axillary nerve injury", "إصابة العصب الإبطي", "shoulder", "بعد خلع أو كسر — ضعف دالية وتنميل رقعة الدالية.", "neurodyn,exercise"],
  ["Post-arthroscopy shoulder rehab", "بعد منظار الكتف", "shoulder", "بروتوكول حسب الإصلاح: كفة/شفا/عدم ثبات — قيود مختلفة.", "exercise"],

  /* ================= ELBOW (18) ================= */
  ["Lateral epicondylalgia", "مرفق التنس", "elbow", "ألم وحشي مع القبضة — تحميل بطيء ثقيل وليس راحة.", "mulligan,exercise"],
  ["Medial epicondylalgia", "مرفق الجولف", "elbow", "ألم إنسي مع ثني الرسغ — نفس مبادئ التحميل.", "exercise"],
  ["Cubital tunnel syndrome", "متلازمة النفق المرفقي", "elbow", "انضغاط العصب الزندي — تعديل الأوضاع وانزلاقات عصبية.", "neurodyn,exercise"],
  ["Radial tunnel syndrome", "متلازمة النفق الكعبري", "elbow", "ألم وحشي يخلط مع مرفق التنس — تفريق بالفحص.", "neurodyn,exercise"],
  ["Olecranon bursitis", "التهاب جراب المرفق", "elbow", "تورم خلف المرفق — حماية وعدوى تستبعد أولاً.", "exercise"],
  ["Elbow osteoarthritis", "خشونة المرفق", "elbow", "نقص مدى مع طقطقة — تحريك وتقوية وظائف.", "maitland,exercise"],
  ["Distal biceps rupture", "قطع وتر العضلة ذات الرأسين السفلي", "elbow", "انثناء مفاجئ مؤلم — جراحة للنشطين.", "exercise"],
  ["Triceps tendinopathy", "اعتلال وتر ثلاثية الرؤوس", "elbow", "ألم خلفي مع الدفع — تحميل متدرج.", "exercise"],
  ["UCL injury (thrower)", "إصابة الرباط الجانبي الزندي", "elbow", "عند الرماة — برنامج رمي متدرج أو جراحة تومي جون.", "exercise"],
  ["Nursemaid's elbow", "خلع رأس الكعبرة عند الأطفال", "elbow", "رد بسيط بيد الخبير وبعدها الحركة الطبيعية تعود.", ""],
  ["Radial head fracture rehab", "تأهيل كسر رأس الكعبرة", "elbow", "مدى مبكر حسب الثبات — تجنب التحميل المبكر.", "exercise"],
  ["Stiff elbow post-injury", "تيبس المرفق بعد الإصابة", "elbow", "استعادة المدى بالتعبئة والتحريك النشط المستمر.", "maitland,exercise"],
  ["Pronator syndrome", "متلازمة العضلة الكابة", "elbow", "انضغاط الأوسط عند الكابة — تفريغ وانزلاقات.", "neurodyn,softtissue"],
  ["Panner's disease", "مرض بانر", "elbow", "تنخر لقمة العضد عند الأطفال — راحة وتدرج.", "exercise"],
  ["OCD capitellum", "التهاب العظم والغضروف اللقمية", "elbow", "عند الرياضيين الناشئين — حسب الاستقرار.", "exercise"],
  ["Posteromedial impingement", "التصادم الخلفي الإنسي للمرفق", "elbow", "عند رماة ورياضيي الدفع — تعديل وتحميل.", "exercise"],
  ["Valgus extension overload", "حمل الفحج المفرط للمرفق", "elbow", "رياضيو الرمي — تعديل الميكانيكا والتقوية.", "exercise"],
  ["Post-elbow dislocation rehab", "بعد خلع المرفق", "elbow", "حماية قصيرة ثم مدى مبكر لمنع التيبس.", "exercise"],

  /* ================= WRIST & HAND (26) ================= */
  ["Carpal tunnel syndrome", "متلازمة النفق الرسغي", "wrist", "تنميل ليلي بالإبهام والسبابة — جبيرة ليلية وانزلات وسطى.", "neurodyn,exercise,taping"],
  ["Guyon's canal syndrome", "متلازمة قناة غيون", "wrist", "انضغاط الزندي عند الرسغ — دراجون غالباً.", "neurodyn,exercise"],
  ["De Quervain's tenosynovitis", "التهاب غمد دي كيرفان", "wrist", "ألم جانب الإبهام مع فنكلشتاين — جبيرة وتحميل.", "exercise,softtissue"],
  ["Trigger finger", "الإصبع الزنادية", "wrist", "تقفيل الإصبع عند الصباح — جبيرة وتمارين انزلاق.", "exercise,softtissue"],
  ["TFCC injury", "إصابة الغضروف الليفي الثلاثي", "wrist", "ألم وحشي مع الدوران — حماية ثم تدرج أو جراحة.", "exercise"],
  ["Scapholunate instability", "عدم ثبات الزورقي الهلالي", "wrist", "ألم ظهر الرسغ بعد سقوط — تثبيت أو جراحة.", "exercise"],
  ["Dupuytren's contracture", "انكماش دوبويتران", "wrist", "انكماش راحة اليد — بعد الجراحة تحريك وتثبيت.", "exercise,softtissue"],
  ["Mallet finger", "الإصبع المطرقية", "wrist", "سقوط المفصل البعيد — جبيرة مستمرة 6-8 أسابيع.", "exercise"],
  ["Boutonniere deformity", "تشوه بوتونيير", "wrist", "انحناء أوسط الإصبع — جبيرة ووضعيات.", "exercise"],
  ["Jersey finger", "إصبع القميص", "wrist", "انقطاع القابضة العميقة — جراحة غالباً.", "exercise"],
  ["Boxer's fracture rehab", "تأهيل كسر الملاكم", "wrist", "المشط الخامس — حماية ثم مدى وقبضة.", "exercise"],
  ["Scaphoid fracture rehab", "تأهيل كسر الزورقي", "wrist", "التئام بطيء وخطر تنخر — متابعة دقيقة.", "exercise"],
  ["Hand osteoarthritis", "خشونة اليد", "wrist", "عقد هيبردين وبوشارد — مدى وقوة وظيفية.", "exercise"],
  ["Rheumatoid hand", "يد الروماتويد", "wrist", "حماية المفاصل وجبائر في النوبات وتمارين في الهدوء.", "exercise"],
  ["Ganglion cyst", "الكيسة العقدية", "wrist", "كتلة حمضية بالرسغ — مراقبة أو شفط أو استئصال.", ""],
  ["Intersection syndrome", "متلازمة التقاطع", "wrist", "ألم الساعد القريب مع التجديف — تعديل وتحميل.", "exercise"],
  ["DRUJ instability", "عدم ثبات المفصل الكعبري الزندي البعيد", "wrist", "ألم مع الدوران — تثبيت وتقوية.", "exercise"],
  ["Post-Colles fracture rehab", "بعد كسر كوليس", "wrist", "استعادة المدى والقبضة تدريجياً مع التورم.", "maitland,exercise"],
  ["Metacarpal fractures rehab", "تأهيل كسور الأمشاط", "wrist", "حسب الثبات — مدى مبكر يمنع التيبس.", "exercise"],
  ["Finger dislocations rehab", "تأهيل خلع الأصابع", "wrist", "رد وتثبيت قصير ثم حركة مبكرة.", "exercise"],
  ["PIP joint stiffness", "تيبس المفصل الداني للأصابع", "wrist", "جبائر ديناميكية وتمارين انزلاق.", "exercise"],
  ["Wrist tendinopathy", "اعتلال أوتار الرسغ", "wrist", "حسب الوتر المصاب — تحميل متدرج.", "exercise"],
  ["Hand burns rehab", "تأهيل حروق اليد", "wrist", "وضعيات مضادة للانكماش ومدى مبكر.", "exercise"],
  ["Nerve repair rehabilitation", "تأهيل بعد إصلاح الأعصاب", "wrist", "حماية الإصلاح ثم انزلاقات وإعادة تعليم حس.", "neurodyn,exercise"],
  ["Tendon transfer rehab", "بعد نقل الأوتار", "wrist", "حماية النقل ثم إعادة تعليم الحركة الجديدة.", "exercise"],
  ["Hypermobility hand pain", "ألم اليد مع فرط المرونة", "wrist", "تثبيت وتحكم حركي بدل الإطالات.", "exercise"],

  /* ================= THORACIC (14) ================= */
  ["Hyperkyphosis (postural)", "التحدب الوضعي", "thoracic", "تقوس صدري يزيد يتصحح بالنشاط — وضعية وتقوية.", "exercise"],
  ["Scheuermann's disease", "مرض شويرمان", "thoracic", "تحدب هيكلي بالمراهقة — تمارين ومتابعة.", "exercise"],
  ["Costochondritis", "التهاب الغضاريف الضلعية", "thoracic", "ألم صدري أمامي حميد يطمأن المريض ويحرك.", "exercise,softtissue"],
  ["Tietze syndrome", "متلازمة تيتز", "thoracic", "مثل الغضروفي مع تورم محسوس.", "softtissue,exercise"],
  ["Rib dysfunction", "خلل حركة الضلع", "thoracic", "ألم حاد مع التنفس العميق — تحريك واستنشاق.", "maitland,exercise"],
  ["Thoracic facet pain", "ألم المفاصل الوجهية الصدرية", "thoracic", "ألم موضعي مع الدوران — تحريك وتمارين.", "maitland,exercise"],
  ["Ankylosing spondylitis", "التهاب الفقار اللاصق", "thoracic", "تيبس صباحي يتحسن بالحركة — تمارين مدى وتنفس يومية.", "exercise"],
  ["DISH", "فرط التعظم المنتشر", "thoracic", "تكلسات رباطية بالمسنين — مرونة وأمان سقوط.", "exercise"],
  ["Thoracic compression fracture", "الكسر الانضغاطي الصدري", "thoracic", "هشاشة غالباً — تدرج حذر وتقوية ممدودة.", "exercise"],
  ["Post-thoracotomy rehab", "بعد فتح الصدر", "thoracic", "تنفس ومدى الكتف ومنع الالتصاقات.", "exercise"],
  ["Postural thoracic pain", "ألم صدري وضعي", "thoracic", "من الجلوس الطويل — فواصل وتقوية باسطات.", "exercise"],
  ["Scoliosis (adolescent)", "الجنف لدى المراهقين", "thoracic", "آدمز موجب — متابعة/حزام/تمارين نوعية حسب الدرجة.", "exercise"],
  ["Adult degenerative scoliosis", "الجنف التنكسي عند البالغين", "thoracic", "ألم وتيبس — تقوية ومرونة وإدارة أحمال.", "exercise"],
  ["Slouched posture syndrome", "متلازمة الجلسة المنهارة", "thoracic", "وضعية مكتبية سيئة — بيئة عمل وتصحيح.", "exercise"],

  /* ================= LUMBAR & PELVIS (30) ================= */
  ["Mechanical low back pain", "ألم الظهر الميكانيكي", "lumbar", "بلا انتشار — حركة وتعليم وتثبيت بدون راحة سريرية.", "mckenzie,exercise"],
  ["Lumbar disc herniation", "انزلاق غضروفي قطني", "lumbar", "انتشار للساق مع سلب — مركزية ماكنزي أولاً.", "mckenzie,neurodyn"],
  ["Lumbar radiculopathy", "اعتلال الجذر القطني", "lumbar", "ألم جذري حسب الديرماتوم — انزلاقات وجر مختار.", "neurodyn,traction"],
  ["Lumbar spinal stenosis", "ضيق القناة القطنية", "lumbar", "عرج عصبي يتحسن بالانحناء — برنامج مرن للداخل.", "exercise"],
  ["Spondylolisthesis", "الانزلاق الفقاري", "lumbar", "انزلاق فقرة — تثبيت عميق وتجنب المد الزائد.", "exercise"],
  ["Spondylolysis", "انحلال الفقار", "lumbar", "كسر إجهادي بالبرزخ عند الرياضيين — راحة نسبية وتثبيت.", "exercise"],
  ["Facet joint syndrome", "متلازمة المفصل الوجهي القطني", "lumbar", "ألم مع المد والوقوف الطويل — مايتلاند وتثبيت.", "maitland,exercise"],
  ["Sacroiliac joint dysfunction", "خلل المفصل العجزي الحرقفي", "lumbar", "ألم عجزي أحادي — اختبارات تأكيد وتحريك وتثبيت.", "maitland,met,exercise"],
  ["Sacroiliitis", "التهاب المفصل العجزي الحرقفي", "lumbar", "التهابي غالباً — تحكم بالالتهاب مع تمارين.", "exercise"],
  ["Coccydynia", "ألم العصعص", "lumbar", "ألم الجلوس — وسادة وتعديل وتعبئة لطيفة.", "softtissue,exercise"],
  ["Piriformis syndrome", "متلازمة الكمثرية", "lumbar", "ألم الردف يشبه النسا — تفريغ وإطالة وتحميل.", "softtissue,exercise"],
  ["Lumbar instability", "عدم الثبات القطني", "lumbar", "ألم مع تغيير الأوضاع — تثبيت تدريجي وظيفي.", "exercise"],
  ["Post-laminectomy rehab", "بعد استئصال الصفيحة", "lumbar", "تدرج مشي وتثبيت وفق قيود الجراح.", "exercise"],
  ["Post-spinal fusion rehab", "بعد دمج الفقرات", "lumbar", "قيود 3 أشهر غالباً ثم بناء تدريجي طويل.", "exercise"],
  ["Cauda equina red flags", "أعلام ذيل الفرس الحمراء", "lumbar", "خدر سرج واضطراب بولي — طوارئ في نفس اليوم.", ""],
  ["Pregnancy-related low back pain", "ألم الظهر أثناء الحمل", "lumbar", "هرموني وميكانيكي — حزام وتمارين آمنة.", "exercise"],
  ["Pelvic girdle pain (pregnancy)", "ألم الحوض أثناء الحمل", "lumbar", "ألم المفصل العجزي والعانة — حزام وتثبيت لطيف.", "exercise"],
  ["Postpartum recovery", "التعافي بعد الولادة", "lumbar", "إعادة بناء تدريجي مع فحص البطن والحوض.", "exercise"],
  ["Diastasis recti", "انفصال العضلتين المستقيمتين", "lumbar", "فحص ومواءمة الضغط ثم تقوية عميقة.", "exercise"],
  ["Core control dysfunction", "خلل التحكم الجذعي", "lumbar", "عجز المثبتات — إعادة تدريب بالتفعيل الصحيح.", "exercise"],
  ["Quadratus lumborum syndrome", "متلازمة العضلة المربعة القطنية", "lumbar", "ألم عميق جانبي — تفريغ وإطالة وتحميل.", "softtissue,exercise"],
  ["Psoas syndrome", "متلازمة العضلة الحرقفية القطنية", "lumbar", "قصر وألم قابضة الورك — توماس وإطالة وتقوية.", "exercise,softtissue"],
  ["Bertolotti syndrome", "متلازمة بيرتولوتي", "lumbar", "فقرة انتقالية — إدارة محافظة غالباً.", "exercise"],
  ["Degenerative disc disease", "تنكس الأقراص القطنية", "lumbar", "تغير طبيعي بالصور — عالج الوظيفة لا الصورة.", "exercise"],
  ["Modic changes management", "تغيرات موديك", "lumbar", "علامات صور مرتبطة بألم — علاج محافظ منهجي.", "exercise"],
  ["Hip-spine syndrome", "متلازمة الورك والعمود", "lumbar", "مصدران للألم — فرّق قبل أن تعالج.", "exercise"],
  ["Epidural fibrosis", "تليف ما فوق الجافية", "lumbar", "ألم ما بعد الجراحة — انزلاقات وإدارة ألم.", "neurodyn,exercise"],
  ["Sacral stress fracture", "كسر العجز الإجهادي", "lumbar", "عداؤون ونساء — راحة تحميل وتدرج.", "exercise"],
  ["Chronic post-surgical back pain", "ألم الظهر المزمن بعد الجراحة", "lumbar", "ألم مستمر — تأهيل وظيفي وتثقيف ألم.", "exercise"],
  ["Lumbar arachnoiditis", "التهاب العنكبوتية القطني", "lumbar", "نادر ومؤلم — إدارة متعددة التخصصات.", "exercise"],

  /* ================= HIP (26) ================= */
  ["Hip osteoarthritis", "خشونة مفصل الفخذ", "hip", "ألم أربية يمتد للركبة — قوة وتحمية قبل الجراحة.", "maitland,exercise"],
  ["Femoroacetabular impingement", "التصادم الفخذي الحقوقي", "hip", "كام أو بنسر — تعديل أحمال وجراحة للمداومين.", "exercise"],
  ["Acetabular labral tear", "تمزق الشفا الحقية", "hip", "نقر وألم عميق — محافظ أولاً أو منظار.", "exercise"],
  ["Hip flexor strain", "شد قابضة الورك", "hip", "عداؤون — تحميل متدرج وعودة حسب الدرجة.", "exercise"],
  ["Gluteal tendinopathy (GTPS)", "اعتلال أوتار الألوية", "hip", "ألم جانبي بالورك عند النوم — تحميل مدروس بلا إطالة.", "exercise"],
  ["Trochanteric bursitis", "التهاب جراب المدور الكبير", "hip", "غالباً مع اعتلال الأوتار — نفس مبادئ التحميل.", "exercise"],
  ["Snapping hip syndrome", "متلازمة فرقعة الورك", "hip", "فرقعة داخلية/خارجية — إطالة وتقوية حسب النوع.", "exercise,softtissue"],
  ["Adductor strain / groin pain", "شد العضلات المقربة", "hip", "كرة قدم غالباً — اختبار squeezing وتحميل.", "exercise"],
  ["Athletic pubalgia (sports hernia)", "الفتق الرياضي", "hip", "ألم عانة مزمن عند الرياضيين — تأهيل أو جراحة.", "exercise"],
  ["Osteitis pubis", "التهاب العانة", "hip", "عند الرياضيين — تعديل حمل وتثبيت حوض.", "exercise"],
  ["Avascular necrosis of hip", "النخر اللاوعائي لرأس الفخذ", "hip", "كورتيزون وكحول عوامل — حسب المرحلة.", "exercise"],
  ["Hip dysplasia", "خلل تنسج الورك", "hip", "سطح تغطية ناقص — متابعة وتقوية أو جراحة.", "exercise"],
  ["Post-total hip arthroplasty", "بعد تغيير مفصل الفخذ", "hip", "قيود حسب المدخل ثم بناء قوة ومشية.", "exercise"],
  ["Femoral neck fracture rehab", "تأهيل كسر عنق الفخذ", "hip", "تحمل وزني حسب التثبيت — استعادة المشي.", "exercise"],
  ["Post-hip arthroscopy", "بعد منظار الورك", "hip", "حماية الأنسجة ثم تدرج قوة ومرونة.", "exercise"],
  ["Proximal hamstring avulsion", "انخلاع وتر الخلفية القريب", "hip", "إصابة جلوس مفاجئة — جراحة للنشطين.", "exercise"],
  ["Ischiofemoral impingement", "التصادم الوركي الفخذي", "hip", "ألم ردف عميق — تعديل وتحميل.", "exercise"],
  ["Slipped capital femoral epiphysis", "انزلاق رأس الفخذ عند المراهقين", "hip", "طوارئ جراحية — تأهيل بعد التثبيت.", "exercise"],
  ["Perthes disease", "مرض بيرثيس", "hip", "نخر رأس الفخذ عند الأطفال — مدى ومتابعة.", "exercise"],
  ["Irritable hip (transient synovitis)", "التهاب المفصل العابر للأطفال", "hip", "عرج طفل بعد عدوى — راحة قصيرة واطمئنان.", ""],
  ["Hip instability (microinstability)", "عدم الثبات الدقيق للورك", "hip", "فرط مرونة غالباً — تحكم عضلي ديناميكي.", "exercise"],
  ["Hip labral repair rehab", "بعد إصلاح الشفا", "hip", "قيود 4-6 أسابيع ثم تدرج طويل.", "exercise"],
  ["Post-hip resurfacing", "بعد إعادة تسطيح الورك", "hip", "عودة أسرع من التبديل الكامل.", "exercise"],
  ["Greater trochanteric pain syndrome", "متلازمة ألم المدور الكبير", "hip", "مظلة لاعتلال الأوتار والجراب — تحميل.", "exercise"],
  ["Hip osteoporosis care", "هشاشة الورك", "hip", "وقاية سقوط وتقوية تحمل وزني.", "exercise"],
  ["Anterior hip pain differential", "التفريق بين أسباب ألم الورك الأمامي", "hip", "أربية: مفصل/شاب/فتق — الفحص يفرق.", "exercise"],

  /* ================= KNEE (30) ================= */
  ["ACL tear", "قطع الرباط الصليبي الأمامي", "knee", "لاكمان موجب — تحفظي أو إعادة بناء حسب النشاط.", "exercise"],
  ["ACL reconstruction rehab", "تأهيل إعادة بناء الصليبي", "knee", "مراحل 9-12 شهراً وعودة بمعايير قياس.", "exercise"],
  ["ACL injury prevention", "الوقاية من إصابات الصليبي", "knee", "برامج إحماء عصبية عضلية تقلل الخطر 50%.", "exercise"],
  ["PCL injury", "إصابة الرباط الصليبي الخلفي", "knee", "علامة السقوط الخلفي — تحفظي غالباً.", "exercise"],
  ["MCL sprain", "التواء الرباط الجانبي الإنسي", "knee", "درجات 1-3 — حماية قصيرة وتحميل مبكر.", "exercise,taping"],
  ["LCL injury", "إصابة الرباط الجانبي الوحشي", "knee", "أقل شيوعاً — حسب الدرجة والاستقرار.", "exercise"],
  ["Meniscal tear", "تمزق الغضروف الهلالي", "knee", "ماكموري وثيسالي — تحفظي للتنكسي وإصلاح للرضي.", "mulligan,exercise"],
  ["Meniscal repair rehab", "بعد إصلاح الغضروف", "knee", "قيود ثني وتحميل 4-6 أسابيع حسب الجراح.", "exercise"],
  ["Knee osteoarthritis", "خشونة الركبة", "knee", "قوة وأيروبيك ونقص وزن أول علاج.", "mulligan,maitland,exercise"],
  ["Patellofemoral pain syndrome", "متلازمة الألم الرضفي الفخذي", "knee", "ألم أمامي مع السلالم — ورك وركبة معاً.", "exercise,taping"],
  ["Chondromalacia patellae", "لين غضروف الرضفة", "knee", "مفهوم قديم لـ الرضفي الفخذي — نفس العلاج.", "exercise"],
  ["Patellar tendinopathy", "اعتلال وتر الرضفة", "knee", "ركبة القافزين — منحدر مائل وتحمل بطيء.", "exercise"],
  ["Quadriceps tendinopathy", "اعتلال وتر الرباعية", "knee", "ألم فوق الرضفة — تحميل متدرج.", "exercise"],
  ["Osgood-Schlatter disease", "أوزغود شلاتر", "knee", "ألم حدبة الظنبوب عند الناشئين — تعديل وتحميل.", "exercise"],
  ["Sinding-Larsen-Johansson", "سيندنغ لارسن", "knee", "مثل أوزغود عند القطب السفلي للرضفة.", "exercise"],
  ["ITB syndrome", "متلازمة الشريط الحرقفي الظنبوبي", "knee", "ألم وحشي عند العدائين — حمل وورك.", "exercise"],
  ["Pes anserine bursitis", "التهاب جراب القدم الإوزية", "knee", "ألم إنسي تحت المفصل — تعديل وتحميل.", "exercise"],
  ["Prepatellar bursitis", "التهاب الجراب أمام الرضفي", "knee", "ركبة عاملة السجاد — حماية وعدوى تستبعد.", ""],
  ["Hoffa's fat pad syndrome", "متلازمة وسادة هوفات", "knee", "ألم أمامي مع المد — تجنب المد القسري.", "exercise"],
  ["Plica syndrome", "متلازمة الطية الزليلية", "knee", "نقر أمامي إنسي — تعديل وتحميل أو منظار.", "exercise"],
  ["Osteochondritis dissecans knee", "التهاب العظم والغضروف المفصلي", "knee", "ناشئون — حسب استقرار الآفة.", "exercise"],
  ["Tibial plateau fracture rehab", "تأهيل كسر هضبة الظنبوب", "knee", "تحمل وزني حسب الجراح ومدى مبكر.", "exercise"],
  ["Patellar dislocation rehab", "بعد خلع الرضفة", "knee", "تثبيت إنسي وتحميل ورك وعودة تدريجية.", "exercise"],
  ["Post-total knee replacement", "بعد تغيير الركبة", "knee", "مدى مبكر وقوة ومشية على 12 أسبوعاً.", "exercise"],
  ["Post-unicompartmental knee", "بعد التبديل الجزئي", "knee", "عودة أسرع من الكلي.", "exercise"],
  ["Bipartite patella", "الرضفة ثنائية القطعة", "knee", "تشريح طبيعي يخلط بالإصابة.", ""],
  ["Knee hyperextension syndrome", "متلازمة فرط مد الركبة", "knee", "تحكم عضلي دون قفل.", "exercise"],
  ["Posterolateral corner injury", "إصابة الركن الخلفي الوحشي", "knee", "إصابات متعددة — تقييم دقيق وجراحة غالباً.", "exercise"],
  ["Runner's knee", "ركبة العداء", "knee", "مظلة رضفي/شريط — تحليل حمل وتقوية.", "exercise"],
  ["Loose body in knee", "جسم سائب في الركبة", "knee", "تقفيل متقطع — منظار.", ""],

  /* ================= ANKLE & FOOT (30) ================= */
  ["Lateral ankle sprain", "التواء الكاحل الوحشي", "ankle", "أشيع إصابة رياضية — بوليس وتوازن.", "exercise,taping"],
  ["Medial ankle sprain", "التواء الكاحل الإنسي", "ankle", "الرباط الدالي — أقل شيوعاً واستبعاد كسر.", "exercise"],
  ["Syndesmotic (high) sprain", "التواء المفصل الظنبوبي الشظوي", "ankle", "التواء عالٍ — شفاء أطول وفحص خاص.", "exercise"],
  ["Chronic ankle instability", "عدم ثبات الكاحل المزمن", "ankle", "تكرار الالتواءات — توازن مكثف أو جراحة.", "exercise"],
  ["Achilles tendinopathy", "اعتلال وتر أكيلس", "ankle", "منتصف أو ارتكازي — تحميل ثقيل بطيء.", "exercise"],
  ["Achilles rupture", "قطع وتر أكيلس", "ankle", "طومسون موجب — جبس أو جراحة حسب النشاط.", "exercise"],
  ["Retrocalcaneal bursitis", "التهاب الجراب خلف العقبي", "ankle", "مع اعتلال الوتر — تعديل أحذية وتحميل.", "exercise"],
  ["Sever's disease", "مرض سيفر", "ankle", "ألم كعب الناشئين — تعديل ووسادة.", "exercise"],
  ["Plantar fasciopathy", "التهاب اللفافة الأخمصية", "ankle", "ألم أول خطوات — راثليف وتمارين.", "exercise,taping"],
  ["Heel spur", "شوكة الكعب", "ankle", "علامة صور لا سبب — عالج اللفافة.", "exercise"],
  ["Calcaneal stress fracture", "كسر العقبي الإجهادي", "ankle", "ألم مستمر — راحة تحميل وتدرج.", "exercise"],
  ["Metatarsal stress fracture", "كسر الأمشاط الإجهادي", "ankle", "عداؤون وجنود — حسب الموقع والدرجة.", "exercise"],
  ["Metatarsalgia", "ألم مقدمة القدم", "ankle", "ألم رؤوس الأمشاط — وسادات وتعديل.", "exercise"],
  ["Morton's neuroma", "ورم مورتون العصبي", "ankle", "حرقان بين الأصابع — عرضية ونعل أو حقن.", "exercise"],
  ["Sesamoiditis", "التهاب العظام السمسمية", "ankle", "ألم تحت الإبهام — تفريغ ووسادة.", "exercise"],
  ["Turf toe", "إصبع العشب", "ankle", "فرط مد مفصل الإبهام — حماية وتدرج.", "exercise"],
  ["Hallux valgus care", "اعتناء الإبهام الأروح", "ankle", "تشوه شائع — أحذية وتمارين أو جراحة.", "exercise"],
  ["Hallux rigidus", "تيبس مفصل الإبهام", "ankle", "خشونة المفصل — نعل صلب أو جراحة.", "exercise"],
  ["Ankle osteoarthritis", "خشونة الكاحل", "ankle", "بعد إصابات غالباً — تحريك وتقوية ودعامة.", "maitland,exercise"],
  ["Osteochondral lesion talus", "آفة الغضروف العظمي للكاحل", "ankle", "آلام عميقة بعد الالتواء — حسب الحجم.", "exercise"],
  ["Peroneal tendinopathy", "اعتلال أوتار الشظوية", "ankle", "ألم خلف الكاحل الوحشي — تحميل.", "exercise"],
  ["Peroneal subluxation", "انخلاع الأوتار الشظوية", "ankle", "فرقعة خلف الكاحل — تثبيت أو جراحة.", "exercise"],
  ["Tibialis posterior dysfunction", "قصور العضلة الظنبوبية الخلفية", "ankle", "قدم مسطحة مكتسبة — مراحل العلاج.", "exercise"],
  ["Adult acquired flatfoot", "القدم المسطحة المكتسبة", "ankle", "مرحلة قصور الظنبوبية — دعم وتقوية.", "exercise"],
  ["Diabetic foot care", "العناية بالقدم السكري", "ankle", "فحص يومي وأحذية ومنع التقرحات.", ""],
  ["Charcot neuroarthropathy", "مفصل شاركو العصبي", "ankle", "قدم سكري ملتهبة — حماية فورية.", ""],
  ["Tarsal tunnel syndrome", "متلازمة النفق الرسغي للكاحل", "ankle", "انضغاط الظنبوبية الخلفية — انزلاقات وتعديل.", "neurodyn,exercise"],
  ["Sinus tarsi syndrome", "متلازمة جيب الرصي", "ankle", "ألم عميق بعد الالتواء — تحريك وتقوية.", "exercise"],
  ["Lisfranc injury rehab", "إصابة ليسفرانك", "ankle", "منتصف القدم — ثبات ثم تدرج طويل.", "exercise"],
  ["Anterior ankle impingement", "التصادم الأمامي للكاحل", "ankle", "لاعبو كرة — تعديل ومنظار.", "exercise"],

  /* ================= NEUROLOGY (36) ================= */
  ["Stroke rehabilitation", "تأهيل الجلطة الدماغية", "neuro", "تدريب نوعي عالي التكرار في أول 3 شهور.", "pnf,exercise"],
  ["Hemiplegic shoulder care", "العناية بكتف الشلل النصفي", "neuro", "منع الخلع الجزئي والألم — وضعيات وتحفيز.", "exercise"],
  ["Spasticity management", "إدارة التشنج", "neuro", "أشورث وإطالات وجبائر وبوتوكس مختار.", "exercise"],
  ["Foot drop management", "إدارة سقوط القدم", "neuro", "AFO أو FES وتمارين حسب السبب.", "exercise"],
  ["Traumatic brain injury rehab", "تأهيل إصابات الدماغ الرضية", "neuro", "مراحل التعافي مع إدارة السلوك والإرهاق.", "exercise"],
  ["Post-concussion syndrome", "متلازمة ما بعد الارتجاج", "neuro", "تمارين هوائية متدرجة تحت العتبة.", "exercise,vestibular"],
  ["Sports concussion management", "إدارة الارتجاج الرياضي", "neuro", "بروتوكول عودة متدرج ب6 مراحل.", ""],
  ["Spinal cord injury rehab", "تأهيل إصابات الحبل الشوكي", "neuro", "أهداف حسب المستوى وتصنيف آسيا.", "exercise"],
  ["Autonomic dysreflexia awareness", "فرط المنعكسات اللاإرادي", "neuro", "فوق ت6: ارتفاع ضغط مفاجئ — طوارئ.", ""],
  ["Parkinson's disease rehab", "تأهيل باركنسون", "neuro", "سعة كبيرة وإشارات وتوازن في مرحلة الدواء.", "exercise"],
  ["Freezing of gait strategies", "استراتيجيات تجمد المشي", "neuro", "إشارات سمعية وبصرية ودوران واسع.", "exercise"],
  ["Multiple sclerosis rehab", "تأهيل التصلب المتعدد", "neuro", "إرهاق وحرارة — جرعات ذكية باردة.", "exercise"],
  ["Guillain-Barré rehab", "تأهيل جيلان باريه", "neuro", "بلا إجهاد زائد أبداً — تدرج حذر.", "exercise"],
  ["CIDP rehabilitation", "تأهيل الاعتلال المزيل المزمن", "neuro", "مثل جيلان باريه على مدى أطول.", "exercise"],
  ["Cerebral palsy rehabilitation", "تأهيل الشلل الدماغي", "neuro", "أهداف واقعية حسب جي إم إف سي إس.", "exercise"],
  ["Spina bifida care", "السنسنة المشقوقة", "neuro", "أجهزة مساعدة واستقلالية وحماية إحساس.", ""],
  ["Duchenne muscular dystrophy", "حثل دوشين العضلي", "neuro", "إطالات وأجهزة وتنفس — بلا تحميل عنيف.", "exercise"],
  ["Facioscapulohumeral dystrophy", "حثل الوجه والكتف", "neuro", "تقوية خفيفة ودعم لوح الكتف.", "exercise"],
  ["Myasthenia gravis exercise", "تمارين الوهن العضلي الوبيل", "neuro", "جرعات خفيفة بمراقبة التعب.", "exercise"],
  ["ALS supportive rehab", "الدعم التأهيلي للتصلب الجانبي", "neuro", "أجهزة وتكيف وتنفس وحفاظ طاقة.", ""],
  ["Peripheral neuropathy rehab", "تأهيل الاعتلال العصبي الطرفي", "neuro", "توازن وحماية قدم وتقوية.", "exercise"],
  ["Diabetic neuropathy care", "الاعتلال العصبي السكري", "neuro", "فحص إحساس يومي وأمان مشي.", "exercise"],
  ["Bell's palsy rehab", "تأهيل شلل بيل", "neuro", "حماية العين وتمارين وجهية دقيقة.", "exercise"],
  ["Facial retraining", "إعادة تدريب الوجه", "neuro", "حركات انتقائية أمام المرآة بلا مجهود زائد.", "exercise"],
  ["Trigeminal neuralgia support", "دعم ألم العصب الخامس", "neuro", "تجنب المثيرات وإدارة الألم.", ""],
  ["Post-polio syndrome", "متلازمة ما بعد شلل الأطفال", "neuro", "تمارين خفيفة بلا إجهاد — أجهزة مساعدة.", "exercise"],
  ["Charcot-Marie-Tooth", "شاركو ماري توث", "neuro", "أجهزة قدم وتقوية لطيفة.", "exercise"],
  ["Myotonic dystrophy care", "رعاية الحثل العضلي التوتري", "neuro", "حذر قلبي وتمارين خفيفة.", ""],
  ["Cerebellar ataxia rehab", "تأهيل الرنح المخيخي", "neuro", "توازن تكيفي وأوزان وأجهزة.", "exercise"],
  ["BPPV (Epley)", "الدوار الموضعي الحميد", "neuro", "ديكس هولبايك وإيبلي حسب القناة.", "vestibular"],
  ["Vestibular neuritis rehab", "تأهيل التهاب العصب الدهليزي", "neuro", "تثبيت نظر وتوازن متدرج.", "vestibular"],
  ["Meniere's disease support", "دعم مرض منيير", "neuro", "إدارة نوبات وتوازن بين النوبات.", "vestibular"],
  ["PPPD rehabilitation", "الدوار الإدراكي الوضعي", "neuro", "إعادة تأهيل دهليزي مع علاج معرفي.", "vestibular"],
  ["Vestibular migraine rehab", "تأهيل الشقيقة الدهليزية", "neuro", "مثيرات وتوازن متدرج.", "vestibular"],
  ["POTS deconditioning", "إزالة تأهيل بوتس", "neuro", "بروتوكول ليفين المتدرج أفقياً.", "exercise"],
  ["Neurogenic claudication", "العرج العصبي", "neuro", "ضيق القناة — برنامج مرن للداخل.", "exercise"],

  /* ================= PEDIATRIC (16) ================= */
  ["Developmental delay", "التأخر النمائي", "peds", "تحفيز مبكر حسب المعالم الحركية.", "exercise"],
  ["Infant torticollis", "الصعر عند الرضع", "peds", "إطالات لطيفة وتحفيز الجانب الآخر.", "exercise"],
  ["Plagiocephaly", "تشوه الجمجمة الوضعي", "peds", "وقت البطن وتعديل الأوضاع.", ""],
  ["Toe walking", "المشي على الأصابع", "peds", "تقييم السبب: عادة أم قصر أم عصبي.", "exercise"],
  ["In-toeing gait", "المشي للداخل", "peds", "غالباً يتصحح مع النمو — متابعة.", ""],
  ["Out-toeing gait", "المشي للخارج", "peds", "تقييم الورك والساق — متابعة.", ""],
  ["Juvenile idiopathic arthritis", "التهاب المفاصل مجهول السبب لدى الأطفال", "peds", "حركة يومية وحماية في النوبات.", "exercise"],
  ["Hypermobility in children", "فرط المرونة لدى الأطفال", "peds", "تحكم حركي وتثبيت بدل الإطالات.", "exercise"],
  ["Developmental coordination disorder", "اضطراب التناسق النمائي", "peds", "تدريب مهام مع معالج وظيفي.", "exercise"],
  ["Brachial plexus birth injury", "إصابة الضفيرة الولادية", "peds", "إرب وكلومبك — مدى وتحفيز مبكر.", "exercise"],
  ["Congenital muscular torticollis", "الصعر الخلقي", "peds", "إطالة المبكرة تحسم غالباً.", "exercise"],
  ["Gait abnormalities (pediatric)", "اضطرابات المشي لدى الأطفال", "peds", "تحليل مشي حسب العمر والسبب.", "exercise"],
  ["Pediatric obesity management", "إدارة سمنة الأطفال", "peds", "نشاط عائلي ممتع بلا حرمان.", "exercise"],
  ["Down syndrome physiotherapy", "العلاج الطبيعي لمتلازمة داون", "peds", "تأخر حركي مع حذر عدم ثبات عنقي.", "exercise"],
  ["Autism & motor skills", "التوحد والمهارات الحركية", "peds", "تحفيز حسي حركي منظم.", "exercise"],
  ["Adolescent spondylolysis", "انحلال الفقار عند المراهقين", "peds", "رياضيون — راحة نسبية وتثبيت.", "exercise"],

  /* ================= CARDIORESPIRATORY (20) ================= */
  ["Cardiac rehabilitation (phase I-IV)", "تأهيل القلب بمراحله", "cardio", "من العناية للعودة — مراحل مضبوطة بالنبض.", "exercise"],
  ["Post-CABG rehab", "بعد جراحة الشرايين التاجية", "cardio", "قيود القص ثم تدرج مشي وقوة.", "exercise"],
  ["Post-MI rehabilitation", "بعد الجلطة القلبية", "cardio", "برنامج هوائي متدرج بأهداف نبض.", "exercise"],
  ["Heart failure exercise", "تمارين قصور القلب", "cardio", "هوائي ومقاومة خفيفة بمراقبة.", "exercise"],
  ["Hypertension & exercise", "الضغط والتمارين", "cardio", "هوائي 150 دقيقة يخفض الضغط 5-8 ملم.", "exercise"],
  ["Peripheral arterial disease", "مرض الشرايين الطرفية", "cardio", "مشي متقطع حتى الألم ثم استراحة.", "exercise"],
  ["COPD pulmonary rehab", "إعادة التأهيل الرئوي للسدة", "cardio", "تدريب هوائي وتنفس وتوفير طاقة.", "exercise"],
  ["Asthma & exercise", "الربو والتمارين", "cardio", "إحماء طويل مع بخاخ عند اللزوم.", "exercise"],
  ["Post-pneumonia recovery", "التعافي بعد الالتهاب الرئوي", "cardio", "تنفس وتدرج نشاط بعد العدوى.", "exercise"],
  ["Post-COVID rehabilitation", "تأهيل ما بعد كورونا", "cardio", "إرهاق وضيق نفس — تدرج بطيء جداً.", "exercise"],
  ["Interstitial lung disease", "الأمراض الرئوية الخلالية", "cardio", "هوائي بأوكسجين عند الحاجة.", "exercise"],
  ["Cystic fibrosis physio", "العلاج الطبيعي للتليف الكيسي", "cardio", "تنظيف رئوي يومي ونشاط.", ""],
  ["Bronchiectasis care", "رعاية توسع القصبات", "cardio", "تصريف وضعي وتنفس نشط.", ""],
  ["ICU-acquired weakness", "الضعف المكتسب من العناية", "cardio", "حركة مبكرة داخل العناية تُحدث فرقاً.", "exercise"],
  ["Ventilator weaning support", "دعم الفطام من التنفس الصناعي", "cardio", "وضعيات وتحريك وتحفيز تنفسي.", ""],
  ["Post-thoracic surgery rehab", "بعد جراحات الصدر", "cardio", "تنفس وكتف ووقاية التحصين.", "exercise"],
  ["Cardiac transplant rehab", "تأهيل بعد زراعة القلب", "cardio", "نبض منخفض الاستجابة — شدة بالجهد المدرك.", "exercise"],
  ["LVAD patient mobility", "حركة مرضى مضخة القلب", "cardio", "بروتوكولات خاصة بمركز الزراعة.", ""],
  ["Metabolic syndrome program", "برنامج المتلازمة الأيضية", "cardio", "نشاط وتغذية ونوم معاً.", "exercise"],
  ["General deconditioning", "إزالة التأهيل العامة", "cardio", "بعد الرقود — تدرج مشي وقوة.", "exercise"],

  /* ================= GERIATRIC (12) ================= */
  ["Falls prevention program", "برنامج الوقاية من السقوط", "geriatric", "توازن وقوة وفحص بيئة وأدوية.", "exercise"],
  ["Frailty syndrome", "متلازمة الوهن", "geriatric", "قوة وتغذية بروتينية وتدرج.", "exercise"],
  ["Sarcopenia", "قلة العضلات المرتبطة بالعمر", "geriatric", "مقاومة 2-3 مرات أسبوعياً مع بروتين.", "exercise"],
  ["Osteoporosis exercise", "تمارين هشاشة العظام", "geriatric", "تحمل وزني وتوازن — بلا انحناء عنيف.", "exercise"],
  ["Post-hip fracture rehab", "بعد كسر الورك", "geriatric", "تعبئة يوم العملية وعودة سريعة للوظيفة.", "exercise"],
  ["Balance disorders in elderly", "اضطرابات التوازن لدى المسنين", "geriatric", "بيرج و تي يو جي وتدريب متعدد.", "exercise,vestibular"],
  ["Fear of falling", "الخوف من السقوط", "geriatric", "تعرض متدرج ونجاحات صغيرة.", "exercise"],
  ["Mobility limitation in aging", "محدودية الحركة مع التقدم بالعمر", "geriatric", "سلالم وقوة مشي وقامات.", "exercise"],
  ["Polypharmacy & falls", "تعدد الأدوية والسقوط", "geriatric", "مراجعة الأدوية مع الطبيب.", ""],
  ["Delirium prevention (mobility)", "الوقاية من الهذيان بالحركة", "geriatric", "حركة مبكرة وتوجيه وتغذية.", ""],
  ["Healthy aging fitness", "لياقة التقدم الصحي بالعمر", "geriatric", "مزيج هوائي ومقاومة وتوازن.", "exercise"],
  ["Wheelchair skills training", "تدريب مهارات الكرسي المتحرك", "geriatric", "دفع وتحويلات ووقاية ضغط.", "exercise"],

  /* ================= PELVIC & WOMEN'S HEALTH (12) ================= */
  ["Pelvic floor dysfunction", "خلل وظيفة قاع الحوض", "pelvic", "ضعف أو توتر — تقييم متخصص وتمارين.", "exercise"],
  ["Stress urinary incontinence", "سلس البول الإجهادي", "pelvic", "كيجل منهجي 3 شهور على الأقل.", "exercise"],
  ["Urge incontinence", "سلس البول الإلحاحي", "pelvic", "تدريب مثانة وكبح إلحاح.", "exercise"],
  ["Pelvic organ prolapse", "هبوط أعضاء الحوض", "pelvic", "تقوية قاع وحلقة وجراحة للدرجات.", "exercise"],
  ["Pelvic girdle pain", "ألم حزام الحوض", "pelvic", "حزام وتثبيت وتعديل أنشطة.", "exercise"],
  ["Postpartum pelvic recovery", "تعافي الحوض بعد الولادة", "pelvic", "فحص قاع وبطن ثم إعادة بناء.", "exercise"],
  ["Diastasis recti program", "برنامج انفصال المستقيمة", "pelvic", "مواءمة الضغط ثم تقوية.", "exercise"],
  ["Pregnancy exercise guidance", "إرشاد تمارين الحمل", "pelvic", "آمن ومفيد — تعديل حسب الثلث.", "exercise"],
  ["Post-mastectomy rehabilitation", "تأهيل بعد استئصال الثدي", "pelvic", "مدى كتف ووقاية التورم.", "exercise"],
  ["Lymphedema management", "إدارة التورم الليمفاوي", "pelvic", "تصريف يدوي وضغط وتمارين.", "softtissue,exercise"],
  ["Menopause & exercise", "سن اليأس والتمارين", "pelvic", "مقاومة ووزن لعظام ومزاج.", "exercise"],
  ["Endometriosis & movement", "البطانة المهاجرة والحركة", "pelvic", "نشاط لطيف وإدارة ألم.", "exercise"],

  /* ================= ONCOLOGY (8) ================= */
  ["Cancer-related fatigue", "إرهاق السرطان", "oncology", "التمارين أفضل علاج مثبت للإرهاق.", "exercise"],
  ["Chemotherapy neuropathy", "اعتلال الأعصاب الكيماوي", "oncology", "توازن وحماية وتكيف.", "exercise"],
  ["Head & neck cancer rehab", "تأهيل أورام الرأس والعنق", "oncology", "مدى رقبة وبلع وكتف.", "exercise"],
  ["Post-radiation fibrosis", "تليف ما بعد الإشعاع", "oncology", "إطالات لطيفة طويلة الأمد.", "softtissue,exercise"],
  ["Bone metastasis safety", "أمان النقائل العظمية", "oncology", "تعديل أحمال ومنع كسور.", ""],
  ["Survivorship deconditioning", "إزالة تأهيل الناجين", "oncology", "عودة متدرجة للحياة النشطة.", "exercise"],
  ["Manual lymphatic drainage", "التصريف الليمفاوي اليدوي", "oncology", "تقنية خاصة للتورم بعد الجراحات.", "softtissue"],
  ["Exercise oncology basics", "أساسيات أورام التمارين", "oncology", "جرعات آمنة حسب الحالة والعلاج.", "exercise"],

  /* ================= SPORTS (20) ================= */
  ["Hamstring strain", "شد العضلة الخلفية", "sports", "درجات 1-3 وعودة باختبارات السرعة.", "exercise"],
  ["Quadriceps strain", "شد العضلة الرباعية", "sports", "تحميل متدرج حسب الدرجة.", "exercise"],
  ["Calf strain (tennis leg)", "شد السمانة", "sports", "استبعاد أكيلس ثم تحميل.", "exercise"],
  ["Groin strain", "شد المقربات", "sports", "squeezing وتحميل كوبيه.", "exercise"],
  ["Muscle contusion", "رضة عضلية", "sports", "بوليس ومنع التكلس.", ""],
  ["DOMS management", "إدارة ألم العضلات المتأخر", "sports", "حركة خفيفة ووقت — طبيعي.", ""],
  ["Overtraining syndrome", "متلازمة الإفراط في التدريب", "sports", "راحة وتعديل حمل وتغذية.", ""],
  ["Return-to-sport criteria", "معايير العودة للرياضة", "sports", "قفز وقوة ≥90% وجاهزية نفسية.", "exercise"],
  ["ACL prevention programs", "برامج الوقاية من الصليبي", "sports", "فيفا 11+ وإحماء عصبي عضلي.", "exercise"],
  ["Swimmer's overuse injuries", "إصابات إفراط السباحة", "sports", "كتف السباح — تقنية وحمل.", "exercise"],
  ["Thrower's elbow", "مرفق الرامي", "sports", "ناشئون خاصة — تعديل الحجم.", "exercise"],
  ["Bone stress injuries", "إصابات إجهاد العظام", "sports", "طيف من التفاعل للكسر — حمل.", "exercise"],
  ["RED-S awareness", "نقص الطاقة النسبي في الرياضة", "sports", "ثلاثية الرياضيين — تغذية وهرمونات.", ""],
  ["Warm-up science (FIFA 11+)", "علم الإحماء", "sports", "برامج منظمة تقلل الإصابات 30%.", "exercise"],
  ["Agility & cutting training", "تدريب الرشاقة وتغيير الاتجاه", "sports", "ميكانيكا قطع آمنة.", "exercise"],
  ["Plyometrics prescription", "وصف التمارين الانقضاضية", "sports", "جرعات حسب المرحلة والقوة.", "exercise"],
  ["Blood flow restriction training", "تدريب تقييد التدفق الدموي", "sports", "أحمال خفيفة بمفعول ثقيل.", "exercise"],
  ["Heat illness prevention", "الوقاية من أمراض الحرارة", "sports", "تأقلم وترطيب وفواصل.", ""],
  ["Altitude training basics", "أساسيات التدريب على الارتفاع", "sports", "تأقلم تدريجي ومراقبة.", ""],
  ["Exercise snacking for athletes", "وجبات التمرين الخفيفة", "sports", "جرعات قصيرة متفرقة فعالة.", "exercise"],

  /* ================= PAIN SCIENCE (15) ================= */
  ["Fibromyalgia", "الألم الليفي العضلي", "pain", "هوائي متدرج صغير وتثقيف.", "exercise"],
  ["Complex regional pain syndrome", "متلازمة الألم الناحي المركب", "pain", "تحريك مبكر وتقليل حساسية.", "exercise,softtissue"],
  ["Chronic primary pain", "الألم الأولي المزمن", "pain", "وظيفة قبل اختفاء الألم.", "exercise"],
  ["Central sensitization", "التحسس المركزي", "pain", "تثقيف ألم وتعرض متدرج.", "exercise"],
  ["Nociplastic pain", "الألم اللدوني", "pain", "مفهوم جديد — إدارة متعددة.", "exercise"],
  ["Persistent post-surgical pain", "ألم مستمر بعد الجراحة", "pain", "تأهيل وتثقيف وتحميل.", "exercise"],
  ["Myofascial pain syndrome", "متلازمة الألم اللفافي العضلي", "pain", "نقاط زناد وتفريغ وتحميل.", "softtissue,exercise"],
  ["Trigger point therapy", "علاج نقاط الزناد", "pain", "ضغط وتفريغ وإطالة.", "softtissue"],
  ["Tension-type headache", "الصداع التوتري", "pain", "رقبة ووضعية وإدارة ضغط.", "exercise,softtissue"],
  ["Cervicogenic headache rehab", "تأهيل الصداع العنقي", "pain", "علاج العنق العلوي.", "maitland,exercise"],
  ["Migraine & physiotherapy", "الشقيقة والعلاج الطبيعي", "pain", "مثيرات عنقية مع طبي.", "exercise"],
  ["TMJ disorders", "اضطرابات المفصل الصدغي الفكي", "pain", "تمارين فك ووضعية وتنسيق مع أسنان.", "exercise,softtissue"],
  ["Bruxism management", "إدارة صرير الأسنان", "pain", "إرخاء وتثبيت ليلي.", "exercise"],
  ["Persistent whiplash", "الويبلاتش المستمر", "pain", "حركة وتثقيف وتعرض.", "exercise"],
  ["Widespread pain assessment", "تقييم الألم المنتشر", "pain", "معايير إيه سي آر وتثقيف.", ""],

  /* ================= AMPUTEE & ORTHOTICS (8) ================= */
  ["Transtibial amputation rehab", "تأهيل بتر تحت الركبة", "amputee", "شكل الجذع وقوة ومشية طرف.", "exercise"],
  ["Transfemoral amputation rehab", "تأهيل بتر فوق الركبة", "amputee", "قوة ورك وتوازن ومشية.", "exercise"],
  ["Residual limb care", "العناية بالجذع المتبقي", "amputee", "شكل ونظافة وتحضير للطرف.", "softtissue"],
  ["Phantom limb pain", "ألم الطرف الشبحي", "amputee", "مرآة وتحفيز وتكييف دماغي.", "exercise"],
  ["Prosthetic gait training", "تدريب المشي بالطرف الصناعي", "amputee", "مراحل توازن ومشي ووظيفة.", "exercise"],
  ["Upper limb amputation rehab", "تأهيل بتر الطرف العلوي", "amputee", "أجهزة ووظيفة وتعويض.", "exercise"],
  ["AFO prescription guidance", "إرشاد جبيرة القدم والكاحل", "amputee", "أنواع حسب سقوط القدم.", ""],
  ["Orthotics & footwear advice", "النصائح التقويمية والأحذية", "amputee", "اختيار حسب المشكلة.", ""],

  /* ================= SYSTEMIC & GENERAL (12) ================= */
  ["Hypermobility spectrum / EDS", "طيف فرط المرونة / إهلرز دانلوس", "systemic", "تثبيت وتحكم بلا إطالات مفرطة.", "exercise"],
  ["Marfan syndrome care", "رعاية مارفان", "systemic", "نشاط معتدل وفحص قلبي.", ""],
  ["Statin myopathy", "اعتلال عضلات الستاتين", "systemic", "ألم عضلي مع الدواء — مراجعة.", ""],
  ["Hypothyroid myopathy", "اعتلال العضلات الدرقي", "systemic", "ضعف مع خمول الغدة.", ""],
  ["Vitamin D deficiency & pain", "نقص فيتامين د والألم", "systemic", "ألم عضلي هيكلي منتشر — عالج النقص.", ""],
  ["Disuse atrophy", "الضمور من عدم الاستعمال", "systemic", "بعد التثبيت — إعادة بناء.", "exercise"],
  ["Immobilization syndrome", "متلازمة التثبيت", "systemic", "مضاعفات الرقود — حركة مبكرة.", "exercise"],
  ["Bed rest deconditioning", "إزالة تأهيل الرقود", "systemic", "تدرج وقوف ومشي وقوة.", "exercise"],
  ["Chronic fatigue support", "دعم الإرهاق المزمن", "systemic", "إدارة طاقة وتدرج ذكي.", "exercise"],
  ["Long-COVID multisystem", "كورونا الطويل متعدد الأجهزة", "systemic", "تدرج بطيء ومراقبة انتكاس.", "exercise"],
  ["Post-ICU syndrome", "متلازمة ما بعد العناية", "systemic", "ضعف وإدراك — إعادة تأهيل شامل.", "exercise"],
  ["Bariatric surgery rehab", "تأهيل بعد جراحات السمنة", "systemic", "بناء عضلي مع نزول الوزن.", "exercise"],

  /* ================= EXPANSION (15) ================= */
  ["Burner / stinger syndrome", "متلازمة الحارق", "cervical", "ألم حارق بالذراع بعد اصطدام — عودة بعد زوال الأعراض.", "exercise"],
  ["Post-immobilization shoulder stiffness", "تيبس الكتف بعد التثبيت", "shoulder", "بعد الجبيرة — تحريك وتحميل متدرج.", "maitland,exercise"],
  ["Posterior shoulder instability", "عدم ثبات الكتف الخلفي", "shoulder", "نادر ويخلط — تقييم متخصص وتقوية.", "exercise"],
  ["Post-elbow fracture stiffness", "تيبس المرفق بعد الكسر", "elbow", "تعبئة وتحريك نشط مستمر.", "maitland,exercise"],
  ["Hand edema management", "إدارة تورم اليد", "wrist", "رفع وضغط وحركة مبكرة.", "softtissue,exercise"],
  ["Post-COVID chest wall pain", "ألم جدار الصدر بعد كورونا", "thoracic", "عضلي غضروفي غالباً — طمأنة وحركة.", "exercise"],
  ["Postpartum SIJ pain", "ألم المفصل العجزي بعد الولادة", "lumbar", "هرموني وميكانيكي — حزام وتثبيت.", "exercise"],
  ["Hip adductor tendinopathy", "اعتلال أوتار المقربات", "hip", "ألم عانة مزمن — تحميل متدرج.", "exercise"],
  ["Post-knee arthroscopy rehab", "بعد منظار الركبة", "knee", "حسب الإجراء: تنظيف/غضروف/شفا.", "exercise"],
  ["Arthrogenic muscle inhibition", "التثبيط العضلي المفصلي", "knee", "الرباعية تتوقف بعد الإصابة — تنشيط بالكهرباء والتمرين.", "exercise"],
  ["Post-ankle fracture rehab", "تأهيل كسر الكاحل", "ankle", "تحمل وزني حسب التثبيت ومدى مبكر.", "mulligan,exercise"],
  ["Chronic exertional compartment syndrome", "متلازمة الحيز الجهدية المزمنة", "ankle", "ألم ساق مع الجري يزول بالراحة — قياس ضغط.", "exercise"],
  ["Post-aneurysm rehab", "تأهيل بعد تمدد الأوعية الدماغي", "neuro", "تدرج حذر بمراقبة الضغط.", "exercise"],
  ["Exercise-associated muscle cramps", "تقلصات العضلات مع التمرين", "sports", "إرهاق عصبي عضلي — تأقلم وترطيب.", ""],
  ["Midfoot osteoarthritis", "خشونة منتصف القدم", "ankle", "نعل صلب وتعديل أحذية.", "exercise"],
];

const BASE_TOPICS: Topic[] = R.map(([en, ar, cat, brief, tech]) => ({
  en, ar, cat, brief,
  tech: tech ? tech.split(",").map((t) => t.trim()) : [],
}));

/** Hand-curated topics first (highest quality), then the structured generated
 *  library covering every PT specialty. Deduped by English name. */
export const TOPICS: Topic[] = (() => {
  // Lazy import to avoid a static cycle at module init.
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { GENERATED_TOPICS } = require("@/lib/knowledge/topics-gen") as typeof import("@/lib/knowledge/topics-gen");
  const seen = new Set<string>();
  const out: Topic[] = [];
  for (const t of [...BASE_TOPICS, ...GENERATED_TOPICS]) {
    const key = t.en.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(t);
  }
  return out;
})();

const norm = (s: string) =>
  s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/(^|\s)ال/g, "$1");

/** Find a topic by Arabic or English mention (full name → partial → word level). */
export function findTopic(text: string): Topic | null {
  const t = norm(text);
  let bestTopic: Topic | null = null;
  let bestScore = 0;
  for (const topic of TOPICS) {
    for (const name of [topic.en, topic.ar]) {
      const n = norm(name);
      if (n.length >= 5 && t.includes(n) && n.length > bestScore) {
        bestTopic = topic; bestScore = n.length;
        continue;
      }
      // partial word matching for longer names
      const words = n.split(/\s+/).filter((w) => w.length >= 5);
      let hits = 0;
      for (const w of words) if (t.includes(w)) hits += w.length;
      if (words.length > 0 && hits / n.length > 0.6 && hits > bestScore) {
        bestTopic = topic; bestScore = hits;
      }
      // word-level fallback: a single specific word from the topic name
      // appearing in the query ("وجع في الركبة" → knee topics).
      // Generic clinical/filler words excluded so genuinely novel questions
      // reach the LLM research path instead of false-matching a topic.
      const FILLER = new Set([
        "وجع", "الم", "تعب", "فقد", "عند", "بعد", "قبل", "حرق", "خدر",
        "جراحه", "عمليه", "مفصل", "مفاصل", "مريض", "تاهيل", "علاج",
        "استبدال", "يتم", "كيف", "كيفيه", "طريقه", "افضل", "حاله", "اصابه",
        "الام", "الام", "التاهيل", "للمريض", "بالعلاج", "تاج", "كامل", "الكامل",
      ]);
      const ANAT3 = new Set(["كتف", "فخذ", "ورك", "رسغ", "ظهر"]); // short anatomy words allowed
      for (const w of n.split(/\s+/)) {
        const ok = (w.length >= 4 && !FILLER.has(w)) || ANAT3.has(w);
        if (ok && t.includes(w) && w.length > bestScore) {
          bestTopic = topic; bestScore = w.length;
        }
      }
    }
  }
  return bestTopic;
}
