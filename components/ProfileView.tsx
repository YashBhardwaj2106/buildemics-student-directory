"use client";

import { useEffect, useState } from "react";
import type { Student } from "@/lib/types";
import { LinkIcon, ShareIcon, StarIcon } from "@/components/Icons";

const STORAGE_KEY = "buildemics-profile";

export function ProfileView({ initialStudent }: { initialStudent: Student }) {
  const [student, setStudent] = useState(initialStudent);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      const local = JSON.parse(saved) as Student & { consent?: boolean };
      if (local.slug === initialStudent.slug && local.consent) setStudent(local);
    } catch {
      // Keep server-rendered data if a local draft is invalid.
    }
  }, [initialStudent.slug]);

  async function shareProfile() {
    const data = { title: `${student.name} · Buildemics`, text: student.headline, url: window.location.href };
    if (navigator.share) await navigator.share(data);
    else {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <main className="profile-main">
      <section className="profile-hero">
        <div className="profile-glow" />
        <div className="shell profile-hero-grid">
          <div className={`profile-avatar avatar-${student.name.length % 5}`} aria-hidden="true">{student.initials}</div>
          <div className="profile-intro">
            <div className="profile-badges">
              {student.featured && <span className="researcher-badge"><StarIcon /> Buildemics Researcher</span>}
              {student.available && <span className="available-dot"><i /> Open to collaborate</span>}
            </div>
            <p className="eyebrow">{student.grade} · {student.location}</p>
            <h1>{student.name}</h1>
            <p className="profile-headline">{student.headline}</p>
            {!student.privateFields?.includes("school") && <p className="profile-school">{student.school}</p>}
          </div>
          <button className="share-button" onClick={shareProfile}><ShareIcon /> {copied ? "Link copied" : "Share profile"}</button>
        </div>
      </section>

      <section className="shell profile-body">
        <div className="profile-content">
          <section className="profile-section">
            <p className="kicker">About</p>
            <h2>A little about me.</h2>
            <p className="large-copy">{student.bio}</p>
          </section>

          <section className="profile-section">
            <div className="section-title-row"><div><p className="kicker">Selected work</p><h2>Projects and research.</h2></div><span>{student.projects.length.toString().padStart(2, "0")}</span></div>
            <div className="project-list">
              {student.projects.map((project, index) => (
                <article className="project-card" key={`${project.title}-${index}`}>
                  <div className="project-number">{(index + 1).toString().padStart(2, "0")}</div>
                  <div><h3>{project.title}</h3><p>{project.description}</p><div className="tag-list">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div></div>
                  {project.link && <a href={project.link} target="_blank" rel="noreferrer" aria-label={`Open ${project.title}`}><LinkIcon /></a>}
                </article>
              ))}
            </div>
          </section>
        </div>

        <aside className="profile-sidebar">
          <section><p className="kicker">Skills</p><div className="skill-cloud">{student.skills.map((skill) => <span key={skill}>{skill}</span>)}</div></section>
          <section><p className="kicker">Curious about</p><ul>{student.interests.map((interest) => <li key={interest}>{interest}</li>)}</ul></section>
          {(student.links.github || student.links.linkedin || student.links.portfolio || student.links.email) && (
            <section><p className="kicker">Elsewhere</p><div className="profile-links">
              {Object.entries(student.links).filter(([, value]) => Boolean(value)).map(([key, value]) => <a key={key} href={key === "email" ? `mailto:${value}` : value} target={key === "email" ? undefined : "_blank"} rel="noreferrer"><span>{key}</span><span>↗</span></a>)}
            </div></section>
          )}
          <div className="consent-note"><span>✓</span><p><strong>Published with consent</strong><br/>This student chose to make this profile public.</p></div>
        </aside>
      </section>
    </main>
  );
}
