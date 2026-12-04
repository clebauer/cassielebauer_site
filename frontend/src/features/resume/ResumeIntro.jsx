import { summary } from "features/resume/resume";
import RichText from "features/resume/RichText";
import "./ResumeIntro.css";

export default function ResumeIntro() {
  return (
    <section className="resume-intro" aria-label="summary">
      {summary.map(({ label, tone, squiggle, text }) => (
        <div className={`callout callout--${tone}`} key={label}>
          <h2
            className="callout-label squiggle-title"
            style={{ "--squiggle-color": `var(--color-${squiggle})` }}
          >
            {label}
          </h2>
          <p><RichText text={text} /></p>
        </div>
      ))}
    </section>
  );
}