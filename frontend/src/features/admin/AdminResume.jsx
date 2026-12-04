import { useEffect, useState } from "react";
import Page from "components/ui/Page";
import "./AdminResume.css";

// Dev-only editor for resume.json (saved through vite-plugin-admin.js).
// Nothing here ships to the live site: see the route note in App.

// the three role views. "everything" always shows it all, so it isn't listed.
// (if you add a focus in resume.js, add it here too.)
const VIEWS = [
  { id: "fullstack", label: "full-stack" },
  { id: "frontend", label: "front end" },
  { id: "backend", label: "python / sql" },
];
const ALL = VIEWS.map((v) => v.id);
const UNSAVED = "You have unsaved changes. Leave without saving?";

let counter = 0;
const uid = () => ++counter;

const asObject = (x) => (typeof x === "string" ? { text: x } : x);
const showOf = (x) => x.show ?? ALL;
const move = (list, i, d) => {
  const j = i + d;
  if (j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
};

// add a stable _id to every row so reordering keeps each row's cursor/focus
const withIds = (data) => ({
  ...data,
  contact: { ...data.contact, links: data.contact.links.map((l) => ({ ...l, _id: uid() })) },
  sections: data.sections.map((s) => ({
    ...s,
    _id: uid(),
    items: s.items?.map((x) => ({ ...asObject(x), _id: uid(), links: asObject(x).links?.map((l) => ({ ...l, _id: uid() })) })),
    entries: s.entries?.map((e) => ({
      ...e,
      _id: uid(),
      bullets: e.bullets?.map((b) => ({ ...asObject(b), _id: uid() })),
    })),
  })),
});

// back to the compact shape: no _ids, plain strings where a row is only text
const stripRow = (x) => {
  const { _id, ...rest } = x; // eslint-disable-line no-unused-vars
  if (rest.links) {
    rest.links = rest.links.filter((l) => l.href.trim()).map(({ _id: _x, ...l }) => l); // eslint-disable-line no-unused-vars
    if (!rest.links.length) delete rest.links;
  }
  for (const k of ["label", "dates"]) if (rest[k] !== undefined && !String(rest[k]).trim()) delete rest[k];
  for (const k of Object.keys(rest)) if (rest[k] === undefined) delete rest[k];
  const keys = Object.keys(rest);
  return keys.length === 1 && keys[0] === "text" ? rest.text : rest;
};

const clean = (doc) => ({
  contact: {
    ...doc.contact,
    links: doc.contact.links.map(({ _id, ...l }) => l), // eslint-disable-line no-unused-vars
  },
  summary: doc.summary,
  sections: doc.sections.map(({ _id, ...s }) => ({ // eslint-disable-line no-unused-vars
    ...s,
    ...(s.items && { items: s.items.map(stripRow) }),
    ...(s.entries && {
      entries: s.entries.map(({ _id: _e, bullets, ...e }) => ({ // eslint-disable-line no-unused-vars
        ...e,
        ...(bullets?.length && { bullets: bullets.map(stripRow) }),
      })),
    }),
  })),
});

// ---------------------------------------------------------------------------

function ShowPicker({ value, onChange, name }) {
  const current = value ?? ALL;
  const toggle = (id) => {
    const next = ALL.filter((v) => (v === id ? !current.includes(v) : current.includes(v)));
    onChange(next.length === ALL.length ? undefined : next);
  };
  return (
    <fieldset className="ar-show">
      <legend>shows in</legend>
      {VIEWS.map((v) => (
        <label key={v.id}>
          <input type="checkbox" checked={current.includes(v.id)} onChange={() => toggle(v.id)} />
          <span className="ar-visually-hidden">{name}: </span>
          {v.label}
        </label>
      ))}
      {current.length === 0 && <span className="ar-only">only on “everything”</span>}
    </fieldset>
  );
}

function RowTools({ name, i, count, onMove, onDelete }) {
  return (
    <div className="ar-tools">
      <button type="button" disabled={i === 0} onClick={() => onMove(-1)} aria-label={`move ${name} up`}>
        ↑
      </button>
      <button type="button" disabled={i === count - 1} onClick={() => onMove(1)} aria-label={`move ${name} down`}>
        ↓
      </button>
      <button type="button" className="ar-danger" onClick={onDelete} aria-label={`delete ${name}`}>
        delete
      </button>
    </div>
  );
}

const preview = (s, n = 40) => (s.length > n ? `${s.slice(0, n)}…` : s) || "(empty)";

function LinkRows({ links = [], onChange, name }) {
  const set = (fn) => {
    const next = links.map((l) => ({ ...l }));
    fn(next);
    onChange(next);
  };
  return (
    <div className="ar-links">
      {links.map((l, i) => (
        <div className="ar-link" key={l._id}>
          <label>
            link text
            <input value={l.label} onChange={(e) => set((n) => (n[i].label = e.target.value))} />
          </label>
          <label>
            url
            <input value={l.href} onChange={(e) => set((n) => (n[i].href = e.target.value))} />
          </label>
          <button type="button" onClick={() => set((n) => n.splice(i, 1))} aria-label={`remove link ${l.label} from ${name}`}>
            remove
          </button>
        </div>
      ))}
      <button type="button" className="ar-add" onClick={() => set((n) => n.push({ label: "", href: "https://", _id: uid() }))}>
        + add link to {name}
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------

export default function AdminResume() {
  const [doc, setDoc] = useState(null);
  const [saved, setSaved] = useState("");
  const [status, setStatus] = useState("loading…");
  const [focusView, setFocusView] = useState("all");
  const [newSection, setNewSection] = useState({ title: "", kind: "items" });

  const dirty = doc && JSON.stringify(clean(doc)) !== saved;

  async function load() {
    try {
      const res = await fetch("/__admin?file=resume");
      if (!res.ok) throw new Error(await res.text());
      const data = JSON.parse(await res.text());
      setDoc(withIds(data));
      setSaved(JSON.stringify(clean(withIds(data))));
      setStatus("");
    } catch (err) {
      setStatus(`couldn't load resume.json (${err.message}). is vite-plugin-admin.js in vite.config.js, and are you on npm run dev?`);
    }
  }

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // edit a deep copy, so every handler below can just mutate "d"
  const edit = (fn) =>
    setDoc((prev) => {
      const d = structuredClone(prev);
      fn(d);
      return d;
    });

  async function save() {
    const out = clean(doc);
    const text = JSON.stringify(out, null, 2);
    const res = await fetch("/__admin?file=resume", {
      method: "POST",
      headers: { "x-admin": "1" },
      body: text,
    });
    if (!res.ok) return setStatus(`save failed: ${await res.text()}`);
    setSaved(JSON.stringify(out));
    setStatus("saved ✓ (the old copy is in resume.json.bak)");
  }

  function downloadBackup() {
    const blob = new Blob([JSON.stringify(clean(doc), null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "resume.json";
    a.click();
  }

  if (!doc) {
    return (
      <Page title="edit resume">
        <p className="ar-note" role="status">{status}</p>
      </Page>
    );
  }

  const off = (x) => focusView !== "all" && !showOf(x).includes(focusView);

  return (
    <Page title="edit resume">
      <div className="ar">
        <p className="ar-note">
          Dev only: this page doesn't exist on the live site. Saving writes resume.json; then commit and push as usual.
          Then run <code>npm run resume:pdf</code> if you want new PDFs.
        </p>
        <p className="ar-note">
          Text boxes understand <code>**bold**</code>, <code>*italic*</code>, and <code>[link text](https://…)</code>.
          Plain HTML like &lt;b&gt; is not used.
        </p>

        <div className="ar-bar">
          <label>
            highlight what shows in
            <select value={focusView} onChange={(e) => setFocusView(e.target.value)}>
              <option value="all">nothing (show all rows normally)</option>
              {VIEWS.map((v) => (
                <option key={v.id} value={v.id}>{v.label}</option>
              ))}
            </select>
          </label>
          <a href="/resume" target="_blank" rel="noreferrer">open resume page ↗</a>
          <a href="/resume/print?view=fullstack" target="_blank" rel="noreferrer">open pdf layout ↗</a>
          <button type="button" onClick={downloadBackup}>download a copy</button>
        </div>

        {/* ---------- top of the resume ---------- */}
        <section className="ar-card" aria-labelledby="ar-top">
          <h2 id="ar-top">top of the resume</h2>
          <div className="ar-row">
            <label>first name<input value={doc.contact.first} onChange={(e) => edit((d) => (d.contact.first = e.target.value))} /></label>
            <label>last name<input value={doc.contact.last} onChange={(e) => edit((d) => (d.contact.last = e.target.value))} /></label>
          </div>
          <h3>links under the name</h3>
          {doc.contact.links.map((l, i) => (
            <div className="ar-link" key={l._id}>
              <label>link text<input value={l.label} onChange={(e) => edit((d) => (d.contact.links[i].label = e.target.value))} /></label>
              <label>url<input value={l.href} onChange={(e) => edit((d) => (d.contact.links[i].href = e.target.value))} /></label>
              <RowTools
                name={`link ${l.label}`}
                i={i}
                count={doc.contact.links.length}
                onMove={(dir) => edit((d) => move(d.contact.links, i, dir))}
                onDelete={() => edit((d) => d.contact.links.splice(i, 1))}
              />
            </div>
          ))}
          <button type="button" className="ar-add" onClick={() => edit((d) => d.contact.links.push({ label: "", href: "https://", _id: uid() }))}>
            + add link
          </button>

          <h3>the two intro blocks</h3>
          {doc.summary.map((s, i) => (
            <div className="ar-block" key={s.tone}>
              <label>heading<input value={s.label} onChange={(e) => edit((d) => (d.summary[i].label = e.target.value))} /></label>
              <label>text<textarea rows={3} value={s.text} onChange={(e) => edit((d) => (d.summary[i].text = e.target.value))} /></label>
            </div>
          ))}
        </section>

        {/* ---------- sections ---------- */}
        {doc.sections.map((s, si) => (
          <section key={s._id} className={`ar-card${off(s) ? " is-off" : ""}`} aria-labelledby={`ar-s-${s._id}`}>
            <div className="ar-card-head">
              <h2 id={`ar-s-${s._id}`} className="ar-visually-hidden">{s.title || "untitled section"}</h2>
              <label className="ar-grow">
                section title
                <input value={s.title} onChange={(e) => edit((d) => (d.sections[si].title = e.target.value))} />
              </label>
              <RowTools
                name={`section ${s.title}`}
                i={si}
                count={doc.sections.length}
                onMove={(dir) => edit((d) => move(d.sections, si, dir))}
                onDelete={() => window.confirm(`delete the whole "${s.title}" section?`) && edit((d) => d.sections.splice(si, 1))}
              />
            </div>
            <ShowPicker name={`section ${s.title}`} value={s.show} onChange={(v) => edit((d) => (v ? (d.sections[si].show = v) : delete d.sections[si].show))} />

            {/* list sections: skills, portfolio */}
            {s.items?.map((x, xi) => (
              <div key={x._id} className={`ar-row-card${off(x) ? " is-off" : ""}`}>
                <div className="ar-row">
                  <label>label (optional)<input value={x.label ?? ""} onChange={(e) => edit((d) => (d.sections[si].items[xi].label = e.target.value))} /></label>
                  <label className="ar-grow">text<textarea rows={2} value={x.text ?? ""} onChange={(e) => edit((d) => (d.sections[si].items[xi].text = e.target.value))} /></label>
                </div>
                <LinkRows
                  name={x.label || preview(x.text ?? "")}
                  links={x.links}
                  onChange={(links) => edit((d) => (d.sections[si].items[xi].links = links))}
                />
                <div className="ar-row ar-between">
                  <ShowPicker name={x.label || preview(x.text ?? "")} value={x.show} onChange={(v) => edit((d) => (v ? (d.sections[si].items[xi].show = v) : delete d.sections[si].items[xi].show))} />
                  <RowTools
                    name={x.label || preview(x.text ?? "")}
                    i={xi}
                    count={s.items.length}
                    onMove={(dir) => edit((d) => move(d.sections[si].items, xi, dir))}
                    onDelete={() => edit((d) => d.sections[si].items.splice(xi, 1))}
                  />
                </div>
              </div>
            ))}
            {s.items && (
              <button type="button" className="ar-add" onClick={() => edit((d) => d.sections[si].items.push({ label: "", text: "", _id: uid() }))}>
                + add line to {s.title}
              </button>
            )}

            {/* entry sections: jobs, education, leadership */}
            {s.entries?.map((e, ei) => (
              <div key={e._id} className={`ar-row-card ar-entry${off(e) ? " is-off" : ""}`}>
                <div className="ar-row">
                  <label className="ar-grow">name<input value={e.name} onChange={(ev) => edit((d) => (d.sections[si].entries[ei].name = ev.target.value))} /></label>
                  <label className="ar-grow">role<input value={e.role ?? ""} onChange={(ev) => edit((d) => (d.sections[si].entries[ei].role = ev.target.value))} /></label>
                  <label>dates<input value={e.dates ?? ""} onChange={(ev) => edit((d) => (d.sections[si].entries[ei].dates = ev.target.value))} /></label>
                </div>
                <div className="ar-row ar-between">
                  <ShowPicker name={e.name} value={e.show} onChange={(v) => edit((d) => (v ? (d.sections[si].entries[ei].show = v) : delete d.sections[si].entries[ei].show))} />
                  <RowTools
                    name={e.name}
                    i={ei}
                    count={s.entries.length}
                    onMove={(dir) => edit((d) => move(d.sections[si].entries, ei, dir))}
                    onDelete={() => window.confirm(`delete "${e.name}" and its bullets?`) && edit((d) => d.sections[si].entries.splice(ei, 1))}
                  />
                </div>

                <h3>bullets for {e.name}</h3>
                {e.bullets?.map((b, bi) => (
                  <div key={b._id} className={`ar-bullet${off(b) ? " is-off" : ""}`}>
                    <label>
                      <span className="ar-visually-hidden">bullet {bi + 1} for {e.name}</span>
                      <textarea rows={3} value={b.text} onChange={(ev) => edit((d) => (d.sections[si].entries[ei].bullets[bi].text = ev.target.value))} />
                    </label>
                    <div className="ar-row ar-between">
                      <ShowPicker name={`bullet ${bi + 1} for ${e.name}`} value={b.show} onChange={(v) => edit((d) => (v ? (d.sections[si].entries[ei].bullets[bi].show = v) : delete d.sections[si].entries[ei].bullets[bi].show))} />
                      <RowTools
                        name={`bullet ${bi + 1} for ${e.name}`}
                        i={bi}
                        count={e.bullets.length}
                        onMove={(dir) => edit((d) => move(d.sections[si].entries[ei].bullets, bi, dir))}
                        onDelete={() => edit((d) => d.sections[si].entries[ei].bullets.splice(bi, 1))}
                      />
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  className="ar-add"
                  onClick={() => edit((d) => {
                    const entry = d.sections[si].entries[ei];
                    entry.bullets = [...(entry.bullets ?? []), { text: "", _id: uid() }];
                  })}
                >
                  + add bullet to {e.name}
                </button>
              </div>
            ))}
            {s.entries && (
              <button type="button" className="ar-add" onClick={() => edit((d) => d.sections[si].entries.push({ name: "", role: "", dates: "", _id: uid() }))}>
                + add entry to {s.title}
              </button>
            )}
          </section>
        ))}

        <section className="ar-card" aria-labelledby="ar-new">
          <h2 id="ar-new">add a section</h2>
          <div className="ar-row">
            <label className="ar-grow">title<input value={newSection.title} onChange={(e) => setNewSection({ ...newSection, title: e.target.value })} /></label>
            <label>
              kind
              <select value={newSection.kind} onChange={(e) => setNewSection({ ...newSection, kind: e.target.value })}>
                <option value="items">short lines (like skills)</option>
                <option value="entries">entries with bullets (like jobs)</option>
              </select>
            </label>
            <button
              type="button"
              className="ar-add"
              disabled={!newSection.title.trim()}
              onClick={() => {
                edit((d) => d.sections.push({ title: newSection.title.trim(), _id: uid(), [newSection.kind]: [] }));
                setNewSection({ ...newSection, title: "" });
              }}
            >
              add section
            </button>
          </div>
        </section>

        <div className="ar-savebar">
          <button type="button" className="ar-primary" onClick={save} disabled={!dirty}>
            save
          </button>
          <button type="button" onClick={() => !dirty || window.confirm(UNSAVED) ? load() : null} disabled={!dirty}>
            discard changes
          </button>
          <span className="ar-status" role="status">
            {dirty ? "unsaved changes" : status}
          </span>
        </div>
      </div>
    </Page>
  );
}