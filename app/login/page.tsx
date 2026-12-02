"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Header";
import { ArrowIcon, CheckIcon, LockIcon, SparkIcon } from "@/components/Icons";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("yash.bhardwaj@example.com");
  const [loading, setLoading] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    localStorage.setItem("buildemics-session", JSON.stringify({ email, signedInAt: new Date().toISOString() }));
    window.setTimeout(() => router.push("/profile"), 450);
  }

  return (
    <main className="auth-page">
      <div className="auth-brand-panel">
        <Logo />
        <div className="auth-message">
          <span className="auth-spark"><SparkIcon /></span>
          <p className="kicker light">Your research identity</p>
          <h1>Make your work<br/><em>discoverable.</em></h1>
          <p>Create one thoughtful profile for the questions you ask, the work you build and the skills you bring.</p>
          <ul><li><CheckIcon /> AI-assisted profile creation</li><li><CheckIcon /> You review every detail</li><li><CheckIcon /> Nothing is public without consent</li></ul>
        </div>
        <p className="auth-foot">A safe, student-first network by Buildemics.</p>
      </div>
      <div className="auth-form-panel">
        <form className="auth-form" onSubmit={submit}>
          <p className="kicker">Welcome to Buildemics</p>
          <h2>Continue to your profile.</h2>
          <p className="form-intro">Use any email to access the assignment demo.</p>
          <label>Email address<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label>
          <button className="button button-wide" disabled={loading}>{loading ? "Opening your profile…" : <>Continue with email <ArrowIcon /></>}</button>
          <div className="form-divider"><span>or</span></div>
          <button type="button" className="google-button" onClick={() => { setEmail("student@buildemics.com"); localStorage.setItem("buildemics-session", JSON.stringify({ email: "student@buildemics.com" })); router.push("/profile"); }}><b>G</b> Continue with Google <span>→</span></button>
          <p className="auth-privacy"><LockIcon /> Demo authentication stores the session only in this browser.</p>
        </form>
      </div>
    </main>
  );
}
