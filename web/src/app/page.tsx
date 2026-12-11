import Link from "next/link";

type Props = {
  searchParams: Promise<{ status?: string }>;
};

export const instant = false;

export default async function Home({ searchParams }: Props) {
  const { status } = await searchParams;
  return (
    <div className="stack">
      {status === "email-confirmed" && (
        <p className="alert success" role="status">
          Email confirmed. Your account is ready.
        </p>
      )}
      <section className="hero">
        <div>
          <div className="eyebrow">GameWiseMatch · research with receipts</div>
          <h1>Find the right story for your game.</h1>
          <p className="lede">
            Turn public signals into a strategy your team can inspect, refine,
            and approve before anything goes out.
          </p>
          <div className="actions">
            <Link className="button" href="/sign-up">Create a strategy</Link>
            <Link className="button secondary" href="/games">Explore game catalog</Link>
          </div>
        </div>
        <aside className="hero-card">
          <span className="badge fixture">Synthetic fixture · not live</span>
          <h2 style={{ marginTop: 16 }}>One human decision stays in charge.</h2>
          <p>
            Intake → Research → Persona → Strategy → Writer → Critic. Review
            sources, limitations, and revisions. Only a person can approve
            content for export.
          </p>
        </aside>
      </section>

      <section className="grid three" aria-label="Product areas">
        <article className="card">
          <div className="eyebrow">01 · Discover</div>
          <h2>Filter 48 fictional games</h2>
          <p>
            Combine game types, platforms, modes, accessibility features, and
            catalog details with editable filters.
          </p>
          <Link href="/games">Open catalog filters →</Link>
        </article>
        <article className="card">
          <div className="eyebrow">02 · Understand</div>
          <h2>Review player feedback</h2>
          <p>
            Classify comments, questions, suggestions, complaints, and critics.
            Low-confidence records wait for a person.
          </p>
          <Link href="/feedback">Open feedback dashboard →</Link>
        </article>
        <article className="card">
          <div className="eyebrow">03 · Account</div>
          <h2>Verify before signing in</h2>
          <p>
            Email confirmation and password recovery use environment-aware
            Supabase redirects.
          </p>
          <Link href="/sign-up">Create account →</Link>
        </article>
      </section>

      <section className="card soft">
        <h2>Where this data comes from</h2>
        <p>
          This build uses synthetic catalog and feedback fixtures to exercise
          filters and evaluation. Live API connectors are not configured here.
          Every fixture is labeled; no sample record is presented as current
          public research.
        </p>
      </section>
    </div>
  );
}
