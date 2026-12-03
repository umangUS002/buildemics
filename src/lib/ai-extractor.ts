import { z } from "zod";
import { inferLinkKind, isSafeHttpUrl } from "./privacy";
import type { AIExtractedProfile, ProjectDTO, StudentLink } from "./types";

function parseNullableGrade(val: unknown): number | null {
  if (val === null || val === undefined || val === "") return null;
  const num =
    typeof val === "number"
      ? val
      : typeof val === "string"
      ? Number((val.match(/\d+/) || [])[0])
      : NaN;
  if (!Number.isFinite(num)) return null;
  const rounded = Math.round(num);
  return rounded >= 6 && rounded <= 12 ? rounded : null;
}

const ExtractedProjectSchema = z.object({
  title: z.string().trim().min(1).transform((s) => s.slice(0, 180)),
  summary: z.string().trim().min(1).transform((s) => s.slice(0, 1200)),
  outcomes: z
    .string()
    .trim()
    .transform((s) => s.slice(0, 500))
    .nullable()
    .optional(),
  role: z
    .string()
    .trim()
    .transform((s) => s.slice(0, 140))
    .nullable()
    .optional(),
  year: z
    .string()
    .trim()
    .transform((s) => s.slice(0, 40))
    .nullable()
    .optional(),
  url: z.string().trim().nullable().optional(),
  tags: z
    .array(z.string().trim())
    .transform((arr) => arr.filter(Boolean).slice(0, 8))
    .default([]),
});

const ExtractedLinkSchema = z.object({
  label: z
    .string()
    .trim()
    .transform((s) => s.slice(0, 80))
    .default("Link"),
  url: z.string().trim().default(""),
  kind: z
    .enum(["github", "scholar", "portfolio", "paper", "linkedin", "other"])
    .catch("other")
    .optional(),
});

const ExtractedProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1)
    .transform((s) => s.slice(0, 120)),
  school: z
    .string()
    .trim()
    .transform((s) => s.slice(0, 180))
    .nullable()
    .optional(),
  grade: z
    .preprocess(parseNullableGrade, z.number().int().min(6).max(12).nullable())
    .optional(),
  location: z
    .string()
    .trim()
    .transform((s) => s.slice(0, 120))
    .nullable()
    .optional(),
  headline: z
    .string()
    .trim()
    .min(1)
    .transform((s) => s.slice(0, 240)),
  bio: z
    .string()
    .trim()
    .min(1)
    .transform((s) => s.slice(0, 1600)),
  subjects: z
    .array(z.string().trim())
    .transform((arr) => arr.filter(Boolean).slice(0, 8))
    .default([]),
  skills: z
    .array(z.string().trim())
    .transform((arr) => arr.filter(Boolean).slice(0, 18))
    .default([]),
  links: z.array(ExtractedLinkSchema).default([]),
  projects: z.array(ExtractedProjectSchema).default([]),
  extractionNotes: z.string().nullable().optional(),
});

export async function extractTextFromPdfBuffer(buffer: Buffer): Promise<string> {
  const { extractText } = await import("unpdf");
  const uint8 = new Uint8Array(buffer);
  const result = await extractText(uint8, { mergePages: true });
  const text = Array.isArray(result.text)
    ? result.text.join("\n")
    : String(result.text || "");
  return normalizeWhitespace(text);
}

function normalizeWhitespace(raw: string): string {
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/\t/g, " ")
    .replace(/[ \u00A0]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const EXTRACTION_SYSTEM_PROMPT = `You are an expert academic profile builder for Buildemics, a program that pairs school students (Grades 6 to 12) with PhD mentors for real research projects.

Your job is to read messy, raw student resumes (which may have broken PDF columns, OCR artifacts, abbreviations, or informal bullet points) and project descriptions/links, and produce a clean, accurate, structured JSON student profile card.

Strict rules:
1. NEVER invent projects, schools, grades, awards, or links not supported by the provided text.
2. If grade is mentioned (e.g., "Class 11", "11th grader", "Grade 10", "Std IX"), normalize to integer 6-12. Otherwise return null.
3. Write a crisp, inspiring 1-line "headline" (max 140 chars) and a clear 2-3 sentence "bio" in third-person or clean portfolio voice.
4. Group work into concrete "projects" with title, summary, outcomes (metrics/results if present), role, year, url (if mentioned), and concise technical/research tags.
5. Normalize skills (e.g., "Python", "PyTorch", "Verilog", "CRISPR Design", "GIS") and broad academic subjects (e.g., "Climate Science", "Computer Science", "Computational Biology", "Astrophysics").
6. Only include valid http/https URLs in links and project urls.

Return ONLY valid JSON matching this shape:
{
  "fullName": "string",
  "school": "string | null",
  "grade": "number (6-12) | null",
  "location": "string | null",
  "headline": "string",
  "bio": "string",
  "subjects": ["string"],
  "skills": ["string"],
  "links": [{ "label": "string", "url": "https://...", "kind": "github|scholar|portfolio|paper|linkedin|other" }],
  "projects": [{
    "title": "string",
    "summary": "string",
    "outcomes": "string | null",
    "role": "string | null",
    "year": "string | null",
    "url": "https://... | null",
    "tags": ["string"]
  }],
  "extractionNotes": "brief note on any ambiguous/missing info handled"
}`;

function sanitizeExtractedData(
  parsed: z.infer<typeof ExtractedProfileSchema>,
  source: "groq" | "gemini" | "openai" | "heuristic"
): AIExtractedProfile {
  const links: StudentLink[] = parsed.links
    .filter((l) => isSafeHttpUrl(l.url))
    .map((l) => ({
      label: l.label.trim(),
      url: l.url.trim(),
      kind: l.kind ?? inferLinkKind(l.url),
    }));

  const projects: ProjectDTO[] = parsed.projects.map((p, index) => ({
    title: p.title.trim(),
    summary: p.summary.trim(),
    outcomes: p.outcomes?.trim() || null,
    role: p.role?.trim() || null,
    year: p.year?.trim() || null,
    url: p.url && isSafeHttpUrl(p.url) ? p.url.trim() : null,
    tags: Array.from(new Set(p.tags.map((t) => t.trim()).filter(Boolean))).slice(0, 6),
    isBuildemicsProject: false,
    sortOrder: index,
  }));

  return {
    fullName: parsed.fullName.trim(),
    school: parsed.school?.trim() || null,
    grade: parsed.grade ?? null,
    location: parsed.location?.trim() || null,
    headline: parsed.headline.trim(),
    bio: parsed.bio.trim(),
    subjects: Array.from(new Set(parsed.subjects.map((s) => s.trim()).filter(Boolean))).slice(0, 6),
    skills: Array.from(new Set(parsed.skills.map((s) => s.trim()).filter(Boolean))).slice(0, 14),
    links,
    projects,
    extractionNotes: parsed.extractionNotes || undefined,
    source,
  };
}

function stripJsonFence(text: string): string {
  return text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

async function extractWithGemini(promptInput: string): Promise<AIExtractedProfile | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: EXTRACTION_SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text: promptInput }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      }),
      signal: AbortSignal.timeout(25000),
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini API returned ${response.status}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) return null;

  const json = JSON.parse(stripJsonFence(rawText));
  const validated = ExtractedProfileSchema.parse(json);
  return sanitizeExtractedData(validated, "gemini");
}

async function extractWithOpenAICompatible(options: {
  endpoint: string;
  apiKey: string | undefined;
  model: string;
  source: "groq" | "openai";
  promptInput: string;
}): Promise<AIExtractedProfile | null> {
  const apiKey = options.apiKey?.trim();
  if (!apiKey) return null;

  const response = await fetch(options.endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: options.model,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: EXTRACTION_SYSTEM_PROMPT },
        { role: "user", content: options.promptInput },
      ],
    }),
    signal: AbortSignal.timeout(25000),
  });

  if (!response.ok) {
    throw new Error(`${options.source} API returned ${response.status}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const rawText = data.choices?.[0]?.message?.content;
  if (!rawText) return null;

  const json = JSON.parse(stripJsonFence(rawText));
  const validated = ExtractedProfileSchema.parse(json);
  return sanitizeExtractedData(validated, options.source);
}

const KNOWN_SKILLS = [
  "Python",
  "TypeScript",
  "JavaScript",
  "React",
  "Next.js",
  "Node.js",
  "PyTorch",
  "TensorFlow",
  "Scikit-Learn",
  "Pandas",
  "NumPy",
  "SQL",
  "PostgreSQL",
  "R",
  "C++",
  "Java",
  "Verilog",
  "RISC-V",
  "Arduino",
  "Raspberry Pi",
  "ROS",
  "OpenCV",
  "MediaPipe",
  "GIS",
  "QGIS",
  "Satellite Imagery",
  "Bioinformatics",
  "CRISPR",
  "MATLAB",
  "LaTeX",
  "Figma",
  "HTML/CSS",
  "Tailwind CSS",
  "Docker",
  "Git",
];

const SUBJECT_KEYWORDS: Array<{ subject: string; keywords: string[] }> = [
  {
    subject: "Climate & Environmental Science",
    keywords: ["climate", "carbon", "solar", "mangrove", "ecology", "sustainability", "heat island", "renewable"],
  },
  {
    subject: "Computer Science & AI",
    keywords: ["machine learning", "neural", "pytorch", "tensorflow", "nlp", "llm", "vision", "react", "python", "algorithm"],
  },
  {
    subject: "Computational Biology",
    keywords: ["biology", "bioinformatics", "protein", "genomics", "antibiotic", "crispr", "medical", "ecg"],
  },
  {
    subject: "Hardware & Robotics",
    keywords: ["verilog", "risc-v", "fpga", "arduino", "robotics", "sensor", "jetson", "circuit", "chip"],
  },
  {
    subject: "Physics & Astrophysics",
    keywords: ["physics", "astrophysics", "exoplanet", "quantum", "astronomy", "optics", "telescope"],
  },
  {
    subject: "Mathematics & Economics",
    keywords: ["mathematics", "math", "economics", "statistics", "prime", "equity", "policy"],
  },
];

/**
 * Deterministic fallback parser so messy resumes and notes still produce a clean,
 * editable structured card even when no external LLM API key is configured.
 */
export function heuristicExtractProfile(
  resumeText: string,
  projectNotes: string,
  fallbackName: string
): AIExtractedProfile {
  const combined = `${resumeText}\n${projectNotes}`.trim();
  const lines = combined
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  // Extract name from first clean capitalized line if it looks like a name
  let fullName = fallbackName || "Buildemics Student";
  for (const line of lines.slice(0, 6)) {
    const cleaned = line.replace(/^(name\s*:|resume\s*[-–:])/i, "").trim();
    if (
      cleaned.length >= 3 &&
      cleaned.length <= 45 &&
      /^[A-Za-z][A-Za-z .'-]+$/.test(cleaned) &&
      !/@|http|grade|school|project|skill|education/i.test(cleaned)
    ) {
      // Normalize ALL-CAPS or all-lowercase names into clean Title Case
      fullName =
        cleaned === cleaned.toUpperCase() || cleaned === cleaned.toLowerCase()
          ? cleaned
              .toLowerCase()
              .replace(/\b\w/g, (ch) => ch.toUpperCase())
          : cleaned;
      break;
    }
  }

  // Extract grade (6..12)
  let grade: number | null = null;
  const gradeRegex =
    /(?:grade|class|std\.?|standard)\s*[-:]?\s*(6|7|8|9|10|11|12)\b|\b(6|7|8|9|10|11|12)(?:th|st|nd|rd)\s*(?:grade|grader)\b/i;
  const gradeMatch = combined.match(gradeRegex);
  if (gradeMatch) {
    grade = Number(gradeMatch[1] || gradeMatch[2]);
  }

  // Extract school (pick the pipe-delimited segment that actually names the school)
  let school: string | null = null;
  const schoolRegex = /(?:school|academy|high|vidyalaya|public|international|college|grammar)/i;
  const schoolLine = lines.find(
    (l) => schoolRegex.test(l) && l.length < 130
  );
  if (schoolLine) {
    const segments = schoolLine
      .replace(/^(?:school|education|institution)\s*[:|-]\s*/i, "")
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean);
    const matchingSegment = segments.find((s) => schoolRegex.test(s)) || segments[0];
    school = matchingSegment ? matchingSegment.slice(0, 120) : null;
  }

  // Extract URLs
  const urlMatches = combined.match(/https?:\/\/[^\s,)>\]"']+/gi) || [];
  const uniqueUrls = Array.from(new Set(urlMatches)).filter(isSafeHttpUrl);
  const links: StudentLink[] = uniqueUrls.slice(0, 6).map((url) => {
    const kind = inferLinkKind(url);
    const labelMap: Record<StudentLink["kind"], string> = {
      github: "GitHub",
      scholar: "Google Scholar",
      linkedin: "LinkedIn",
      paper: "Paper / PDF",
      portfolio: "Project / Portfolio",
      other: "Link",
    };
    return { label: labelMap[kind], url, kind };
  });

  // Extract skills
  const lowerCombined = combined.toLowerCase();
  const skills = KNOWN_SKILLS.filter((skill) => {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, "i").test(
      lowerCombined
    );
  });

  // Infer subjects
  const subjects = SUBJECT_KEYWORDS.filter(({ keywords }) =>
    keywords.some((kw) => lowerCombined.includes(kw))
  ).map((s) => s.subject);

  // Extract project blocks
  const projects: ProjectDTO[] = [];
  const projectChunks = (projectNotes || resumeText)
    .split(/\n(?=(?:[-•*]|\d+\.|project\s*[:#]|research\s*[:#]))/i)
    .map((c) => c.replace(/^[-•*\d.\s]+/, "").trim())
    .filter((c) => c.length > 24);

  for (const chunk of projectChunks) {
    if (projects.length >= 4) break;
    if (/^(skills|education|contact|email|phone|summary|objective)\b/i.test(chunk)) {
      continue;
    }
    const chunkLines = chunk.split("\n").map((s) => s.trim()).filter(Boolean);
    const firstLine = chunkLines[0] || "Student Research Project";
    const colonSplit = firstLine.split(/\s*[:|–—-]\s+/);
    const title = (colonSplit[0] || firstLine).slice(0, 90);
    const restText =
      colonSplit.length > 1
        ? `${colonSplit.slice(1).join(" - ")}. ${chunkLines.slice(1).join(" ")}`
        : chunkLines.slice(1).join(" ") || chunk;
    const summary = restText.trim().slice(0, 360) || firstLine;
    const chunkUrl = (chunk.match(/https?:\/\/[^\s,)>\]"']+/i) || [])[0] || null;
    const chunkTags = skills
      .filter((sk) => chunk.toLowerCase().includes(sk.toLowerCase()))
      .slice(0, 4);

    if (title.length >= 4) {
      projects.push({
        title,
        summary,
        outcomes: null,
        role: "Student Researcher & Builder",
        year: "2026",
        url: chunkUrl && isSafeHttpUrl(chunkUrl) ? chunkUrl : null,
        tags: chunkTags.length ? chunkTags : subjects.slice(0, 2),
        isBuildemicsProject: false,
        sortOrder: projects.length,
      });
    }
  }

  if (projects.length === 0 && combined.length > 20) {
    projects.push({
      title: subjects[0] ? `${subjects[0]} Exploration` : "Independent Student Project",
      summary: combined.slice(0, 280),
      outcomes: null,
      role: "Student Builder",
      year: "2026",
      url: links[0]?.url || null,
      tags: skills.slice(0, 4),
      isBuildemicsProject: false,
      sortOrder: 0,
    });
  }

  const primarySubject = subjects[0] || "Interdisciplinary Research";
  const gradeLabel = grade ? `Grade ${grade} student` : "High school researcher";
  const headline = `${gradeLabel} exploring ${primarySubject}${skills[0] ? ` with ${skills.slice(0, 2).join(" & ")}` : ""}`.slice(
    0,
    140
  );

  const bio = `${fullName} is a ${grade ? `Grade ${grade}` : "school"} student${
    school ? ` at ${school}` : ""
  } focused on ${subjects.length ? subjects.join(", ") : "applied research and software projects"}.${
    projects[0]
      ? ` Recent work includes "${projects[0].title}", applying ${
          skills.length ? skills.slice(0, 3).join(", ") : "analytical research methods"
        }.`
      : ""
  }`;

  return {
    fullName,
    school,
    grade,
    location: null,
    headline,
    bio,
    subjects: subjects.length ? subjects : ["STEM & Research"],
    skills: skills.length ? skills : ["Research", "Problem Solving"],
    links,
    projects,
    extractionNotes:
      "Structured locally using deterministic resume parser (configure GROQ_API_KEY, GEMINI_API_KEY, or OPENAI_API_KEY for full LLM synthesis).",
    source: "heuristic",
  };
}

export async function generateStructuredProfileFromRaw(input: {
  resumeText: string;
  projectNotes: string;
  fallbackName: string;
  existingSchool?: string | null;
  existingGrade?: number | null;
}): Promise<AIExtractedProfile> {
  const promptInput = [
    input.fallbackName ? `Account name: ${input.fallbackName}` : "",
    input.existingSchool ? `Known school: ${input.existingSchool}` : "",
    input.existingGrade ? `Known grade: ${input.existingGrade}` : "",
    input.resumeText
      ? `--- RAW RESUME TEXT ---\n${input.resumeText.slice(0, 14000)}`
      : "",
    input.projectNotes
      ? `--- PROJECT LINKS / FILES / DESCRIPTIONS ---\n${input.projectNotes.slice(0, 8000)}`
      : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) {
    const groqCandidates = Array.from(
      new Set([
        process.env.GROQ_MODEL?.trim() || "openai/gpt-oss-120b",
        "openai/gpt-oss-120b",
        "openai/gpt-oss-20b",
      ])
    );
    for (const model of groqCandidates) {
      try {
        const groqResult = await extractWithOpenAICompatible({
          endpoint: "https://api.groq.com/openai/v1/chat/completions",
          apiKey: groqKey,
          model,
          source: "groq",
          promptInput,
        });
        if (groqResult) return groqResult;
      } catch (err) {
        console.warn(`Groq extraction (${model}) failed:`, err);
      }
    }
  }

  try {
    const geminiResult = await extractWithGemini(promptInput);
    if (geminiResult) return geminiResult;
  } catch (err) {
    console.warn("Gemini extraction failed, trying next provider:", err);
  }

  try {
    const openAiResult = await extractWithOpenAICompatible({
      endpoint: "https://api.openai.com/v1/chat/completions",
      apiKey: process.env.OPENAI_API_KEY,
      model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
      source: "openai",
      promptInput,
    });
    if (openAiResult) return openAiResult;
  } catch (err) {
    console.warn("OpenAI extraction failed, trying local fallback:", err);
  }

  return heuristicExtractProfile(
    input.resumeText,
    input.projectNotes,
    input.fallbackName
  );
}

export async function generateTextEmbedding(text: string): Promise<number[]> {
  const trimmed = text.trim().slice(0, 6000);
  if (!trimmed) return [];

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            content: { parts: [{ text: trimmed }] },
          }),
          signal: AbortSignal.timeout(10000),
        }
      );
      if (res.ok) {
        const json = (await res.json()) as { embedding?: { values?: number[] } };
        if (Array.isArray(json.embedding?.values)) {
          return json.embedding.values;
        }
      }
    } catch {
      // Ignore embedding error and rely on semantic concept + lexical ranking
    }
  }

  const openAiKey = process.env.OPENAI_API_KEY?.trim();
  if (openAiKey) {
    try {
      const res = await fetch("https://api.openai.com/v1/embeddings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: "text-embedding-3-small",
          input: trimmed,
        }),
        signal: AbortSignal.timeout(10000),
      });
      if (res.ok) {
        const json = (await res.json()) as {
          data?: Array<{ embedding?: number[] }>;
        };
        if (Array.isArray(json.data?.[0]?.embedding)) {
          return json.data[0].embedding;
        }
      }
    } catch {
      // Ignore embedding error
    }
  }

  return [];
}
