import Link from "next/link";
import { Directory } from "@/components/Directory";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ArrowIcon, SearchIcon, SparkIcon, StarIcon } from "@/components/Icons";
import { students } from "@/lib/students";

export default function Home() {
  const researcherCount = students.filter((student) => student.featured).length;

  return (
    <>
      <Header />
      <main>
        <section className="hero">
          <div className="hero-orb orb-one" />
          <div className="hero-orb orb-two" />
          <div className="shell hero-grid">
            <div className="hero-copy">
              <div className="announcement"><SparkIcon /> Built for students who ask better questions <span>→</span></div>
              <h1><span>Curious</span> <span>students.</span><br/><em>Serious work.</em></h1>
              <p>Meet young researchers and builders turning ambitious questions into projects that matter.</p>
              <div className="hero-actions">
                <a className="button" href="#directory"><SearchIcon /> Explore students</a>
                <Link className="button button-ghost" href="/profile">Create your profile <ArrowIcon /></Link>
              </div>
              <div className="trust-row">
                <div className="avatar-stack" aria-hidden="true"><span>AR</span><span>KM</span><span>SK</span><span>+7</span></div>
                <p><strong>From classrooms across India</strong><br/>Building in AI, climate, biology and more.</p>
              </div>
            </div>
            <div className="hero-visual" aria-label="Featured student profile preview">
              <div className="orbit orbit-a" /><div className="orbit orbit-b" />
              <div className="floating-note note-a"><span>01</span><p>Research<br/><strong>with purpose</strong></p></div>
              <div className="floating-note note-b"><span>↗</span><p>Ideas become<br/><strong>real projects</strong></p></div>
              <article className="spotlight-card">
                <div className="spotlight-head">
                  <div className="avatar avatar-2">AR</div>
                  <span className="researcher-badge"><StarIcon /> Buildemics Researcher</span>
                </div>
                <p className="eyebrow">Environmental science · Grade 12</p>
                <h2>Ananya Rao</h2>
                <p>Exploring low-cost air-quality sensing for healthier cities.</p>
                <div className="mini-project"><span>Current research</span><strong>StreetSense</strong><p>Portable PM2.5 sensors + an open neighbourhood dashboard.</p></div>
                <div className="tag-list"><span>Python</span><span>Arduino</span><span>Climate</span></div>
              </article>
            </div>
          </div>
          <div className="shell metric-bar">
            <div><strong>{students.length}</strong><span>student profiles</span></div>
            <div><strong>{researcherCount}</strong><span>Buildemics researchers</span></div>
            <div><strong>24+</strong><span>skills represented</span></div>
            <p><i /> Profiles are published only with student consent.</p>
          </div>
        </section>

        <Directory initialStudents={students} />

        <section className="how-it-works">
          <div className="shell how-grid">
            <div><p className="kicker">A better research identity</p><h2>More than a list<br/>of achievements.</h2></div>
            <div className="steps">
              <article><span>01</span><div><h3>Bring your work</h3><p>Upload a resume and add projects, links or short descriptions.</p></div></article>
              <article><span>02</span><div><h3>Shape your story</h3><p>AI turns the details into a structured profile you can review and edit.</p></div></article>
              <article><span>03</span><div><h3>Choose what’s public</h3><p>Your profile appears only after clear consent, with privacy controls that stay yours.</p></div></article>
            </div>
          </div>
        </section>

        <section className="cta-section">
          <div className="shell cta-panel">
            <div><p className="kicker light">Your work deserves to be found</p><h2>Start with what<br/>you have built.</h2></div>
            <div><p>Turn your resume and projects into a public research profile in minutes.</p><Link className="button button-light" href="/profile">Create your profile <ArrowIcon /></Link></div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
