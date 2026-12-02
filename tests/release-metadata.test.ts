import { describe, expect, it } from "vitest";

import robots from "../src/app/robots";
import sitemap from "../src/app/sitemap";
import { siteConfig } from "../src/lib/site";

describe("production discovery metadata", () => {
  it("uses a valid absolute public site URL", () => {
    expect(() => new URL(siteConfig.url)).not.toThrow();
  });

  it("publishes the sitemap from robots.txt", () => {
    expect(robots().sitemap).toBe(`${siteConfig.url}/sitemap.xml`);
  });

  it("lists public routes with absolute production URLs", () => {
    const entries = sitemap();

    expect(entries.length).toBeGreaterThan(5);
    expect(entries.every(({ url }) => url.startsWith(siteConfig.url))).toBe(
      true,
    );
    expect(entries.some(({ url }) => url.endsWith("/mercadito"))).toBe(true);
  });
});
