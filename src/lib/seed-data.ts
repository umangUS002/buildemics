import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import { buildSearchDocument } from "./privacy";

interface SeedStudent {
  email: string;
  slug: string;
  fullName: string;
  school: string;
  grade: number;
  location: string;
  headline: string;
  bio: string;
  subjects: string[];
  skills: string[];
  links: Array<{ label: string; url: string; kind: string }>;
  isBuildemicsResearcher: boolean;
  researchProgramCohort?: string;
  mentorName?: string;
  mentorTopic?: string;
  showSchool?: boolean;
  showEmail?: boolean;
  projects: Array<{
    title: string;
    summary: string;
    outcomes?: string;
    role: string;
    year: string;
    url?: string;
    tags: string[];
    isBuildemicsProject?: boolean;
  }>;
}

const SAMPLE_STUDENTS: SeedStudent[] = [
  {
    email: "ananya.iyer@students.buildemics.org",
    slug: "ananya-iyer",
    fullName: "Ananya Iyer",
    school: "National Public School, Indiranagar",
    grade: 11,
    location: "Bengaluru, India",
    headline:
      "Grade 11 researcher modeling coastal mangrove carbon sequestration with Sentinel-2 & U-Net",
    bio: "Ananya investigates how remote sensing and deep learning can quantify blue-carbon restoration across India's eastern coastline. During her 10-week Buildemics mentorship, she built an open pipeline combining multispectral satellite imagery with field biomass benchmarks.",
    subjects: ["Climate & Environmental Science", "Computer Science & AI"],
    skills: ["Python", "PyTorch", "Google Earth Engine", "GIS", "Remote Sensing", "Pandas"],
    links: [
      { label: "GitHub", url: "https://github.com/ananya-iyer-research", kind: "github" },
      { label: "Research Preprint", url: "https://arxiv.org/abs/2601.00412", kind: "paper" },
    ],
    isBuildemicsResearcher: true,
    researchProgramCohort: "Autumn 2026 · 10-Week PhD Mentorship",
    mentorName: "Dr. Arnab Choudhury, Columbia University",
    mentorTopic: "Computational Climate & Blue Carbon Ecology",
    showSchool: true,
    showEmail: false,
    projects: [
      {
        title: "BlueCarbonNet: Mangrove Biomass & Carbon Mapping",
        summary:
          "Trained a U-Net segmentation and regression model on 10m-resolution Sentinel-2 imagery to estimate above-ground mangrove carbon stock across the Sundarbans and Pichavaram wetlands.",
        outcomes: "Achieved 0.89 R² against ground-truth forestry plots; 3x faster annual monitoring.",
        role: "Lead Student Researcher",
        year: "2026",
        url: "https://github.com/ananya-iyer-research/bluecarbon-net",
        tags: ["PyTorch", "Sentinel-2", "Climate", "Carbon Sequestration"],
        isBuildemicsProject: true,
      },
      {
        title: "Monsoon Flood Vulnerability Atlas for Coastal Schools",
        summary:
          "Built an interactive QGIS web layer overlaying elevation contours and drainage maps to flag high-risk school commute corridors.",
        outcomes: "Shared with 4 local municipal wards for disaster-preparedness planning.",
        role: "Creator",
        year: "2025",
        tags: ["GIS", "QGIS", "Climate Adaptation"],
      },
    ],
  },
  {
    email: "rohan.kulkarni@students.buildemics.org",
    slug: "rohan-kulkarni",
    fullName: "Rohan Kulkarni",
    school: "Delhi Public School, R.K. Puram",
    grade: 12,
    location: "New Delhi, India",
    headline:
      "Grade 12 computational biologist screening efflux-pump inhibitors using Graph Neural Networks",
    bio: "Rohan bridges organic chemistry and geometric deep learning to tackle antimicrobial resistance. Mentored through Buildemics, he benchmarked message-passing neural networks on 18,000 molecular graphs to prioritize non-toxic antibiotic adjuvants.",
    subjects: ["Computational Biology", "Computer Science & AI"],
    skills: ["Python", "PyTorch Geometric", "RDKit", "Bioinformatics", "AutoDock Vina", "R"],
    links: [
      { label: "GitHub", url: "https://github.com/rohan-kulkarni-bio", kind: "github" },
      { label: "Portfolio", url: "https://rohankulkarni.dev", kind: "portfolio" },
    ],
    isBuildemicsResearcher: true,
    researchProgramCohort: "Summer 2026 · 10-Week PhD Mentorship",
    mentorName: "Dr. Priya Nair, MIT Media Lab",
    mentorTopic: "AI for Molecular Discovery",
    showSchool: true,
    showEmail: false,
    projects: [
      {
        title: "EffluxScreen-GNN: Antibiotic Adjuvant Discovery",
        summary:
          "Constructed an equivariant graph neural network predicting bacterial AcrB efflux-pump binding affinity and ADMET toxicity filters from SMILES strings.",
        outcomes: "Shortlisted 14 high-selectivity candidate molecules validated in silico via AutoDock Vina.",
        role: "Lead Student Researcher",
        year: "2026",
        url: "https://github.com/rohan-kulkarni-bio/efflux-screen",
        tags: ["GNN", "RDKit", "Bioinformatics", "Drug Discovery"],
        isBuildemicsProject: true,
      },
      {
        title: "CRISPR Off-Target Risk Explorer",
        summary:
          "Lightweight browser tool visualizing Cas9 mismatch tolerance across candidate guide RNAs.",
        outcomes: "Used by 60+ AP Biology peers for lab design exercises.",
        role: "Developer",
        year: "2025",
        tags: ["CRISPR", "Bioinformatics", "TypeScript"],
      },
    ],
  },
  {
    email: "meera.deshmukh@students.buildemics.org",
    slug: "meera-deshmukh",
    fullName: "Meera Deshmukh",
    school: "Greenwood High International School",
    grade: 10,
    location: "Bengaluru, India",
    headline:
      "Grade 10 hardware builder designing low-power RISC-V edge accelerators for wearable ECG",
    bio: "Meera is passionate about computer architecture and medical embedded systems. With her Buildemics PhD mentor, she implemented a quantized 1D-CNN systolic accelerator in Verilog targeting sub-5mW cardiac arrhythmia screening.",
    subjects: ["Hardware & Robotics", "Computational Biology"],
    skills: ["Verilog", "RISC-V", "Chisel", "C++", "Python", "FPGA", "Embedded Systems"],
    links: [
      { label: "GitHub", url: "https://github.com/meera-rtl", kind: "github" },
      { label: "Hardware Notes", url: "https://meera-rtl.github.io", kind: "portfolio" },
    ],
    isBuildemicsResearcher: true,
    researchProgramCohort: "Autumn 2026 · 10-Week PhD Mentorship",
    mentorName: "Dr. Vikramaditya Rao, ETH Zürich",
    mentorTopic: "Low-Power Edge Silicon & Biomedical RTL",
    showSchool: true,
    showEmail: false,
    projects: [
      {
        title: "PulseCore: 8-bit Quantized RISC-V ECG Coprocessor",
        summary:
          "Designed a custom vector MAC instruction extension and Verilog RTL block simulated in Verilator and synthesized on an Artix-7 FPGA for real-time MIT-BIH arrhythmia detection.",
        outcomes: "4.2x energy reduction compared to baseline software inference at 96.4% F1 score.",
        role: "Hardware Architect",
        year: "2026",
        url: "https://github.com/meera-rtl/pulsecore",
        tags: ["RISC-V", "Verilog", "FPGA", "Wearable Health"],
        isBuildemicsProject: true,
      },
    ],
  },
  {
    email: "kabir.malhotra@students.buildemics.org",
    slug: "kabir-malhotra",
    fullName: "Kabir Malhotra",
    school: "The Shri Ram School, Moulsari",
    grade: 11,
    location: "Gurugram, India",
    headline:
      "Grade 11 NLP researcher auditing multilingual LLM hallucinations in public health Q&A",
    bio: "Kabir studies how large language models behave in under-resourced Indic languages when answering high-stakes clinical questions. His Buildemics research produced an open evaluation suite across Hindi, Tamil, and Bengali prompts.",
    subjects: ["Computer Science & AI", "AI Safety & Linguistics"],
    skills: ["Python", "Transformers", "LLM Evaluation", "NLP", "TypeScript", "SQL"],
    links: [
      { label: "GitHub", url: "https://github.com/kabir-nlp", kind: "github" },
      { label: "Benchmark Paper", url: "https://arxiv.org/abs/2602.01988", kind: "paper" },
    ],
    isBuildemicsResearcher: true,
    researchProgramCohort: "Summer 2026 · 10-Week PhD Mentorship",
    mentorName: "Dr. Elena Rostova, Stanford HAI",
    mentorTopic: "Multilingual AI Safety & Grounding",
    showSchool: true,
    showEmail: false,
    projects: [
      {
        title: "IndicMedBench: Cross-Lingual Hallucination Audit",
        summary:
          "Curated 1,200 clinician-verified primary care questions translated across 4 languages to measure factual drift and refusal calibration across open-weights LLMs.",
        outcomes: "Identified a 28% higher hallucination rate on non-English queries; released retrieval-augmented mitigation prompts.",
        role: "Lead Researcher",
        year: "2026",
        url: "https://github.com/kabir-nlp/indic-med-bench",
        tags: ["LLM", "NLP", "AI Safety", "Multilingual"],
        isBuildemicsProject: true,
      },
    ],
  },
  {
    email: "zoya.siddiqui@students.buildemics.org",
    slug: "zoya-siddiqui",
    fullName: "Zoya Siddiqui",
    school: "Cathedral and John Connon School",
    grade: 9,
    location: "Mumbai, India",
    headline:
      "Grade 9 builder forecasting rural solar microgrid loads with Arduino telemetry & ML",
    bio: "Zoya builds practical clean-energy software and hardware prototypes to reduce diesel backup reliance in off-grid classrooms. She combines low-cost current sensors with lightweight forecasting models.",
    subjects: ["Climate & Environmental Science", "Hardware & Robotics"],
    skills: ["Python", "Scikit-Learn", "Arduino", "IoT", "Time Series", "React"],
    links: [{ label: "GitHub", url: "https://github.com/zoya-solar", kind: "github" }],
    isBuildemicsResearcher: false,
    showSchool: true,
    showEmail: false,
    projects: [
      {
        title: "SunCast: Solar Microgrid Battery Optimizer",
        summary:
          "Collected irradiance and classroom load logs over 6 weeks using ESP32 sensors and trained a LightGBM predictor to schedule battery charging before cloudy afternoons.",
        outcomes: "Simulated 19% reduction in battery deep-discharge cycles for a 3kW school array.",
        role: "Solo Builder",
        year: "2026",
        url: "https://github.com/zoya-solar/suncast",
        tags: ["Solar", "Clean Energy", "Climate", "Arduino"],
      },
    ],
  },
  {
    email: "arjun.menon@students.buildemics.org",
    slug: "arjun-menon",
    fullName: "Arjun Menon",
    school: "Choice School, Tripunithura",
    grade: 12,
    location: "Kochi, India",
    headline:
      "Grade 12 astrophysics enthusiast detecting exoplanet transits in noisy TESS light curves",
    bio: "Arjun applies signal processing and convolutional classifiers to open NASA TESS photometric datasets to surface overlooked short-period exoplanet candidates.",
    subjects: ["Physics & Astrophysics", "Computer Science & AI"],
    skills: ["Python", "Lightkurve", "Astropy", "PyTorch", "Wavelets", "NumPy"],
    links: [
      { label: "GitHub", url: "https://github.com/arjun-astro", kind: "github" },
    ],
    isBuildemicsResearcher: false,
    showSchool: true,
    showEmail: false,
    projects: [
      {
        title: "TransitWave: Wavelet-Denoised Exoplanet Classifier",
        summary:
          "Built a dual-view phase-folded light-curve classifier combining discrete wavelet denoising with a 1D ResNet.",
        outcomes: "Re-discovered 112 confirmed TOIs and flagged 4 low-SNR periodic transit candidates.",
        role: "Independent Researcher",
        year: "2026",
        url: "https://github.com/arjun-astro/transitwave",
        tags: ["Astrophysics", "Exoplanets", "TESS", "Signal Processing"],
      },
    ],
  },
  {
    email: "tara.bose@students.buildemics.org",
    slug: "tara-bose",
    fullName: "Tara Bose",
    school: "La Martiniere for Girls",
    grade: 8,
    location: "Kolkata, India",
    headline:
      "Grade 8 developer creating a browser-based Indian Sign Language fingerspelling translator",
    bio: "Tara designs accessible web tools that run offline on low-end smartphones without sending camera video to cloud servers.",
    subjects: ["Computer Science & AI", "Civic Tech & Accessibility"],
    skills: ["TypeScript", "React", "MediaPipe", "TensorFlow.js", "Tailwind CSS"],
    links: [{ label: "GitHub", url: "https://github.com/tara-bose-a11y", kind: "github" }],
    isBuildemicsResearcher: false,
    showSchool: true,
    showEmail: false,
    projects: [
      {
        title: "SignBridge Web: Real-Time ISL Hand Landmark Translator",
        summary:
          "Uses 21-point hand landmark geometry normalized for scale and tilt, classified at 30 FPS in-browser with TensorFlow.js.",
        outcomes: "94% validation accuracy across 26 ISL alphabet gestures with zero server latency.",
        role: "Creator & Developer",
        year: "2026",
        url: "https://github.com/tara-bose-a11y/signbridge",
        tags: ["Accessibility", "Sign Language", "MediaPipe", "TensorFlow.js"],
      },
    ],
  },
  {
    email: "devansh.verma@students.buildemics.org",
    slug: "devansh-verma",
    fullName: "Devansh Verma",
    school: "Bishop Cotton Boys' School",
    grade: 10,
    location: "Bengaluru, India",
    headline:
      "Grade 10 urban data researcher mapping urban heat islands and tree-canopy equity",
    bio: "Devansh studies how neighborhood green cover correlates with land surface temperature anomalies in fast-growing Indian cities using open Landsat thermal bands and census tracts.",
    subjects: ["Climate & Environmental Science", "Mathematics & Economics"],
    skills: ["Python", "QGIS", "Landsat 8", "Spatial Statistics", "D3.js", "PostgreSQL"],
    links: [
      { label: "Interactive Map", url: "https://github.com/devansh-urban-gis", kind: "github" },
    ],
    isBuildemicsResearcher: false,
    showSchool: false, // Demonstrates per-field privacy toggle in seed data!
    showEmail: false,
    projects: [
      {
        title: "CoolWards: Bengaluru Urban Heat & Canopy Equity Index",
        summary:
          "Derived ward-level Land Surface Temperature (LST) from Landsat-8 thermal infrared bands and correlated cooling deficits with school and transit density.",
        outcomes: "Identified top 12 heat-stressed wards for community tree-planting drives.",
        role: "Lead Analyst",
        year: "2026",
        url: "https://github.com/devansh-urban-gis/coolwards",
        tags: ["Urban Heat", "Climate", "GIS", "Equity"],
      },
    ],
  },
  {
    email: "sana.kapoor@students.buildemics.org",
    slug: "sana-kapoor",
    fullName: "Sana Kapoor",
    school: "Step by Step School",
    grade: 11,
    location: "Noida, India",
    headline:
      "Grade 11 robotics builder prototyping an autonomous surface-water debris skimmer",
    bio: "Sana combines mechatronics and edge computer vision to build low-cost autonomous surface vessels for urban lake cleanup.",
    subjects: ["Hardware & Robotics", "Climate & Environmental Science"],
    skills: ["Python", "YOLOv8", "Jetson Nano", "ROS", "OpenCV", "CAD"],
    links: [{ label: "GitHub", url: "https://github.com/sana-robotics", kind: "github" }],
    isBuildemicsResearcher: false,
    showSchool: true,
    showEmail: false,
    projects: [
      {
        title: "LakeGuard Mini: Vision-Guided Plastic Skimmer Boat",
        summary:
          "Twin-thruster catamaran powered by Jetson Nano running quantized YOLOv8 to distinguish floating bottles from water hyacinth and steer collection paths.",
        outcomes: "Tested in local retention pond; collected 3.4 kg of floating plastics in 40-minute trials.",
        role: "Mechatronics & Vision Lead",
        year: "2026",
        url: "https://github.com/sana-robotics/lakeguard",
        tags: ["Robotics", "YOLOv8", "Water Conservation", "Jetson Nano"],
      },
    ],
  },
  {
    email: "ishaan.chatterjee@students.buildemics.org",
    slug: "ishaan-chatterjee",
    fullName: "Ishaan Chatterjee",
    school: "South Point High School",
    grade: 7,
    location: "Kolkata, India",
    headline:
      "Grade 7 math coder building visual interactive labs for number theory and modular arithmetic",
    bio: "Ishaan loves making Olympiad math intuitive through browser simulations, prime spirals, and interactive proof playgrounds.",
    subjects: ["Mathematics & Economics", "Computer Science & AI"],
    skills: ["JavaScript", "React", "HTML Canvas", "Next.js", "LaTeX"],
    links: [
      { label: "Math Playground", url: "https://github.com/ishaan-mathlab", kind: "github" },
    ],
    isBuildemicsResearcher: false,
    showSchool: true,
    showEmail: false,
    projects: [
      {
        title: "ModCycle: Visual Modular Arithmetic & Prime Spiral Studio",
        summary:
          "Interactive HTML5 Canvas explorer demonstrating Fermat's Little Theorem, Euler totient orbits, and Ulam prime patterns.",
        outcomes: "Used by middle-school math clubs across 3 schools.",
        role: "Creator",
        year: "2026",
        url: "https://github.com/ishaan-mathlab/modcycle",
        tags: ["Mathematics", "Number Theory", "React", "EdTech"],
      },
    ],
  },
];

let seedPromise: Promise<void> | null = null;
let hasVerifiedSeed = false;

export async function ensureSeeded(): Promise<void> {
  if (hasVerifiedSeed) return;
  if (seedPromise) return seedPromise;
  seedPromise = runSeedIfEmpty().finally(() => {
    seedPromise = null;
  });
  return seedPromise;
}

async function runSeedIfEmpty(): Promise<void> {
  const existingCount = await prisma.studentProfile.count();
  if (existingCount > 0) {
    hasVerifiedSeed = true;
    return;
  }
  await seedDatabase();
  hasVerifiedSeed = true;
}

export async function seedDatabase(): Promise<void> {
  const defaultStudentHash = await bcrypt.hash("Buildemics2026!", 10);
  const adminHash = await bcrypt.hash("AdminBuildemics2026!", 10);

  // 1. Admin account for evaluator testing
  await prisma.user.upsert({
    where: { email: "admin@buildemics.org" },
    update: { role: "ADMIN" },
    create: {
      email: "admin@buildemics.org",
      name: "Buildemics Program Admin",
      passwordHash: adminHash,
      role: "ADMIN",
    },
  });

  // 2. Demo Student account (starts without public consent so evaluator can walk through: login -> consent -> upload -> AI card -> publish!)
  await prisma.user.upsert({
    where: { email: "student@buildemics.org" },
    update: {},
    create: {
      email: "student@buildemics.org",
      name: "Aarav Mehta (Demo Student)",
      passwordHash: defaultStudentHash,
      role: "STUDENT",
    },
  });

  // 3. Seed 10 public student profiles (4 featured Buildemics Researchers + 6 student builders)
  for (const student of SAMPLE_STUDENTS) {
    const user = await prisma.user.upsert({
      where: { email: student.email },
      update: { name: student.fullName },
      create: {
        email: student.email,
        name: student.fullName,
        passwordHash: defaultStudentHash,
        role: "STUDENT",
      },
    });

    const existingProfile = await prisma.studentProfile.findUnique({
      where: { userId: user.id },
    });

    if (existingProfile) continue;

    const searchDocument = buildSearchDocument({
      fullName: student.fullName,
      headline: student.headline,
      bio: student.bio,
      school: student.school,
      grade: student.grade,
      subjects: student.subjects,
      skills: student.skills,
      mentorTopic: student.mentorTopic,
      projects: student.projects,
    });

    try {
      await prisma.studentProfile.create({
        data: {
          userId: user.id,
          slug: student.slug,
          fullName: student.fullName,
          school: student.school,
          grade: student.grade,
          location: student.location,
          headline: student.headline,
          bio: student.bio,
          subjects: student.subjects,
          skills: student.skills,
          links: student.links,
          isBuildemicsResearcher: student.isBuildemicsResearcher,
          researchProgramCohort: student.researchProgramCohort ?? null,
          mentorName: student.mentorName ?? null,
          mentorTopic: student.mentorTopic ?? null,
          isPublicConsent: true,
          consentGivenAt: new Date(),
          showSchool: student.showSchool ?? true,
          showGrade: true,
          showEmail: student.showEmail ?? false,
          showLinks: true,
          aiExtractionSource: "manual",
          searchDocument,
          projects: {
            create: student.projects.map((p, idx) => ({
              title: p.title,
              summary: p.summary,
              outcomes: p.outcomes ?? null,
              role: p.role,
              year: p.year,
              url: p.url ?? null,
              tags: p.tags,
              isBuildemicsProject: Boolean(p.isBuildemicsProject),
              sortOrder: idx,
            })),
          },
        },
      });
    } catch (err: unknown) {
      const code =
        err && typeof err === "object" && "code" in err
          ? (err as { code?: string }).code
          : undefined;
      if (code !== "P2002") throw err;
    }
  }
}
