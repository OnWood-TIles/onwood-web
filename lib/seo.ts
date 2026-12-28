// Shared SEO bits for page metadata.
//
// The site's default share card is the file-based app/opengraph-image.tsx (and
// app/twitter-image.tsx, which re-exports it). Next.js attaches a file-based image
// only to the segment the file lives in, and metadata is merged SHALLOWLY: a page
// that sets its own `openGraph` object replaces the root layout's openGraph whole,
// image included. So any page with its own `openGraph` and no image of its own
// must list the default card itself. See "Merging" > "Overwriting fields" in
// node_modules/next/dist/docs/01-app/03-api-reference/04-functions/generate-metadata.md,
// which recommends pulling the shared image out into a variable like this one.
//
// The relative URL resolves against `metadataBase` in app/layout.tsx. Keep the
// size, type and alt in step with the exports in app/opengraph-image.tsx (they are
// copied, not imported, so pages don't load that file's fonts).
export const DEFAULT_OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  type: "image/png",
  alt: "OnWood Tiles, the Sunshine Coast's home for all things tiles",
};

// For `openGraph: { ..., images: DEFAULT_OG_IMAGES }`. Twitter/X falls back to the
// Open Graph image when a page's own `twitter` object has no images.
export const DEFAULT_OG_IMAGES = [DEFAULT_OG_IMAGE];
