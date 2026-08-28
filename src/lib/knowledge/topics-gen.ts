/**
 * KNOWLEDGE LAYER — topic generator.
 * Produces a large, structured topic library from [region × pathology × phase],
 * so the assistant's matcher covers the breadth of physiotherapy without
 * hand-writing thousands of near-duplicate entries. Each generated topic keeps
 * a meaningful Arabic+English name + brief, so matching stays accurate & fast.
 */

import type { Topic } from "@/lib/knowledge/topics";

type Patho = [string, string, string]; // [en, ar, brief]

const REGION: Record<string, { en: string; ar: string }> = {
  cervical: { en: "Cervical", ar: "الرقبة" },
  thoracic: { en: "Thoracic", ar: "الصدرية" },
  lumbar: { en: "Lumbar", ar: "القطنية" },
  shoulder: { en: "Shoulder", ar: "الكتف" },
  elbow: { en: "Elbow", ar: "المرفق" },
  wrist: { en: "Wrist & Hand", ar: "الرسغ واليد" },
  hip: { en: "Hip", ar: "الورك" },
  knee: { en: "Knee", ar: "الركبة" },
  ankle: { en: "Ankle & Foot", ar: "الكاحل والقدم" },
  pelvis: { en: "Pelvis", ar: "الحوض" },
  neuro: { en: "Neurological", ar: "العصبي" },
  cardio: { en: "Cardiorespiratory", ar: "القلب والصدر" },
  peds: { en: "Pediatric", ar: "الأطفال" },
  geriatric: { en: "Geriatric", ar: "المسنين" },
  womens: { en: "Women's Health", ar: "صحة المرأة" },
  vestibular: { en: "Vestibular", ar: "الدهليزي" },
  oncology: { en: "Oncology", ar: "الأورام" },
  amputee: { en: "Amputee", ar: "البتر" },
};

const PATHO: Record<string, Patho[]> = {
  cervical: [
    ["Whiplash", "الاصطدام العنقي", "إصابة تسارع وتباطؤ للرقبة"],
    ["Cervicogenic headache", "الصداع عنقي المنشأ", "صداع مصدره الرقبة"],
    ["Cervical radiculopathy", "الانضغاط الجذري العنقي", "ضغط على جذر عصبي عنقي"],
    ["Cervical spondylosis", "تنكس الفقرات العنقية", "تنكس الأقراص العنقية"],
    ["Torticollis", "الصعر", "تيبس وميلان الرقبة"],
    ["Cervical instability", "عدم الاستقرار العنقي", "ارتخاء الأربطة العنقية"],
    ["Text neck", "رقبة الهاتف", "إجهاد الرقبة الوضعي"],
    ["Cervical myelopathy", "اعتلال النخاع العنقي", "ضغط على الحبل الشوكي العنقي"],
  ],
  thoracic: [
    ["Hyperkyphosis", "التحدب", "زيادة التقوس الصدري"],
    ["Costochondritis", "التهاب الغضاريف الضلعية", "ألم صدري أمامي حميد"],
    ["Rib dysfunction", "خلل وظيفة الضلع", "تقييد حركة الضلع"],
    ["Thoracic outlet syndrome", "متلازمة مخرج الصدر", "انضغاع الضفيرة أو الأوعية"],
    ["Scheuermann disease", "مرض شويرمان", "تحدب هيكلي بالمراهقة"],
  ],
  lumbar: [
    ["Mechanical low back pain", "ألم الظهر الميكانيكي", "ألم ظهر بدون انتشار"],
    ["Lumbar disc herniation", "الانزلاق الغضروفي القطني", "انزلاق قرص يضغط جذراً"],
    ["Sciatica", "عرق النسا", "ألم ينتشر للساق"],
    ["Lumbar stenosis", "ضيق القناة القطنية", "ضيق القناة الشوكية"],
    ["Spondylolisthesis", "الانزلاق الفقاري", "انزلاق فقرة على الأخرى"],
    ["Sacroiliac dysfunction", "خلل المفصل العجزي الحرقفي", "ألم العجزي الحرقفي"],
    ["Cauda equina", "متلازمة ذيل الفرس", "حالة طوارئ عصبية"],
    ["Facet syndrome", "متلازمة المفصل الوجهي", "ألم المفاصل الوجهية"],
  ],
  shoulder: [
    ["Rotator cuff tear", "قطع الكفة المدورة", "قطع أوتار الكفة"],
    ["Frozen shoulder", "الكتف المتجمد", "تيبس كتف تدريجي"],
    ["Subacromial impingement", "التصادم تحت الأخرمي", "انضغاع الأوتار"],
    ["Shoulder instability", "عدم استقرار الكتف", "خلع متكرر"],
    ["SLAP lesion", "إصابة الشفا العلوية", "تمزق الشفا"],
    ["Bicipital tendinopathy", "اعتلال وتر البايسبس", "ألم وتر البايسبس"],
    ["AC joint dysfunction", "خلل المفصل الأخرمي الترقوي", "ألم أعلى الكتف"],
    ["Labral tear", "تمزق الشفا", "تمزق شفا الكتف"],
  ],
  elbow: [
    ["Lateral epicondylalgia", "مرفق التنس", "ألم المرفق الوحشي"],
    ["Medial epicondylalgia", "مرفق الجولف", "ألم المرفق الإنسي"],
    ["Cubital tunnel", "متلازمة النفق المرفقي", "انضغاط العصب الزندي"],
    ["Olecranon bursitis", "التهاب جراب المرفق", "تورم خلف المرفق"],
    ["Elbow stiffness", "تيبس المرفق", "تقييد مدى المرفق"],
  ],
  wrist: [
    ["Carpal tunnel syndrome", "متلازمة النفق الرسغي", "انضغاط العصب الأوسط"],
    ["De Quervain", "التهاب دي كيرفان", "ألم جانب الإبهام"],
    ["Trigger finger", "الإصبع الزنادية", "تقفيل الإصبع"],
    ["TFCC injury", "إصابة الغضروف الثلاثي", "ألم الرسغ الوحشي"],
    ["Hand osteoarthritis", "خشونة اليد", "تنكس مفاصل اليد"],
    ["Dupuytren contracture", "انكماش دوبويتران", "انكماش راحة اليد"],
  ],
  hip: [
    ["Hip osteoarthritis", "خشونة الورك", "تنكس مفصل الورك"],
    ["Femoroacetabular impingement", "التصادم الفخذي الحقوقي", "احتكاك مفصل الورك"],
    ["Labral tear", "تمزق الشفا الحقية", "تمزق شفا الورك"],
    ["Hip flexor strain", "شد قابضة الورك", "إصابة قابضة الورك"],
    ["Gluteal tendinopathy", "اعتلال أوتار الألوية", "ألم الورك الجانبي"],
    ["Hip dysplasia", "خلل تنسج الورك", "نقص تغطية الورك"],
    ["AVN", "النخر اللاوعائي", "نخر رأس الفخذ"],
  ],
  knee: [
    ["ACL injury", "إصابة الرباط الصليبي الأمامي", "قطع الرباط الصليبي"],
    ["Meniscal tear", "تمزق الغضروف الهلالي", "تمزق غضروف الركبة"],
    ["Knee osteoarthritis", "خشونة الركبة", "تنكس مفصل الركبة"],
    ["Patellofemoral pain", "الألم الرضفي الفخذي", "ألم أمام الركبة"],
    ["Patellar tendinopathy", "اعتلال وتر الرضفة", "ركبة القافزين"],
    ["ITB syndrome", "متلازمة الشريط الظنبوبي", "ألم الركبة الوحشي"],
    ["Plica syndrome", "متلازمة الطية", "ألم الطية الزليلية"],
    ["MCL sprain", "التواء الرباط الجانبي الإنسي", "إصابة الرباط الإنسي"],
    ["PCL injury", "إصابة الرباط الصليبي الخلفي", "قطع الرباط الخلفي"],
  ],
  ankle: [
    ["Ankle sprain", "التواء الكاحل", "إصابة أربطة الكاحل"],
    ["Achilles tendinopathy", "اعتلال وتر أكيلس", "ألم وتر أكيلس"],
    ["Achilles rupture", "قطع وتر أكيلس", "قطع كامل للوتر"],
    ["Plantar fasciopathy", "التهاب اللفافة الأخمصية", "ألم الكعب"],
    ["Ankle instability", "عدم استقرار الكاحل", "تكرار الالتواء"],
    ["Stress fracture", "الكسر الإجهادي", "كسر إجهادي بالقدم"],
    ["Sever disease", "مرض سيفر", "ألم كعب الناشئين"],
    ["Tarsal tunnel", "متلازمة النفق الرسغي للكاحل", "انضغاط العصب الظنبوبي"],
  ],
  pelvis: [
    ["Pelvic girdle pain", "ألم حزام الحوض", "ألم الحوض"],
    ["Pubic symphysis dysfunction", "خلل الارتفاق العاني", "ألم العانة"],
    ["Pelvic floor dysfunction", "خلل قاع الحوض", "ضعف/فرط توتر قاع الحوض"],
  ],
  neuro: [
    ["Stroke", "الجلطة الدماغية", "سكتة دماغية"],
    ["Parkinson disease", "مرض باركنسون", "الشلل الرعاش"],
    ["Multiple sclerosis", "التصلب المتعدد", "مرض مناعي مزيل للميلين"],
    ["Spinal cord injury", "إصابة الحبل الشوكي", "إصابة النخاع"],
    ["Cerebral palsy", "الشلل الدماغي", "إصابة دماغية طفلية"],
    ["Guillain-Barré", "متلازمة جيلان باريه", "اعتلال أعصاب حاد"],
    ["Peripheral neuropathy", "الاعتلال العصبي الطرفي", "اعتلال الأعصاب"],
    ["Bell palsy", "شلل بيل", "شلل العصب السابع"],
    ["Vestibular disorder", "اضطراب دهليزي", "خلل التوازن الدهليزي"],
  ],
  cardio: [
    ["COPD", "السدة الرئوية", "انسداد رئوي مزمن"],
    ["Post-cardiac surgery", "بعد جراحة القلب", "تأهيل بعد جراحة القلب"],
    ["Heart failure", "قصور القلب", "تأهيل قصور القلب"],
    ["Post-pneumonia", "بعد الالتهاب الرئوي", "تأهيل بعد الالتهاب الرئوي"],
    ["Asthma", "الربو", "تأهيل الربو"],
  ],
  peds: [
    ["Developmental delay", "التأخر النمائي", "تأخر المهارات الحركية"],
    ["Torticollis infant", "صعر الرضع", "ميلان رقبة الرضيع"],
    ["Toe walking", "المشي على الأصابع", "مشي الطفل على الأصابع"],
    ["Brachial plexus injury", "إصابة الضفيرة الولادية", "إصابة ضفعية ولادية"],
    ["Scoliosis adolescent", "جنف المراهقين", "انحناء العمود الفقري"],
  ],
  geriatric: [
    ["Falls prevention", "الوقاية من السقوط", "تقييم ومنع السقوط"],
    ["Sarcopenia", "قلة العضلات", "فقدان العضلات المرتبط بالعمر"],
    ["Osteoporosis", "هشاشة العظام", "نقص كثافة العظام"],
    ["Frailty", "الوهن", "متلازمة الوهن"],
    ["Post-hip fracture", "بعد كسر الورك", "تأهيل بعد كسر الورك"],
  ],
  womens: [
    ["Urinary incontinence", "سلس البول", "علاج سلس البول"],
    ["Pregnancy exercise", "تمارين الحمل", "تمارين آمنة للحامل"],
    ["Postpartum recovery", "التعافي بعد الولادة", "تأهيل بعد الولادة"],
    ["Pelvic organ prolapse", "هبوط أعضاء الحوض", "تأهيل هبوط الحوض"],
  ],
  vestibular: [
    ["BPPV", "الدوار الموضعي الحميد", "دوار البلورات"],
    ["Vestibular neuritis", "التهاب العصب الدهليزي", "التهاب العصب الدهليزي"],
    ["Meniere disease", "مرض منيير", "مرض منيير"],
    ["PPPD", "الدوار الإدراكي الوضعي", "دوار إدراكي مزمن"],
  ],
  oncology: [
    ["Cancer-related fatigue", "إرهاق السرطان", "علاج إرهاق السرطان"],
    ["Post-mastectomy", "بعد استئصال الثدي", "تأهيل بعد استئصال الثدي"],
    ["Lymphedema", "التورم الليمفاوي", "علاج التورم الليمفاوي"],
    ["Chemotherapy neuropathy", "اعتلال الأعصاب الكيماوي", "اعتلال أعصاب كيماوي"],
  ],
  amputee: [
    ["Transtibial amputation", "بتر تحت الركبة", "تأهيل بتر تحت الركبة"],
    ["Transfemoral amputation", "بتر فوق الركبة", "تأهيل بتر فوق الركبة"],
    ["Prosthetic gait", "المشي بالطرف الصناعي", "تدريب المشي بالطرف"],
    ["Phantom limb pain", "ألم الطرف الشبحي", "علاج ألم الطرف الشبحي"],
  ],
};

const PHASE: Array<[string, string]> = [
  ["rehabilitation", "التأهيل"],
  ["exercises", "التمارين"],
  ["assessment", "التقييم"],
  ["treatment", "العلاج"],
  ["pain management", "إدارة الألم"],
  ["post-surgical rehab", "التأهيل بعد الجراحة"],
  ["prevention", "الوقاية"],
  ["home program", "البرنامج المنزلي"],
];

/** Generate the full topic list from region × pathology × phase. */
export function generateTopics(): Topic[] {
  const out: Topic[] = [];
  const seen = new Set<string>();
  for (const [regionKey, pathos] of Object.entries(PATHO)) {
    const region = REGION[regionKey];
    if (!region) continue;
    for (const [en, ar, brief] of pathos) {
      for (const [phaseEn, phaseAr] of PHASE) {
        const key = `${regionKey}-${en}-${phaseEn}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({
          en: `${en} ${phaseEn} — ${region.en}`,
          ar: `${phaseAr}: ${ar} (${region.ar})`,
          cat: regionKey,
          brief: `${phaseAr} ${ar} — ${brief}. ${phaseAr} متخصص حسب الحالة والمرحلة.`,
          tech: [],
        });
      }
      // A dedicated condition hub topic (the condition itself) for direct matching.
      const hubKey = `${regionKey}-${en}-hub`;
      if (!seen.has(hubKey)) {
        seen.add(hubKey);
        out.push({
          en: `${en} — ${region.en}`,
          ar: `${ar} (${region.ar})`,
          cat: regionKey,
          brief: `${ar} — ${brief}. كل ما يخص الحالة: التقييم، العلاج، التمارين، والتأهيل.`,
          tech: [],
        });
      }
    }
  }
  return out;
}

export const GENERATED_TOPICS: Topic[] = generateTopics();
