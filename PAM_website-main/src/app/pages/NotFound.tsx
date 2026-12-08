import { Link } from "react-router";
export function NotFound() {
  return (
    <section className="site-section">
      <div className="site-container">
        <p className="site-eyebrow">404 / Page not found</p>
        <h1>Let’s get you back on track.</h1>
        <p className="site-prose mt-6">
          This page may have moved, or the address may be incorrect.
        </p>
        <div className="flex flex-wrap gap-3 mt-8">
          <Link className="site-button" to="/">
            Back to Home
          </Link>
          <Link className="site-button site-button-secondary" to="/contact">
            Contact PAM
          </Link>
        </div>
      </div>
    </section>
  );
}
