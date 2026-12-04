import "./ResumeActions.css";

// the one static pdf in public/cassie-lebauer-resume.pdf. shown at the right end of the page title.
export default function ResumeDownload() {
  return (
    <a className="resume-action resume-download" href="/cassie-lebauer-resume.pdf" download>
      download pdf
    </a>
  );
}