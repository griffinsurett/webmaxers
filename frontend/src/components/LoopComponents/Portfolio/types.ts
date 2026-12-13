// src/components/LoopComponents/Portfolio/types.ts
// Shared types for the portfolio screen (ported from the old site's carousel).

/** Responsive image sources for one slide, prepared at build time. */
export interface PortfolioMediaEntry {
  src: string;
  srcSet?: string;
  sizes?: string;
  width?: number;
  height?: number;
  alt?: string;
  sources?: { type?: string; srcSet: string; sizes?: string }[];
}

/** The project fields a slide reads. */
export interface PortfolioItemData {
  id?: string | number;
  title?: string;
  featuredVideo?: string;
}
