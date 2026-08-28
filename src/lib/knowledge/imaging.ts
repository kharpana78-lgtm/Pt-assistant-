/**
 * KNOWLEDGE LAYER — imaging reading framework.
 * Structured radiology checklists per region + PT implications, used by the
 * Imaging Workstation to co-read studies with the doctor.
 */

export interface Finding {
  id: string;
  label: string;
  implication: string;
}

export interface Region {
  id: string;
  name: string;
  modalities: string[];
  systematic: string[];
  findings: Finding[];
}

export const REGIONS: Region[] = [
  {
    id: "knee", name: "Knee", modalities: ["X-ray", "MRI", "CT"],
    systematic: ["Technique & view (AP / lateral / sunrise)", "Alignment (mechanical axis, varus/valgus)", "Joint spaces: medial, lateral, patellofemoral", "Bone: cortex continuity, density, effusion", "Soft tissues: patella height, fabella, calcifications"],
    findings: [
      { id: "jsn", label: "Joint space narrowing", implication: "Cartilage loss — OA staging; correlates with load-modification needs and TKR candidacy discussion." },
      { id: "osteophytes", label: "Osteophytes", implication: "OA feature; check patellofemoral osteophytes if anterior knee pain." },
      { id: "effusion", label: "Joint effusion / lipohemarthrosis", implication: "Acute hemarthrosis after trauma → suspect ACL fracture until MRI proves otherwise." },
      { id: "fracture", label: "Fracture line (tibial plateau / patella)", implication: "Orthopedic urgency; rehab respects fixation & weight-bearing orders." },
      { id: "acl-mri", label: "MRI: ACL fiber discontinuity", implication: "Confirm with Lachman; plan prehab before reconstruction (quad activation, full extension)." },
      { id: "meniscus-mri", label: "MRI: meniscal high signal reaching surface", implication: "Meniscal tear; correlate with McMurray & locking symptoms." },
      { id: "bme", label: "Bone marrow edema", implication: "Contusion/overload — reduce impact, progressive reloading." },
    ],
  },
  {
    id: "lumbar", name: "Lumbar spine", modalities: ["X-ray", "MRI", "CT"],
    systematic: ["Alignment & lordosis", "Vertebral body height & signal", "Disc spaces & signal on MRI T2", "Facet joints & pars", "Canal & foramina (MRI)", "SI joints & sacrum"],
    findings: [
      { id: "ddh", label: "Disc desiccation / height loss", implication: "Degenerative disc — treat the patient, not the scan; many are asymptomatic." },
      { id: "bulge", label: "Disc bulge / herniation", implication: "Correlate with dermatome & SLR; centralization-based McKenzie approach if no red flags." },
      { id: "stenosis", label: "Canal stenosis", implication: "Neurogenic claudication pattern — flexion-biased program, extension intolerance." },
      { id: "spondy", label: "Spondylolisthesis", implication: "Grade matters; avoid hyperextension loading in high-grade slips." },
      { id: "compression", label: "Compression fracture", implication: "Screen osteoporosis; graded flexion-safe mobilization, avoid loaded flexion early." },
    ],
  },
  {
    id: "shoulder", name: "Shoulder", modalities: ["X-ray", "MRI", "US"],
    systematic: ["AP / Grashey / axillary views", "Glenohumeral alignment", "Acromion shape & AC joint", "Humeral head & tuberosities", "MRI: rotator cuff tendons & labrum"],
    findings: [
      { id: "cuff-tear", label: "Rotator cuff tear (partial / full)", implication: "Partial & degenerative full tears respond to structured loading first; acute traumatic full in young/active → surgical consult." },
      { id: "calcific", label: "Calcific tendinopathy", implication: "Shockwave or barbotage candidates; continue isometric loading." },
      { id: "acromion-iii", label: "Type III hooked acromion", implication: "Structural impingement contributor — scapular control + subacromial space strategies." },
      { id: "hill-sachs", label: "Hill-Sachs / Bankart lesion", implication: "Post-dislocation instability; rehab focuses on dynamic stabilizers." },
    ],
  },
  {
    id: "ankle", name: "Ankle & foot", modalities: ["X-ray", "MRI"],
    systematic: ["Ottawa rules first for fracture screening", "Malleoli & base of 5th metatarsal", "Joint congruence & mortise", "MRI: ligaments & tendons"],
    findings: [
      { id: "atfl", label: "ATFL tear / thickening", implication: "Grade the sprain; early protected motion + proprioception beats prolonged immobilization." },
      { id: "achilles-mri", label: "Achilles thickening / partial tear", implication: "Load-management program; avoid steroid injection near tendon." },
      { id: "plantar", label: "Plantar fascia thickening", implication: "Fasciopathy — Rathleff loading protocol." },
      { id: "fracture-5", label: "5th metatarsal base fracture", implication: "Zone classification decides boot vs surgery; adjust weight-bearing plan." },
    ],
  },
  {
    id: "brain", name: "Brain (CT/MRI)", modalities: ["CT", "MRI"],
    systematic: ["CT: hyperdense = acute blood; hypodense = ischemia (after hours)", "Midline shift & ventricles", "Territory: MCA most common", "MRI DWI for acute infarct"],
    findings: [
      { id: "ischemic", label: "Ischemic infarct (MCA territory)", implication: "Contralateral hemiparesis; start early mobilization within 24-48h per stability; predict pattern: UE extensors weaker than flexors." },
      { id: "hemorrhagic", label: "Hemorrhagic stroke", implication: "BP control priority; mobilization per neurosurgical clearance; slower progression." },
      { id: "mass", label: "Space-occupying lesion", implication: "Oncology coordination; fatigue-aware programming; seizure precautions." },
    ],
  },
  {
    id: "cspine", name: "Cervical spine", modalities: ["X-ray", "MRI"],
    systematic: ["Lateral view: 4 lines (anterior/posterior vertebral, spinolaminar, spinous tips)", "Disc spaces & alignment", "MRI: cord signal & foramina"],
    findings: [
      { id: "cord-signal", label: "Cord signal change (myelopathy)", implication: "URGENT spine referral — no HVLA manipulation; gait & hand-function screening." },
      { id: "foraminal", label: "Foraminal narrowing", implication: "Radiculopathy matching dermatome; traction + directional exercise." },
      { id: "whiplash", label: "Loss of lordosis post-whiplash", implication: "Muscle guarding; early active mobility beats collar rest." },
    ],
  },
];
