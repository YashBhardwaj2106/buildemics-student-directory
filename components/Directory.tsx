"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Student } from "@/lib/types";
import { ArrowIcon, SearchIcon, SlidersIcon, StarIcon } from "@/components/Icons";

const STORAGE_KEY = "buildemics-profile";

function StudentCard({ student }: { student: Student }) {
  return (
    <article className={`student-card ${student.featured ? "is-featured" : ""}`}>
      <div className="card-topline">
        <div className={`avatar avatar-${student.name.length % 5}`} aria-hidden="true">{student.initials}</div>
        <div className="status-wrap">
          {student.featured && <span className="researcher-badge"><StarIcon /> Buildemics Researcher</span>}
          {student.available && <span className="available-dot"><i /> Open to collaborate</span>}
        </div>
      </div>
      <div className="card-copy">
        <p className="eyebrow">{student.grade} · {student.location}</p>
        <h3>{student.name}</h3>
        <p className="headline">{student.headline}</p>
        <p className="school">{student.school}</p>
      </div>
      <div className="tag-list" aria-label="Skills">
        {student.skills.slice(0, 4).map((skill) => <span key={skill}>{skill}</span>)}
      </div>
      <Link className="card-link" href={`/students/${student.slug}`} aria-label={`View ${student.name}'s profile`}>
        View profile <ArrowIcon />
      </Link>
    </article>
  );
}

export function Directory({ initialStudents }: { initialStudents: Student[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "researchers" | "available">("all");
  const [studentList, setStudentList] = useState(initialStudents);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      const localProfile = JSON.parse(saved) as Student & { consent?: boolean };
      if (!localProfile.consent) return;
      setStudentList((current) => [localProfile, ...current.filter((student) => student.slug !== localProfile.slug)]);
    } catch {
      // A malformed local draft should never break the public directory.
    }
  }, []);

  const visibleStudents = useMemo(() => {
    const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return studentList.filter((student) => {
      if (filter === "researchers" && !student.featured) return false;
      if (filter === "available" && !student.available) return false;
      if (!terms.length) return true;
      const haystack = [student.name, student.school, student.grade, student.location, student.headline, student.bio, ...student.skills, ...student.interests, ...student.projects.flatMap((project) => [project.title, project.description, ...project.tags])].join(" ").toLowerCase();
      return terms.every((term) => haystack.includes(term));
    }).sort((first, second) => Number(second.featured) - Number(first.featured));
  }, [filter, query, studentList]);

  return (
    <section className="directory-section" id="directory">
      <div className="shell">
        <div className="section-heading">
          <div>
            <p className="kicker">Student directory</p>
            <h2>Find curious minds.</h2>
            <p>Search by skill, research area, project or school.</p>
          </div>
          <span className="result-count">{visibleStudents.length} profiles</span>
        </div>

        <div className="directory-tools">
          <label className="search-box">
            <SearchIcon />
            <span className="sr-only">Search student profiles</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try ‘climate research’ or ‘computer vision’" />
            <kbd>⌘ K</kbd>
          </label>
          <div className="filters" aria-label="Directory filters">
            <SlidersIcon />
            {(["all", "researchers", "available"] as const).map((item) => (
              <button className={filter === item ? "active" : ""} key={item} onClick={() => setFilter(item)}>{item === "all" ? "All students" : item === "researchers" ? "Researchers" : "Available"}</button>
            ))}
          </div>
        </div>

        {visibleStudents.length ? (
          <div className="student-grid">
            {visibleStudents.map((student) => <StudentCard student={student} key={student.slug} />)}
          </div>
        ) : (
          <div className="empty-state">
            <span>✦</span><h3>No exact matches yet.</h3><p>Try a broader skill or clear the active filter.</p>
            <button className="text-button" onClick={() => { setQuery(""); setFilter("all"); }}>Show everyone</button>
          </div>
        )}
      </div>
    </section>
  );
}
