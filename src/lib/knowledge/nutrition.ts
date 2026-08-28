/**
 * KNOWLEDGE LAYER — clinical nutrition & body composition.
 * Mifflin-St Jeor for BMR, activity multipliers, goal-based calorie
 * adjustments, macro splits and condition-specific modifications.
 */

export interface Profile {
  age: number;
  sex: "male" | "female";
  heightCm: number;
  weightKg: number;
  activity: "sedentary" | "light" | "moderate" | "active" | "athlete";
  goal: "cut" | "maintain" | "bulk";
  /** Comorbidities that reshape the whole plan (diabetes, HTN, CKD…). */
  conditions?: string[];
}

export const DISEASE_OPTIONS: Array<{ id: string; label: string }> = [
  { id: "diabetes_t2", label: "السكري النوع الثاني (T2DM)" },
  { id: "diabetes_t1", label: "السكري النوع الأول (T1DM)" },
  { id: "hypertension", label: "ارتفاع ضغط الدم (HTN)" },
  { id: "cholesterol", label: "ارتفاع الكوليسترول/الدهون" },
  { id: "ckd", label: "أمراض الكلى المزمنة (CKD)" },
  { id: "gout", label: "النقرس (Gout)" },
  { id: "celiac", label: "حساسية القمح (Celiac)" },
  { id: "ibs", label: "القولون العصبي (IBS)" },
  { id: "pcos", label: "تكيس المبايض (PCOS)" },
  { id: "pregnancy", label: "حمل (Pregnancy)" },
];

const DISEASE_NOTES: Record<string, { rules: string[]; sources: string }> = {
  diabetes_t2: {
    rules: [
      "Carbs: low-GI sources only (legumes, whole grains, vegetables) spread evenly across 4-5 meals — no large boluses.",
      "Protein 1.2-1.5 g/kg (if kidneys healthy) improves satiety & glycemic control.",
      "Pair every carb with protein/fat to flatten the glucose curve.",
      "Exercise note: 10-15 min walk after meals measurably lowers post-prandial glucose.",
      "Cutting: deficit ≤400 kcal — aggressive deficits destabilize glycemia on medication.",
    ],
    sources: "ADA Standards of Care 2025",
  },
  diabetes_t1: {
    rules: [
      "Carb counting is mandatory: consistent carb portions per meal to match insulin dosing.",
      "NEVER prescribe aggressive cutting without endocrinology coordination (ketosis risk).",
      "Exercise: fast-acting carbs available around sessions; glucose check guidance per physician.",
      "Protein adequate (1.4-1.7 g/kg); no carb-skipping around training.",
    ],
    sources: "ADA Standards of Care 2025 · ISPAD guidance",
  },
  hypertension: {
    rules: [
      "DASH pattern: sodium <1500-2000 mg/day, 8-10 fruit/vegetable servings, low-fat dairy, potassium-rich foods (unless CKD).",
      "Limit: processed meats, pickles, salty cheeses, instant noodles (hidden sodium giants).",
      "Moderate caffeine (<400 mg); zero alcohol benefit — skip it.",
      "Weight loss of 5-8 kg lowers SBP ~5-8 mmHg on its own.",
    ],
    sources: "DASH / NHLBI · AHA dietary guidance",
  },
  cholesterol: {
    rules: [
      "Mediterranean base: olive oil as primary fat, 2-3 fish servings/week, 25-30 g nuts/day.",
      "Soluble fiber ≥10 g/day (oats, barley, legumes) lowers LDL 5-10%.",
      "Replace saturated fat (samna/butter/fatty red meat) — don't just remove calories.",
      "Plant sterols 2 g/day optional booster; keep eggs moderate (3-4/wk).",
    ],
    sources: "ESC/EAS lipid guidelines · PREDIMED",
  },
  ckd: {
    rules: [
      "⚠️ Protein RESTRICTION: 0.55-0.8 g/kg/day in CKD 3-5 non-dialysis (opposite of standard plans) — per KDIGO.",
      "Sodium <2 g/day; potassium & phosphorus individualized by latest labs.",
      "Favor plant-forward proteins (better phosphate profile) within the protein cap.",
      "Dialysis patients flip to HIGH protein (1.0-1.2 g/kg) — always confirm stage first.",
    ],
    sources: "KDIGO 2024 CKD nutrition guidelines",
  },
  gout: {
    rules: [
      "Limit high-purine: organ meats, red meat excess, sardines/anchovies, beer.",
      "Fructose-sweetened drinks raise uric acid — eliminate sugary sodas/juices.",
      "Hydration ≥2.5-3 L/day; low-fat dairy is protective.",
      "Weight loss helps but avoid crash dieting/fasting (paradoxical flares).",
    ],
    sources: "ACR gout management guidelines",
  },
  celiac: {
    rules: [
      "Strict gluten-free: replace wheat bread/pasta with rice, corn, quinoa, certified GF oats.",
      "Check iron, B12, folate, vitamin D — deficiencies common at diagnosis.",
      "Naturally GF Mediterranean pattern keeps quality high without processed substitutes.",
    ],
    sources: "ACG celiac guidelines",
  },
  ibs: {
    rules: [
      "Low-FODMAP elimination 2-6 weeks WITH reintroduction phases (never permanent restriction).",
      "Common triggers to trial-off first: onion, garlic, legumes excess, wheat, high-lactose dairy.",
      "Regular meal timing + hydration + soluble fiber (psyllium) over insoluble roughage.",
    ],
    sources: "Monash University Low-FODMAP evidence",
  },
  pcos: {
    rules: [
      "Low-GI, higher-protein pattern improves insulin resistance — the core driver.",
      "5-10% weight loss restores ovulation in many overweight patients.",
      "Anti-inflammatory base (Mediterranean); limit refined sugars & ultra-processed snacks.",
      "Strength training 3x/wk improves insulin sensitivity independent of weight.",
    ],
    sources: "International PCOS guideline 2023",
  },
  pregnancy: {
    rules: [
      "Goal override: NO cutting during pregnancy — maintain or controlled gain per BMI category.",
      "+300 kcal/day in 2nd/3rd trimesters; protein 1.1 g/kg.",
      "Non-negotiables: folate, iron, iodine, DHA; avoid high-mercury fish, raw/undercooked foods, unpasteurized dairy.",
      "Gestational diabetes screening — if GDM, follow T2DM carb distribution rules.",
    ],
    sources: "ACOG nutrition guidance · WHO antenatal care",
  },
};

export function diseaseDietNotes(conditions?: string[]): string | null {
  const active = (conditions ?? []).filter((c) => DISEASE_NOTES[c]);
  if (active.length === 0) return null;
  const parts: string[] = [];
  for (const c of active) {
    const d = DISEASE_NOTES[c];
    const label = DISEASE_OPTIONS.find((o) => o.id === c)?.label ?? c;
    parts.push(`**🩺 ${label}** (${d.sources}):\n${d.rules.map((r) => `- ${r}`).join("\n")}`);
  }
  if (active.includes("ckd") && (active.includes("diabetes_t2") || active.includes("diabetes_t1"))) {
    parts.push("**⚠️ تعارض مهم:** السكري يطلب بروتين أعلى والكلى تطلب أقل — الأولوية لقيود الكلى، ويحتاج المريض متابعة مع أخصائي تغذية علاجية لضبط المعادلة.");
  }
  if (active.includes("pregnancy")) {
    parts.push("**⚠️ أولوية:** الحمل يلغي أي هدف تنشيف أو تضخيم — الخطة أعيد ضبطها تلقائياً للتثبيت.");
  }
  return parts.join("\n\n");
}

const ACTIVITY_FACTOR: Record<Profile["activity"], number> = {
  sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, athlete: 1.9,
};

export function bmi(weightKg: number, heightCm: number): number {
  const h = heightCm / 100;
  return Math.round((weightKg / (h * h)) * 10) / 10;
}

export function bmiCategory(v: number): string {
  if (v < 18.5) return "Underweight — نقص وزن";
  if (v < 25) return "Normal — طبيعي";
  if (v < 30) return "Overweight — زيادة وزن";
  if (v < 35) return "Obesity class I — سمنة درجة أولى";
  return "Obesity class II+ — سمنة متقدمة";
}

export function bodyComposition(p: Profile) {
  const conds = p.conditions ?? [];
  const pregnant = conds.includes("pregnancy");
  const bmr = Math.round(10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + (p.sex === "male" ? 5 : -161));
  let tdee = Math.round(bmr * ACTIVITY_FACTOR[p.activity]);
  if (pregnant) tdee += p.age > 0 ? 300 : 0; // 2nd/3rd trimester addition
  const delta = pregnant ? 0 : p.goal === "cut" ? -450 : p.goal === "bulk" ? 350 : 0;
  const target = Math.max(1200, tdee + delta);
  // Protein reshaping by comorbidity (KDIGO caps CKD; athletes/cutting higher)
  let proteinPerKg = p.goal === "cut" ? 2.0 : 1.7;
  if (conds.includes("ckd")) proteinPerKg = 0.7;
  else if (conds.includes("diabetes_t2")) proteinPerKg = 1.3;
  else if (pregnant) proteinPerKg = 1.1;
  const proteinG = Math.round(p.weightKg * proteinPerKg);
  const fatG = Math.round((target * 0.28) / 9);
  const carbsG = Math.round((target - proteinG * 4 - fatG * 9) / 4);
  return { bmi: bmi(p.weightKg, p.heightCm), category: bmiCategory(bmi(p.weightKg, p.heightCm)), bmr, tdee, target, proteinG, fatG, carbsG };
}

const MEALS: Record<string, string[]> = {
  breakfast: [
    "Oats with whey protein, banana & walnuts — شوفان بالبروتين والموز",
    "3 eggs + whole-grain toast + avocado — ٣ بيض مع توست حبوب كاملة وأفوكادو",
    "Greek yogurt with berries & granola — زبادي يوناني بالتوت",
    "Ful medames with olive oil + egg — فول بزيت الزيتون مع بيض",
    "Cottage cheese + fruit + nuts — جبن قريش بالفاكهة",
  ],
  lunch: [
    "Grilled chicken breast + rice + salad — صدر دجاج مشوي مع أرز وسلطة",
    "Grilled fish + bulgur + roasted vegetables — سمك مشوي مع برغل وخضار",
    "Lean beef kofta + whole wheat pasta + salad — كفتة لحم مع مكرونة حبوب كاملة",
    "Chicken & lentil soup + bread — شوربة عدس بالفراخ مع عيش",
    "Tuna salad with beans & olive oil — سلطة تونة بالفاصوليا",
  ],
  dinner: [
    "Grilled salmon/quinoa/steamed veg — سلمون مع كينوا وخضار",
    "Turkey breast + sweet potato + greens — رومي مع بطاطا حلوة",
    "Low-fat cheese + eggs + veggie plate — طبق جبن وبيض وخضار",
    "Chicken stir-fry with vegetables — سوتيه خضار بالفراخ",
    "Lentils + salad + small rice portion — عدس مع سلطة",
  ],
  snacks: [
    "Protein shake or Greek yogurt — شيك بروتين أو زبادي يوناني",
    "Handful of almonds + apple — لوز وتفاحة",
    "Boiled eggs + cucumber — بيض مسلوق وخيار",
    "Rice cakes + peanut butter — رايس كيك بزبدة فول سوداني",
  ],
};

export function mealPlan(p: Profile): string {
  const c = bodyComposition(p);
  const pick = (arr: string[], i: number) => arr[i % arr.length];
  const day = (i: number) =>
    `**Day ${i + 1}** —\n- Breakfast: ${pick(MEALS.breakfast, i)}\n- Lunch: ${pick(MEALS.lunch, i)}\n- Dinner: ${pick(MEALS.dinner, i + 2)}\n- Snacks: ${pick(MEALS.snacks, i)} + ${pick(MEALS.snacks, i + 2)}`;
  const goalAr = p.goal === "cut" ? "تنشيف (عجز ~450 سعرة)" : p.goal === "bulk" ? "تضخيم (فائض ~350 سعرة)" : "تثبيت الوزن";
  return [
    `**Goal: ${goalAr}** — Target **${c.target} kcal/day**: ${c.proteinG}g protein / ${c.carbsG}g carbs / ${c.fatG}g fat.`,
    "",
    ...[0, 1, 2, 3, 4, 5, 6].map(day),
    "",
    "**Rules:** 2-3 L water daily, protein in every meal, 80% whole foods, vegetables ≥400g, recheck weight weekly (target 0.5-1% BW/week for cut).",
  ].join("\n");
}

export function conditionNutritionNote(conditionId: string): string | null {
  const notes: Record<string, string> = {
    "knee-oa": "**OA & weight:** every 1 kg lost = ~4 kg less load per step on the knee. Target BMI <25; Mediterranean pattern; omega-3; vitamin D sufficiency.",
    "stroke": "**Post-stroke:** dysphagia screening before oral intake; texture-modified diets as needed; Mediterranean diet reduces recurrence; control sodium <2g/day.",
    "parkinson": "**Parkinson's:** take Levodopa 30-60 min before or 90 min after protein-heavy meals (protein competes for absorption); fiber + fluids for constipation; vitamin D & calcium.",
    "sci": "**SCI:** reduced energy expenditure below lesion — cut calories ~10-15% vs able-bodied TDEE to avoid weight gain; high fiber + fluids for bowel program; calcium + vitamin D for bone.",
    "low-back": "**Back pain:** anti-inflammatory pattern (omega-3, vegetables, berries), maintain healthy BMI, adequate protein for tissue repair, vitamin D sufficiency.",
    "fracture-rehab": "**Bone healing:** calcium 1000-1200 mg/day, vitamin D 800-2000 IU/day, protein 1.2-1.5 g/kg, vitamin C 500 mg/day; avoid smoking & NSAIDs overuse.",
    "achilles": "**Tendon healing:** 15g collagen/gelatin + vitamin C 60 min before loading sessions may support collagen synthesis.",
    "ms": "**MS:** vitamin D sufficiency is associated with lower relapse activity; Mediterranean pattern; manage fatigue with regular small meals.",
  };
  return notes[conditionId] ?? null;
}
