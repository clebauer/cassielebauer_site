import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Page from "components/ui/Page";
import "./AdminResume.css";

// Dev-only landing page for every admin tool. See the route note in App.
// To add a tool: add a line here and a route for it.

const TOOLS = [
  { to: "/admin/everything", title: "everything", blurb: "Add, edit, hide, and tag the items on the Everything page.", file: "everything" },
  { to: "/admin/resume", title: "resume", blurb: "Edit the resume's wording, order, and which bullets show for each focus.", file: "resume" },
];

export default function AdminHub() {
  // asks the dev server which files it can save; "everything" has its own endpoint, so it's always listed
  const [connected, setConnected] = useState(null);

  useEffect(() => {
    fetch("/__admin")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setConnected)
      .catch(() => setConnected({}));
  }, []);

  return (
    <Page title="admin">
      <div className="ah">
        <p className="ar-note">
          Dev only: these pages exist only while <code>npm run dev</code> is running, and they write to files in your
          project. When you're happy, commit and push as usual to publish.
        </p>
        <ul className="ah-grid">
          {TOOLS.map((t) => (
            <li key={t.to}>
              <Link className="ah-card" to={t.to}>
                <strong>{t.title}</strong>
                <span>{t.blurb}</span>
                {connected && t.file === "resume" && (
                  <span className="ah-state">
                    {connected.resume ? "✓ connected to resume.json" : "⚠ can't find resume.json: check the path in vite-plugin-admin.js"}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Page>
  );
}