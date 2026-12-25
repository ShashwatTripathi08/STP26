export type ThemeMode = 'paper' | 'ink'

export type CursorVariant = 'default' | 'link' | 'view' | 'drag' | 'text' | 'hidden'

export type RoutePath = '/' | '/about' | '/projects' | '/notes' | '/connect'

export type ProjectSlug =
  | 'tcet-iste-webapp'
  | 'bol-khata'
  | 'heisenbug-ai'
  | 'this-portfolio'

export type ProjectCategory = 'Web App' | 'Voice Utility' | 'Agentic AI' | 'Meta Build'

export type ProjectStatus = 'Shipped' | 'In progress'

export interface ProjectMetric {
  label: string
  value: string
}

export interface ProjectItem {
  index: string
  slug: ProjectSlug
  title: string
  shortTitle: string
  tagline: string
  category: ProjectCategory
  year: string
  role: string
  status: ProjectStatus
  accent: string
  accentSoft: string
  summary: string
  story: string[]
  highlights: string[]
  stack: string[]
  metrics: ProjectMetric[]
  primaryLanguage: string
  repoName: string
  repoUrl: string
  repoVerified: boolean
  liveUrl: string | null
  imageSrc: string
}

export interface CurrentlyBuildingItem {
  id: string
  title: string
  note: string
  accent: string
  slug: ProjectSlug | null
}

export interface LearningTrack {
  id: string
  title: string
  note: string
  language: string
  repoUrl: string | null
  detail?: string
  milestone?: string
}

export type NoteCategory = 'Learning' | 'Bugs solved' | 'AI tools'

export interface NoteEntry {
  id: string
  date: string
  category: NoteCategory
  title: string
  summary: string
  detail: string
  repoUrl?: string
  linkLabel?: string
}

export interface NowStatus {
  label: string
  items: string[]
}

export interface ConnectTopic {
  id: string
  label: string
  prompt: string
  subject: string
}

export interface CarouselPlate {
  id: string
  index: string
  title: string
  caption: string
  tone: 'paper' | 'ink' | 'accent'
  accent: string
  projectSlug: ProjectSlug | null
  imageSrc: string | null
}

export interface SocialLinks {
  github: string
  linkedin: string
  instagram: string
  email: string
}

export interface ContactInfo extends SocialLinks {
  name: string
  city: string
  githubHandle: string
  linkedinHandle: string
  instagramHandle: string
}

export interface PortraitAssets {
  primary: string
  secondary: string
  studioIdPhoto: string
  primarySourceLink: string
  secondarySourceLink: string
}

export interface AboutFact {
  label: string
  value: string
}

export interface AboutProfile {
  name: string
  role: string
  headline: string
  paragraphs: string[]
  facts: AboutFact[]
}

export type BezierCurve = [number, number, number, number]

export interface SpringConfig {
  stiffness: number
  damping: number
  mass: number
}

export interface MotionTokens {
  CURTAIN_EASE: BezierCurve
  CURTAIN_DURATION: number
  CURTAIN_HOLD_MS: number
  PAGE_REVEAL_EASE: BezierCurve
  PAGE_REVEAL_DURATION: number
  CURSOR_SPRING: SpringConfig
  PARALLAX_SPRING: SpringConfig
  PREVIEW_SPRING: SpringConfig
  SPOTLIGHT_SPRING: SpringConfig
  NAV_PILL_SPRING: SpringConfig
  JELLY_SPRING: SpringConfig
  TILT_SPRING: SpringConfig
  MAGNETIC_SPRING: SpringConfig
}

export const MOTION: MotionTokens = {
  CURTAIN_EASE: [0.76, 0, 0.24, 1],
  CURTAIN_DURATION: 0.9,
  CURTAIN_HOLD_MS: 160,
  PAGE_REVEAL_EASE: [0.22, 1, 0.36, 1],
  PAGE_REVEAL_DURATION: 0.8,
  CURSOR_SPRING: { stiffness: 520, damping: 38, mass: 0.5 },
  PARALLAX_SPRING: { stiffness: 90, damping: 22, mass: 0.8 },
  PREVIEW_SPRING: { stiffness: 240, damping: 28, mass: 0.7 },
  SPOTLIGHT_SPRING: { stiffness: 200, damping: 26, mass: 0.6 },
  NAV_PILL_SPRING: { stiffness: 420, damping: 34, mass: 0.8 },
  JELLY_SPRING: { stiffness: 320, damping: 14, mass: 0.9 },
  TILT_SPRING: { stiffness: 180, damping: 20, mass: 0.6 },
  MAGNETIC_SPRING: { stiffness: 260, damping: 18, mass: 0.5 },
}