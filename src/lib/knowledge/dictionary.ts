/**
 * KNOWLEDGE LAYER — medical dictionary.
 * Bilingual definitions for the clinical vocabulary a physiotherapist meets
 * daily, linked into the assistant and the Library.
 */

export interface DictTerm {
  term: string;
  ar: string;
  def: string;
  defAr: string;
  aliases: string[];
}

const T = (t: DictTerm) => t;

export const DICTIONARY: DictTerm[] = [
  T({ term: "Analgesia", ar: "تسكين الألم", def: "Relief from pain without loss of consciousness.", defAr: "تخفيف الألم دون فقدان الوعي.", aliases: ["analgesia", "analgesic", "تسكين"] }),
  T({ term: "Ataxia", ar: "الرنح / فقدان الانتظام", def: "Lack of coordination of voluntary movements, often cerebellar.", defAr: "فقدان تناسق الحركات الإرادية، غالباً بسبب إصابة المخيخ.", aliases: ["ataxia", "ataxic", "رنح"] }),
  T({ term: "Atrophy", ar: "الضمور", def: "Decrease in muscle size from disuse or denervation.", defAr: "نقص حجم العضلة بسبب عدم الاستخدام أو فقدان التعصيب.", aliases: ["atrophy", "atrophied", "ضمور"] }),
  T({ term: "Contracture", ar: "التقفّل / التقلص الدائم", def: "Permanent shortening of muscle/soft tissue limiting joint motion.", defAr: "قصر دائم في العضلة أو الأنسجة الرخوة يحدد حركة المفصل.", aliases: ["contracture", "تقفل", "تقلص دائم"] }),
  T({ term: "Crepitus", ar: "الطقطقة / الفرقعة", def: "Grating sound/sensation from joint surfaces or fracture fragments.", defAr: "صوت أو إحساس احتكاك من أسطح المفصل أو شظايا الكسر.", aliases: ["crepitus", "crepitation", "طقطقة"] }),
  T({ term: "Edema", ar: "الوذمة", def: "Excess fluid in tissues causing swelling.", defAr: "زيادة السوائل في الأنسجة مسببة تورماً.", aliases: ["edema", "oedema", "وذمة", "تورم"] }),
  T({ term: "Spasticity", ar: "التشنج العضلي", def: "Velocity-dependent increase in muscle tone from UMN lesions.", defAr: "زيادة في التوتر العضلي تعتمد على سرعة الشد، بسبب إصابة العصبون العلوي.", aliases: ["spasticity", "spastic", "تشجن", "تشنج"] }),
  T({ term: "Flaccidity", ar: "الارتخاء", def: "Loss of muscle tone; limp, soft muscles (LMN or acute UMN shock).", defAr: "فقدان التوتر العضلي؛ عضلات مرتخية (إصابة سفلية أو صدمة عصبية حادة).", aliases: ["flaccid", "flaccidity", "ارتخاء"] }),
  T({ term: "Clonus", ar: "الرمع / الرجفان", def: "Rhythmic involuntary contractions after sudden stretch — UMN sign.", defAr: "انقباضات لاإرادية إيقاعية بعد شد مفاجئ — علامة إصابة علوية.", aliases: ["clonus", "رمع"] }),
  T({ term: "Paresthesia", ar: "التنميل / الشعور غير الطبيعي", def: "Abnormal sensation (tingling, pins & needles) without stimulus.", defAr: "إحساس غير طبيعي (وخز، تنميل) دون مثير خارجي.", aliases: ["paresthesia", "paraesthesia", "تنميل", "pins and needles"] }),
  T({ term: "Neuropathy", ar: "اعتلال الأعصاب", def: "Disease or dysfunction of peripheral nerves.", defAr: "مرض أو خلل في الأعصاب الطرفية.", aliases: ["neuropathy", "neuropathic", "اعتلال اعصاب"] }),
  T({ term: "Radiculopathy", ar: "اعتلال الجذر العصبي", def: "Compression/irritation of a nerve root (e.g., disc herniation).", defAr: "انضغاط أو تهيج جذر العصب (مثل الانزلاق الغضروفي).", aliases: ["radiculopathy", "radicular", "اعتلال جذر"] }),
  T({ term: "Myelopathy", ar: "اعتلال النخاع", def: "Spinal cord dysfunction — gait disturbance, hand clumsiness, UMN signs.", defAr: "خلل في وظيفة الحبل الشوكي — اضطراب مشي، خفقان باليدين، علامات علوية.", aliases: ["myelopathy", "اعتلال نخاع"] }),
  T({ term: "Kyphosis", ar: "التحدب", def: "Excessive thoracic curvature.", defAr: "زيادة تقوس العمود الفقري الصدري.", aliases: ["kyphosis", "تحدب"] }),
  T({ term: "Lordosis", ar: "القعس", def: "Excessive inward lumbar/cervical curvature.", defAr: "زيادة التقوس الداخلي القطني أو العنقي.", aliases: ["lordosis", "قعس", "hyperlordosis"] }),
  T({ term: "Scoliosis", ar: "الجنف", def: "Lateral curvature of the spine, often with rotation.", defAr: "انحناء جانبي للعمود الفقري غالباً مع دوران.", aliases: ["scoliosis", "جنف"] }),
  T({ term: "Spondylosis", ar: "تنكس الفقرات", def: "Degenerative changes of vertebrae/discs/facets.", defAr: "تغيرات تنكسية في الفقرات والأقراص والمفاصل الوجهية.", aliases: ["spondylosis", "تنكس فقرات"] }),
  T({ term: "Subluxation", ar: "الخلع الجزئي", def: "Partial/incomplete dislocation of a joint.", defAr: "خلع جزئي غير كامل للمفصل.", aliases: ["subluxation", "خلع جزئي"] }),
  T({ term: "Effusion", ar: "الارتشاح المفصلي", def: "Fluid collection within a joint cavity.", defAr: "تجمع سوائل داخل تجويف المفصل.", aliases: ["effusion", "ارتشاح"] }),
  T({ term: "Bursitis", ar: "التهاب الجراب", def: "Inflammation of a bursa.", defAr: "التهاب الجراب الزليلي.", aliases: ["bursitis", "التهاب جراب"] }),
  T({ term: "Tendinopathy", ar: "اعتلال الوتر", def: "Failed tendon healing with pain & reduced capacity (not purely 'itis').", defAr: "فشل التئام الوتر مع ألم ونقص قدرة (ليس مجرد التهاب).", aliases: ["tendinopathy", "tendinosis", "اعتلال وتر"] }),
  T({ term: "Osteopenia", ar: "قلة العظام", def: "Bone density below normal but above osteoporosis threshold.", defAr: "كثافة عظام أقل من الطبيعي لكنها فوق حد الهشاشة.", aliases: ["osteopenia", "قلة عظام"] }),
  T({ term: "Osteoporosis", ar: "هشاشة العظام", def: "Reduced bone mass increasing fracture risk.", defAr: "نقص كتلة العظام بما يزيد خطر الكسور.", aliases: ["osteoporosis", "هشاشة"] }),
  T({ term: "Callus", ar: "الدشبذ العظمي", def: "New bone bridging a fracture during healing.", defAr: "عظم جديد يربط الكسر أثناء الالتئام.", aliases: ["callus", "دشبذ"] }),
  T({ term: "Claudication", ar: "العرج المتقطع", def: "Cramping leg pain with walking from vascular or neurogenic causes.", defAr: "ألم تشنجي بالساق مع المشي بسبب وعائي أو عصبي.", aliases: ["claudication", "عرج"] }),
  T({ term: "Thrombosis", ar: "التخثر", def: "Blood clot within a vessel (DVT risk in immobility).", defAr: "جلطة دموية داخل الوعاء (خطر مع قلة الحركة).", aliases: ["thrombosis", "thrombus", "تخثر", "dvt"] }),
  T({ term: "Ischemia", ar: "نقص التروية", def: "Inadequate blood supply to tissue.", defAr: "عدم كفاية الإمداد الدموي للأنسجة.", aliases: ["ischemia", "ischaemia", "نقص تروية"] }),
  T({ term: "Aphasia", ar: "الحبسة", def: "Language impairment post-stroke (Broca = expressive, Wernicke = receptive).", defAr: "اضطراب اللغة بعد الجلطة (بروكا = تعبيرية، فيرنيكه = استقبالية).", aliases: ["aphasia", "aphasic", "حبسة"] }),
  T({ term: "Apraxia", ar: "تعذر الأداء", def: "Inability to perform learned movements despite intact motor/sensory systems.", defAr: "عدم القدرة على أداء حركات متعلمة رغم سلامة الحركة والإحساس.", aliases: ["apraxia", "تعذر اداء"] }),
  T({ term: "Agnosia", ar: "العمى التعرفي", def: "Failure to recognize objects/people despite intact sensation.", defAr: "فشل التعرف على الأشياء رغم سلامة الإحساس.", aliases: ["agnosia", "عمى تعريفي"] }),
  T({ term: "Hemianopia", ar: "عمى نصف المجال البصري", def: "Loss of half the visual field, common post-stroke.", defAr: "فقدان نصف المجال البصري، شائع بعد الجلطات.", aliases: ["hemianopia", "hemianopsia", "عمى نصفي"] }),
  T({ term: "Neglect", ar: "الإهمال النصفي", def: "Failure to attend to the side opposite a brain lesion.", defAr: "عدم الانتباه للجانب المقابل لإصابة الدماغ.", aliases: ["neglect", "inattention", "اهمال نصفي"] }),
  T({ term: "Dysphagia", ar: "عسر البلع", def: "Difficulty swallowing — screen before oral intake post-stroke.", defAr: "صعوبة البلع — يجب الفحص قبل الأكل بعد الجلطات.", aliases: ["dysphagia", "عسر بلع"] }),
  T({ term: "Dysarthria", ar: "عسر الكلام", def: "Motor speech disorder (slurred speech).", defAr: "اضطراب حركي في النطق (كلام متلعثم).", aliases: ["dysarthria", "عسر كلام"] }),
  T({ term: "Nystagmus", ar: "الرأرأة", def: "Involuntary rhythmic eye movements — vestibular sign.", defAr: "حركات عين إيقاعية لاإرادية — علامة دهليزية.", aliases: ["nystagmus", "راراة", "رأرأة"] }),
  T({ term: "Vertigo", ar: "الدوار", def: "Illusion of spinning movement — vestibular origin.", defAr: "وهم حركة دورانية — مصدر دهليزي.", aliases: ["vertigo", "دوار"] }),
  T({ term: "Proprioception", ar: "الإحساس بالوضع والموضع", def: "Sense of joint position & movement from mechanoreceptors.", defAr: "إحساس بوضع المفصل وحركته عبر مستقبلات ميكانيكية.", aliases: ["proprioception", "proprioceptive", "احساس بالوضع"] }),
  T({ term: "Nociception", ar: "استقبال الألم", def: "Neural encoding of noxious stimuli.", defAr: "ترميز الجهاز العصبي للمثيرات الضارة.", aliases: ["nociception", "nociceptive", "استقبال الم"] }),
  T({ term: "Neuroplasticity", ar: "المرونة العصبية", def: "The nervous system's ability to reorganize — the basis of rehab.", defAr: "قدرة الجهاز العصبي على إعادة التنظيم — أساس التأهيل.", aliases: ["neuroplasticity", "plasticity", "مرونة عصبية"] }),
  T({ term: "Sarcopenia", ar: "ساركوبينيا (فقدان العضلات)", def: "Age-related loss of muscle mass & strength.", defAr: "فقدان الكتلة والقوة العضلية المرتبط بالتقدم في العمر.", aliases: ["sarcopenia", "ساركوبينيا"] }),
  T({ term: "DOMS", ar: "ألم العضلات المتأخر", def: "Delayed onset muscle soreness 24-72h after unaccustomed exercise.", defAr: "ألم عضلي يظهر بعد 24-72 ساعة من تمرين غير معتاد.", aliases: ["doms", "الم عضلي متاخر"] }),
  T({ term: "Goniometry", ar: "قياس الزوايا", def: "Measuring joint angles with a goniometer.", defAr: "قياس زوايا المفاصل بالمنقلة الطبية.", aliases: ["goniometry", "goniometer", "قياس زوايا"] }),
  T({ term: "Synovitis", ar: "التهاب الغشاء الزليلي", def: "Inflammation of the joint synovial membrane.", defAr: "التهاب الغشاء الزليلي للمفصل.", aliases: ["synovitis", "التهاب زليلي"] }),
  T({ term: "Ecchymosis", ar: "الكدمه / النزيف الجلدي", def: "Discoloration from bleeding under the skin.", defAr: "تغير لون الجلد بسبب نزيف تحته.", aliases: ["ecchymosis", "bruise", "كدمه"] }),
  T({ term: "Hypertrophy", ar: "التضخم العضلي", def: "Increase in muscle fiber size from loading.", defAr: "زيادة حجم الألياف العضلية نتيجة التحميل.", aliases: ["hypertrophy", "تضخم عضلي"] }),
];

export function searchDictionary(text: string): DictTerm | null {
  const q = text.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا");
  let best: { t: DictTerm; score: number } | null = null;
  for (const t of DICTIONARY) {
    for (const alias of [...t.aliases, t.term.toLowerCase()]) {
      if (alias.length < 3) continue;
      if (q.includes(alias)) {
        const score = alias.length;
        if (score > (best?.score ?? 0)) best = { t, score };
      }
    }
  }
  return best && best.score >= 3 ? best.t : null;
}
