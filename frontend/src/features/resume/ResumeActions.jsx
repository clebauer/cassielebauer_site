import { VIEWS } from "features/resume/resume";
import "./ResumeActions.css";

// the focus buttons (full-stack / front end / python-sql / everything). hidden while
// SHOW_FOCUS_PICKER is false in ResumePage. the download button lives in ResumeDownload.
export default function ResumeActions({ view, onPick, showPicker = true }) {
  if (!showPicker) return null;
  const current = VIEWS.find((v) => v.id === view);

  return (
    <div className="resume-actions">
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

      {/* announces the change for screen readers */}
      <p className="visually-hidden" role="status">
        showing the {current?.label} resume
      </p>
    </div>
  );
}