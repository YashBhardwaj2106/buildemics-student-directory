import Link from "next/link";

export function Logo() {
  return (
    <Link className="logo" href="/" aria-label="Buildemics student network home">
      <span className="logo-mark" aria-hidden="true"><i /><i /><i /></span>
      <span>buildemics</span><b>.</b>
    </Link>
  );
}

export function Header() {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Logo />
        <nav aria-label="Primary navigation">
          <Link href="/#directory">Discover</Link>
          <Link href="/profile">My profile</Link>
          <Link className="button button-small" href="/login">Join the network <span aria-hidden="true">↗</span></Link>
        </nav>
      </div>
    </header>
  );
}
