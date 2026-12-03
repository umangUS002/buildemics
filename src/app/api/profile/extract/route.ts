import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  extractTextFromPdfBuffer,
  generateStructuredProfileFromRaw,
} from "@/lib/ai-extractor";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const contentType = req.headers.get("content-type") || "";
    let resumeText = "";
    let projectNotes = "";
    let existingSchool: string | null = null;
    let existingGrade: number | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const resumeFile = formData.get("resumeFile");
      const pastedResume = formData.get("resumeText");
      const notesField = formData.get("projectNotes");
      const projectFiles = formData.getAll("projectFiles");
      const schoolField = formData.get("school");
      const gradeField = formData.get("grade");

      if (typeof pastedResume === "string") {
        resumeText = pastedResume.trim();
      }
      if (typeof notesField === "string") {
        projectNotes = notesField.trim();
      }
      if (typeof schoolField === "string" && schoolField.trim()) {
        existingSchool = schoolField.trim();
      }
      if (typeof gradeField === "string" && gradeField.trim()) {
        const g = Number(gradeField);
        if (!Number.isNaN(g) && g >= 6 && g <= 12) existingGrade = g;
      }

      if (resumeFile instanceof File && resumeFile.size > 0) {
        if (resumeFile.size > MAX_FILE_BYTES) {
          return NextResponse.json(
            { error: "Resume PDF must be 5 MB or smaller." },
            { status: 400 }
          );
        }

        const buffer = Buffer.from(await resumeFile.arrayBuffer());
        const fileName = resumeFile.name.toLowerCase();
        if (fileName.endsWith(".pdf") || resumeFile.type === "application/pdf") {
          const pdfText = await extractTextFromPdfBuffer(buffer);
          resumeText = [pdfText, resumeText].filter(Boolean).join("\n\n");
        } else {
          const textContent = buffer.toString("utf-8").trim();
          resumeText = [textContent, resumeText].filter(Boolean).join("\n\n");
        }
      }

      for (const pFile of projectFiles) {
        if (!(pFile instanceof File) || pFile.size === 0) continue;
        if (pFile.size > MAX_FILE_BYTES) continue;
        const buffer = Buffer.from(await pFile.arrayBuffer());
        const name = pFile.name.toLowerCase();
        let extracted = "";
        if (name.endsWith(".pdf") || pFile.type === "application/pdf") {
          extracted = await extractTextFromPdfBuffer(buffer);
        } else if (
          name.endsWith(".txt") ||
          name.endsWith(".md") ||
          name.endsWith(".csv") ||
          name.endsWith(".json") ||
          pFile.type.startsWith("text/")
        ) {
          extracted = buffer.toString("utf-8").trim();
        }
        if (extracted) {
          projectNotes = [
            projectNotes,
            `[Uploaded file: ${pFile.name}]\n${extracted.slice(0, 4000)}`,
          ]
            .filter(Boolean)
            .join("\n\n");
        }
      }
    } else {
      const json = (await req.json()) as {
        resumeText?: string;
        projectNotes?: string;
        school?: string;
        grade?: number;
      };
      resumeText = (json.resumeText || "").trim();
      projectNotes = (json.projectNotes || "").trim();
      existingSchool = json.school?.trim() || null;
      existingGrade =
        typeof json.grade === "number" && json.grade >= 6 && json.grade <= 12
          ? json.grade
          : null;
    }

    if (!resumeText && !projectNotes) {
      return NextResponse.json(
        {
          error:
            "Please upload a resume PDF or add project links/descriptions first.",
        },
        { status: 400 }
      );
    }

    const extracted = await generateStructuredProfileFromRaw({
      resumeText,
      projectNotes,
      fallbackName: user.name,
      existingSchool,
      existingGrade,
    });

    return NextResponse.json({
      extracted,
      rawResumeText: resumeText,
      rawProjectNotes: projectNotes,
    });
  } catch (err) {
    console.error("AI extract error:", err);
    return NextResponse.json(
      {
        error:
          "We could not read that file. Please check it is a valid text-based PDF or paste your project notes directly.",
      },
      { status: 500 }
    );
  }
}
