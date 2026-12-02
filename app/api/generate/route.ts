import { NextResponse } from "next/server";
import type { Student } from "@/lib/types";

export const runtime = "nodejs";

const skillDictionary = [
  "Python", "Java", "JavaScript", "TypeScript", "React", "Next.js", "Node.js", "Machine Learning", "Deep Learning", "Computer Vision", "NLP", "scikit-learn", "TensorFlow", "PyTorch", "SQL", "PostgreSQL", "AWS", "Docker", "Git", "Data Analysis", "Data Science", "Arduino", "OpenCV", "GIS", "Research",
];

async function extractText(file: File | null) {
  if (!file) return "";
  if (file.size > 8 * 1024 * 1024) throw new Error("File is larger than 8 MB");
  const buffer = Buffer.from(await file.arrayBuffer());
  if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
    const pdf = (await import("pdf-parse")).default;
    const parsed = await pdf(buffer);
    return parsed.text;
  }
  return buffer.toString("utf8");
}

function safeProfile(value: unknown): Partial<Student> {
  if (!value || typeof value !== "object") return {};
  const data = value as Partial<Student>;
  const name = typeof data.name === "string" ? data.name.slice(0, 80) : undefined;
  return {
    ...(name ? { name, initials: name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(), slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") } : {}),
    ...(typeof data.school === "string" ? { school: data.school.slice(0, 140) } : {}),
    ...(typeof data.grade === "string" ? { grade: data.grade.slice(0, 60) } : {}),
    ...(typeof data.location === "string" ? { location: data.location.slice(0, 80) } : {}),
    ...(typeof data.headline === "string" ? { headline: data.headline.slice(0, 120) } : {}),
    ...(typeof data.bio === "string" ? { bio: data.bio.slice(0, 600) } : {}),
    ...(Array.isArray(data.skills) ? { skills: data.skills.filter((item): item is string => typeof item === "string").slice(0, 12) } : {}),
    ...(Array.isArray(data.interests) ? { interests: data.interests.filter((item): item is string => typeof item === "string").slice(0, 8) } : {}),
    ...(Array.isArray(data.projects) ? { projects: data.projects.filter((item) => item && typeof item.title === "string" && typeof item.description === "string").slice(0, 6) } : {}),
    ...(data.links && typeof data.links === "object" ? { links: data.links } : {}),
  };
}

async function generateWithAI(resumeText: string, projectNotes: string, current: Student, request: Request) {
  const directKey = process.env.OPENAI_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;
  const gatewayKey = process.env.AI_GATEWAY_API_KEY;
  const oidcToken = request.headers.get("x-vercel-oidc-token") || process.env.VERCEL_OIDC_TOKEN;
  if (!directKey && !geminiKey && !gatewayKey && !oidcToken) return { profile: null, engine: "local-no-token" };

  const systemPrompt = "You structure student resumes into accurate public profiles. Return only JSON with: name, school, grade, location, headline (max 120 chars), bio (2 sentences), skills (max 10), interests (max 5), projects (title, description, tags, optional link), and links. Do not invent facts, metrics or links. Preserve useful current-profile facts when the resume is silent.";
  const userPrompt = `CURRENT PROFILE:\n${JSON.stringify(current)}\n\nRESUME:\n${resumeText.slice(0, 18000)}\n\nPROJECT NOTES:\n${projectNotes.slice(0, 4000)}`;
  const failures: string[] = [];

  if (directKey) {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${directKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        response_format: { type: "json_object" },
        temperature: 0.2,
        messages: [{ role: "system", content: systemPrompt }, { role: "user", content: userPrompt }],
      }),
    });
    if (response.ok) {
      const result = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
      const content = result.choices?.[0]?.message?.content;
      if (content) return { profile: safeProfile(JSON.parse(content)), engine: "openai" };
      failures.push("openai-empty");
    } else failures.push(`openai-${response.status}`);
  }

  if (geminiKey) {
    const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
    const endpoint = "https://generativelanguage.googleapis.com/v1beta/interactions";
    const body = JSON.stringify({
      model,
      store: false,
      input: `${systemPrompt}\n\n${userPrompt}`,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            name: { type: "string" },
            school: { type: "string" },
            grade: { type: "string" },
            location: { type: "string" },
            headline: { type: "string" },
            bio: { type: "string" },
            skills: { type: "array", items: { type: "string" } },
            interests: { type: "array", items: { type: "string" } },
            projects: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  tags: { type: "array", items: { type: "string" } },
                  link: { type: "string" },
                },
                required: ["title", "description", "tags"],
              },
            },
            links: {
              type: "object",
              properties: {
                github: { type: "string" },
                linkedin: { type: "string" },
                portfolio: { type: "string" },
                email: { type: "string" },
              },
            },
          },
          required: ["name", "school", "grade", "location", "headline", "bio", "skills", "interests", "projects", "links"],
        },
      },
    });
    let lastFailure = "unavailable";
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "x-goog-api-key": geminiKey, "Content-Type": "application/json" },
          body,
          signal: AbortSignal.timeout(15000),
        });
        lastFailure = String(response.status);
        if (response.ok) {
          const result = await response.json() as { steps?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }> };
          const content = result.steps?.filter((step) => step.type === "model_output").flatMap((step) => step.content || []).find((part) => part.type === "text")?.text;
          if (content) return { profile: safeProfile(JSON.parse(content)), engine: "google-gemini" };
          lastFailure = "empty";
          break;
        }
        if (response.status !== 503) break;
      } catch (error) {
        lastFailure = error instanceof Error && error.name === "TimeoutError" ? "timeout" : "network";
      }
      if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 500));
    }
    failures.push(`gemini-${lastFailure}`);
  }

  const gatewayToken = gatewayKey || oidcToken;
  if (gatewayToken) {
    const response = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${gatewayToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.AI_GATEWAY_MODEL || "openai/gpt-4.1-mini",
        response_format: { type: "json_object" },
        temperature: 0.2,
        messages: [{ role: "system", content: systemPrompt }, { role: "user", content: userPrompt }],
      }),
    });
    if (response.ok) {
      const result = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
      const content = result.choices?.[0]?.message?.content;
      if (content) return { profile: safeProfile(JSON.parse(content)), engine: "vercel-ai-gateway" };
      failures.push("gateway-empty");
    } else failures.push(`gateway-${response.status}`);
  }

  return { profile: null, engine: failures.join(",") || "local-no-token" };
}

function generateLocally(resumeText: string, projectNotes: string, current: Student): Partial<Student> {
  const normalized = resumeText.replace(/\r/g, "");
  const lines = normalized.split("\n").map((line) => line.trim()).filter(Boolean);
  const nameLine = lines.slice(0, 12).find((line) => /^[A-Za-z][A-Za-z .'-]{3,50}$/.test(line) && line.split(/\s+/).length >= 2 && line.split(/\s+/).length <= 4 && !/resume|curriculum|engineer|developer|student/i.test(line));
  const schoolLine = lines.find((line) => /university|institute of technology|college|academy|school/i.test(line) && line.length < 140);
  const foundSkills = skillDictionary.filter((skill) => new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(normalized));
  const hasIndustrialML = /tata motors|smoke.?opacity|engine telemetry/i.test(normalized);
  const github = normalized.match(/https?:\/\/(?:www\.)?github\.com\/[^\s)]+/i)?.[0];
  const linkedin = normalized.match(/https?:\/\/(?:www\.)?linkedin\.com\/[^\s)]+/i)?.[0];
  const email = normalized.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0];

  const extraProject = projectNotes.trim() ? {
    title: projectNotes.split(/\n|\.|:/)[0].slice(0, 80) || "Independent project",
    description: projectNotes.trim().slice(0, 320),
    tags: foundSkills.slice(0, 3).length ? foundSkills.slice(0, 3) : ["Independent project"],
    link: projectNotes.match(/https?:\/\/[^\s]+/)?.[0],
  } : null;

  return safeProfile({
    ...current,
    name: nameLine || current.name,
    school: schoolLine || current.school,
    headline: hasIndustrialML ? "Applied AI engineer building reliable systems from industrial data" : current.headline,
    bio: hasIndustrialML ? "Computer Science and Engineering student specializing in Data Science, with hands-on industrial machine learning experience. I enjoy turning real-world data into useful, dependable software." : current.bio,
    skills: foundSkills.length >= 3 ? foundSkills.slice(0, 10) : current.skills,
    interests: hasIndustrialML ? ["Applied AI", "Industrial ML", "Agentic systems"] : current.interests,
    projects: extraProject ? [extraProject, ...current.projects].slice(0, 6) : current.projects,
    links: { ...current.links, ...(github ? { github } : {}), ...(linkedin ? { linkedin } : {}), ...(email ? { email } : {}) },
  });
}

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const fileValue = form.get("resume");
    const file = fileValue instanceof File ? fileValue : null;
    const projectNotes = String(form.get("projects") || "");
    const current = JSON.parse(String(form.get("currentProfile") || "{}")) as Student;
    const resumeText = await extractText(file);
    const aiResult = await generateWithAI(resumeText, projectNotes, current, request);
    const profile = aiResult.profile || generateLocally(resumeText, projectNotes, current);
    return NextResponse.json(profile, { headers: { "X-Buildemics-Generator": aiResult.engine } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to generate profile" }, { status: 400 });
  }
}
