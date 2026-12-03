import type { PublicStudentProfile } from "./types";

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "but",
  "in",
  "on",
  "at",
  "to",
  "for",
  "of",
  "with",
  "by",
  "from",
  "who",
  "did",
  "do",
  "does",
  "done",
  "have",
  "has",
  "had",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "student",
  "students",
  "research",
  "project",
  "projects",
  "built",
  "build",
  "made",
  "make",
  "worked",
  "working",
  "about",
  "using",
  "show",
  "me",
  "find",
  "looking",
  "related",
]);

const CONCEPT_EXPANSIONS: Record<string, string[]> = {
  climate: [
    "climate",
    "carbon",
    "sequestration",
    "mangrove",
    "environmental",
    "ecology",
    "solar",
    "microgrid",
    "renewable",
    "clean energy",
    "heat island",
    "urban heat",
    "tree canopy",
    "sustainability",
    "emissions",
    "microplastic",
    "water",
    "satellite",
    "sentinel",
    "gis",
  ],
  environment: [
    "climate",
    "ecology",
    "carbon",
    "mangrove",
    "microplastic",
    "solar",
    "canopy",
    "gis",
    "conservation",
    "sustainability",
  ],
  energy: ["solar", "microgrid", "battery", "grid", "renewable", "power", "clean tech"],
  biology: [
    "biology",
    "bioinformatics",
    "antibiotic",
    "bacterial",
    "protein",
    "genomics",
    "crispr",
    "biotech",
    "medical",
    "health",
    "ecg",
    "clinical",
    "drug",
  ],
  medicine: ["medical", "clinical", "antibiotic", "ecg", "health", "bioinformatics", "drug"],
  health: ["medical", "clinical", "ecg", "wearable", "antibiotic", "accessibility", "sign language"],
  ai: [
    "ai",
    "machine learning",
    "deep learning",
    "neural",
    "llm",
    "nlp",
    "computer vision",
    "pytorch",
    "tensorflow",
    "yolo",
    "transformer",
    "hallucination",
    "mediapipe",
  ],
  ml: [
    "machine learning",
    "neural",
    "pytorch",
    "tensorflow",
    "gradient",
    "classification",
    "segmentation",
    "u-net",
    "gnn",
  ],
  nlp: ["nlp", "llm", "language", "multilingual", "hallucination", "text", "benchmark"],
  hardware: [
    "hardware",
    "semiconductor",
    "chip",
    "risc-v",
    "verilog",
    "chisel",
    "fpga",
    "arduino",
    "embedded",
    "jetson",
    "robotics",
    "iot",
  ],
  robotics: ["robotics", "autonomous", "jetson", "arduino", "sensor", "yolo", "embedded", "boat"],
  space: ["astrophysics", "exoplanet", "astronomy", "tess", "transit", "light-curve", "telescope"],
  astronomy: ["astrophysics", "exoplanet", "tess", "transit", "stellar", "space"],
  accessibility: [
    "accessibility",
    "sign language",
    "assistive",
    "mediapipe",
    "civic",
    "inclusive",
    "translation",
  ],
  math: ["mathematics", "math", "prime", "modular", "algorithm", "geometry", "statistics", "wavelet"],
  economics: ["economics", "urban", "equity", "policy", "gis", "municipal", "demographic"],
};

export function cosineSimilarity(a: number[], b: number[]): number {
  if (!a.length || !b.length || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#.-]+/g, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
}

export interface SearchFilters {
  query?: string;
  grade?: number | null;
  subject?: string | null;
  skill?: string | null;
  researchersOnly?: boolean;
}

export interface SearchableRecord {
  profile: PublicStudentProfile;
  embeddingVector?: number[];
}

export function searchAndRankProfiles(
  records: SearchableRecord[],
  filters: SearchFilters,
  queryEmbedding?: number[] | null
): PublicStudentProfile[] {
  const query = (filters.query || "").trim();
  const gradeFilter = filters.grade ?? null;
  const subjectFilter = (filters.subject || "").trim().toLowerCase();
  const skillFilter = (filters.skill || "").trim().toLowerCase();
  const researchersOnly = Boolean(filters.researchersOnly);

  // Detect explicit grade intent inside natural language query (e.g. "grade 11")
  const gradeMatch = query.toLowerCase().match(/\bgrade\s*(6|7|8|9|10|11|12)\b/);
  const inferredGrade = gradeMatch ? Number(gradeMatch[1]) : null;

  const rawTokens = tokenize(query);
  const meaningfulTokens = rawTokens.filter((t) => !STOP_WORDS.has(t));

  // Build expanded concept tokens
  const expandedTerms = new Set<string>(meaningfulTokens);
  for (const token of meaningfulTokens) {
    const concepts = CONCEPT_EXPANSIONS[token];
    if (concepts) {
      for (const c of concepts) expandedTerms.add(c);
    }
    // Partial prefix match for concept keys (e.g. "climatic" -> "climate")
    for (const [key, conceptsList] of Object.entries(CONCEPT_EXPANSIONS)) {
      if (token.startsWith(key.slice(0, 5)) && key.length >= 4) {
        for (const c of conceptsList) expandedTerms.add(c);
      }
    }
  }

  const filtered = records.filter(({ profile }) => {
    if (researchersOnly && !profile.isBuildemicsResearcher) return false;
    if (gradeFilter !== null && profile.grade !== gradeFilter) return false;
    if (
      subjectFilter &&
      !profile.subjects.some((s) => s.toLowerCase() === subjectFilter)
    ) {
      return false;
    }
    if (
      skillFilter &&
      !profile.skills.some((s) => s.toLowerCase() === skillFilter)
    ) {
      return false;
    }
    return true;
  });

  if (!query) {
    // Default browse sort: Buildemics Researchers first, then most recently updated
    return filtered
      .map((r) => r.profile)
      .sort((a, b) => {
        if (a.isBuildemicsResearcher !== b.isBuildemicsResearcher) {
          return a.isBuildemicsResearcher ? -1 : 1;
        }
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }

  const scored: Array<{ profile: PublicStudentProfile; score: number }> = [];

  for (const { profile, embeddingVector } of filtered) {
    const reasons: string[] = [];
    let score = 0;

    const fullText = [
      profile.fullName,
      profile.headline,
      profile.bio,
      profile.school || "",
      profile.mentorTopic || "",
      ...profile.subjects,
      ...profile.skills,
      ...profile.projects.flatMap((p) => [
        p.title,
        p.summary,
        p.outcomes || "",
        ...p.tags,
      ]),
    ]
      .join(" ")
      .toLowerCase();

    // 1. Exact phrase match boost
    const lowerQuery = query.toLowerCase();
    if (lowerQuery.length >= 3 && fullText.includes(lowerQuery)) {
      score += 45;
      reasons.push(`Exact match for "${query}"`);
    }

    // 2. Direct token matches weighted by field
    const skillStr = profile.skills.join(" ").toLowerCase();
    const subjectStr = profile.subjects.join(" ").toLowerCase();
    const titleStr = profile.projects.map((p) => p.title).join(" ").toLowerCase();
    const headlineStr = profile.headline.toLowerCase();

    let directHits = 0;
    for (const token of meaningfulTokens) {
      if (profile.fullName.toLowerCase().includes(token)) {
        score += 24;
        directHits++;
      }
      if (skillStr.includes(token)) {
        score += 18;
        directHits++;
        if (reasons.length < 3) reasons.push(`Skill: ${token}`);
      }
      if (subjectStr.includes(token)) {
        score += 18;
        directHits++;
        if (reasons.length < 3) reasons.push(`Subject: ${token}`);
      }
      if (titleStr.includes(token) || headlineStr.includes(token)) {
        score += 16;
        directHits++;
      }
      if (fullText.includes(token)) {
        score += 8;
        directHits++;
      }
    }

    // 3. Semantic concept expansion matches
    let conceptHits = 0;
    const matchedConcepts: string[] = [];
    for (const term of expandedTerms) {
      if (meaningfulTokens.includes(term)) continue;
      if (fullText.includes(term)) {
        score += 9;
        conceptHits++;
        if (matchedConcepts.length < 3) matchedConcepts.push(term);
      }
    }
    if (matchedConcepts.length > 0) {
      reasons.push(`Related research: ${matchedConcepts.join(", ")}`);
    }

    // 4. Optional vector cosine similarity
    if (queryEmbedding && embeddingVector && embeddingVector.length > 0) {
      const sim = cosineSimilarity(queryEmbedding, embeddingVector);
      if (sim > 0.3) {
        score += Math.round(sim * 40);
        if (reasons.length < 3) {
          reasons.push("Semantic embedding match");
        }
      }
    }

    // 5. Grade intent match
    if (inferredGrade !== null && profile.grade === inferredGrade) {
      score += 22;
      reasons.push(`Grade ${inferredGrade}`);
    }

    // 6. Keep Buildemics Researchers prioritized when relevant
    if (score > 0 && profile.isBuildemicsResearcher) {
      score += 8;
    }

    if (score > 0 || (directHits === 0 && conceptHits === 0 && meaningfulTokens.length === 0)) {
      scored.push({
        score,
        profile: {
          ...profile,
          matchScore: Math.min(99, Math.max(40, Math.round(score))),
          matchReasons: Array.from(new Set(reasons)).slice(0, 3),
        },
      });
    }
  }

  return scored
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (a.profile.isBuildemicsResearcher !== b.profile.isBuildemicsResearcher) {
        return a.profile.isBuildemicsResearcher ? -1 : 1;
      }
      return a.profile.fullName.localeCompare(b.profile.fullName);
    })
    .map((item) => item.profile);
}
