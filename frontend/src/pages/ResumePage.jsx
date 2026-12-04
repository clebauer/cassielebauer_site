import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import Page from "components/ui/Page";
import ResumeIntro from "features/resume/ResumeIntro";
import ResumeActions from "features/resume/ResumeActions";
import ResumeDownload from "features/resume/ResumeDownload";
import ResumeNav from "features/resume/ResumeNav";
import ResumeSection from "features/resume/ResumeSection";
import { resume, forView, isView, DEFAULT_VIEW } from "features/resume/resume";

// flip to true to bring back the focus buttons (full-stack / front end / python-sql / everything).
// while it's false the site always shows the default full-stack view and ignores ?view=...
const SHOW_FOCUS_PICKER = false;

// "work experience" -> "work-experience", used for the nav's jump links
const slug = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export default function Resume() {
  const [params, setParams] = useSearchParams();
  const asked = params.get("view");
  const view = SHOW_FOCUS_PICKER && isView(asked) ? asked : DEFAULT_VIEW;

  // memoized so the nav's scroll-spy doesn't restart on every render
  const sections = useMemo(
    () => forView(resume, view).map((s) => ({ ...s, id: slug(s.title) })),
    [view]
  );
  const navItems = useMemo(() => sections.map(({ id, title }) => ({ id, title })), [sections]);

  // the default focus keeps the url clean; the others add ?view=...
  const pick = (id) => setParams(id === DEFAULT_VIEW ? {} : { view: id }, { replace: true });

  return (
    <Page title="resume" actions={<ResumeDownload />}>
      <ResumeIntro />
      <ResumeActions view={view} onPick={pick} showPicker={SHOW_FOCUS_PICKER} />
      <ResumeNav sections={navItems} />
      {sections.map((section) => (
        <ResumeSection key={section.id} {...section} />
      ))}
    </Page>
  );
}