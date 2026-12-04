// ---------------------------------------------------------------------------
// everything lives here. what actually shows depends on the focus you pick:
//
//   "fullstack" - full-stack, front end leaning (the default on the site)
//   "frontend"  - front end only
//   "backend"   - python / sql heavy roles
//   "full"      - everything, no filtering ("everything" button)
//
// every section, entry, bullet, and skill line can be a plain string/object
// (shows in all three role views), or carry a `show` list to narrow it:
//
//   { text: "...", show: [FS, FE] }   only the two front-end-leaning views
//   { text: "...", show: [BE] }       only the python / sql view
//   { text: "...", show: MORE }       hidden everywhere except "everything"
//
// "full" always shows everything, so you never have to list it. each focus
// is also its own pdf: /resume/print?view=frontend -> cassie-lebauer-resume-frontend.pdf
// to add another focus (say "data"), add it to VIEWS and put its id in `show` lists.
// ---------------------------------------------------------------------------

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

// the top of the pdf. each link prints as its label and carries the url underneath.
export const contact = {
  first: "cassie", // printed in deep purple
  last: "lebauer", // printed in deep pink
  links: [
    { label: "Email", href: "mailto:hello@cassielebauer.com" },
    { label: "Website", href: "https://cassielebauer.com" },
    { label: "GitHub", href: "https://github.com/clebauer" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/cassielebauer/" },
  ],
};

// the two blocks at the top of the resume page and the pdf.
// tone picks the colors (ResumeIntro.css); squiggle is the 1-6 palette number under the label.
export const summary = [
  {
    label: "Who am I",
    tone: "who",
    squiggle: 6,
    text: "A full-stack software engineer who uses React, Python/FastAPI, and SQL to build tools and web apps with accessibility built in from the start.",
  },
  {
    label: "Looking for",
    tone: "want",
    squiggle: 2,
    text: "A front-end or full-stack role on a small, product-minded team where I can own features end to end and help the team grow.",
  },
];

// NOTE: write everything here in normal capitalization and punctuation. the site
// shows it all in lowercase (global css), and the pdf shows it as written.
export const resume = [
  {
    title: "Skills",
    items: [
      { label: "Front end", text: "React, JavaScript, TypeScript, HTML/CSS" },
      { label: "Backend++", text: "Python, FastAPI, Flask, Django, SQL, Snowflake", show: [FS, BE] },
      { label: "Data & automation", text: "Power BI, Tableau, Power Automate, Jira API", show: [BE] },
      { label: "Design", text: "Figma, Photoshop, Adobe Creative Cloud", show: [FS, FE] },
      { label: "Tools", text: "GitHub, GitLab, Jira, Notion, Google Workspace, SharePoint" },
      { label: "Languages", text: "English, ASL, Spanish" },
      {
        label: "Also",
        text: "R, Java, C++, AWS (EC2, RDS, VPC), Trello, Asana, WordPress",
        show: MORE,
      },
    ],
  },
  {
    title: "Work Experience",
    entries: [
      {
        name: "Centene",
        role: "Senior Application Development Engineer (Full-Stack Web Dev)",
        dates: "Nov 2023 – Present",
        bullets: [
          { text: "Currently building and owning internal web apps end to end in React, FastAPI, and SQL, from first idea straight through launch.", show: [FS, FE] },
          // sherlock + the old "modernized the provider-roster parser" bullet, merged
          "Rebuilt Sherlock (a roster-comparison tool used across 15 states) from a 15,000-line Tkinter script into an efficient React, FastAPI, Python, and SQL app. Rosters that took 6–8+ hours by hand now process in minutes, over 90% faster, across thousands of rosters.",
          // hpsreporter + the old "medicare and medicaid state submissions" bullet, merged. CONFIRM these are the same tool.
          "Built HPSReporter (a React, FastAPI, and SQL tool that turns Medicare provider phone-audit results into a finished state summary report in under 30 seconds, down from 3–4 hours, so states can meet single-day deadlines.",
          "Replaced the Master Tracker Excel sheet with an interactive app: change requests submitted in-app, admin review and send-back, role levels, record locking, and a changelog. It replaced a 24–48 hour, ticket-based process and keeps every review on record in the database.",
          { text: "Built the SQL stored procedures and Python automation behind the Provider Data Reconciliation dashboard, comparing practitioner and provider records across Portico, Xcelys, vendor, RTR Snowflake, and MSTR to surface missing records and field-level mismatches.", show: [FS, BE] },
          { text: "Designed and built a new web tool to replace the existing prospect data tools.", show: [FS, FE] },
          { text: "Created an uptime tracker that monitors key database tables, ETLs, and Power BI dashboards.", show: [BE] },

          // ---- hidden or role-specific ----
          { text: "Joined as the team's sole web app developer, taking over Sherlock when its original author moved up.", show: MORE },
          { text: "Built a Power Automate flow that syncs new and updated Jira tickets into a SharePoint list for my team's scrum standup, and helped set up a cleaner wiki and better Jira hygiene.", show: [BE] },
          { text: "Built a Power BI dashboard that tracks VEDA record cleanliness over 30–60 day windows, replacing a manual reconciliation.", show: MORE },
          { text: "Co-ran a multi-day GitLab training and onboarded a team of 15+ people onto GitLab.", show: MORE },
          { text: "Converted legacy SAS programs to SQL.", show: [BE] },
          { text: "Documented the comparison and normalization rules for the reconciliation dashboard, and troubleshot joins and data-refresh dependencies.", show: MORE },
          // VERIFY these numbers against your own records before leaving them in (they came from a copilot summary)
          { text: "Refined provider-name normalization in the reconciliation logic (one mismatch rate fell from about 63% to 38%) and found better source fields for specialty comparisons.", show: MORE },
        ],
      },
      {
        name: "Indeed",
        role: "Business Intelligence Analyst I + II → Accessibility Developer → Research Engineer II",
        dates: "2016 – 2023",
        bullets: [
          "Joined a three-person BI team and helped grow it, then moved into research engineering on the accessibility team.",
          { text: "Engineered a Python reporting program for Finance that covered thousands of advertiser IDs in 5 minutes per run, a 99.8% cut in quarterly run time.", show: [FS, BE] },
          "Built a Flask self-evaluation generator that cut a quarterly three-day process to under an hour (85% less time).",
          { text: "Ran the accessibility team's Jira project, ticket dashboard, and triage, cutting average ticket response time from 15 days to under 72 hours.", show: [FS, BE] },
          { text: "Built a Tableau dashboard for monitoring Snowflake tables that was used 1,000+ times in its first month and surfaced a previously undetected data-flow issue.", show: [BE] },
          { text: "Co-led an accessibility scorecard across 10 departments, with a dashboard of screen-reader testing data.", show: [FS, FE] },
          { text: "Supported the Social Impact product platform team with React development and A/B testing.", show: [FS, FE] },
          { text: "Built a Jira progress dashboard that, as of 2023, over 90% of the BI team used to track tickets.", show: [BE] },

          // ---- hidden or role-specific ----
          { text: "Built an NLP-powered tool that used Jira ticket analysis to cut down on duplicated work.", show: [BE] },
          { text: "Built accessible Flask web apps, interactive Jupyter workbooks, and Tableau dashboards for the ESG, Social Impact, and Product Inclusion teams.", show: [FS, FE] },
          { text: "Ran weekly open work sessions for the accessibility team.", show: MORE },
          { text: "Taught myself React and AWS (Django, EC2, RDS, VPC) with a mentor, then cleared tech-debt tickets on the Partnerships team's backlog independently.", show: MORE },
          { text: "Mentored colleagues on Jira Kanbans and shared best practices, which helped another team build its own Jira process and dashboard.", show: MORE },
          { text: "Created and presented internal trainings on tools and efficiency, including Hack and Slash Gmail, Asana 101, Implement Wiki Alerts, and the BI Informs series.", show: MORE },
          { text: "Conducted 40+ virtual, technical, and on-site interviews for BI analysts and developers.", show: MORE },
          { text: "Won multiple Indeed Hackathon awards (2016–2023).", show: MORE },
          { text: "Attended Disability:IN (4x), Lesbians Who Tech (5x), JupyterCon (1x), and Indeed Hackathons (11x).", show: MORE },
        ],
      },
      {
        name: "NJIT Cybersecurity Research Center",
        role: "Cryptography Research Assistant",
        dates: "2015 – 2016",
        bullets: [
          "Worked with a small team to build a publicly available fully homomorphic crypto-library and circuit simulator in C++ and Python.",
          { text: "Wrote a confidential programming language from scratch in C++, with detailed documentation.", show: MORE },
          { text: "Planned and prioritized work to meet release commitments.", show: MORE },
        ],
      },
      {
        name: "S&A Technologies",
        role: "Big Data Engineer",
        dates: "2014 – 2016",
        bullets: [
          "Built analytical procedures that predicted lung cancer biomarkers and heart transplant rejection from ionic breath data, with a 70% success rate for cancer identification. Co-authored two published papers.",
          { text: "Built and maintained a 1,000,000-row database in R and SQL to find discrepancies and correlations across sites, patients, and compounds.", show: MORE },
          { text: "Worked closely with startup leaders through fast growth, turning complex and contradictory data into answers.", show: MORE },
        ],
      },
    ],
  },
  {
    title: "Projects",
    items: [
      { text: "This site: A hand-built React + Vite portfolio with accessible navigation, a responsive layout, and a growing set of mini apps.", show: [FS, FE] },
      { text: "Sherlock: A data automation platform built with FastAPI and React.", show: [FS, BE] },
      { text: "A&A Automation: Internal workflow tools for reporting and data checks.", show: [BE] },
      { text: "Rainbow Heartistry: A community creative collaboration hub.", show: [FS, FE] },
    ],
  },
  {
    title: "Education",
    entries: [
      {
        name: "New Jersey Institute of Technology",
        role: "MS, Computer Science (Big Data & Cryptography)",
        dates: "2014 – 2016",
      },
      {
        name: "SUNY Potsdam",
        role: "BA, Mathematics (Business Administration)",
        dates: "2009 – 2013",
        bullets: [
          { text: "President of the Pi Mu Epsilon mathematics honor society; Student Affairs Division of Excellence Award and Susan Portugal Mathematics and Business Award (2012).", show: MORE },
        ],
      },
    ],
  },
  {
    title: "Leadership",
    entries: [
      {
        name: "NJGSO",
        role: "Section Leader, Low Brass",
        dates: "Jan 2025 – Present",
      },
      {
        name: "Alterknitive",
        role: "Founder, fiber arts community of 500+ members",
        dates: "Jan 2023 – Present",
      },
      {
        name: "Deaf Awareness Group, Ability EIG (Centene)",
        role: "Co-Chair",
        // TODO: add dates
        bullets: [
          "Taught company-wide ASL classes to 150+ attendees per session.",
          "Organized a speaker event with Dickie Hearts for the Ability EIG, including two interpreters, for 200+ attendees.",
        ],
      },
      {
        name: "Access Indeed",
        role: "Co-Founder and Americas Regional Co-Chair, Indeed's accessibility employee group",
        dates: "Dec 2017 – Dec 2020",
        bullets: [
          "Pushed inclusion at the executive level: content warnings in senior leadership emails, real-time captioning for leadership Q&As, and a faster launch of the Global Product Advisory Council.",
        ],
      },
      {
        name: "iPride NYC",
        role: "Site Lead",
        dates: "Jan 2017 – Jan 2018",
        show: MORE,
      },
    ],
  },
];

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