import { VIEWS } from "features/resume/resume";
import "./ResumeActions.css";

// the download button always gives the one static pdf in public/cassie-lebauer-resume.pdf.
// it has nothing to do with the resume content on the page: replace that file to update it.
const PDF = "/cassie-lebauer-resume.pdf";

export default function ResumeActions({ view, onPick, showPicker = true }) {
  const current = VIEWS.find((v) => v.id === view);

  return (
    <div className="resume-actions">
      {showPicker && (
        <div className="resume-views" role="group" aria-label="resume focus">
          {VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              className="resume-action"
              aria-pressed={view === v.id}
              onClick={() => onPick(v.id)}
            >
              {v.label}
            </button>
          ))}
        </div>
      )}

      <a className="resume-action resume-download" href={PDF} download>
        download pdf
      </a>

      {/* announces the change for screen readers */}
      {showPicker && (
        <p className="visually-hidden" role="status">
          showing the {current?.label} resume
        </p>
      )}
    </div>
  );
}