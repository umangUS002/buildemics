export type StudentLinkKind =
  | "github"
  | "scholar"
  | "portfolio"
  | "paper"
  | "linkedin"
  | "other";

export interface StudentLink {
  label: string;
  url: string;
  kind: StudentLinkKind;
}

export interface ProjectDTO {
  id?: string;
  title: string;
  summary: string;
  outcomes?: string | null;
  role?: string | null;
  year?: string | null;
  url?: string | null;
  tags: string[];
  isBuildemicsProject: boolean;
  sortOrder?: number;
}

export interface PublicStudentProfile {
  id: string;
  slug: string;
  fullName: string;
  school: string | null;
  grade: number | null;
  location: string | null;
  email: string | null;
  headline: string;
  bio: string;
  subjects: string[];
  skills: string[];
  links: StudentLink[];
  projects: ProjectDTO[];
  isBuildemicsResearcher: boolean;
  researchProgramCohort: string | null;
  mentorName: string | null;
  mentorTopic: string | null;
  updatedAt: string;
  matchScore?: number;
  matchReasons?: string[];
}

export interface PrivateStudentProfile extends PublicStudentProfile {
  userId: string;
  userEmail: string;
  isPublicConsent: boolean;
  consentGivenAt: string | null;
  showSchool: boolean;
  showGrade: boolean;
  showEmail: boolean;
  showLinks: boolean;
  rawResumeText: string | null;
  rawProjectNotes: string | null;
  aiExtractionSource: string | null;
}

export interface AIExtractedProfile {
  fullName: string;
  school: string | null;
  grade: number | null;
  location: string | null;
  headline: string;
  bio: string;
  subjects: string[];
  skills: string[];
  links: StudentLink[];
  projects: ProjectDTO[];
  extractionNotes?: string;
  source: "groq" | "gemini" | "openai" | "heuristic";
}
