const covers = {
  left: "https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg",
  main: "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg",
  right: "https://covers.openlibrary.org/b/isbn/9780553418026-L.jpg",
};

export default function HomePage() {
  return (
    <>
      <header className="site-header">
        <a className="wordmark" href="/" aria-label="BookMatch AI home">
          <span className="wordmark-mark" aria-hidden="true">b</span>
          <span>BookMatch <span style={{ color: "var(--gold-deep)" }}>AI</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="/discover">Discover</a>
          <a href="/recommendations">AI recommendations</a>
          <a href="/library">My library</a>
          <a className="nav-login" href="/login">Sign in</a>
        </nav>
      </header>

      <main className="home-main">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">A more personal kind of reading list</p>
            <h1 id="hero-title">The right book finds <em>its way</em> to you.</h1>
            <p className="hero-description">
              Tell us what stays with you: a feeling, a favorite, a late-night rabbit hole. We’ll help you find what to read next.
            </p>
            <div className="hero-actions">
              <a className="primary-link" href="/recommendations">Find my next read <span aria-hidden="true">→</span></a>
              <a className="text-link" href="/agents">Meet the reading guide</a>
            </div>
          </div>

          <div className="book-scene" aria-label="A selection of books to discover">
            <div className="cover cover-left" style={{ backgroundImage: `url(${covers.left})` }} role="img" aria-label="Sapiens book cover" />
            <div className="cover cover-main" style={{ backgroundImage: `url(${covers.main})` }} role="img" aria-label="Atomic Habits book cover" />
            <div className="cover cover-right" style={{ backgroundImage: `url(${covers.right})` }} role="img" aria-label="The Martian book cover" />
            <div className="scene-note"><strong>Not just another list</strong>Matched to your kind of curious</div>
          </div>
        </section>

        <section className="intro-band" aria-label="How BookMatch works">
          <p><strong>Good recommendations start with you.</strong> BookMatch gets to know your taste, then brings real books and thoughtful suggestions together in one place.</p>
          <div className="signal"><span className="signal-mark" aria-hidden="true" /> Your next chapter starts here</div>
        </section>
      </main>
    </>
  );
}