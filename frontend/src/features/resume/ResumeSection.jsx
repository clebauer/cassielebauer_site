import SourceLink from "components/ui/SourceLink";
import RichText from "features/resume/RichText";
import "components/ui/FactList.css";
import "./ResumeSection.css";

function Bullets({ items }) {
  return (
    <ul className="facts">
      {items.map((item, i) => {
        const { label, text, links = [] } = typeof item === "string" ? { text: item } : item;
        return (
          <li key={label ?? text} style={{ "--bullet-color": `var(--color-${(i % 6) + 1})` }}>
            {label && <strong>{label}: </strong>}
            <RichText text={text} />
            {links.map((l) => (
              <SourceLink key={l.href} label={l.label} href={l.href} accent={(i % 6) + 1} />
            ))}
          </li>
        );
      })}
    </ul>
  );
}

function Entry({ name, role, dates, bullets }) {
  return (
    <article className="resume-entry">
      <h3 className="entry-name">{name}</h3>
      {dates && <p className="entry-dates">{dates}</p>}
      {role && <p className="entry-role"><RichText text={role} muted /></p>}
      {bullets && <Bullets items={bullets} />}
    </article>
  );
}

// id: what the section nav jumps to. blurb: an optional one-liner under the title.
export default function ResumeSection({ id, title, blurb, items, entries }) {
  return (
    <section className="resume-section" id={id}>
      <h2 className="resume-section-title">{title}</h2>
      <div>
        {blurb && <p className="resume-section-blurb">{blurb}</p>}
        {entries
          ? entries.map((entry) => <Entry key={entry.name} {...entry} />)
          : <Bullets items={items} />}
      </div>
    </section>
  );
}