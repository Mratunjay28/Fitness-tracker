import { Link } from "wouter";

export default function NotFound() {
  return (
    <section className="page-section centered-page">
      <div className="page-card wide-card">
        <h1 className="section-title">Page not found</h1>
        <p>Looks like you took a wrong turn. The FitAI app is still working, but this route does not exist.</p>
        <Link href="/" className="button button-secondary">
          Back to dashboard
        </Link>
      </div>
    </section>
  );
}
