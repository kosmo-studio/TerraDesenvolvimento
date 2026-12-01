import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const useInViewMock = vi.fn();

vi.mock("react-intersection-observer", () => ({
  useInView: (options: unknown) => useInViewMock(options),
}));

import AnimatedSection from "./AnimatedSection";

describe("AnimatedSection", () => {
  beforeEach(() => {
    useInViewMock.mockReset();
    useInViewMock.mockReturnValue({ ref: vi.fn(), inView: true });
  });

  it("uses threshold 0 and fallbackInView true by default so tall mobile sections never stay hidden", () => {
    renderToStaticMarkup(
      <AnimatedSection>
        <p>Conteúdo longo</p>
      </AnimatedSection>,
    );

    expect(useInViewMock).toHaveBeenCalledWith({
      triggerOnce: true,
      threshold: 0,
      fallbackInView: true,
    });
  });

  it("allows overriding threshold when explicitly passed", () => {
    renderToStaticMarkup(
      <AnimatedSection threshold={0.25}>
        <p>Conteúdo</p>
      </AnimatedSection>,
    );

    expect(useInViewMock).toHaveBeenCalledWith({
      triggerOnce: true,
      threshold: 0.25,
      fallbackInView: true,
    });
  });

  it("renders visible classes when inView is true", () => {
    useInViewMock.mockReturnValue({ ref: vi.fn(), inView: true });

    const html = renderToStaticMarkup(
      <AnimatedSection delay={100}>
        <span>Visível</span>
      </AnimatedSection>,
    );

    expect(html).toContain("opacity-100 translate-y-0");
    expect(html).toContain("transition-delay:100ms");
    expect(html).toContain("Visível");
  });

  it("renders initial hidden classes according to variant when inView is false", () => {
    useInViewMock.mockReturnValue({ ref: vi.fn(), inView: false });

    const slideUpHtml = renderToStaticMarkup(
      <AnimatedSection variant="slideUp">
        <span>Slide</span>
      </AnimatedSection>,
    );
    expect(slideUpHtml).toContain("opacity-0 translate-y-10");

    const fadeHtml = renderToStaticMarkup(
      <AnimatedSection variant="fade">
        <span>Fade</span>
      </AnimatedSection>,
    );
    expect(fadeHtml).toContain("opacity-0");
    expect(fadeHtml).not.toContain("translate-y-10");
  });
});
