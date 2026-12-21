import type {
  AboutProfile,
  CarouselPlate,
  ConnectTopic,
  ContactInfo,
  CurrentlyBuildingItem,
  LearningTrack,
  PortraitAssets,
  ProjectItem,
  ProjectSlug,
  RoutePath,
  SandboxTag,
  SocialLinks,
} from '../types/portfolio'

export const ROUTE_LABELS: Record<RoutePath, string> = {
  '/': '00 · GALLERY',
  '/about': '01 · ABOUT',
  '/projects': '02 · PROJECTS',
  '/lab': '03 · LAB',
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
  coords: "19°16'N · 72°52'E",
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
  primary: '/assets/portrait-1.jpg',
  secondary: '/assets/portrait-2.jpg',
  primarySourceLink: 'https://photos.app.goo.gl/D2Jzb1ZWGwCqB5i29',
  secondarySourceLink: 'https://photos.app.goo.gl/8Nqf8mxT1puVB5YN9',
}

export const PROJECTS: ProjectItem[] = [
  {
    index: '01',
    slug: 'tcet-iste-webapp',
    title: 'TCET-ISTE Web App',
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
    repoName: 'ShashwatTripathi08',
    repoUrl: 'https://github.com/ShashwatTripathi08',
    repoVerified: false,
    liveUrl: null,
    imageSrc: '/assets/projects/tcet-iste-webapp.jpg',
  },
  {
    index: '02',
    slug: 'bol-khata',
    title: 'Bol Khata',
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
    repoName: 'BolKhata_Hackathon_Project2',
    repoUrl: 'https://github.com/ShashwatTripathi08/BolKhata_Hackathon_Project2',
    repoVerified: true,
    liveUrl: null,
    imageSrc: '/assets/projects/bol-khata.jpg',
  },
  {
    index: '03',
    slug: 'heisenbug-ai',
    title: 'Heisenbug AI',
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
    repoName: 'Heisenbug_agent',
    repoUrl: 'https://github.com/ShashwatTripathi08/Heisenbug_agent',
    repoVerified: true,
    liveUrl: null,
    imageSrc: '/assets/projects/heisenbug-ai.jpg',
  },
  {
    index: '04',
    slug: 'this-portfolio',
    title: 'This Portfolio',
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
    repoName: 'Portfolio_Shashwat_Tripathi',
    repoUrl: 'https://github.com/ShashwatTripathi08/Portfolio_Shashwat_Tripathi',
    repoVerified: true,
    liveUrl: null,
    imageSrc: '/assets/projects/this-portfolio.jpg',
  },
  {
    index: '05',
    slug: 'overhead-watertank-sim',
    title: 'Overhead Water Tank Simulator',
    tagline: 'An overhead tank on a framed structure, running in a single HTML file.',
    category: 'Simulation',
    year: '2026',
    role: 'Development',
    status: 'Shipped',
    accent: 'var(--build-sim)',
    accentSoft: 'var(--build-sim-soft)',
    summary:
      'A browser simulation of an overhead water tank supported by a framed structure, made for an Engineering Mechanics innovative exam.',
    story: [
      'The topic was an overhead water tank on a framed structure, which I picked up for my Engineering Mechanics innovative exam.',
      'The simulation is one index.html file with no build step, so it opens in any browser.',
    ],
    highlights: [
      'Single index.html with nothing to install',
      'Built around an overhead tank on a framed structure',
    ],
    stack: ['HTML', 'CSS', 'JavaScript'],
    metrics: [
      { label: 'Source files', value: '1' },
      { label: 'Install steps', value: '0' },
    ],
    primaryLanguage: 'HTML',
    repoName: 'IE_EM_Overhead_Watertank_Sim',
    repoUrl: 'https://github.com/ShashwatTripathi08/IE_EM_Overhead_Watertank_Sim',
    repoVerified: true,
    liveUrl: null,
    imageSrc: '/assets/projects/overhead-watertank-sim.jpg',
  },
]

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return PROJECTS.find((project) => project.slug === slug)
}

export const ABOUT_PROFILE: AboutProfile = {
  name: 'Shashwat Tripathi',
  role: 'Computer Engineering (AI & ML) student',
  headline: 'Curious about how things work, and building after dark.',
  paragraphs: [
    "I'm Shashwat, eighteen, a Computer Engineering student in Mumbai with AI and ML as my branch. I like knowing why something works, so I keep taking things apart until the basics make sense and then put them back together my own way.",
    'The AI world moves fast. I try to keep up by learning the foundations first and trying small things myself, because I would rather understand one idea properly than recognise the names of twenty.',
    'On the web side I care about the small stuff: a scroll that feels smooth, spacing that feels right, motion that only happens when it means something. Clean and quiet takes me longer to build than loud, and I think it is worth the time.',
    "Away from the screen I read novels. Most of my building happens late at night, when it's quiet.",
  ],
  facts: [
    { label: 'Based in', value: 'Mumbai, India' },
    { label: 'Studying', value: 'Computer Engineering, AI & ML' },
    { label: 'Age', value: '18' },
    { label: 'Reading', value: 'Novels, whenever there is time' },
    { label: 'Builds', value: 'Late at night' },
  ],
}

export const LEARNING_TRACKS: LearningTrack[] = [
  {
    id: 'c',
    title: 'C',
    note: 'Writing C to see what memory looks like without anything hiding it.',
    language: 'C',
    repoUrl: 'https://github.com/ShashwatTripathi08/C_Learning_Journey',
  },
  {
    id: 'java',
    title: 'Java',
    note: 'Object-oriented thinking, one small program at a time.',
    language: 'Java',
    repoUrl: 'https://github.com/ShashwatTripathi08/Java_Learning_Journey',
  },
  {
    id: 'python',
    title: 'Python',
    note: 'The language most of the AI world speaks, so I am getting fluent.',
    language: 'Python',
    repoUrl: null,
  },
  {
    id: 'typescript',
    title: 'TypeScript and React',
    note: 'Typed UI code that tells me I am wrong before the browser does.',
    language: 'TypeScript',
    repoUrl: null,
  },
  {
    id: 'ai-ml',
    title: 'AI and ML foundations',
    note: 'Starting with the basics so the new papers make sense when they land.',
    language: 'Python',
    repoUrl: null,
  },
  {
    id: 'ui-craft',
    title: 'UI craft',
    note: 'Easing curves, spring physics and the details people feel without noticing.',
    language: 'CSS',
    repoUrl: null,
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
  {
    id: 'plate-watertank',
    index: '05',
    title: 'Overhead Water Tank Simulator',
    caption: 'One HTML file, no install.',
    tone: 'ink',
    accent: 'var(--build-sim)',
    projectSlug: 'overhead-watertank-sim',
    imageSrc: '/assets/projects/overhead-watertank-sim.jpg',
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
    prompt: 'No agenda needed. Say hello.',
    subject: 'Hello',
  },
]

export const SANDBOX_TAGS: SandboxTag[] = [
  { id: 'react', label: 'React', weight: 3 },
  { id: 'vite', label: 'Vite', weight: 2 },
  { id: 'tailwind', label: 'Tailwind', weight: 2 },
  { id: 'framer-motion', label: 'Framer Motion', weight: 3 },
  { id: 'ai-ml', label: 'AI & ML', weight: 3 },
  { id: 'python', label: 'Python', weight: 2 },
  { id: 'java', label: 'Java', weight: 1 },
  { id: 'c', label: 'C', weight: 1 },
  { id: 'typescript', label: 'TypeScript', weight: 3 },
  { id: 'ui-craft', label: 'UI Craft', weight: 2 },
]

export const PROJECT_SLUGS: ProjectSlug[] = PROJECTS.map((project) => project.slug)