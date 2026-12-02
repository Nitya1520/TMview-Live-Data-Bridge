import { LiveSearch } from "@/app/live-search";

const searchExample = `curl "https://tmview-live-data-bridge.onrender.com/search?q=nike&page=1"`;
const healthExample = `curl "https://tmview-live-data-bridge.onrender.com/health"`;

export default function Home() {
  return (
    <main>
      <header className="hero">
        <p className="eyebrow">Live integration · No cached trademark data</p>
        <h1>TMview Live Data Bridge</h1>
        <p className="intro">
          A small, read-only API that validates a trademark query, sends one live
          search to TMview through configured proxy egress, and returns a stable
          JSON contract.
        </p>
        <div className="actions">
          <a href="#live-search">Try a live search</a>
          <a className="secondary" href="/health">Check proxy egress</a>
        </div>
      </header>

      <LiveSearch />

      <section aria-labelledby="endpoints">
        <h2 id="endpoints">Endpoints</h2>
        <div className="grid">
          <article>
            <p className="method">GET</p>
            <h3>/search</h3>
            <p>
              Requires <code>q</code>; accepts an optional page from 1 to 10,000.
              Results are fetched live and are never stored.
            </p>
            <pre><code>{searchExample}</code></pre>
          </article>
          <article>
            <p className="method">GET</p>
            <h3>/health</h3>
            <p>
              Confirms the configured proxy path is usable and reports only its
              observed public exit IP.
            </p>
            <pre><code>{healthExample}</code></pre>
          </article>
        </div>
      </section>

      <section className="notice" aria-labelledby="behavior">
        <h2 id="behavior">Designed to fail safely</h2>
        <p>
          Missing or unhealthy proxy configuration stops outbound work. Requests
          have a bounded timeout, no application-level retries, and no
          direct-network fallback. A shared gate accepts at most 10 live calls
          per minute and one at a time. Proxy credentials never appear in API
          responses.
        </p>
      </section>

      <footer>
        <a href="https://github.com/Nitya1520/TMview-Live-Data-Bridge">
          View source and operational documentation on GitHub
        </a>
      </footer>
    </main>
  );
}
