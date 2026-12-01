import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";

const useInViewMock = vi.fn();

vi.mock("react-intersection-observer", () => ({
  useInView: (options: unknown) => useInViewMock(options),
}));

import Noticias, {
  buildExternalItems,
  buildInternalItems,
  formatExternalDate,
  getExternalTimestamp,
  getSourceFromUrl,
} from "./noticias";
import {
  noticiasExternas,
  noticiasInternasOrdenadas,
  parseDataPublicacao,
  todasAsNoticias,
} from "@/components/data/noticias";

describe("Página de Notícias", () => {
  beforeEach(() => {
    useInViewMock.mockReset();
    useInViewMock.mockReturnValue({ ref: vi.fn(), inView: true });
  });

  it("does not wrap the main news section in an opacity-0 container (mobile tall-section regression)", () => {
    useInViewMock.mockReturnValue({ ref: vi.fn(), inView: false });

    const html = renderToStaticMarkup(
      <StaticRouter location="/noticias">
        <Noticias />
      </StaticRouter>,
    );

    expect(html).toContain("<section class=\"z-20\">");
    expect(html).not.toMatch(/opacity-0[^>]*>\s*<section class="z-20">/);
    expect(html).toContain("Notícias");
  });

  it("caps card animation delay at 200ms so lower cards on mobile do not stall", () => {
    const html = renderToStaticMarkup(
      <StaticRouter location="/noticias">
        <Noticias />
      </StaticRouter>,
    );

    const delays = [...html.matchAll(/transition-delay:(\d+)ms/g)].map((match) =>
      Number(match[1]),
    );

    expect(delays.length).toBeGreaterThan(0);
    for (const delay of delays) {
      expect(delay).toBeLessThanOrEqual(200);
    }
  });

  it("renders all internal and external news cards with proper links and labels", () => {
    const html = renderToStaticMarkup(
      <StaticRouter location="/noticias">
        <Noticias />
      </StaticRouter>,
    );

    for (const noticia of noticiasInternasOrdenadas) {
      expect(html).toContain(`/noticias/${noticia.slug}`);
    }

    for (const externa of noticiasExternas) {
      expect(html).toContain(externa.titulo);
    }

    expect(html).toContain("Leia mais");
    expect(html).toContain("Ler na fonte");
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it("has unique ids and slugs across all internal news articles", () => {
    const ids = todasAsNoticias.map((noticia) => noticia.id);
    const slugs = todasAsNoticias.map((noticia) => noticia.slug);

    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(slugs).size).toBe(slugs.length);

    for (const noticia of todasAsNoticias) {
      expect(noticia.titulo.trim().length).toBeGreaterThan(0);
      expect(noticia.imagemDestaque.trim().length).toBeGreaterThan(0);
      expect(parseDataPublicacao(noticia.dataPublicacao)).toBeGreaterThan(0);
    }
  });

  it("handles external date, timestamp, and URL source edge cases safely", () => {
    expect(formatExternalDate(undefined)).toBe("");
    expect(formatExternalDate("")).toBe("");
    expect(formatExternalDate("data-invalida")).toBe("");
    expect(formatExternalDate("2026-05-15T12:00:00.000Z")).toContain("2026");

    expect(getExternalTimestamp(undefined)).toBe(0);
    expect(getExternalTimestamp("data-invalida")).toBe(0);
    expect(getExternalTimestamp("2026-05-15T12:00:00.000Z")).toBeGreaterThan(0);

    expect(getSourceFromUrl("https://www.rcn67.com.br/noticia")).toBe("rcn67.com.br");
    expect(getSourceFromUrl("url-invalida")).toBe("Fonte externa");
  });

  it("builds internal and external items with metadata and fallback images", () => {
    const internalItems = buildInternalItems();
    expect(internalItems.length).toBe(noticiasInternasOrdenadas.length);

    const sampleExternal = noticiasExternas.find((item) => item.imagem === "") ?? noticiasExternas[0];
    const withoutMetadata = buildExternalItems([]);
    const fallbackItem = withoutMetadata.find((item) => item.id === sampleExternal.url);
    expect(fallbackItem).toBeDefined();
    expect(fallbackItem?.image).toBeTruthy();

    const withMetadata = buildExternalItems([
      {
        url: sampleExternal.url,
        title: "Título remoto",
        image: "https://example.com/capa.jpg",
        source: "Portal Exemplo",
        publishedAt: "2026-06-10T10:00:00.000Z",
      },
    ]);
    const enriched = withMetadata.find((item) => item.id === sampleExternal.url);
    expect(enriched?.type).toBe("external");
    if (enriched?.type === "external") {
      expect(enriched.source).toBe("Portal Exemplo");
      expect(enriched.timestamp).toBeGreaterThan(0);
      expect(enriched.date).toContain("2026");
      if (!sampleExternal.imagem) {
        expect(enriched.image).toBe("https://example.com/capa.jpg");
      }
    }
  });
});
