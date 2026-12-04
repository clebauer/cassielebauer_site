// ---------------------------------------------------------------------------
// the resume's content lives in resume.json. you can edit that file by hand,
// or run `npm run dev` and use the editor at /admin/resume. this file only
// decides what shows for each focus.
//
//   "fullstack" - full-stack, front end leaning (the default on the site)
//   "frontend"  - front end only
//   "backend"   - python / sql heavy roles
//   "full"      - everything, no filtering ("everything" button)
//
// every section, entry, bullet, and skill line in the json can carry a `show` list:
//
//   no `show`                          shows in all three role views
//   "show": ["fullstack","frontend"]   only those views
//   "show": []                         hidden everywhere except "everything"
//
// "full" always shows everything, so you never have to list it. each focus
// is also its own pdf: /resume/print?view=frontend -> cassie-lebauer-resume-frontend.pdf
// to add another focus (say "data"), add it to VIEWS here, to ROLE_VIEWS below,
// and to the pdf list in scripts/make-resume-pdf.mjs.
// ---------------------------------------------------------------------------

import data from "./resume.json";

// kept for anything that still imports them
export const FS = "fullstack";
export const FE = "frontend";
export const BE = "backend";
export const MORE = []; // full view only

export const VIEWS = [
  { id: FS, label: "full-stack", pdf: true },
  { id: FE, label: "front end", pdf: true },
  { id: BE, label: "python / sql", pdf: true },
  { id: "full", label: "everything", pdf: false },
];
export const DEFAULT_VIEW = FS;

const ROLE_VIEWS = [FS, FE, BE];

// the top of the pdf: first/last name, then links that print as their label
// and carry the url underneath.
export const contact = data.contact;

// the two blocks at the top of the resume page and the pdf.
export const summary = data.summary;

// write everything in normal capitalization and punctuation. the site shows it
// all in lowercase (global css), and the pdf shows it as written.
export const resume = data.sections;

// ---------------------------------------------------------------------------
// filtering
// ---------------------------------------------------------------------------

const visible = (x, view) =>
  view === "full" || (typeof x === "string" ? ROLE_VIEWS : x.show ?? ROLE_VIEWS).includes(view);

const pick = (list, view) => list?.filter((x) => visible(x, view));

export const isView = (id) => VIEWS.some((v) => v.id === id);

// returns the same shape the page components already understand, minus anything
// hidden for this view (and minus any section left empty).
export function forView(data = resume, view = DEFAULT_VIEW) {
  return data
    .filter((s) => visible(s, view))
    .map((s) => {
      const items = pick(s.items, view);
      const entries = s.entries
        ?.filter((e) => visible(e, view))
        .map((e) => {
          const bullets = pick(e.bullets, view);
          return { ...e, bullets: bullets?.length ? bullets : undefined };
        });
      return { ...s, items, entries };
    })
    .filter((s) => (s.items?.length ?? 0) + (s.entries?.length ?? 0) > 0);
}