/**
 * KNOWLEDGE LAYER — manual therapy & exercise technique schools.
 * Maitland, Mulligan, McKenzie, PNF, MET, nerve glides, taping, soft tissue.
 * Each technique carries indications, contraindications and application —
 * the assistant selects the right one per case.
 */

export interface Technique {
  id: string;
  name: string;
  ar: string;
  school: string;
  summary: string;
  indications: string[];
  cautions: string[];
  application: string;
}

export const TECHNIQUES: Technique[] = [
  {
    id: "maitland", name: "Maitland Mobilization", ar: "تحريك مايتلاند المفصلي", school: "Maitland Concept",
    summary: "Graded oscillatory joint mobilization I-V: I-II for pain, III-IV for stiffness, V high-velocity thrust (specialists only).",
    indications: ["Joint pain with guarding (grades I-II)", "Joint stiffness & hypomobility (grades III-IV)", "Post-immobilization stiffness", "Frozen shoulder frozen stage", "Facet & SIJ stiffness"],
    cautions: ["Never grade V without advanced certification", "Avoid aggressive grades in acute inflammation", "Red flags (fracture, infection, tumor) are absolute exclusions", "Hypermobility: don't mobilize already-loose joints"],
    application: "Assess pain vs stiffness dominance first. Painful irritable joint → gentle I-II at range onset. Stiff joint → III-IV sustained oscillations at end-range, 30-60s x3-4, re-test a movement marker each set.",
  },
  {
    id: "mulligan", name: "Mulligan MWM / SNAG", ar: "موليجان — التحريك مع الحركة", school: "Mulligan Concept",
    summary: "Mobilization WITH Movement: sustained accessory glide + active movement, pain-free, weight-bearing where possible. PILL rule: Pain-free, Instant result, Long-lasting.",
    indications: ["Knee flexion/extension restrictions (MWM)", "Ankle dorsiflexion loss (MWM)", "Shoulder painful arc (MWM)", "Cervical rotation restrictions (SNAG)", "Lateral epicondylalgia (MWM grip)", "Hip restrictions"],
    cautions: ["Must be 100% pain-free during application — pain means wrong glide direction", "No force through symptoms", "Verify instant measurable improvement before dosing"],
    application: "Apply the accessory glide (belt or hand), have the patient perform the restricted active movement, 3 sets of 6-10 reps, re-test. If not instantly better, change glide direction or stop.",
  },
  {
    id: "mckenzie", name: "McKenzie (MDT)", ar: "ماكنزي — التمارين الاتجاهية", school: "Mechanical Diagnosis & Therapy",
    summary: "Repeated directional movements to centralize pain (leg pain → back = improving) or abolish it. Patient self-management first.",
    indications: ["Low back pain with/without leg pain", "Neck pain with/without arm pain", "Disc-related radiculopathy", "Acute locked back (extension bias)", "Centralization responders"],
    cautions: ["Peripheralization (pain travels further down limb) = STOP that direction", "Red flags first (cauda equina)", "Stenosis often flexion-biased — don't force extension"],
    application: "Test repeated movements in single planes (10 reps each). Find the direction that centralizes or abolishes symptoms → prescribe in that direction, 6-8 reps every 2-3h, progress with overpressure.",
  },
  {
    id: "pnf", name: "PNF", ar: "التسهيل العصبي العضلي الاستقبالي", school: "Proprioceptive Neuromuscular Facilitation",
    summary: "Diagonal movement patterns with resistance, stretch (hold-relax, contract-relax) and irradiation to recruit weak muscles.",
    indications: ["Neuro weakness (stroke, incomplete SCI)", "Shoulder/knee strength deficits", "Hamstring/hip flexibility (contract-relax)", "Gait retraining components", "Trunk control"],
    cautions: ["Avoid Valsalva in cardiac/hypertensive patients", "Gentle resistance with spasticity", "Respect unstable joints"],
    application: "Choose the diagonal matching the functional task (e.g. D2 flexion for reaching). Apply manual resistance matching patient capacity, use quick stretch & verbal cues, 3x8-10.",
  },
  {
    id: "met", name: "Muscle Energy (MET)", ar: "تقنية طاقة العضلات", school: "Osteopathic/manual",
    summary: "Patient actively contracts against precise therapist resistance to relax, lengthen or mobilize (post-isometric relaxation).",
    indications: ["SIJ positional faults", "Hip flexor shortness", "Cervical/thoracic rotation restrictions", "Muscle spasm guarding", "Pelvic asymmetry"],
    cautions: ["Acute muscle/tendon injury — avoid contracting it", "Avoid in unstable segments"],
    application: "Position at restriction barrier → patient contracts 3-5s at 20-50% effort → relax → take up new barrier. Repeat 3-5 times. Re-test ROM.",
  },
  {
    id: "neurodyn", name: "Neural Mobilization / Glides", ar: "انزلاقات وشدات الأعصاب", school: "Neurodynamics (Butler/Shacklock)",
    summary: "Nerve glides (slider) and tensioners for mechanosensitive neural tissue — median, ulnar, radial, sciatic, femoral.",
    indications: ["Carpal tunnel (median glides)", "Cubital tunnel (ulnar)", "Sciatica/radiculopathy (sliders first)", "Persistent neural tension post-injury", "Radial tunnel"],
    cautions: ["Tensioners are aggressive — start with sliders", "Highly irritable nerves: very low dosage", "Stop if symptoms persist >24h — reduce dose"],
    application: "Slider technique: move one joint one way while adjacent joint moves opposite (nerve glides without strain), 10 gentle reps, 2-3x/day, symptoms ≤3/10.",
  },
  {
    id: "softtissue", name: "Soft Tissue & Myofascial", ar: "الأنسجة الرخوة واللفافة", school: "Manual/soft tissue",
    summary: "Deep friction, myofascial release, trigger point pressure, instrument-assisted work for muscle/fascia dysfunction.",
    indications: ["Myofascial trigger points", "Tendinopathy mid-portion (friction adjunct)", "Scar adhesions", "Muscle guarding post-injury", "Plantar fascia release"],
    cautions: ["Never over bony prominences or inflamed bursae", "Avoid aggressive work on acute tears", "Skin integrity checks"],
    application: "Locate the restrictive barrier → sustained pressure or slow strokes 60-90s → active movement after to integrate. Pair with loading programs, never as standalone cure.",
  },
  {
    id: "traction", name: "Traction (cervical/lumbar)", ar: "الجر الفقري", school: "Mechanical",
    summary: "Mechanical or manual distraction to unload discs/foramina — best for selected radicular cases.",
    indications: ["Cervical radiculopathy responding to distraction", "Lumbar radicular pain with positive distraction test", "Foraminal stenosis symptoms"],
    cautions: ["Contraindicated: instability, RA cervical, osteoporosis severe, pregnancy (lumbar)", "Stop if symptoms worsen"],
    application: "Start low dose (7-10% BW lumbar, 4-7kg cervical), intermittent mode, 15-20 min, monitor symptoms during & 24h after.",
  },
  {
    id: "taping", name: "Taping (Kinesio & Rigid)", ar: "اللصق العلاجي", school: "Adjunct",
    summary: "Rigid tape for support/unloading, kinesio for sensory facilitation & edema — adjunct, not treatment.",
    indications: ["Patellofemoral pain (McConnell)", "Ankle sprain support", "Plantar fasciopathy (Low-Dye)", "Lymphedema/edema (kinesio)", "Postural cueing"],
    cautions: ["Skin allergy checks", "Not over open wounds or DVT areas", "Don't promise structural correction"],
    application: "Apply with the tissue in the desired position, combine with exercise, reassess function immediately — remove if no measurable benefit.",
  },
  {
    id: "exercise", name: "Therapeutic Exercise & Loading", ar: "التمارين العلاجية والتحميل", school: "Active rehab (first-line)",
    summary: "Progressive resistance, aerobic, motor-control and flexibility dosing — the highest-evidence intervention in physiotherapy.",
    indications: ["Nearly every MSK condition (first-line)", "OA strength + aerobic", "Tendinopathy loading protocols", "Post-op rehab phases", "Chronic pain graded exposure"],
    cautions: ["24-hour symptom rule: flare >24h = reduce dose one step", "Red flags before loading", "Pain ≤3/10 during most loading"],
    application: "Pick the deficit (strength/ROM/control/capacity), dose 2-3x/week progressive overload, document baseline measures, progress by symptoms + performance.",
  },
  {
    id: "dryneedling", name: "Dry Needling", ar: "الوخز الجاف", school: "Invasive (certified only)",
    summary: "Needle into myofascial trigger points to release bands — certified practitioners only, adjunct to loading.",
    indications: ["Stubborn myofascial trigger points", "Tension-type headache muscular component", "Gluteal/quad guarding"],
    cautions: ["Requires certified training", "Avoid lungs/pleura zones, major vessels", "Needle phobia, anticoagulants, local infection"],
    application: "Palpable band + local twitch response target; combine with stretching & loading same session; max benefit when paired with exercise.",
  },
  {
    id: "vestibular", name: "Vestibular Rehab (Epley, VOR)", ar: "تأهيل الجهاز الدهليزي", school: "Vestibular",
    summary: "Canalith repositioning (Epley/Semont) for BPPV, gaze stabilization (VOR x1/x2) & habituation for vestibular hypofunction.",
    indications: ["BPPV (Dix-Hallpike positive)", "Vestibular neuritis recovery", "PPPD", "Post-concussion dizziness"],
    cautions: ["Cervical instability/vascular issues — modified techniques", "Severe nausea: dose gently"],
    application: "Confirm canal with Dix-Hallpike/roll test → perform repositioning maneuver → recheck nystagmus. Hypofunction: VOR x1→x2, 3x1min/day, progress speed.",
  },
];

/** The Al-Razi progressive method — systematic, diagnosis-driven exercise
 *  prescription: measure → target → specific exercise per stage → re-measure. */
export const RAZI_METHOD: Technique = {
  id: "razi", name: "Al-Razi Progressive Method", ar: "منهج الرازي التأهيلي المتدرج", school: "منهج الرازي",
  summary: "مدرسة وصف التمارين المنهجية حسب التشخيص: قياس دقيق → هدف واضح → تمارين محددة لكل مرحلة بجرعاتها → إعادة قياس. لا تمرين عام — كل حركة لها سبب وجرعة ومؤشر تقدم.",
  indications: ["كل حالة تحتاج برنامج تمارين مخصص", "الحالات المزمنة التي تحتاج تدرجاً طويل الأمد", "ما بعد الجراحات", "الرياضيون العائدون من الإصابة"],
  cautions: ["لا تقفز مراحل مهما كان التحسن سريعاً", "قاعدة الـ 24 ساعة حاكمة: أعراض تزيد عن يوم = ارجع نصف خطوة", "لا تمرين على ألم فوق 3/10 أثناء الأداء"],
  application: "1) قِس الوضع الحالي (مدى، قوة، ألم، وظيفة). 2) حدد مرحلة الحالة (حادة/تحت حادة/بناء/عودة). 3) اختر تمارين المرحلة المحددة من مكتبة التمارين بجرعاتها — لكل تمرين سبب. 4) أعد القياس أسبوعياً وتقدم بالمؤشرات لا بالتخمين.",
};

export function techniqueById(id: string): Technique | undefined {
  if (id === "razi") return RAZI_METHOD;
  return TECHNIQUES.find((t) => t.id === id);
}

/** Pick the technique set that fits a region/problem label. */
export function techniquesForRegion(label: string): Technique[] {
  const l = label.toLowerCase();
  const picks: string[] = ["razi"];
  if (/(spine|back|neck|lumbar|cervical|thoracic|ظهر|رقبه|رقبة|عمود|قطني|عنقي|صدري|انزلاق)/.test(l)) picks.push("mckenzie", "maitland", "mulligan", "traction", "exercise");
  else if (/(shoulder|كتف)/.test(l)) picks.push("maitland", "mulligan", "exercise", "softtissue", "taping");
  else if (/(knee|ركب)/.test(l)) picks.push("mulligan", "maitland", "exercise", "taping", "softtissue");
  else if (/(ankle|foot|كاحل|قدم)/.test(l)) picks.push("mulligan", "maitland", "exercise", "taping", "softtissue");
  else if (/(hip|ورك|فخذ)/.test(l)) picks.push("maitland", "met", "exercise", "softtissue");
  else if (/(elbow|wrist|hand|مرفق|رسغ|يد|نفق)/.test(l)) picks.push("neurodyn", "mulligan", "exercise", "softtissue", "taping");
  else if (/(neuro|stroke|عصب|جلط|شلل|دماغ|توازن|دوخ)/.test(l)) picks.push("pnf", "exercise", "vestibular", "neurodyn");
  else picks.push("exercise", "maitland", "softtissue");
  return picks.map((id) => techniqueById(id)).filter((t): t is Technique => Boolean(t)).slice(0, 5);
}
