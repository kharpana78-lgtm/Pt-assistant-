/**
 * KNOWLEDGE LAYER — protocol generator.
 * Produces a clinically-structured phased protocol for ANY condition/topic,
 * so coverage matches the full topic library (not just the hand-written 29).
 * Hand-written protocols always win; this fills every gap with a sound,
 * category-appropriate phased plan.
 */

import type { Protocol, Phase } from "@/lib/knowledge/protocols";

interface Template {
  phases: Array<Pick<Phase, "name" | "nameAr" | "window" | "goals" | "interventions" | "progression">>;
  modalities: string[];
  precautions: string[];
  frequency: string;
  home: string[];
}

const TEMPLATES: Record<string, Template> = {
  ortho: {
    phases: [
      { name: "Acute / Protection", nameAr: "الحماية والتهدئة", window: "Week 0-2",
        goals: ["Control pain & swelling", "Protect healing tissue", "Maintain adjacent mobility"],
        interventions: ["PRICE + protected loading", "Gentle pain-free ROM", "Isometrics of surrounding muscles", "Adjunct modalities for analgesia"],
        progression: "Pain & swelling settling → loading phase" },
      { name: "Mobility & Early Loading", nameAr: "الحركة والتحميل المبكر", window: "Week 2-6",
        goals: ["Restore ROM", "Rebuild early strength", "Normalize movement"],
        interventions: ["Progressive ROM & joint mobilization", "Isotonic strengthening low load", "Neuromuscular control", "Functional movement retraining"],
        progression: "Full pain-free ROM + good control → strengthening" },
      { name: "Strengthening", nameAr: "التقوية", window: "Week 6-12",
        goals: ["Restore strength & power", "Improve endurance", "Rebuild capacity"],
        interventions: ["Progressive resistance training", "Closed-chain functional exercises", "Proprioception & balance", "Graded loading"],
        progression: "Strength ≥80% of uninvolved → return phase" },
      { name: "Return to Function", nameAr: "العودة للوظيفة", window: "Week 12+",
        goals: ["Full functional capacity", "Return to work/sport", "Prevent recurrence"],
        interventions: ["Sport/work-specific drills", "Plyometrics & agility (if relevant)", "Conditioning", "Maintenance program"],
        progression: "Symmetric function + confidence → full return" },
    ],
    modalities: ["Cryotherapy (acute)", "Heat (subacute)", "TENS for analgesia", "Manual therapy"],
    precautions: ["Respect tissue healing timelines", "24-hour symptom rule governs progression", "Red flags → medical referral"],
    frequency: "3 sessions/week + daily home program",
    home: ["Pain-free ROM exercises", "Prescribed strengthening", "Daily walking", "Home stretching"],
  },
  neuro: {
    phases: [
      { name: "Acute / Early", nameAr: "الحادة المبكرة", window: "Week 0-2",
        goals: ["Prevent complications", "Early safe mobilization", "Protect vulnerable joints"],
        interventions: ["Positioning & ROM", "Early mobilization per stability", "Respiratory care", "Family education"],
        progression: "Medical stability → active rehab" },
      { name: "Recovery / Activation", nameAr: "التنشيط والتعافي", window: "Week 2-8",
        goals: ["Activate affected side", "Task-specific practice", "Manage tone"],
        interventions: ["High-repetition task-specific training", "Weight-bearing through affected side", "Tone management & stretching", "FES where indicated"],
        progression: "Selective movement emerging → functional phase" },
      { name: "Functional Training", nameAr: "التدريب الوظيفي", window: "Week 8-16",
        goals: ["Functional independence", "Gait retraining", "ADL recovery"],
        interventions: ["Gait training (± AFO/FES)", "ADL practice", "Balance training", "Fine motor tasks"],
        progression: "Safe gait + ADL progress → community phase" },
      { name: "Community Reintegration", nameAr: "الاندماج المجتمعي", window: "Month 4+",
        goals: ["Community mobility", "Maximum independence", "Long-term maintenance"],
        interventions: ["Community mobility training", "Advanced balance & dual-task", "Fitness conditioning", "Maintenance program"],
        progression: "Community independence achieved" },
    ],
    modalities: ["FES/NMES", "Task-specific training", "Body-weight supported treadmill", "Orthoses (AFO)"],
    precautions: ["Protect the hemiplegic shoulder (no pulling)", "Monitor BP during exertion", "Fall precautions"],
    frequency: "5 sessions/week early, 3x/week maintenance",
    home: ["Daily prescribed exercises", "Task practice", "Safe mobility practice", "Stretch spastic muscles"],
  },
  sport: {
    phases: [
      { name: "Acute Management", nameAr: "الإدارة الحادة", window: "Day 0-5",
        goals: ["Control swelling", "Protect tissue", "Early pain-free motion"],
        interventions: ["POLICE protocol", "Pain-free ROM", "Isometrics", "Protective bracing if needed"],
        progression: "Swelling controlled → loading" },
      { name: "Loading & Strength", nameAr: "التحميل والتقوية", window: "Week 1-6",
        goals: ["Restore strength", "Rebuild neuromuscular control", "Full ROM"],
        interventions: ["Progressive strengthening", "Proprioception & balance", "Range restoration", "Graded loading"],
        progression: "Strength ≥80% + good control → impact phase" },
      { name: "Impact & Agility", nameAr: "التأثير والرشاقة", window: "Week 6-12",
        goals: ["Rebuild power", "Agility & change of direction", "Sport mechanics"],
        interventions: ["Plyometrics progression", "Agility drills", "Sport-specific mechanics", "Conditioning"],
        progression: "Hop tests ≥90% → sport phase" },
      { name: "Return to Sport", nameAr: "العودة للرياضة", window: "Month 3+",
        goals: ["Full sport participation", "Injury prevention", "Performance"],
        interventions: ["Full sport drills", "Fatigue-state decision training", "Prevention program", "Performance conditioning"],
        progression: "Pass RTS battery → full sport" },
    ],
    modalities: ["Cryotherapy", "Compression", "Bracing/taping", "Proprioception tools"],
    precautions: ["Meet objective RTS criteria before return", "Prevent reinjury with bracing/prevention", "Gradual load progression"],
    frequency: "3-4 sessions/week + daily home",
    home: ["Prescribed strengthening", "Balance work", "Prevention exercises", "Conditioning"],
  },
  cardio: {
    phases: [
      { name: "Phase I (Inpatient)", nameAr: "المرحلة الأولى", window: "Inpatient",
        goals: ["Safe early mobilization", "Prevent deconditioning", "Education"],
        interventions: ["Graded mobilization", "Breathing exercises", "Education", "Risk factor counseling"],
        progression: "Hemodynamic stability → Phase II" },
      { name: "Phase II (Supervised)", nameAr: "المرحلة الثانية", window: "Week 2-12",
        goals: ["Build aerobic capacity", "Safe conditioning", "Risk management"],
        interventions: ["Supervised aerobic training", "Graded resistance", "Risk factor management", "Education"],
        progression: "Improved exercise tolerance → Phase III" },
      { name: "Phase III (Community)", nameAr: "المرحلة الثالثة", window: "Month 3+",
        goals: ["Independent exercise", "Long-term adherence", "Fitness"],
        interventions: ["Independent aerobic program", "Resistance training", "Lifestyle modification", "Maintenance"],
        progression: "Independent regular exercise" },
    ],
    modalities: ["Aerobic training", "Resistance training", "Breathing exercises", "Risk factor management"],
    precautions: ["Monitor symptoms & vitals", "Follow risk stratification", "Stop on warning signs"],
    frequency: "3-5 sessions/week aerobic",
    home: ["Daily walking", "Prescribed aerobic exercise", "Risk factor control", "Breathing exercises"],
  },
  pediatric: {
    phases: [
      { name: "Assessment & Goals", nameAr: "التقييم والأهداف", window: "Week 0-2",
        goals: ["Classify severity", "Set family-centered goals", "Baseline measures"],
        interventions: ["Comprehensive assessment", "Goal setting with family", "Baseline outcome measures", "Family education"],
        progression: "Goals set → active therapy" },
      { name: "Active Therapy", nameAr: "العلاج النشط", window: "Ongoing",
        goals: ["Achieve developmental goals", "Improve function", "Prevent deformity"],
        interventions: ["Task-specific practice through play", "Stretching & positioning", "Strengthening", "Orthoses as indicated"],
        progression: "Goal progress reviewed regularly" },
    ],
    modalities: ["Play-based therapy", "Stretching", "Orthoses", "Family training"],
    precautions: ["Family-centered approach", "Monitor growth & development", "Prevent contractures"],
    frequency: "3-5 sessions/week + daily home program",
    home: ["Daily stretching", "Play-based practice", "Orthosis wear", "Home exercises"],
  },
  womens: {
    phases: [
      { name: "Assessment", nameAr: "التقييم", window: "Week 0-1",
        goals: ["Assess pelvic floor & function", "Set goals", "Education"],
        interventions: ["Pelvic floor assessment", "Goal setting", "Education", "Baseline measures"],
        progression: "Assessment complete → active therapy" },
      { name: "Active Therapy", nameAr: "العلاج النشط", window: "Ongoing",
        goals: ["Restore function", "Improve control", "Achieve goals"],
        interventions: ["Pelvic floor training", "Core stabilization", "Functional training", "Education"],
        progression: "Goal progress reviewed" },
    ],
    modalities: ["Pelvic floor training", "Core stabilization", "Education", "Biofeedback"],
    precautions: ["Individualize to condition", "Respect pregnancy/postpartum stage", "Refer if red flags"],
    frequency: "2-3 sessions/week + daily home",
    home: ["Daily pelvic floor exercises", "Core exercises", "Lifestyle modifications"],
  },
  geriatric: {
    phases: [
      { name: "Assessment & Safety", nameAr: "التقييم والأمان", window: "Week 0-1",
        goals: ["Assess function & fall risk", "Ensure safety", "Set goals"],
        interventions: ["Functional assessment", "Fall risk assessment", "Safety review", "Goal setting"],
        progression: "Assessment complete → active therapy" },
      { name: "Active Therapy", nameAr: "العلاج النشط", window: "Ongoing",
        goals: ["Improve strength & balance", "Reduce fall risk", "Maintain independence"],
        interventions: ["Strength training", "Balance training", "Gait training", "Fall prevention"],
        progression: "Function & balance improving" },
    ],
    modalities: ["Strength training", "Balance training", "Gait training", "Fall prevention"],
    precautions: ["Fall precautions", "Monitor comorbidities", "Safe progression"],
    frequency: "2-3 sessions/week + daily home",
    home: ["Daily walking", "Balance exercises", "Strength exercises", "Safety measures"],
  },
};

const CATEGORY_TO_TEMPLATE: Record<string, string> = {
  ortho: "ortho", sport: "sport", neuro: "neuro", cardio: "cardio",
  peds: "pediatric", pediatric: "pediatric", womens: "womens", geriatric: "geriatric",
  cervical: "ortho", thoracic: "ortho", lumbar: "ortho", shoulder: "ortho",
  elbow: "ortho", wrist: "ortho", hip: "ortho", knee: "ortho", ankle: "ortho",
  pelvis: "ortho", pelvic: "womens", vestibular: "neuro", oncology: "geriatric",
  amputee: "ortho", systemic: "ortho", pain: "ortho", medical: "ortho",
};

/** Generate a phased protocol for a condition/topic by its category. */
export function generateProtocol(id: string, condition: string, conditionAr: string, cat: string): Protocol {
  const tplKey = CATEGORY_TO_TEMPLATE[cat] ?? "ortho";
  const tpl = TEMPLATES[tplKey] ?? TEMPLATES.ortho;
  return {
    id: `gen-${id}`,
    condition,
    conditionAr,
    phases: tpl.phases.map((p) => ({ ...p, goals: [...p.goals], interventions: [...p.interventions] })),
    modalities: [...tpl.modalities],
    precautions: [...tpl.precautions],
    frequency: tpl.frequency,
    homeProgram: [...tpl.home],
  };
}
