/** Head tags for a portal page. */
export function pageMeta(title: string, description: string) {
  const full = `${title} · Cryptus Cyber Portal`;
  return [
    { title: full },
    { name: "description", content: description },
    { property: "og:title", content: full },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ];
}
