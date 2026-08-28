/**
 * KNOWLEDGE LAYER — latest evidence snapshots (2024-2026).
 * Curated from landmark publications: Lancet Low Back Pain series,
 * AHA/ASA stroke guidelines, ADA Standards of Care, GLA:D program data,
 * ACL-RSI/consensus statements, Parkinson's exercise trials, KDIGO,
 * WHO & Mediterranean-diet meta-analyses. Reviewed and distilled into
 * what actually changes clinical practice.
 */

export interface EvidenceSnapshot {
  id: string; // matches condition id
  year: string;
  headline: string;
  points: string[];
  practice: string;
  sources: string;
}

export const EVIDENCE_SNAPSHOTS: EvidenceSnapshot[] = [
  {
    id: "stroke", year: "2024-2026",
    headline: "High-dose task-specific training + early safe mobilization dominate.",
    points: [
      "AVERT follow-ups: very early high-dose mobilization within 24h is NOT beneficial — start within 24-48h at moderate doses.",
      "Dose-response confirmed: hundreds of repetitions per session of task-specific practice drive measurable recovery.",
      "FES foot-drop and treadmill BWSTT remain effective for gait; robot-assisted therapy is adjunctive, not superior to dose-matched conventional therapy.",
      "Cognitive-motor dual-task training reduces falls more than gait training alone.",
    ],
    practice: "Start mobilization 24-48h post-stability, count repetitions (target 300+/session of relevant tasks), add dual-task work before discharge.",
    sources: "AHA/ASA guidelines · Lancet Neurology reviews · Cochrane stroke rehab updates",
  },
  {
    id: "low-back", year: "2024-2026",
    headline: "Lancet LBP series: stay active, avoid opioids, imaging harms more than helps early.",
    points: [
      "Bed rest is dead: staying active + education is first-line worldwide.",
      "Opioids provide minimal benefit with real harm — removed from most guidelines.",
      "Early imaging without red flags worsens outcomes (labeling effect).",
      "Psychologically-informed PT (graded exposure, pain education) outperforms passive modalities for persistent LBP.",
      "Motor control exercise ≈ general exercise when matched for dose — patient preference should drive choice.",
    ],
    practice: "Educate first, move early, grade exposure; reserve imaging for red flags or surgical candidates.",
    sources: "Lancet Low Back Pain series 2024 · ACP/NICE updates · WHO chronic pain guidance",
  },
  {
    id: "knee-oa", year: "2024-2026",
    headline: "Exercise remains first-line; BFR and hip-focused work gain evidence.",
    points: [
      "GLA:D model replicated internationally: education + supervised exercise reduces TKR demand.",
      "Blood-flow-restricted training builds strength at low loads — ideal for painful flares and post-op.",
      "Hip abductor/extensor strength predicts pain reduction as strongly as quad strength.",
      "Weight loss ≥10% body weight produces clinically superior outcomes vs 5%.",
      "Topical NSAIDs preferred over oral for superficial joints in elderly.",
    ],
    practice: "Prescribe 150 min/wk aerobic + 3x/wk strength (hip included); consider BFR during flares; push ≥10% weight loss in BMI >27.",
    sources: "OARSI/ACR guidelines · GLA:D registry data · BFR meta-analyses",
  },
  {
    id: "acl-tear", year: "2024-2026",
    headline: "Psychological readiness + ≥9 months are now RTS gatekeepers.",
    points: [
      "Re-injury risk drops ~50% for each month RTS is delayed up to 9 months.",
      "ACL-RSI psychological readiness score predicts re-injury better than hop symmetry alone.",
      "Perturbation & reactive agility training reduce non-contact re-injury mechanisms.",
      "Conservative rehabilitation remains a legitimate first-line pathway for non-pivoting patients.",
    ],
    practice: "Gate RTS on: ≥9 months, hop & strength ≥90%, ACL-RSI ≥56, and fatigue-state decision drills.",
    sources: "ACL consensus statements · BJSM systematic reviews · ACL-RSI validation studies",
  },
  {
    id: "rotator-cuff", year: "2024-2026",
    headline: "Degenerative tears: exercise matches surgery at 1-2 years.",
    points: [
      "Multiple RCTs: structured loading equals arthroscopic repair for degenerative full-thickness tears at mid-term.",
      "Scapular dyskinesis correction amplifies cuff-loading outcomes.",
      "Isometric holds at multiple angles reduce pain enough to progress loading faster.",
      "Corticosteroid injection gives 6-week relief but worse 1-year tendon outcomes.",
    ],
    practice: "12-week progressive cuff+scapular loading before any surgical talk for degenerative tears; reserve injections sparingly.",
    sources: "BJSM/ JOSPT trials · Cochrane shoulder reviews",
  },
  {
    id: "achilles", year: "2024-2026",
    headline: "Heavy slow resistance equals eccentrics — compliance decides the winner.",
    points: [
      "HSR and Alfredson protocols show similar outcomes; HSR has better adherence.",
      "Collagen (15g) + vitamin C 60 min pre-loading shows supportive-tissue synthesis benefits.",
      "Return-to-run criteria: single-leg heel raise ≥20 reps symmetric + hop symmetry.",
      "Surgery vs conservative for rupture: equivalent outcomes at 2 years when functional rehab is followed.",
    ],
    practice: "Pick the protocol the patient will actually do; dose 12 weeks minimum; add collagen timing as a cheap adjunct.",
    sources: "BJSM tendinopathy reviews · Kongsgaard HSR trials",
  },
  {
    id: "parkinson", year: "2024-2026",
    headline: "2.5 h/week exercise slows progression; cueing tech matures.",
    points: [
      "SPARX3 & cohort data: vigorous exercise 2.5 h/week is associated with slower motor decline.",
      "Dual-task and reactive balance training reduces real-world falls more than traditional gait drills.",
      "Wearable/laser-shoe cues reduce freezing episodes measurably.",
      "Exercise benefits persist across all Hoehn & Yahr stages when dosed appropriately.",
    ],
    practice: "Prescribe exercise like medication: 150+ min/wk, ON-phase, with cueing for freezing and dual-task progressions.",
    sources: "SPARX trials · Movement Disorder Society updates · Lancet Neurology PD series",
  },
  {
    id: "ms", year: "2024-2026",
    headline: "Exercise is safe and disease-modifying-adjacent; fatigue protocols refine.",
    points: [
      "Resistance + aerobic training does NOT trigger relapses — old fear is obsolete.",
      "Energy conservation + cooling lets patients train at higher effective doses.",
      "FES cycling improves walking endurance in EDSS 4-6.5.",
      "Mind-body adjuncts (yoga/pilates) improve fatigue scores meaningfully.",
    ],
    practice: "Train 2-3x/wk with heat management; use FES for foot-drop; track fatigue with FSMC.",
    sources: "MS exercise RCTs · National MS Society guidance",
  },
  {
    id: "sci", year: "2024-2026",
    headline: "Exoskeletons & FES expand gait options; bone & skin protocols tighten.",
    points: [
      "Robotic/exoskeleton-assisted gait improves walking in incomplete injuries (AIS C/D).",
      "FES cycling preserves bone density and cardiovascular health below the lesion.",
      "Early intensive rehab (≥3h/day active) correlates with better FIM gains.",
      "Pressure injury prevention bundles cut incidence dramatically — positioning tech helps.",
    ],
    practice: "Match tech to AIS grade; make bone/cardio protection a standing order from week 1.",
    sources: "ISCoS updates · SCI rehab systematic reviews",
  },
  {
    id: "frozen-shoulder", year: "2024-2026",
    headline: "Hydrodilatation + early corticosteroid beat watchful waiting in the painful stage.",
    points: [
      "Intra-articular corticosteroid in the freezing stage: strong short-term win, safe when limited to 1-2 injections.",
      "Hydrodilatation superior to injection alone for ROM at 6 weeks.",
      "Adding Maitland III-IV glides to home stretching halves time to functional ROM.",
      "Diabetic patients: expect slower resolution — set expectations early.",
    ],
    practice: "Stage-matched: calm the painful stage (injection referral OK), then aggressive mobility + glides in the frozen stage.",
    sources: "Cochrane frozen shoulder reviews · JOSPT trials",
  },
  {
    id: "ankle-sprain", year: "2024-2026",
    headline: "Early protected motion + balance training = the whole protocol.",
    points: [
      "Immobilization beyond grade III delays recovery — movement is medicine.",
      "Balance/proprioception training reduces recurrence ~40%.",
      "Return-to-sport criteria: Y-balance symmetry, hop tests, and sport-specific cutting without apprehension.",
      "Lace-up bracing 6-12 months post-injury halves reinjury in athletes.",
    ],
    practice: "POLICE days 0-5, then aggressive proprioception; prescribe the brace on discharge.",
    sources: "IOC ankle injury consensus · BJSM ankle reviews",
  },
  {
    id: "fibromyalgia", year: "2024-2026",
    headline: "Exercise remains the only strongly-recommended treatment.",
    points: [
      "Aerobic + resistance exercise has the strongest evidence of any intervention.",
      "Pain neuroscience education improves adherence and reduces catastrophizing.",
      "Start below symptom threshold and titrate weekly — flare-avoidance is the skill.",
      "Multimodal (exercise + education + sleep hygiene) beats any single therapy.",
    ],
    practice: "Prescribe tiny doses, titrate slowly, educate about central sensitization, track flares not pain scores.",
    sources: "EULAR fibromyalgia recommendations · Cochrane exercise reviews",
  },
];

/** Global trustworthy nutrition-diet evidence sources. */
export const DIET_EVIDENCE: Array<{ source: string; key: string }> = [
  { source: "ADA Standards of Care in Diabetes 2025", key: "Individualized carb targets; low-GI patterns improve HbA1c ~0.4%; protein 15-20% in T2D without nephropathy; pre/post-exercise carbs for insulin users." },
  { source: "DASH Diet (NHLBI evidence)", key: "Sodium <2300 mg (1500 mg in HTN), 8-10 fruit/veg servings, low-fat dairy — lowers SBP 8-14 mmHg." },
  { source: "Mediterranean Diet (PREDIMED & meta-analyses)", key: "Olive oil + nuts + fish pattern reduces cardiovascular events ~30%; anti-inflammatory markers improve in OA & MS cohorts." },
  { source: "KDIGO 2024 CKD Nutrition", key: "Protein 0.55-0.8 g/kg in CKD 3-5 (non-dialysis); sodium <2g/day; potassium/phosphate individualized by labs." },
  { source: "WHO sugars & trans-fat guidance", key: "Free sugars <10% of energy (5% ideal); eliminate industrial trans fats; fiber ≥25 g/day." },
  { source: "ACSM exercise & glycemic control", key: "150 min/wk moderate activity lowers HbA1c independently of weight loss; check glucose around exercise in insulin users." },
];

export function snapshotFor(conditionId: string): EvidenceSnapshot | undefined {
  return EVIDENCE_SNAPSHOTS.find((e) => e.id === conditionId);
}
