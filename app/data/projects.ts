export interface Project {
  id: string;
  filename: string; // shown in tree and tab
  title: string;
  tagline: string;
  meta: string[];
  links: { label: string; href: string }[]; // first one is the primary button
  media?: { src: string; alt: string }[]; // first is the large picture, rest are thumbnails
  videos?: { id: string; title: string; image: string; wide?: boolean }[]; // YouTube ids, loaded on click
  highlight?: { label: string; title: string; stats: string[]; asOf: string; image: string; href: string; cta: string };
  what: string[];
  how?: { heading: string; intro?: string; points: string[] };
  note?: string;
  stack: string[];
  writeup?: string; // blog post id
}

const island = (n: number, alt: string) => ({ src: `/postmark/${n}.jpg`, alt });

export const PROJECTS: Project[] = [
  {
    id: 'postmark',
    filename: 'postmark-isles.md',
    title: 'Postmark Isles: Story Adventure',
    tagline: 'A Roblox story adventure where you deliver the post across eight islands.',
    meta: ['Solo', '2026', 'Live on Roblox', 'Phone, tablet, computer'],
    links: [{ label: 'Play on Roblox', href: 'https://www.roblox.com/games/114010561171595/Postmark-Isles-Story-Adventure' }],
    media: [
      island(1, 'Eight islands'),
      island(9, 'Lantern Reef'),
      island(7, 'Clockwork Orchard'),
      island(6, 'Sunken Cinema'),
      island(4, 'Kite Mesa'),
      island(2, 'Bramble Express'),
      island(8, 'Gilded Observatory'),
      island(3, 'Hiccup Peak'),
      island(5, 'Lost Letter Office'),
      island(10, 'Playing with friends'),
    ],
    what: [
      'Postmark Isles is a 2.5D side-on story adventure. You deliver the post. There are eight islands, each with its own story, and you get a passport stamp for each one.',
      "You can turn the hints off if you want to work things out yourself. It plays on phone, tablet and computer, and there's nothing to buy.",
    ],
    how: {
      heading: 'How I built it',
      intro: "I didn't type most of this code. I directed AI coding agents, Claude Code and Codex, and my job was deciding what to build, writing the tasks and checking what came back.",
      points: [
        'The agents work through a task queue in an unattended loop, and each task gets reviewed before it counts as done.',
        'The game is written in Luau and synced into Roblox Studio with Rojo, so it lives in a normal git repo.',
        'The game rules have headless tests, so a change can be checked without opening Studio.',
      ],
    },
    note: 'The code is in a private repo. Happy to walk through it.',
    stack: ['Luau', 'Rojo', 'Roblox Studio', 'Claude Code', 'Codex'],
  },
  {
    id: 'ask-coil',
    filename: 'ask-coil.md',
    title: 'Ask Coil',
    tagline: 'Short videos that show how everyday tech works, from the inside.',
    meta: ['Solo', '2026', 'YouTube, Instagram, Facebook'],
    links: [
      { label: 'Watch on YouTube', href: 'https://www.youtube.com/@askcoil' },
      { label: 'Instagram', href: 'https://www.instagram.com/ask.coil/' },
      { label: 'Facebook', href: 'https://www.facebook.com/askcoil' },
    ],
    highlight: {
      label: 'Most watched so far',
      title: 'One habit makes your passwords far harder to guess',
      stats: ['62K views', '300+ likes'],
      asOf: 'on Facebook, as of December 28, 2026',
      image: '/askcoil/password-reel.jpg',
      href: 'https://www.facebook.com/reel/1704647414351001',
      cta: 'Watch the reel',
    },
    videos: [
      { id: 'ote6bfs3wRo', title: 'How a 3D printer builds a solid part from one line', image: '/askcoil/ote6bfs3wRo.jpg' },
      { id: 'CLNT2CR0OzA', title: 'How your phone feels a fall', image: '/askcoil/CLNT2CR0OzA.jpg' },
      { id: 'QYqMFHzIrgc', title: 'How your phone keyboard picks a letter when you miss', image: '/askcoil/QYqMFHzIrgc.jpg' },
      { id: 'vXgbMD0EGt4', title: 'What is a 4 GB laptop waiting for when you click?', image: '/askcoil/vXgbMD0EGt4.jpg' },
    ],
    what: [
      "Ask Coil is my channel of short tech explainers. Each video answers one question, like how your phone knows it's falling, or how a 3D printer builds a solid part out of a single line.",
    ],
    how: {
      heading: "How it's made",
      intro: 'Nothing in the videos is filmed. Every picture is a 3D simulation written in code.',
      points: [
        'The scenes are built with Remotion and three.js.',
        'A pipeline takes each video through topic, script, fact-check, voice and posting.',
      ],
    },
    stack: ['Remotion', 'three.js'],
  },
  {
    id: 'exospace',
    filename: 'exospace.md',
    title: 'ExoSpace',
    tagline: 'A small box you plug into any computer or phone, so you can control it by voice.',
    meta: ['Team of four', 'SwampHacks XII', 'October 2026'],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/Michael-Venous/Exospace' }],
    videos: [{ id: 'J34QOeUtyR8', title: 'A test run of ExoSpace', image: '/exospace/demo.jpg', wide: true }],
    what: [
      'ExoSpace is for people who have trouble using a keyboard and mouse. It plugs in over one USB-C cable, sees the screen through HDMI, and acts as a USB keyboard, mouse and touchscreen. You press one button and say what you want.',
      "Nothing gets installed on the device it controls, so it can work on a library computer or a friend's laptop. Anything you can't undo, like sending or deleting, waits for a spoken yes.",
    ],
    how: {
      heading: 'What I worked on',
      intro: 'We built it in a weekend. A Raspberry Pi 5 runs the agent, and a Raspberry Pi Pico does the typing and clicking.',
      points: [
        'I came up with a lot of the concept, and I architected how it uses two models. Every request goes to both at once: Jev, a small fast vision model, and Gemini Flash, a bigger one that plans. If Jev is sure it sees the one thing to click, it clicks and we throw the plan away. If not, the plan is already on its way. In our benchmark that cut the wait for the first click from 3.8 seconds to about 1.',
        'I built the voice page, which shows your words and a live view of the device. I also helped make it start before you finish talking, by treating a word like "and" as the end of one action.',
        "Since the hackathon we've been testing a newer version where DeepSeek decides the next steps and Qwen finds where to click.",
        'I did the Pico firmware on my own. It makes the box show up as a USB keyboard, mouse and touchscreen, and takes its commands from the Pi over a serial link.',
      ],
    },
    note: 'In our benchmark the two-model version finished 89% of tasks, against 53% for our earlier one. That was on simulated screens in a browser, not real devices.',
    stack: ['Python', 'CircuitPython', 'Raspberry Pi 5', 'Raspberry Pi Pico', 'Jev', 'Gemini', 'DeepSeek', 'Qwen', 'Deepgram'],
  },
  {
    id: 'train-of-four',
    filename: 'train-of-four.md',
    title: 'Train of Four',
    tagline: 'An Android app that measures muscle twitches with the phone\'s camera.',
    meta: ['Team captain', 'Dream Team Engineering', 'January 2026 to now', 'In development'],
    links: [],
    what: [
      'Before a patient wakes up from surgery, the anesthesiologist checks that the muscle relaxant has worn off. A small device stimulates a nerve four times and someone compares the twitches. If the fourth is much weaker than the first, the drug is still working.',
      'Measuring that usually takes dedicated hardware. We want to do it with a phone.',
    ],
    how: {
      heading: 'How it works',
      points: [
        'I lead the software team, and I designed the OpenCV pipeline that turns live video into a ratio.',
        "The phone and the hand both move, so it tracks points in the picture with Lucas-Kanade optical flow and cancels out the camera's own shake.",
        'What is left is a motion signal. Peak detection picks out the four twitches, which come two per second, and compares the last to the first.',
      ],
    },
    stack: ['Kotlin', 'CameraX', 'MediaPipe', 'OpenCV'],
  },
  {
    id: 'motion-metric',
    filename: 'motion-metric.md',
    title: 'MotionMetric',
    tagline: 'A phone app that gives ultimate frisbee players feedback on their throwing form.',
    meta: ['Aug to Nov 2025'],
    links: [],
    what: ['You film a throw on your phone. The app tracks your body through the throw and gives you feedback on the mechanics.'],
    how: {
      heading: 'How I built it',
      points: [
        'The app is React Native.',
        'The video analysis runs in Python with MediaPipe, behind a Flask backend deployed on Google Cloud Run.',
        'Firebase handles login and stores the data.',
      ],
    },
    note: 'The repo is private.',
    stack: ['React Native', 'Flask', 'MediaPipe', 'Firebase', 'Google Cloud Run'],
  },
  {
    id: 'pentest',
    filename: 'pentest-playbook.md',
    title: 'Pentest Playbook',
    tagline: 'A site that teaches four web recon techniques, built next to a scanner that runs them.',
    meta: ['2026', 'Live'],
    links: [{ label: 'Open the site', href: 'https://pentest-playbook.onrender.com/' }],
    media: [{ src: '/blog_pictures/pen_test_techniques.png', alt: 'The techniques page' }],
    what: ["I built a tool that checks a domain's headers, fuzzes for directories, enumerates subdomains and looks for exposed files. The public site explains each technique and walks through using the tool."],
    note: "The scanner is in a private repo. I didn't want to publish a live scanning tool.",
    stack: ['Angular'],
    writeup: 'cybersec-journey',
  },
  {
    id: 'backtester',
    filename: 'trading-backtester.md',
    title: 'Trading Backtester',
    tagline: 'Backtest a simple trading strategy on any ticker.',
    meta: ['Team of three', 'SHPE Capital', 'Live'],
    links: [{ label: 'Open the demo', href: 'https://shpe-capital-analysts-demo-group2.onrender.com' }],
    media: [{ src: '/blog_pictures/SHPE_Capital_Site_Thumbnail.png', alt: 'The backtester web app' }],
    what: ['Pick tickers, a date range and starting capital, and see how the strategy would have done. It scores each stock on an SMA crossover, RSI and the MACD histogram, and puts more money into the stocks with better Sharpe ratios.'],
    note: "It's a backtest from a student program, not investing advice. The demo can take a minute to wake up.",
    stack: ['Python', 'Flask', 'pandas', 'Plotly'],
    writeup: 'financial-algorithm',
  },
  {
    id: 'winging',
    filename: 'winging-flights.md',
    title: 'WingingFlights',
    tagline: 'Emails you when a cheap roundtrip flight shows up.',
    meta: ['2025'],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/petery23/WingingFlights' }],
    what: ['You enter your airport, dates, trip length and a price limit. Each morning it checks flight prices and emails you anything under your limit.'],
    how: {
      heading: 'What I did',
      points: [
        'I added the web sign-up form, reworked how it stores users, and set it up to deploy.',
        'Flight data comes from SerpApi and the emails go out through Gmail.',
      ],
    },
    note: 'The original idea and first version are by JackyLevi. This is my version of it.',
    stack: ['Python', 'SerpApi'],
  },
];
