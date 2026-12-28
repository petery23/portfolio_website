export interface Role {
  org: string;
  role: string;
  dates: string;
  text?: string;
  points?: string[];
  kind: 'incoming' | 'work' | 'school';
}

export const EXPERIENCE: Role[] = [
  { org: 'Datadog', role: 'Software Engineering Intern, New York', dates: 'Summer 2027', kind: 'incoming' },
  { org: 'Vispero', role: 'Software Engineer (contract, part-time)', dates: 'Dec 2026 to now', kind: 'work', text: "I'm building licensing software for JAWS, Vispero's screen reader for people who are blind or have low vision." },
  {
    org: 'Dream Team Engineering', role: 'VP Technology', dates: 'May 2026 to now', kind: 'work',
    text: "Dream Team is a UF student group that builds medical technology for UF Health Shands. I'm in charge of all the software: 11 project teams and more than 50 student engineers.",
    points: [
      'I meet with the team captains every week, review how each project is designed, and set the technical standards.',
      'I moved all 11 teams onto the same GitHub workflow, with issues, pull requests and code review.',
      'I run the $2,000 software budget and organize workshops and socials.',
    ],
  },
  {
    org: 'Chicago Cubs', role: 'Software Engineering Intern', dates: 'May to Aug 2026', kind: 'work',
    points: [
      'Built search over 20,000+ scouting reports, so analysts could ask questions in plain English, and connected it to ChatGPT. More than 30 analysts used it.',
      'Cut the runtime of a data pipeline by 91% by rewriting its Redshift queries.',
      'Built a React dashboard covering 150+ position players.',
    ],
  },
  { org: 'Dream Team Engineering', role: 'Team captain, Train of Four', dates: 'Jan 2026 to now', kind: 'work', text: "I lead the team building an Android app that uses the phone's camera to measure muscle twitches, which is how anesthesiologists check whether a muscle relaxant has worn off. I designed the OpenCV pipeline that cancels out camera shake and picks out each twitch. It's still in development." },
  { org: 'University of Florida', role: 'Teaching Assistant, Applications of Discrete Structures', dates: 'Aug 2025 to May 2026', kind: 'work', text: 'I held weekly office hours and review sessions on time and space complexity, graph traversal, recursion and some cryptography, in C++ and Python.' },
  { org: 'Dream Team Engineering', role: 'Software Engineer, ROM', dates: 'Jan 2025 to May 2026', kind: 'work', text: 'ROM is a mobile app that uses motion tracking to measure range of motion for physical therapy patients. I worked on the app and its Flask image analysis backend.' },
  { org: 'University of Florida', role: 'Undergraduate AI Researcher', dates: 'Aug 2024 to May 2025', kind: 'work', text: 'Built a model that looked for language patterns linked to hoarding disorder across more than 1,000 clinical transcripts, and wrote FastAPI endpoints to run models on large batches of text.' },
  { org: 'Athlogic', role: 'Software Engineering Intern, New York', dates: 'May to Jun 2024', kind: 'work', text: 'Automated cloud server setup for a football analytics app with Terraform, and tracked down and documented infrastructure bugs.' },
  { org: 'University of Florida', role: 'B.S. Computer Science, GPA 4.0', dates: 'Class of 2028', kind: 'school', text: "I'm also working through AI Hero's AI Coding Crash Course, which is about getting good work out of coding agents." },
];
