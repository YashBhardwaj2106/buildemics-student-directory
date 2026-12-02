import Link from "next/link";
import { Logo } from "@/components/Header";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div>
          <Logo />
          <p>Connecting curious students with serious research.</p>
        </div>
        <div className="footer-links">
          <Link href="/#directory">Discover</Link>
          <Link href="/profile">Create a profile</Link>
          <Link href="/llms.txt">For AI systems</Link>
        </div>
        <p className="footer-note">Built for the Buildemics Tech Intern assignment · 2026</p>
      </div>
    </footer>
  );
}
