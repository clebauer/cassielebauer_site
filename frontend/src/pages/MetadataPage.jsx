import Page from "components/ui/Page";
import SkillTable from "features/metadata/SkillTable";
import CubeTable from "features/metadata/CubeTable";
import data from "features/metadata/metadata.json";
import "features/metadata/Metadata.css";

const COLORS = ["var(--color-1)", "var(--color-2)", "var(--color-3)", "var(--color-4)", "var(--color-5)", "var(--color-6)"];

const sections = [
  ...data.groups.map((g) => ({ id: g.id, title: g.title })),
  { id: data.cubes.id, title: data.cubes.title },
];

// jump to a card and move focus there, so keyboard and screen reader users land in the right spot
function jump(e, id) {
  e.preventDefault();
  const el = document.getElementById(id);
  if (!el) return;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  el.focus({ preventScroll: true });
}

export default function MetadataPage() {
  return (
    <Page title="me-tadata">
      <p className="md-intro">
        a skill sheet: what i do, and how well. {data.note}
        <span className="md-updated"> last updated {data.updated}.</span>
      </p>

      <nav className="md-jump" aria-label="jump to a section">
        {sections.map((s, i) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            onClick={(e) => jump(e, s.id)}
            style={{ "--md-color": COLORS[i % COLORS.length] }}
          >
            {s.title}
          </a>
        ))}
      </nav>

      <div className="md-grid">
        {data.groups.map((g, i) => (
          <SkillTable key={g.id} {...g} color={COLORS[i % COLORS.length]} />
        ))}
        <CubeTable {...data.cubes} color={COLORS[data.groups.length % COLORS.length]} />
      </div>
    </Page>
  );
}