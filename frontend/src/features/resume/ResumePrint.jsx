import { Fragment, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { resume, forView, contact, isView, VIEWS, DEFAULT_VIEW } from "features/resume/resume";
import ResumeIntro from "features/resume/ResumeIntro";
import RichText from "features/resume/RichText";
import "./ResumePrint.css";

// the clean, one-column resume. it's what scripts/make-resume-pdf.mjs prints to
// the pdfs, and you can print it yourself from the browser (cmd+p) at /resume/print?view=...
// real headings, lists, and links, no icons: easy for screen readers and ATS.

const asObject = (b) => (typeof b === "string" ? { text: b } : b);

function Lines({ list }) {
  return (
    <ul>
      {list.map((raw, i) => {
        const { label, text, links = [] } = asObject(raw);
        return (
          <li key={i}>
            {label && <strong>{label}: </strong>}
            <RichText text={text} />
            {links.map((l) => (
              <Fragment key={l.href}>
                {" "}
                <a href={l.href}>{l.label}</a>
              </Fragment>
            ))}
          </li>
        );
      })}
    </ul>
  );
}

export default function ResumePrint() {
  // /resume/print?view=frontend | backend | fullstack (default) | full
  const [params] = useSearchParams();
  const asked = params.get("view");
  const view = isView(asked) ? asked : DEFAULT_VIEW;
  const label = VIEWS.find((v) => v.id === view)?.label;

  useEffect(() => {
    // becomes the pdf's title
    document.title = `${contact.first} ${contact.last} · resume (${label})`;
  }, [label]);

  const sections = forView(resume, view);

  return (
    <div className="panel rp-root">
      <div className="page-content">
        <button type="button" className="rp-print no-print" onClick={() => window.print()}>
          print / save as pdf
        </button>

        <article className="rp">
          <header className="rp-head">
            <h1>
              <span className="rp-first">{contact.first}</span>{" "}
              <span className="rp-last">{contact.last}</span>
            </h1>
            <p className="rp-links">
              {contact.links.map((l, i) => (
                <Fragment key={l.label}>
                  {i > 0 && <span aria-hidden="true"> | </span>}
                  <a href={l.href}>{l.label}</a>
                </Fragment>
              ))}
            </p>
          </header>

          <ResumeIntro />

          {sections.map((s) => (
            <section key={s.title} className="rp-section">
              <h2>{s.title}</h2>
              {s.entries ? (
                s.entries.map((e) => (
                  <div key={e.name} className="rp-entry">
                    <div className="rp-row">
                      <h3>{e.name}</h3>
                      {e.dates && <span>{e.dates}</span>}
                    </div>
                    {e.role && <p className="rp-role"><RichText text={e.role} muted /></p>}
                    {e.bullets && <Lines list={e.bullets} />}
                  </div>
                ))
              ) : (
                <Lines list={s.items} />
              )}
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}