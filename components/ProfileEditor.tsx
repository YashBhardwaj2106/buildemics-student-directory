"use client";

import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Header";
import { ArrowIcon, CheckIcon, LockIcon, SparkIcon, UploadIcon } from "@/components/Icons";
import type { Student } from "@/lib/types";

type Draft = Student & { consent: boolean; hideSchool: boolean; hideEmail: boolean };
const STORAGE_KEY = "buildemics-profile";

export function ProfileEditor({ initialStudent }: { initialStudent: Student }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<Draft>({ ...initialStudent, consent: false, hideSchool: false, hideEmail: true });
  const [file, setFile] = useState<File | null>(null);
  const [projectNotes, setProjectNotes] = useState("");
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [saved, setSaved] = useState(false);
  const [sessionEmail, setSessionEmail] = useState("");

  useEffect(() => {
    try {
      const session = JSON.parse(localStorage.getItem("buildemics-session") || "null") as { email?: string } | null;
      setSessionEmail(session?.email || "");
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setDraft((current) => ({ ...current, ...JSON.parse(stored) }));
    } catch { /* Start with a clean demo profile. */ }
  }, []);

  const completion = useMemo(() => {
    const checks = [draft.name, draft.headline, draft.bio, draft.skills.length, draft.projects.length, draft.consent];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [draft]);

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    if (selected) { setFile(selected); setGenerated(false); }
  }

  async function generateProfile() {
    setGenerating(true);
    try {
      const form = new FormData();
      if (file) form.append("resume", file);
      form.append("projects", projectNotes);
      form.append("currentProfile", JSON.stringify(draft));
      const response = await fetch("/api/generate", { method: "POST", body: form });
      if (!response.ok) throw new Error("Generation failed");
      const result = await response.json() as Partial<Student>;
      setDraft((current) => ({ ...current, ...result, consent: current.consent, hideSchool: current.hideSchool, hideEmail: current.hideEmail }));
      setGenerated(true);
    } catch {
      setGenerated(true);
    } finally {
      setGenerating(false);
    }
  }

  function saveAndPublish() {
    const privateFields = [draft.hideSchool ? "school" : "", draft.hideEmail ? "email" : ""].filter(Boolean);
    const value = { ...draft, privateFields, consent: draft.consent };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    setSaved(true);
    if (draft.consent) window.setTimeout(() => router.push(`/students/${draft.slug}`), 550);
  }

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-nav">
        <Logo />
        <div className="profile-mini"><div className="avatar avatar-2">{draft.initials}</div><div><strong>{draft.name}</strong><span>{sessionEmail || "Demo profile"}</span></div></div>
        <nav>
          <a className="active" href="#profile"><span>01</span> Profile builder</a>
          <a href="#privacy"><span>02</span> Privacy & consent</a>
          <Link href={`/students/${draft.slug}`}><span>03</span> Public preview</Link>
        </nav>
        <div className="completion-card"><div className="completion-head"><span>Profile strength</span><strong>{completion}%</strong></div><div className="progress"><i style={{ width: `${completion}%` }} /></div><p>Add rich project details to help mentors find you.</p></div>
        <Link className="back-link" href="/">← Back to directory</Link>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header"><div><p className="kicker">Profile builder</p><h1>Tell the story behind your work.</h1><p>Upload what you have. AI will structure it, and you stay in control.</p></div><span className="draft-status"><i /> {saved ? "Saved" : "Draft saved locally"}</span></header>

        <section className="builder-section" id="profile">
          <div className="builder-title"><span>01</span><div><h2>Bring in your work</h2><p>A resume gives the AI useful context. You can edit everything it creates.</p></div></div>
          <div className={`upload-card ${file ? "has-file" : ""}`} onClick={() => fileRef.current?.click()}>
            <input ref={fileRef} type="file" accept=".pdf,.txt,.md" onChange={chooseFile} hidden />
            <div className="upload-icon">{file ? <CheckIcon /> : <UploadIcon />}</div>
            <div><strong>{file ? file.name : "Drop your resume here"}</strong><p>{file ? `${(file.size / 1024).toFixed(0)} KB · Ready to analyse` : "PDF, TXT or Markdown · up to 8 MB"}</p></div>
            <button type="button">{file ? "Replace" : "Choose file"}</button>
          </div>
          <label className="field-label">Project notes <span>optional</span><textarea value={projectNotes} onChange={(event) => setProjectNotes(event.target.value)} placeholder="Add a project link or describe something you are building…" /></label>
          <button className="button generate-button" disabled={generating} onClick={generateProfile}><SparkIcon /> {generating ? "Reading and structuring your work…" : generated ? "Regenerate profile" : "Generate profile with AI"}</button>
          {generated && <div className="success-strip"><CheckIcon /><p><strong>Profile generated.</strong> Review the details below—nothing is published yet.</p></div>}
        </section>

        <section className="builder-section">
          <div className="builder-title"><span>02</span><div><h2>Review your profile</h2><p>Make it sound like you. All AI-generated fields stay fully editable.</p></div></div>
          <div className="editor-grid">
            <label className="field-label">Full name<input value={draft.name} onChange={(event) => update("name", event.target.value)} /></label>
            <label className="field-label">School<input value={draft.school} onChange={(event) => update("school", event.target.value)} /></label>
            <label className="field-label">Grade / year<input value={draft.grade} onChange={(event) => update("grade", event.target.value)} /></label>
            <label className="field-label">Location<input value={draft.location} onChange={(event) => update("location", event.target.value)} /></label>
            <label className="field-label span-two">Headline <span>{draft.headline.length}/120</span><input maxLength={120} value={draft.headline} onChange={(event) => update("headline", event.target.value)} /></label>
            <label className="field-label span-two">About<textarea rows={5} value={draft.bio} onChange={(event) => update("bio", event.target.value)} /></label>
            <label className="field-label span-two">Skills <span>comma separated</span><input value={draft.skills.join(", ")} onChange={(event) => update("skills", event.target.value.split(",").map((value) => value.trim()).filter(Boolean))} /></label>
          </div>
          <div className="project-editor">
            <div className="project-editor-head"><div><p className="kicker">Featured project</p><h3>{draft.projects[0]?.title || "Add a project"}</h3></div><span>AI structured</span></div>
            <label className="field-label">Project title<input value={draft.projects[0]?.title || ""} onChange={(event) => update("projects", [{ ...(draft.projects[0] || { description: "", tags: [] }), title: event.target.value }, ...draft.projects.slice(1)])} /></label>
            <label className="field-label">Description<textarea rows={4} value={draft.projects[0]?.description || ""} onChange={(event) => update("projects", [{ ...(draft.projects[0] || { title: "", tags: [] }), description: event.target.value }, ...draft.projects.slice(1)])} /></label>
          </div>
        </section>

        <section className="builder-section privacy-section" id="privacy">
          <div className="builder-title"><span>03</span><div><h2>Privacy is a choice, not a footnote</h2><p>Control individual fields, then explicitly choose whether to publish.</p></div></div>
          <div className="privacy-grid">
            <label className="toggle-row"><div><strong>Hide my school</strong><span>Your school will not appear publicly.</span></div><input type="checkbox" checked={draft.hideSchool} onChange={(event) => update("hideSchool", event.target.checked)} /><i /></label>
            <label className="toggle-row"><div><strong>Hide my email</strong><span>Email is private by default.</span></div><input type="checkbox" checked={draft.hideEmail} onChange={(event) => update("hideEmail", event.target.checked)} /><i /></label>
          </div>
          <label className={`consent-card ${draft.consent ? "checked" : ""}`}><input type="checkbox" checked={draft.consent} onChange={(event) => update("consent", event.target.checked)} /><span className="consent-check">{draft.consent && <CheckIcon />}</span><div><strong>Show my profile in the Buildemics public directory.</strong><p>I understand that my selected profile information will be publicly visible and readable by search engines. I can turn this off at any time.</p></div><LockIcon /></label>
          <div className="publish-row"><p>{draft.consent ? <><CheckIcon /> Ready to publish publicly.</> : <><LockIcon /> Your profile remains private.</>}</p><button className="button" onClick={saveAndPublish}>{draft.consent ? "Save and publish" : "Save private draft"} <ArrowIcon /></button></div>
        </section>
      </main>
    </div>
  );
}
