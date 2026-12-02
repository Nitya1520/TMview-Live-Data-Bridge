"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";

import {
  createExclusiveSearchRunner,
  fetchLiveSearch,
  searchResultMessage,
} from "@/src/search-ui";
import type { SearchResponse } from "@/src/tmview";

export function LiveSearch() {
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<SearchResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const runExclusive = useRef(createExclusiveSearchRunner()).current;
  const summaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (data) summaryRef.current?.focus();
  }, [data]);

  async function runSearch(nextQuery: string, nextPage: number) {
    const normalizedQuery = nextQuery.trim();
    await runExclusive(async () => {
      setLoading(true);
      setError("");
      setData(null);

      try {
        const response = await fetchLiveSearch(normalizedQuery, nextPage);
        setData(response);
        setSubmittedQuery(normalizedQuery);
        setPage(response.page);
      } catch (searchError) {
        setError(
          searchError instanceof Error ? searchError.message : "Search failed",
        );
      } finally {
        setLoading(false);
      }
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runSearch(query, page);
  }

  function changePage(nextPage: number) {
    void runSearch(submittedQuery, nextPage);
  }

  const hasPreviousPage = Boolean(data && data.page > 1);
  const hasNextPage = Boolean(
    data &&
      data.count === 30 &&
      data.page < 10_000 &&
      data.page * 30 < data.total_results,
  );
  const statusMessage = loading
    ? "Fetching live TMview results through residential proxy egress…"
    : error || (data ? searchResultMessage(data) : "");

  return (
    <section
      id="live-search"
      className="live-search"
      aria-labelledby="live-search-title"
    >
      <div className="section-heading">
        <div>
          <p className="eyebrow">Residential proxy · Live data</p>
          <h2 id="live-search-title">Search live trademarks</h2>
        </div>
        <p>Nothing runs until you submit. Every result comes from TMview.</p>
      </div>

      <form className="search-form" onSubmit={submit}>
        <label className="query-field">
          Trademark name
          <input
            name="query"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            minLength={1}
            maxLength={200}
            placeholder="Try Nike, Adidas, or a company name"
            autoComplete="off"
            required
            disabled={loading}
          />
        </label>
        <label className="page-field">
          Page
          <input
            name="page"
            type="number"
            value={page}
            onChange={(event) =>
              setPage(
                Math.min(10_000, Math.max(1, Number(event.target.value))),
              )
            }
            min={1}
            max={10_000}
            required
            disabled={loading}
          />
        </label>
        <button type="submit" disabled={loading}>
          {loading ? "Searching…" : "Search trademarks"}
        </button>
      </form>

      <p className="search-status" role="status" aria-live="polite">
        {statusMessage}
      </p>

      {data && (
        <div className="search-results">
          <div
            ref={summaryRef}
            className="result-summary"
            tabIndex={-1}
          >
            <div className="result-query">
              Results for <strong>“{data.query}”</strong>
            </div>
            <div>
              <strong>{data.total_results.toLocaleString()}</strong>
              <span> total matches</span>
            </div>
            <div>
              Page {data.page} · {data.count} shown · Egress {data.egress_ip}
            </div>
            <time dateTime={data.fetched_live_at}>
              Live at {new Date(data.fetched_live_at).toLocaleString()}
            </time>
          </div>

          {data.results.length === 0 ? (
            <p className="empty-state">No trademarks matched this page.</p>
          ) : (
            <div className="result-grid">
              {data.results.map((result) => (
                <article className="result-card" key={result.st13}>
                  <div className="result-card-heading">
                    <div>
                      <p className="result-office">{result.office || "—"}</p>
                      <h3>{result.name || "Unnamed trademark"}</h3>
                    </div>
                    <span className="status-badge">
                      {result.status || "Unknown status"}
                    </span>
                  </div>

                  <dl>
                    <div>
                      <dt>Applicant</dt>
                      <dd>{result.applicant || "Not provided"}</dd>
                    </div>
                    <div>
                      <dt>Application</dt>
                      <dd>{result.application_number || "Not provided"}</dd>
                    </div>
                    <div>
                      <dt>Filed</dt>
                      <dd>
                        {result.application_date
                          ? result.application_date.slice(0, 10)
                          : "Not provided"}
                      </dd>
                    </div>
                    <div>
                      <dt>Nice classes</dt>
                      <dd>
                        {result.nice_classes.length
                          ? result.nice_classes.join(", ")
                          : "Not provided"}
                      </dd>
                    </div>
                  </dl>

                  <a
                    className="source-link"
                    href={result.source_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View TMview source <span aria-hidden="true">↗</span>
                  </a>
                </article>
              ))}
            </div>
          )}

          <nav className="pagination" aria-label="Search result pages">
            <button
              type="button"
              onClick={() => changePage(data.page - 1)}
              disabled={loading || !hasPreviousPage}
            >
              Previous page
            </button>
            <span>Page {data.page}</span>
            <button
              type="button"
              onClick={() => changePage(data.page + 1)}
              disabled={loading || !hasNextPage}
            >
              Next page
            </button>
          </nav>
        </div>
      )}
    </section>
  );
}
