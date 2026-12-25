import type {
  AboutProfile,
  CarouselPlate,
  ConnectTopic,
  ContactInfo,
  CurrentlyBuildingItem,
  LearningTrack,
  NoteEntry,
  NowStatus,
  PortraitAssets,
  ProjectItem,
  ProjectSlug,
  RoutePath,
  SocialLinks,
} from '../types/portfolio'

export const ROUTE_LABELS: Record<RoutePath, string> = {
  '/': '00 · HOME',
  '/about': '01 · ABOUT',
  '/projects': '02 · PROJECTS',
  '/notes': '03 · NOTES',
  '/connect': '04 · CONNECT',
}

export const CONTACT_INFO: ContactInfo = {
  name: 'Shashwat Tripathi',
  email: 'shashwattripathi332@gmail.com',
  github: 'https://github.com/ShashwatTripathi08',
  linkedin:
    'https://www.linkedin.com/in/shashwat-tripathi-656917433?utm_source=share_via&utm_content=profile&utm_medium=member_android',
  instagram: 'https://www.instagram.com/shashwat.tripathi18?gwpx=MWQwaGkwdGxlcXd5dA==',
  city: 'Mumbai, India',
  githubHandle: 'github.com/ShashwatTripathi08',
  linkedinHandle: 'linkedin.com/in/shashwat-tripathi',
  instagramHandle: '@shashwat.tripathi18',
}

export const SOCIAL_LINKS: SocialLinks = {
  github: CONTACT_INFO.github,
  linkedin: CONTACT_INFO.linkedin,
  instagram: CONTACT_INFO.instagram,
  email: CONTACT_INFO.email,
}

export const PORTRAIT_ASSETS: PortraitAssets = {
  primary: '/assets/portrait-1.png',
  secondary: '/assets/portrait-2.png',
  studioIdPhoto: '/assets/studio-id-photo.jpg',
  primarySourceLink: 'https://photos.app.goo.gl/D2Jzb1ZWGwCqB5i29',
  secondarySourceLink: 'https://photos.app.goo.gl/8Nqf8mxT1puVB5YN9',
}

export const SITE_TITLE = 'Shashwat Tripathi — Computer Engineering Student & Web Builder'

export const HERO_COPY = {
  eyebrow: 'Portfolio · 2026-27',
  role: 'Computer Engineering · AI & ML',
  intro:
    'Computer Engineering student in Mumbai. Learning AI & ML, building calm, fast web interfaces.',
  primaryCta: 'See the work',
  secondaryCta: 'Get in touch',
  portraitAlt: 'Shashwat looking over his shoulder from a desk piled with notes',
}

export const PROJECTS: ProjectItem[] = [
  {
    index: '01',
    slug: 'tcet-iste-webapp',
    title: 'TCET-ISTE Web App',
    shortTitle: 'Chapter Web App',
    tagline: "The student chapter's official website, written from its real brochure.",
    category: 'Web App',
    year: '2026',
    role: 'Design and development',
    status: 'In progress',
    accent: 'var(--build-iste)',
    accentSoft: 'var(--build-iste-soft)',
    summary:
      "A multi-page website for the TCET-ISTE Student Chapter's 2026-27 term, with pages for events, domains, the team, a toolkit and a member portal.",
    story: [
      "One site for the chapter's whole 2026-27 term: events, domains, the team, a toolkit and a member portal, each on its own route.",
      'Every page is written from the real chapter brochure, so there is no filler text anywhere. The look is bright and kinetic, with navy ink, an orange and an indigo accent, and hard offset shadows that make cards feel like physical objects.',
      'It runs on Vite, React and Tailwind, with Framer Motion for movement and Lenis for scrolling. I build it in GitHub Codespaces and deploy it on Vercel.',
    ],
    highlights: [
      'Six routes: home, events, domains, team, toolkit and portal',
      'Written from the real brochure, with no placeholder text',
      'Light-mode design with hard offset shadows and four typefaces',
    ],
    stack: ['React 18', 'Vite', 'Tailwind CSS', 'Framer Motion', 'React Router', 'Lenis', 'Lucide'],
    metrics: [
      { label: 'Routes', value: '6' },
      { label: 'Typefaces', value: '4' },
      { label: 'Placeholder text', value: '0' },
    ],
    primaryLanguage: 'JavaScript',
    repoName: 'iste-webapp',
    repoUrl: 'https://github.com/ShashwatTripathi08/iste-webapp',
    repoVerified: true,
    liveUrl: 'https://iste-webappv2.vercel.app/',
    imageSrc: '/assets/projects/tcet-iste-webapp.jpg',
  },
  {
    index: '02',
    slug: 'bol-khata',
    title: 'Bol Khata',
    shortTitle: 'Bol Khata',
    tagline: 'Say the entry out loud in Hinglish and the ledger updates itself.',
    category: 'Voice Utility',
    year: '2026',
    role: 'Design and development',
    status: 'In progress',
    accent: 'var(--build-bolkhata)',
    accentSoft: 'var(--build-bolkhata-soft)',
    summary:
      'A voice-first counter ledger and small inventory for neighbourhood kirana stores. You speak in Hinglish and it updates udhaar and stock, fully in the browser.',
    story: [
      'Bol Khata is a counter ledger for kirana stores. Say something like "Ramesh ke 140 rupaye udhaar likho aur 2 packet doodh stock se kam karo" and both the credit book and the stock count change.',
      'Everything runs in the browser with a local parser, so it needs no API key and no backend. The parser splits a sentence on words like aur, reads Hindi number words such as dedh sau, and understands fractions like aadha and pav. Names are matched fuzzily, so Sures finds Suresh Patil.',
      'Five safeguards keep the books honest: a picker when two customers share a name, a keypad when the amount is missing, a manual drawer instead of auto-created rows, a 30 second guard against double entries, and a spoken readback. The mic is push to talk and never always on.',
      'It was built for the Scaler × Wispr Flow Hackathon 2026 and starts with one command, docker compose up, on port 3000.',
    ],
    highlights: [
      'Hinglish parsing for amounts, units and fractions',
      'Fuzzy matching for customer and item names',
      'Push-to-talk mic with a spoken readback and a three-step audio tutorial',
    ],
    stack: ['JavaScript', 'HTML', 'CSS', 'Web Speech API', 'Web Audio API', 'Docker', 'nginx'],
    metrics: [
      { label: 'Safeguards', value: '5' },
      { label: 'API keys needed', value: '0' },
      { label: 'Tutorial steps', value: '3' },
    ],
    primaryLanguage: 'JavaScript',
    repoName: 'BolKhata_P2',
    repoUrl: 'https://github.com/ShashwatTripathi08/BolKhata_P2',
    repoVerified: true,
    liveUrl: 'https://shashwattripathi08.github.io/BolKhata_P2/',
    imageSrc: '/assets/projects/bol-khata.jpg',
  },
  {
    index: '03',
    slug: 'heisenbug-ai',
    title: 'Heisenbug AI',
    shortTitle: 'Heisenbug AI',
    tagline: 'Hand it a messy scan and get a clean, searchable cheat sheet back.',
    category: 'Agentic AI',
    year: '2026',
    role: 'First developer',
    status: 'Shipped',
    accent: 'var(--build-heisenbug)',
    accentSoft: 'var(--build-heisenbug-soft)',
    summary:
      'An agentic AI pipeline that repairs code ruined by bad scans and turns chaotic study material into verified, searchable notes.',
    story: [
      'Scanned textbook pages and lecture notes wreck code. Semicolons turn into colons, curly braces turn into parentheses or pipes, indentation disappears, and Ctrl+F stops finding anything.',
      'Heisenbug AI takes a task instead of a question. You drop in a messy scan and the file bytes go straight to a multimodal vision model, with no OCR step in between. The agent sorts what it finds into theory, formulas and code, repairs the broken syntax, and writes a clean dark-mode Markdown cheat sheet with copy-ready code blocks.',
      'My team and I built it for the National-Level Agentic AI Hackathon 2026, hosted by Ziro.Digital. We had four days, started with no cloud experience, and did all of it on an iPad using cloud environments.',
    ],
    highlights: [
      'Sends raw file bytes to a vision model instead of running OCR',
      'Sorts content into theory, formulas and code',
      'Repairs punctuation and indentation in broken snippets',
    ],
    stack: ['Python', 'Streamlit', 'Google Gemini Flash', 'google-genai', 'GitHub Codespaces'],
    metrics: [
      { label: 'Build time', value: '4 days' },
      { label: 'Content classes', value: '3' },
      { label: 'Pipeline steps', value: '5' },
    ],
    primaryLanguage: 'Python',
    repoName: 'HeisenbugAI_P1',
    repoUrl: 'https://github.com/ShashwatTripathi08/HeisenbugAI_P1',
    repoVerified: true,
    liveUrl: null,
    imageSrc: '/assets/projects/heisenbug-ai.jpg',
  },
  {
    index: '04',
    slug: 'this-portfolio',
    title: 'This Portfolio',
    shortTitle: 'This Portfolio',
    tagline: 'The site you are on, built in paper and ink.',
    category: 'Meta Build',
    year: '2026',
    role: 'Design and development',
    status: 'In progress',
    accent: 'var(--build-meta)',
    accentSoft: 'var(--build-meta-soft)',
    summary:
      'A five-page portfolio with a paper and ink theme flip, a registration grid, a halftone portrait and a small physics game in the footer.',
    story: [
      'The shell is monochrome on purpose: archival paper, press ink, a one pixel registration grid and a layer of grain over everything.',
      "Color only shows up where it means something. The portrait turns from halftone to full color under the cursor, and each project carries its own accent.",
      'It is TypeScript in strict mode with React, Vite and Tailwind. Framer Motion handles movement, Lenis handles scrolling, and the footer game runs on Matter.js, which loads only when it is needed.',
    ],
    highlights: [
      'Paper and ink theme flip that applies before the page paints',
      'Halftone portrait that reveals full color under the cursor',
      'Page changes that close like a curtain',
    ],
    stack: ['React', 'Vite', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Lenis', 'Matter.js'],
    metrics: [
      { label: 'Pages', value: '5' },
      { label: 'Themes', value: '2' },
      { label: 'Typefaces', value: '5' },
    ],
    primaryLanguage: 'TypeScript',
    repoName: 'STPortfolio_P4',
    repoUrl: 'https://github.com/ShashwatTripathi08/STPortfolio_P4',
    repoVerified: true,
    liveUrl: null,
    imageSrc: '/assets/projects/this-portfolio.jpg',
  },
]

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return PROJECTS.find((project) => project.slug === slug)
}

export const ABOUT_PROFILE: AboutProfile = {
  name: 'Shashwat Tripathi',
  role: 'Computer Engineering (AI & ML) student',
  headline: 'Curious about how things work, and building with care.',
  paragraphs: [
    'I’m Shashwat Tripathi, an 18-year-old Computer Engineering student in Mumbai specializing in AI & ML. I like figuring out how and why modern tech actually works—taking things apart until the fundamentals click, then putting them back together my own way.',
    'AI moves fast, so instead of just chasing headlines, I focus on learning the foundations first and experimenting with small builds myself—testing different AI tools, digging into how they work under the hood, and seeing how teams are pushing them forward.',
    'On the web side, I obsess over the tiny details. I’d rather spend extra time making an interface feel clean, quiet, and intentional than ship something half-baked just for the sake of having it up. Quality over quantity, every time.',
  ],
  facts: [
    { label: 'Based in', value: 'Mumbai, India' },
    { label: 'Studying', value: 'Computer Engineering, AI & ML' },
  ],
}

export const LEARNING_TRACKS: LearningTrack[] = [
  {
    id: 'c',
    title: 'C',
    note: 'Writing C to see what memory looks like without anything hiding it.',
    language: 'C',
    repoUrl: 'https://github.com/ShashwatTripathi08/C_Learning_Journey',
    detail:
      'Working through pointers, arrays, strings, and manual memory allocation by writing small programs from scratch.',
    milestone: 'Comfortable tracing pointer arithmetic and basic heap allocation.',
  },
  {
    id: 'java',
    title: 'Java',
    note: 'Object-oriented thinking, one small program at a time.',
    language: 'Java',
    repoUrl: 'https://github.com/ShashwatTripathi08/Java_Learning_Journey',
    detail:
      'Practising classes, inheritance, collections, and console programs to get a clear mental model of OOP.',
    milestone: 'Building multi-class exercises with clean encapsulation and input handling.',
  },
  {
    id: 'python',
    title: 'Python',
    note: 'The language most of the AI world speaks, so I am getting fluent.',
    language: 'Python',
    repoUrl: null,
    detail:
      'Using Python for scripting, small utilities, and reading data pipelines without fighting syntax.',
    milestone: 'Built the Streamlit and Gemini pipeline for Heisenbug AI.',
  },
  {
    id: 'typescript',
    title: 'TypeScript and React',
    note: 'Typed UI code that tells me I am wrong before the browser does.',
    language: 'TypeScript',
    repoUrl: null,
    detail:
      'Typing props, contexts, and state updates in strict mode so refactors break at compile time instead of runtime.',
    milestone: 'Keeping STPortfolio_P4 compiling cleanly under strict TypeScript.',
  },
  {
    id: 'ai-ml',
    title: 'AI and ML foundations',
    note: 'Starting with the basics so the new papers make sense when they land.',
    language: 'Python',
    repoUrl: null,
    detail:
      'Focusing on core math intuition, how models take inputs, and testing multimodal APIs on real messy problems.',
    milestone: 'Experimenting with vision prompts and local rule-based parsing side by side.',
  },
  {
    id: 'ui-craft',
    title: 'UI craft',
    note: 'Easing curves, spring physics and the details people feel without noticing.',
    language: 'CSS',
    repoUrl: null,
    detail:
      'Tuning spring stiffness, reduced-motion fallbacks, contrast in both light and dark modes, and typography rhythm.',
    milestone: 'Refining spacing, dot grids, and interaction feedback across this site.',
  },
]

export const CURRENTLY_BUILDING: CurrentlyBuildingItem[] = [
  {
    id: 'portfolio',
    title: 'This portfolio',
    note: 'Paper, ink and a lot of easing curves.',
    accent: 'var(--build-meta)',
    slug: 'this-portfolio',
  },
  {
    id: 'bolkhata-v2',
    title: 'Bol Khata v2',
    note: 'Better voice detection and a sidebar in place of the top tabs.',
    accent: 'var(--build-bolkhata)',
    slug: 'bol-khata',
  },
  {
    id: 'chapter-site',
    title: 'Chapter web app',
    note: 'Events, domains, the team and a member portal.',
    accent: 'var(--build-iste)',
    slug: 'tcet-iste-webapp',
  },
]

export const CAROUSEL_PLATES: CarouselPlate[] = [
  {
    id: 'plate-iste',
    index: '01',
    title: 'Chapter Web App',
    caption: 'Six routes, written from the real brochure.',
    tone: 'accent',
    accent: 'var(--build-iste)',
    projectSlug: 'tcet-iste-webapp',
    imageSrc: '/assets/projects/tcet-iste-webapp.jpg',
  },
  {
    id: 'plate-bolkhata',
    index: '02',
    title: 'Bol Khata',
    caption: 'A kirana ledger you talk to in Hinglish.',
    tone: 'accent',
    accent: 'var(--build-bolkhata)',
    projectSlug: 'bol-khata',
    imageSrc: '/assets/projects/bol-khata.jpg',
  },
  {
    id: 'plate-heisenbug',
    index: '03',
    title: 'Heisenbug AI',
    caption: 'Fixes code that bad scans broke.',
    tone: 'accent',
    accent: 'var(--build-heisenbug)',
    projectSlug: 'heisenbug-ai',
    imageSrc: '/assets/projects/heisenbug-ai.jpg',
  },
  {
    id: 'plate-portfolio',
    index: '04',
    title: 'This Portfolio',
    caption: 'Paper, ink and a theme flip.',
    tone: 'paper',
    accent: 'var(--build-meta)',
    projectSlug: 'this-portfolio',
    imageSrc: '/assets/projects/this-portfolio.jpg',
  },
]

export const CONNECT_TOPICS: ConnectTopic[] = [
  {
    id: 'project',
    label: 'A project idea',
    prompt: 'Tell me what you are making and where it is stuck.',
    subject: 'Project idea',
  },
  {
    id: 'build',
    label: 'Building together',
    prompt: 'Pitch me something small we could ship in a weekend.',
    subject: 'Building together',
  },
  {
    id: 'learning',
    label: 'AI and learning',
    prompt: 'Swap notes on AI, ML or whatever you are reading right now.',
    subject: 'Learning notes',
  },
  {
    id: 'work',
    label: 'Work or an internship',
    prompt: 'Share the role, the team and what you would want me to work on.',
    subject: 'Work or internship',
  },
  {
    id: 'hello',
    label: 'Just saying hi',
    prompt: 'No agenda needed. Drop a note.',
    subject: 'Hello',
  },
]

export const NOW_STATUS: NowStatus = {
  label: 'Active focus',
  items: ['Refining STPortfolio_P4', 'BolKhata v2 voice UX', 'AI & ML fundamentals'],
}

export const BUILD_NOTES: NoteEntry[] = [
  {
    id: 'strict-ts-habits',
    date: 'Dec 2026',
    category: 'Learning',
    title: 'Keeping strict TypeScript enabled from day one',
    summary:
      'Turning on noUnusedLocals and noImplicitReturns catches dead imports and half-finished branches early.',
    detail:
      'While refactoring STPortfolio_P4 into separate pages and contexts, strict checks caught props I forgot to remove and nullable refs before I even opened the browser. It feels slower for ten minutes and saves an hour later.',
    repoUrl: 'https://github.com/ShashwatTripathi08/STPortfolio_P4',
    linkLabel: 'STPortfolio_P4',
  },
  {
    id: 'theme-flash-before-paint',
    date: 'Dec 2026',
    category: 'Bugs solved',
    title: 'Fixing the light and dark flash on reload',
    summary:
      'Reading the saved Paper or Ink theme from data-theme before React mounts stopped the blink.',
    detail:
      'At first the site always painted in Paper mode and flipped to Ink a frame later once state loaded. Reading the root attribute directly and only enabling the transition class during toggles kept reloads calm and steady.',
    repoUrl: 'https://github.com/ShashwatTripathi08/STPortfolio_P4',
    linkLabel: 'STPortfolio_P4',
  },
  {
    id: 'hinglish-local-parser',
    date: 'Nov 2026',
    category: 'Bugs solved',
    title: 'Parsing Hinglish amounts without an API call',
    summary:
      'Splitting spoken lines on words like "aur" and mapping Hindi number words locally kept Bol Khata instant.',
    detail:
      'Phrases like "dedh sau" or "aadha packet" trip up basic digit regexes. Mapping common fractions and number words in a small local dictionary, plus fuzzy-matching customer names, handled everyday speech inside the browser with no backend.',
    repoUrl: 'https://github.com/ShashwatTripathi08/BolKhata_P2',
    linkLabel: 'BolKhata_P2',
  },
  {
    id: 'double-entry-guard',
    date: 'Nov 2026',
    category: 'Bugs solved',
    title: 'Stopping accidental double voice entries',
    summary:
      'A 30-second duplicate guard and push-to-talk mic prevented repeat taps from doubling a ledger entry.',
    detail:
      'Early tests showed how easy it is to record the same credit line twice when a mic stays open or lags. Switching to push-to-talk, adding spoken readback, and catching repeats inside 30 seconds kept the ledger trustworthy.',
    repoUrl: 'https://github.com/ShashwatTripathi08/BolKhata_P2',
    linkLabel: 'BolKhata_P2',
  },
  {
    id: 'c-pointers-mental-model',
    date: 'Nov 2026',
    category: 'Learning',
    title: 'Drawing memory boxes before writing C pointers',
    summary:
      'Sketching addresses and values on paper made pointer swaps and array indexing click faster.',
    detail:
      'Writing small programs without garbage collection forces you to track what lives on the stack and what you allocated yourself. Most bugs disappeared once I traced the actual addresses step by step instead of guessing.',
    repoUrl: 'https://github.com/ShashwatTripathi08/C_Learning_Journey',
    linkLabel: 'C_Learning_Journey',
  },
  {
    id: 'raw-bytes-over-ocr',
    date: 'Oct 2026',
    category: 'AI tools',
    title: 'Skipping OCR and sending raw scan bytes to Gemini',
    summary:
      'Traditional OCR mangled brackets and indentation before the model ever saw the code.',
    detail:
      'In Heisenbug AI, running a separate OCR step turned semicolons into colons and braces into pipes. Sending the raw file bytes straight to Gemini Flash let the vision model read layout directly and fix broken snippets in one pass.',
    repoUrl: 'https://github.com/ShashwatTripathi08/HeisenbugAI_P1',
    linkLabel: 'HeisenbugAI_P1',
  },
  {
    id: 'structured-note-prompts',
    date: 'Oct 2026',
    category: 'AI tools',
    title: 'Sorting messy notes into strict output buckets',
    summary:
      'Asking for theory, formulas, and code separately gave cleaner study sheets than open-ended summaries.',
    detail:
      'Building Heisenbug AI in four days showed how vague prompts return long walls of text. Giving the model three clear output headings and asking for copy-ready code blocks turned noisy scans into notes you can actually search.',
    repoUrl: 'https://github.com/ShashwatTripathi08/HeisenbugAI_P1',
    linkLabel: 'HeisenbugAI_P1',
  },
  {
    id: 'java-oop-small-programs',
    date: 'Oct 2026',
    category: 'Learning',
    title: 'Practising OOP with small, readable Java classes',
    summary:
      'Splitting simple exercises into separate classes taught more about boundaries than one huge main method.',
    detail:
      'Instead of jumping straight to frameworks, I keep small standalone programs together in one repo. Seeing where state belongs and keeping methods short makes reading my own code a week later much easier.',
    repoUrl: 'https://github.com/ShashwatTripathi08/Java_Learning_Journey',
    linkLabel: 'Java_Learning_Journey',
  },
]

export const PROJECT_SLUGS: ProjectSlug[] = PROJECTS.map((project) => project.slug)