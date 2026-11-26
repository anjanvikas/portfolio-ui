// Shared by the page contrast audit and the Lighthouse runner: resolves the
// dynamic routes (first project, "heaviest" blog post = most code + Mermaid +
// callouts) from the Go API. Overrides: AUDIT_PROJECT_SLUG, AUDIT_POST_SLUG.
const API = process.env.AUDIT_API_URL ?? "http://localhost:8081";

async function json(path) {
  const res = await fetch(`${API}${path}`);
  if (!res.ok) throw new Error(`${path} -> ${res.status}`);
  return res.json();
}

function weight(body = "") {
  const fences = (body.match(/^```/gm) ?? []).length / 2;
  const mermaid = (body.match(/^```mermaid/gm) ?? []).length;
  const callouts = (body.match(/^> \[!/gm) ?? []).length;
  return fences + mermaid * 5 + callouts * 2 + body.length / 5000;
}

export async function resolveTargets() {
  let project = process.env.AUDIT_PROJECT_SLUG;
  let post = process.env.AUDIT_POST_SLUG;
  if (!project) {
    const list = await json("/api/v1/projects?limit=24");
    project = (list.items ?? list)[0]?.slug;
  }
  if (!post) {
    const list = await json("/api/v1/posts?limit=50");
    const cards = list.items ?? list;
    const scored = [];
    for (const c of cards) {
      const d = await json(`/api/v1/posts/${encodeURIComponent(c.slug)}`);
      scored.push({ slug: c.slug, w: weight(d.body) });
    }
    scored.sort((a, b) => b.w - a.w);
    post = scored[0]?.slug;
  }
  return { project, post };
}
