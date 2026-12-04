import { VIEWS } from "features/resume/resume";
import "./ResumeActions.css";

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

      {current?.pdf && (
        <a
          className="resume-action resume-download"
          href={`/cassie-lebauer-resume-${view}.pdf`}
          download
        >
          download pdf
          <span className="visually-hidden"> ({current.label} version)</span>
        </a>
      )}

      {/* announces the change for screen readers */}
      {showPicker && (
        <p className="visually-hidden" role="status">
          showing the {current?.label} resume
        </p>
      )}
    </div>
  );
}