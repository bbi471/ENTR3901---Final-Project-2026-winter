const agents = [
  {
    number: "01",
    name: "Reader Profile Agent",
    role: "Understands the reader",
    detail: "Turns natural-language preferences into genres, themes, language, rating, and page constraints.",
  },
  {
    number: "02",
    name: "Book Research Agent",
    role: "Finds real candidates",
    detail: "Queries Google Books with focused, expanded, and broad search modes while recording failed searches.",
  },
  {
    number: "03",
    name: "Book Analysis Agent",
    role: "Ranks the candidates",
    detail: "Scores content similarity, genre fit, ratings, and reading constraints using transparent weights.",
  },
  {
    number: "04",
    name: "Recommendation Agent",
    role: "Explains the matches",
    detail: "Returns evidence-grounded explanations and verifies every claimed preference against Google Books data.",
  },
];

export default function AgentsPage() {
  return (
    <main className="home-main agent-page">
      <section className="agent-heading">
        <p className="eyebrow">How BookMatch thinks</p>
        <h1>Four agents. One thoughtful reading list.</h1>
        <p>
          BookMatch uses a conditional workflow, not a single chatbot. Every step is visible,
          every recommendation uses real book data, and every explanation is checked against that data.
        </p>
      </section>

      <section className="agent-grid" aria-label="BookMatch AI agents">
        {agents.map((agent) => (
          <article className="agent-card" key={agent.number}>
            <span className="agent-number">{agent.number}</span>
            <p className="agent-role">{agent.role}</p>
            <h2>{agent.name}</h2>
            <p>{agent.detail}</p>
          </article>
        ))}
      </section>

      <section className="workflow-branches" aria-labelledby="branch-title">
        <p className="eyebrow">Conditional orchestration</p>
        <h2 id="branch-title">The workflow adapts instead of stopping early</h2>
        <div className="branch-grid">
          <article>
            <strong>Candidate availability</strong>
            <p>Retry with expanded search terms when fewer than five suitable books are found.</p>
          </article>
          <article>
            <strong>Score threshold</strong>
            <p>Relax page and rating constraints if fewer than three books reach the 0.65 quality threshold.</p>
          </article>
        </div>
      </section>

      <section className="agent-data-note">
        <strong>External data source</strong>
        <p>Google Books supplies titles, authors, descriptions, categories, ratings, page counts, and cover images.</p>
      </section>

      <div className="agent-actions">
        <a className="primary-link" href="/recommendations">Try the workflow <span aria-hidden="true">→</span></a>
        <a className="text-link" href="/">Return home</a>
      </div>
    </main>
  );
}