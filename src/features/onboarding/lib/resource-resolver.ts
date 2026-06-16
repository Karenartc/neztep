// Legacy fallback: infers a demo-resource slug from a URL pattern or keyword.
// Production code uses `content.resourceSlug` from Firestore (ExplorationItem.resourceSlug).
// This map is only exercised when neither `slug` nor a `/demo-resource/` URL is available.
const KEYWORD_SLUG_MAP: Array<[RegExp, string]> = [
  [/portal|acad[eé]mic[oa]/i, "portal-estudiante"],
  [/correo/i, "correo-institucional"],
  [/beca|beneficio/i, "becas-beneficios"],
  [/biblioteca/i, "biblioteca-digital"],
  [/bienestar/i, "bienestar-estudiantil"],
  [/certificado/i, "certificados"],
  [/reglamento/i, "reglamento-estudiantil"],
  [/ayuda[-\s]ti|soporte[-\s]ti|mesa.*ayuda|help.*desk/i, "mesa-ayuda-ti"],
  [/mapa.*campus|campus.*mapa/i, "mapa-campus"],
  [/salas?|edificio/i, "ubicacion-salas"],
  [/inducci[oó]n|induccion/i, "induccion"],
  [/campus/i, "servicios-campus"],
];

interface ResourceLike {
  slug?: string;
  url?: string;
}

export function resolveDemoResourceHref(resource: ResourceLike): string | null {
  if (resource.slug) {
    return `/demo-resource/${resource.slug}`;
  }

  const url = resource.url;
  if (!url) return null;

  if (url.startsWith("/demo-resource/")) {
    return url;
  }

  // Extract path segment if URL contains /demo-resource/
  if (url.includes("/demo-resource/")) {
    try {
      const pathname = new URL(url, "https://placeholder.invalid").pathname;
      const match = pathname.match(/\/demo-resource\/([^/?#]+)/);
      if (match?.[1]) return `/demo-resource/${match[1]}`;
    } catch {
      // fall through to keyword matching
    }
  }

  // Only attempt keyword mapping for relative paths or known internal-ish URLs
  // (never guess for arbitrary external domains to avoid broken links)
  if (url.startsWith("/") || url.includes("demo.neztep") || url.includes("neztep")) {
    for (const [pattern, slug] of KEYWORD_SLUG_MAP) {
      if (pattern.test(url)) {
        return `/demo-resource/${slug}`;
      }
    }
  }

  return null;
}
