import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { LiveSearch } from "@/app/live-search";

describe("LiveSearch", () => {
  it("renders a labeled search form without making an automatic request", () => {
    const request = vi.fn();
    vi.stubGlobal("fetch", request);

    const html = renderToStaticMarkup(<LiveSearch />);

    expect(html).toContain("Search live trademarks");
    expect(html).toContain('name="query"');
    expect(html).toContain('name="page"');
    expect(html).toContain('type="submit"');
    expect(request).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});
