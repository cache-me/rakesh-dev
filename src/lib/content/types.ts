export type Scene =
  | "mountain"
  | "sunset"
  | "code"
  | "desk"
  | "city"
  | "ocean"
  | "forest"
  | "night"
  | "coffee"
  | "keyboard";

export interface Img {
  url: string;
  alt: string;
}

export interface Photo {
  image: Img | null;
  caption: string;
  scene: Scene;
}

export interface Pillar {
  code: string;
  label: string;
  bio: string;
}

export interface Profile {
  name: string;
  role: string;
  headlineTop: string;
  headlineBottom: string;
  availabilityText: string;
  availabilityActive: boolean;
  bio: string;
  greetings: string[];
  pillars: Pillar[];
  backdrop: Img | null;
  heroVideo: string | null;
  statement: string;
  email: string;
  phone: string;
  githubUrl: string;
  linkedinUrl: string;
  services: string[];
}

export type ArtTheme = "dashboard" | "editor" | "ledger" | "ai" | "terminal";

export interface Project {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  category: string;
  eyebrow: string;
  duration: string;
  pillar: "A" | "B" | "C";
  cover: Img | null;
  artTheme: ArtTheme;
  summary: string;
  role: string;
  client: string;
  platform: string;
  year: string;
  scope: string;
  liveUrl: string;
  repoUrl: string;
  techStack: string[];
  metrics: { value: string; label: string }[];
  problemStatement: string;
  outcome: string;
  personas: {
    role: string;
    context: string;
    need: string;
    painPoint: string;
  }[];
  insights: { finding: string; implication: string }[];
  flow: { title: string; detail: string }[];
  decisions: {
    label: string;
    title: string;
    rationale: string;
    solution: string;
  }[];
  palette: { name: string; hex: string }[];
  reflection: string;
  deliverables: string[];
  screenshot: Img | null;
  gallery?: { url: string; alt: string; label: string }[];
}

export interface About {
  roles: { title: string; caption: string; badge: string; photo: Photo }[];
  story: string;
  stats: { value: string; label: string }[];
  counterValue: string;
  counterLabel: string;
  song: { title: string; artist: string; cover: Img | null };
  rituals: string[];
  checklist: { label: string; done: boolean }[];
  stack: Photo[];
  snapshots: Photo[];
  envelopeTitle: string;
  envelopePhotos: Photo[];
}

export interface Frame {
  title: string;
  caption: string;
  photo: Photo;
  shape: "portrait" | "square" | "landscape";
}

export interface Playground {
  titleLead: string;
  titleScript: string;
  intro: string;
  frames: Frame[];
}

export interface SiteContent {
  profile: Profile;
  projects: Project[];
  isLiveCms: boolean;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  publishedAt: string;
  readTime: string;
  cover: Img | null;
  scene: Scene;
  tags: string[];
  content: string;
  featured: boolean;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  type: "Full-time" | "Contract" | "Internship" | "Freelance";
  summary: string;
  highlights: string[];
  techStack: string[];
  companyUrl: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location: string;
  period: string;
  grade: string;
  summary: string;
  highlights: string[];
  coursework: string[];
}
