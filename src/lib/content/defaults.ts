import type {
  About,
  BlogPost,
  EducationItem,
  ExperienceItem,
  Playground,
  Profile,
  Project,
  Scene,
} from "./types";

const photo = (scene: Scene, caption: string) => ({
  image: null,
  caption,
  scene,
});

export const DEFAULT_PROFILE: Profile = {
  name: "Rakesh Swain",
  role: "Full-Stack Developer",
  headlineTop: "Multidisciplinary",
  headlineBottom: "developer",
  availabilityText: "Taking up projects",
  availabilityActive: true,
  bio: "Software Developer at Prodios Lab (since Aug 2023) building e-governance platforms for the Government of Uttarakhand — Apuni Sarkar, UCC Uttarakhand, ITDA Portal and UKSRL — with React, Next.js, NestJS and type-safe APIs (tRPC, ts-rest).",
  greetings: ["HELLO", "ନମସ୍କାର", "नमस्ते", "Hola", "Bonjour"],
  pillars: [
    {
      code: "A",
      label: "APIs & Backend",
      bio: "Type-safe backend services with NestJS, tRPC and ts-rest — secure authentication, payments and data flows behind citizen-facing platforms.",
    },
    {
      code: "B",
      label: "Interfaces",
      bio: "Accessible React and Next.js interfaces with Tailwind CSS and shadcn/ui — responsive everywhere, from a rural CSC kiosk to a phone.",
    },
    {
      code: "C",
      label: "Integrations",
      bio: "Wiring the hard third-party pieces: Aadhaar authentication and CSC & SBI payment gateways, so every citizen transaction stays trustworthy.",
    },
  ],
  backdrop: null,
  heroVideo: null,
  statement:
    "I build citizen-facing platforms end to end — from APIs and secure payments to pixel-level UI — where trust, performance and clarity matter for lakhs of people.",
  email: "rakeshswain2k26@gmail.com",
  phone: "+91 78946 82213",
  githubUrl: "https://github.com/cache-me",
  linkedinUrl: "https://www.linkedin.com/in/rakesh-kumar-swain-8259a7164",
  services: [
    "E-Governance Portals",
    "Web Applications",
    "REST / tRPC APIs",
    "Citizen Dashboards",
    "Payment & Identity Integrations",
    "CMS Platforms",
    "UI Systems (shadcn/ui)",
    "AI Features",
  ],
};

const caseBase = {
  cover: null,
  screenshot: null,
  repoUrl: "https://github.com",
};

const sitePalette = [
  { name: "Signal Blue", hex: "#2D6DC4" },
  { name: "Alert Amber", hex: "#FAD13B" },
  { name: "Graphite", hex: "#151515" },
  { name: "Paper", hex: "#FEFCF4" },
];

export const DEFAULT_PROJECTS: Project[] = [
  {
    ...caseBase,
    id: "apuni-sarkar",
    title: "Apuni Sarkar",
    slug: "apuni-sarkar-eservices",
    subtitle: "Uttarakhand's single-window citizen e-services portal",
    category: "E-GOVERNANCE",
    eyebrow: "REACT · NESTJS · TRPC",
    duration: "2023 — Present",
    pillar: "B",
    artTheme: "dashboard",
    summary:
      "Apuni Sarkar lets every citizen of Uttarakhand get government services done from one single portal — apply online, track the real-time status, download certificates and verify them, anytime and anywhere.",
    role: "Software Developer — Frontend & Backend",
    client: "Government of Uttarakhand · ITDA",
    platform: "Web portal",
    year: "2023 — Present",
    scope: "Frontend, backend APIs, payment & identity integrations",
    liveUrl: "https://eservices.uk.gov.in/",
    techStack: [
      "React",
      "Next.js",
      "NestJS",
      "Node.js",
      "TypeScript",
      "tRPC",
      "ts-rest",
      "Prisma",
      "Tailwind CSS",
      "shadcn/ui",
    ],
    metrics: [
      { value: "1", label: "portal for all state services" },
      { value: "1905", label: "toll-free citizen helpline" },
      { value: "24×7", label: "anytime, anywhere access" },
      { value: "Live", label: "application tracking & certificate download" },
    ],
    problemStatement:
      "Citizens had to travel between offices and websites, stand in queues and chase paper files just to apply for a certificate or check its status.",
    outcome:
      "A single trusted portal where applications, real-time tracking, certificate download and verification happen online — no queues, no travel, no hassle.",
    personas: [
      {
        role: "Citizen",
        context: "Needs a certificate from home",
        need: "Apply, track and download without visiting an office",
        painPoint: "Services scattered across offices and websites",
      },
      {
        role: "CSC Operator",
        context: "Assists villagers digitally",
        need: "Reliable assisted access to state services",
        painPoint: "Unreliable payment and identity flows",
      },
      {
        role: "Department Officer",
        context: "Processes applications",
        need: "Verified applications with a clear audit trail",
        painPoint: "Paper-based follow-ups and status calls",
      },
    ],
    insights: [
      {
        finding: "Citizens fear fraud and lost paperwork in digital services.",
        implication:
          "Secure access, verified certificates and a visible application trail became core features.",
      },
      {
        finding: "Many users arrive on low-end phones or assisted kiosks.",
        implication:
          "The UI must stay fast, accessible and simple on every device.",
      },
      {
        finding: "Trust is won or lost at payment and identity steps.",
        implication:
          "Aadhaar authentication and CSC/SBI payment gateways are integrated carefully, end to end.",
      },
    ],
    flow: [
      {
        title: "Apply",
        detail: "Citizen applies for a service online from one portal.",
      },
      {
        title: "Track",
        detail: "Real-time application status with complete transparency.",
      },
      {
        title: "Download & Verify",
        detail: "Issued certificates are downloadable and verifiable online.",
      },
      {
        title: "Feedback",
        detail: "Citizen survey keeps improving the service.",
      },
    ],
    decisions: [
      {
        label: "APIs",
        title: "Type-safe APIs with tRPC & ts-rest",
        rationale:
          "Frontend and backend drifting apart causes silent bugs at citizen scale.",
        solution:
          "Shared contracts keep requests, responses and errors safe from UI to database.",
      },
      {
        label: "Trust",
        title: "Identity & payment integrations",
        rationale:
          "Citizens must trust who they are paying and what they receive.",
        solution:
          "Aadhaar authentication plus CSC and SBI payment gateways enable secure delivery.",
      },
      {
        label: "UI",
        title: "One design system with shadcn/ui",
        rationale: "Many services, one consistent experience.",
        solution:
          "Reusable accessible components make every new service familiar on day one.",
      },
    ],
    palette: sitePalette,
    reflection:
      "Public-sector software is judged by the citizen with the least bandwidth and the most at stake. Designing for them first made every technical decision clearer.",
    deliverables: [
      "Citizen portal",
      "Application tracking",
      "Certificate download & verification",
      "Payment integration",
      "Citizen survey",
      "Helpdesk support",
    ],
  },
  {
    ...caseBase,
    id: "ucc-uttarakhand",
    title: "UCC Uttarakhand",
    slug: "ucc-uttarakhand",
    subtitle: "Uniform Civil Code services & rules portal",
    category: "E-GOVERNANCE",
    eyebrow: "NEXT.JS · TYPE-SAFE APIS",
    duration: "2024 — Present",
    pillar: "A",
    artTheme: "editor",
    summary:
      "The official portal for citizen services registration under the Uniform Civil Code, Uttarakhand, Rules 2025 — a streamlined, transparent process for all citizens irrespective of religion or community.",
    role: "Software Developer — Frontend & Backend",
    client: "Government of Uttarakhand · ITDA",
    platform: "Web portal",
    year: "2024 — Present",
    scope: "Frontend, backend APIs, citizen registration flows",
    liveUrl: "https://ucc.uk.gov.in/",
    techStack: [
      "Next.js",
      "React",
      "TypeScript",
      "Node.js",
      "NestJS",
      "Prisma",
      "Tailwind CSS",
      "shadcn/ui",
    ],
    metrics: [
      { value: "2025", label: "UCC Rules framework" },
      {
        value: "5",
        label:
          "service areas — marriage, divorce, inheritance, adoption, succession",
      },
      { value: "EN · HI", label: "rules published in English & Hindi" },
      { value: "Online", label: "services registration" },
    ],
    problemStatement:
      "Citizens needed one clear, equal and transparent digital route into services governed by the Uniform Civil Code framework, with the rules themselves easy to read and download.",
    outcome:
      "A streamlined registration experience backed by the published UCC Rules 2025 (with amendments), promoting equality, fairness and ease of use for every citizen of Uttarakhand.",
    personas: [
      {
        role: "Citizen couple",
        context: "Registering a marriage",
        need: "A clear, trusted online process",
        painPoint: "Unclear paperwork and office visits",
      },
      {
        role: "Family member",
        context: "Succession or adoption matters",
        need: "Rules explained in plain language",
        painPoint: "Difficult legal documents scattered across sources",
      },
      {
        role: "Registration officer",
        context: "Handling applications",
        need: "Complete, verifiable submissions",
        painPoint: "Incomplete forms and repeat visits",
      },
    ],
    insights: [
      {
        finding: "Sensitive personal-law services demand clarity above all.",
        implication:
          "The rules are published bilingually and linked directly from the service journey.",
      },
      {
        finding: "Equal access is the point of the UCC itself.",
        implication:
          "Registration flows are uniform for every citizen, in English and Hindi.",
      },
      {
        finding: "Law evolves through amendments.",
        implication:
          "Content structure must absorb new rules without breaking the service.",
      },
    ],
    flow: [
      {
        title: "Read the rules",
        detail:
          "UCC Rules 2025 and amendments, downloadable in English and Hindi.",
      },
      {
        title: "Register",
        detail: "Citizen registers for UCC services online.",
      },
      {
        title: "Process",
        detail: "Application moves through department verification.",
      },
      {
        title: "Confirmation",
        detail: "Citizen gets a transparent, trackable outcome.",
      },
    ],
    decisions: [
      {
        label: "Frontend",
        title: "Next.js for a content-rich citizen portal",
        rationale:
          "Rules, downloads and registration must feel like one fast product.",
        solution:
          "Server-rendered pages keep public information instant and reliable.",
      },
      {
        label: "APIs",
        title: "NestJS + Prisma backend",
        rationale:
          "Sensitive registrations need strict validation and a clean audit trail.",
        solution:
          "Typed services and schema-driven persistence keep every submission consistent.",
      },
      {
        label: "UI",
        title: "Accessible shadcn/ui components",
        rationale:
          "Government UI must work for first-time smartphone users too.",
        solution:
          "Consistent, accessible components across every form and page.",
      },
    ],
    palette: sitePalette,
    reflection:
      "When the product is a law meant to treat everyone equally, the software has to hold itself to the same standard — clear, uniform and fair.",
    deliverables: [
      "Services registration portal",
      "Rules & amendments library",
      "Bilingual content",
      "Citizen helpdesk",
    ],
  },
  {
    ...caseBase,
    id: "itda-portal",
    title: "ITDA Portal",
    slug: "itda-portal",
    subtitle: "Uttarakhand's nodal agency for state IT initiatives",
    category: "E-GOVERNANCE",
    eyebrow: "REACT · NEXT.JS · NESTJS",
    duration: "2023 — Present",
    pillar: "C",
    artTheme: "terminal",
    summary:
      "The Information Technology Development Agency (ITDA) portal — the autonomous Government of Uttarakhand body that guides, monitors and executes the state's IT initiatives on the road to Digital Uttarakhand.",
    role: "Software Developer — Frontend & Backend",
    client: "Government of Uttarakhand · ITDA",
    platform: "Web portal",
    year: "2023 — Present",
    scope: "Portal development, initiative showcases, integrations",
    liveUrl: "https://itda.uk.gov.in/",
    techStack: [
      "React",
      "Next.js",
      "NestJS",
      "Node.js",
      "TypeScript",
      "tRPC",
      "Prisma",
      "Tailwind CSS",
    ],
    metrics: [
      { value: "State", label: "nodal agency for IT projects" },
      { value: "12", label: "flagship IT initiatives showcased" },
      { value: "Digital Uttarakhand", label: "the mission it monitors" },
      { value: "Govt + Citizens", label: "stakeholders served daily" },
    ],
    problemStatement:
      "Uttarakhand runs dozens of digital initiatives — e-services, e-office, CM helpline, state data centre — and needed one authoritative digital home that citizens and departments both trust.",
    outcome:
      "A portal presenting ITDA's mandate, leadership, notifications and flagship initiatives (Apuni Sarkar, UCC, Digital Uttarakhand, UIDAI, e-Office, UK-SWAN and more) in one place.",
    personas: [
      {
        role: "Citizen",
        context: "Looking for a state IT service",
        need: "Find the right initiative quickly",
        painPoint: "Services spread across many portals",
      },
      {
        role: "Department official",
        context: "Following ITDA notifications",
        need: "Authoritative updates and documents",
        painPoint: "Information scattered across circulars",
      },
      {
        role: "ITDA leadership",
        context: "Monitoring state IT projects",
        need: "A credible public face for Digital Uttarakhand",
        painPoint: "No single window to present progress",
      },
    ],
    insights: [
      {
        finding:
          "ITDA does not just publish websites — it monitors the state's entire IT portfolio.",
        implication: "The portal must organize initiatives, not just news.",
      },
      {
        finding: "Audiences range from citizens to IAS leadership.",
        implication:
          "Structure and tone must stay formal, clear and navigable.",
      },
      {
        finding: "Initiatives launch constantly.",
        implication:
          "Content patterns must absorb new programmes without redesign.",
      },
    ],
    flow: [
      {
        title: "Discover",
        detail: "Visitors learn ITDA's mandate and leadership.",
      },
      {
        title: "Explore initiatives",
        detail:
          "Flagship programmes from Apuni Sarkar to UK-SWAN in one showcase.",
      },
      {
        title: "Stay updated",
        detail:
          "Notifications, meetings and whats-new keep stakeholders aligned.",
      },
    ],
    decisions: [
      {
        label: "Platform",
        title: "Modern React/Next.js frontend",
        rationale:
          "A state IT agency portal must itself demonstrate digital competence.",
        solution:
          "Fast, accessible pages with room to grow into richer services.",
      },
      {
        label: "Backend",
        title: "NestJS + tRPC services",
        rationale:
          "Content and initiative data should stay type-safe as portals multiply.",
        solution: "Shared contracts between portal frontends and services.",
      },
      {
        label: "Design",
        title: "shadcn/ui design system",
        rationale: "Many government surfaces, one consistent language.",
        solution:
          "Reusable components keep every new initiative page consistent.",
      },
    ],
    palette: sitePalette,
    reflection:
      "Building for the agency that builds for the state teaches you humility: every component may one day serve a citizen who has never used the internet before.",
    deliverables: [
      "Department portal",
      "Initiatives showcase",
      "Notifications & documents",
      "Leadership profiles",
    ],
  },
  {
    ...caseBase,
    id: "himalayan-o2",
    title: "Himalayan O₂",
    slug: "himalayan-o2-festival",
    subtitle: "Tehri Lake Festival — official site & registrations",
    category: "EVENTS",
    eyebrow: "REACT · VITE · TYPESCRIPT",
    duration: "Season 1 · 2026",
    pillar: "B",
    artTheme: "ai",
    summary:
      "The official website of Himalayan O₂, the Tehri Lake Festival in Uttarakhand — three days of adventure by day and carnival by night, with registrations, schedules, competitions and seven guided Himalayan treks.",
    role: "Software Developer",
    client: "Himalayan O₂ · Tehri, Uttarakhand",
    platform: "Web application",
    year: "2026",
    scope: "Frontend, registration flows, schedules & content",
    liveUrl: "https://www.himalayano2.com/",
    techStack: ["React", "Vite", "TypeScript", "Node.js"],
    metrics: [
      { value: "18–20 Dec", label: "season 2 · winter edition 2026" },
      { value: "7", label: "guided trek routes around Tehri" },
      { value: "7", label: "competitions — football to Battle of Bands" },
      { value: "3 days", label: "adventure by day, carnival by night" },
    ],
    problemStatement:
      "A lake festival with thousands of visitors, volunteers and competitors needed one vibrant home base for schedules, registrations, trek details and competition rules.",
    outcome:
      "A fast single-page experience covering the full festival — day-wise schedule, seven trek routes up to Nag Tibba (3,022 m), competition entries and clear registration states.",
    personas: [
      {
        role: "Visitor",
        context: "Planning a Tehri trip",
        need: "Schedule, treks and practical info at a glance",
        painPoint: "Details scattered across social posts",
      },
      {
        role: "Competitor",
        context: "Entering Mr & Miss Tehri or Battle of Bands",
        need: "Rules, prizes and deadlines in one place",
        painPoint: "Missing a registration window",
      },
      {
        role: "Organiser",
        context: "Running the festival",
        need: "Registrations open/closed states without confusion",
        painPoint: "Last-minute enquiry overload",
      },
    ],
    insights: [
      {
        finding: "Festival sites live or die on mobile.",
        implication:
          "One fast page with clear sections beats a heavy multi-page site.",
      },
      {
        finding: "Registration states change by category and deadline.",
        implication: "Open/closed states must be unmistakable at a glance.",
      },
      {
        finding: "The content is the experience — schedules, trails, rules.",
        implication:
          "Structured content sections scale better than ad-hoc pages.",
      },
    ],
    flow: [
      {
        title: "Explore",
        detail: "Day and night line-ups, from water sports to the Ganga Aarti.",
      },
      {
        title: "Choose treks",
        detail:
          "Seven routes grouped by difficulty, from palace trails to 3,022 m.",
      },
      {
        title: "Register",
        detail:
          "Visitors, volunteers and competitions register before deadlines.",
      },
      {
        title: "Showtime",
        detail: "Day-wise schedule keeps the lakefront running.",
      },
    ],
    decisions: [
      {
        label: "Frontend",
        title: "React + Vite SPA",
        rationale:
          "A campaign site needs instant loads and rich motion on phones.",
        solution:
          "A lightweight Vite build ships a fast, immersive single page.",
      },
      {
        label: "Content",
        title: "Schedule-driven sections",
        rationale: "Programmes change until the final day.",
        solution:
          "Data-shaped sections for line-up, treks and competitions update cleanly.",
      },
      {
        label: "Registrations",
        title: "Explicit open/closed states",
        rationale: "Nothing frustrates visitors like a dead-end form.",
        solution:
          "Each category shows its real registration status and contact.",
      },
    ],
    palette: sitePalette,
    reflection:
      "A festival website is a promise: if it feels alive, people show up. Speed and clarity turned out to be the most festive features of all.",
    deliverables: [
      "Festival website",
      "Registration flows",
      "Day-wise schedules",
      "Trek guides",
      "Competition pages",
    ],
  },
  {
    ...caseBase,
    id: "cloudpulse",
    title: "CloudPulse",
    slug: "cloudpulse-telemetry",
    subtitle: "Real-time telemetry for distributed systems",
    category: "OBSERVABILITY",
    eyebrow: "NEXT.JS · GO · CLICKHOUSE",
    duration: "1Y",
    pillar: "A",
    artTheme: "dashboard",
    cover: {
      url: "/projects/cloudpulse/overview.png",
      alt: "CloudPulse real-time observability overview dashboard",
    },
    screenshot: {
      url: "/projects/cloudpulse/overview.png",
      alt: "CloudPulse real-time observability overview dashboard",
    },
    gallery: [
      {
        url: "/projects/cloudpulse/overview.png",
        alt: "CloudPulse Overview — throughput, error rate, and p95 latency",
        label: "Overview",
      },
      {
        url: "/projects/cloudpulse/service-map.png",
        alt: "CloudPulse Service Map — live dependency graph across services",
        label: "Service Map",
      },
      {
        url: "/projects/cloudpulse/explore.png",
        alt: "CloudPulse Explore — unified logs and traces query bar",
        label: "Explore Logs",
      },
      {
        url: "/projects/cloudpulse/slos.png",
        alt: "CloudPulse Service Level Objectives — multi-window burn rates",
        label: "SLOs",
      },
      {
        url: "/projects/cloudpulse/service-auth.png",
        alt: "CloudPulse Service Detail — auth throughput, errors, and latency percentiles",
        label: "Service Detail",
      },
      {
        url: "/projects/cloudpulse/ingestion.png",
        alt: "CloudPulse Ingestion & API Keys — spans, logs, and metrics volume",
        label: "Ingestion & Keys",
      },
    ],
    summary:
      "CloudPulse is a real-time observability platform that ingests millions of events per minute and turns them into dashboards, alerts and traces engineers actually trust during an incident.",
    role: "Lead Full-Stack Engineer",
    client: "CloudPulse Inc.",
    platform: "Web dashboard, ingestion API",
    year: "2025",
    scope: "Architecture, backend, frontend, DevOps",
    liveUrl: "https://cloudpulse.dev",
    techStack: ["Next.js", "Go", "ClickHouse", "Kafka", "Kubernetes"],
    metrics: [
      { value: "4.2M", label: "events / minute ingested" },
      { value: "120ms", label: "p95 query latency" },
      { value: "-38%", label: "infra cost after migration" },
      { value: "99.98%", label: "uptime over 12 months" },
    ],
    problemStatement:
      "On-call engineers were juggling five tools to debug a single incident. Dashboards lagged by minutes, queries timed out at peak, and nobody trusted the alerts.",
    outcome:
      "A single pane of glass with sub-second queries, alert rules that cut noise by 70%, and a mean time to resolution that dropped from 52 to 18 minutes.",
    personas: [
      {
        role: "On-call SRE",
        context: "Woken up at 3am by a page",
        need: "Find the failing service in under a minute",
        painPoint:
          "Alerts with no context and dashboards that are minutes behind",
      },
      {
        role: "Product Engineer",
        context: "Shipping features weekly",
        need: "See the impact of a deploy immediately",
        painPoint: "Has to ask the platform team for every new metric",
      },
      {
        role: "Engineering Manager",
        context: "Reports reliability to leadership",
        need: "Clear SLO trends without spreadsheets",
        painPoint: "Data scattered across tools that disagree",
      },
    ],
    insights: [
      {
        finding:
          "Engineers spent 60% of incident time just correlating logs with metrics.",
        implication:
          "Traces, logs and metrics had to share one timeline and one query bar.",
      },
      {
        finding:
          "Most alerts were ignored because they fired on symptoms, not impact.",
        implication:
          "Alerting was rebuilt around SLO burn rates instead of static thresholds.",
      },
      {
        finding:
          "Postgres could not keep up with high-cardinality time series.",
        implication:
          "Moved the hot path to ClickHouse with materialised rollups.",
      },
    ],
    flow: [
      {
        title: "Ingest",
        detail: "OpenTelemetry collectors stream events into Kafka.",
      },
      {
        title: "Process",
        detail: "Go workers enrich, sample and batch into ClickHouse.",
      },
      {
        title: "Explore",
        detail: "Unified query bar across traces, logs and metrics.",
      },
      {
        title: "Alert",
        detail: "SLO burn-rate rules page the right owner with context.",
      },
    ],
    decisions: [
      {
        label: "Data",
        title: "Columnar storage for the hot path",
        rationale:
          "Time-series queries were scanning millions of rows in Postgres.",
        solution:
          "ClickHouse with materialised views brought p95 down to 120ms.",
      },
      {
        label: "Frontend",
        title: "Streaming dashboards",
        rationale:
          "Polling every 30s made dashboards feel stale during incidents.",
        solution: "Server-sent events push deltas so charts update live.",
      },
      {
        label: "Ops",
        title: "Everything as code",
        rationale: "Manual infrastructure changes caused two outages.",
        solution: "Terraform + Argo CD with preview environments for every PR.",
      },
    ],
    palette: [
      { name: "Signal Blue", hex: "#2D6DC4" },
      { name: "Alert Amber", hex: "#FAD13B" },
      { name: "Graphite", hex: "#151515" },
      { name: "Paper", hex: "#FEFCF4" },
    ],
    reflection:
      "The biggest win was not a technology choice but listening to on-call engineers. Building the query bar first — before any dashboards — shaped everything that followed.",
    deliverables: [
      "System architecture",
      "Ingestion API",
      "Realtime dashboard",
      "Alerting engine",
      "Terraform modules",
      "Runbooks & docs",
    ],
  },
  {
    ...caseBase,
    id: "aether",
    title: "Aether Studio",
    slug: "aether-studio-cms",
    subtitle: "Headless CMS with live collaborative editing",
    category: "DEVELOPER TOOLS",
    eyebrow: "REACT · NODE · POSTGRES",
    duration: "8M",
    pillar: "B",
    artTheme: "editor",
    summary:
      "Aether Studio is a headless CMS where content teams edit together in real time and developers get a typed API, webhooks and instant previews out of the box.",
    role: "Full-Stack Engineer",
    client: "Aether Labs",
    platform: "Web app, REST & GraphQL API",
    year: "2024",
    scope: "Editor, realtime sync, API design",
    liveUrl: "https://aether.studio",
    techStack: ["React", "Node.js", "PostgreSQL", "Yjs", "GraphQL"],
    metrics: [
      { value: "12k", label: "monthly active editors" },
      { value: "35ms", label: "collaboration sync latency" },
      { value: "3x", label: "faster publishing workflow" },
      { value: "4.8★", label: "average customer rating" },
    ],
    problemStatement:
      "Content teams were overwriting each other in a legacy CMS while developers maintained fragile, hand-written API clients for every site.",
    outcome:
      "Conflict-free live editing, generated TypeScript SDKs and preview links that let marketing publish three times faster without a developer in the loop.",
    personas: [
      {
        role: "Content Editor",
        context: "Publishes daily with a team of five",
        need: "Edit together without losing work",
        painPoint: "Last save wins — and someone always loses changes",
      },
      {
        role: "Frontend Developer",
        context: "Builds sites on top of the CMS",
        need: "A typed, predictable API",
        painPoint: "Schema changes silently break production",
      },
      {
        role: "Marketing Lead",
        context: "Runs campaigns on tight deadlines",
        need: "Preview and schedule without tickets",
        painPoint: "Every launch needs a developer to deploy",
      },
    ],
    insights: [
      {
        finding:
          "Editors kept drafts in Google Docs because the CMS felt unsafe.",
        implication:
          "Real-time CRDT editing with presence and history became the core.",
      },
      {
        finding: "Developers lost hours debugging API shape changes.",
        implication: "Schemas generate TypeScript SDKs on every publish.",
      },
      {
        finding: "Previews were the #1 support request.",
        implication: "Every draft gets a shareable, expiring preview URL.",
      },
    ],
    flow: [
      {
        title: "Model",
        detail: "Define content types with a visual schema builder.",
      },
      {
        title: "Write",
        detail: "Edit together with presence, comments and history.",
      },
      { title: "Preview", detail: "Share live previews on any frontend." },
      { title: "Publish", detail: "Schedule releases and fire webhooks." },
    ],
    decisions: [
      {
        label: "Realtime",
        title: "CRDTs over operational transforms",
        rationale: "OT servers were complex to scale horizontally.",
        solution:
          "Yjs documents synced over WebSockets with Postgres snapshots.",
      },
      {
        label: "API",
        title: "Schema-first codegen",
        rationale: "Hand-written clients drifted from the real schema.",
        solution: "GraphQL schema → generated, versioned TypeScript SDK.",
      },
      {
        label: "UX",
        title: "Keyboard-first editor",
        rationale: "Power editors lived on shortcuts in their old tools.",
        solution: "Command palette and slash commands for every action.",
      },
    ],
    palette: [
      { name: "Ink", hex: "#151515" },
      { name: "Studio Blue", hex: "#2D6DC4" },
      { name: "Highlight", hex: "#FAD13B" },
      { name: "Canvas", hex: "#F1EFED" },
    ],
    reflection:
      "Collaboration features are 20% sync engine and 80% trust. Small touches like presence cursors and undo history mattered more than raw speed.",
    deliverables: [
      "Collaborative editor",
      "Schema builder",
      "GraphQL API",
      "TypeScript SDK",
      "Webhooks",
      "Preview service",
    ],
  },
  {
    ...caseBase,
    id: "nexus",
    title: "Nexus Pay",
    slug: "nexus-pay-ledger",
    subtitle: "Double-entry ledger for a payments startup",
    category: "FINTECH",
    eyebrow: "TYPESCRIPT · NESTJS · REDIS",
    duration: "6M",
    pillar: "A",
    artTheme: "ledger",
    summary:
      "Nexus Pay needed a ledger that could never lose a cent. I designed and built an idempotent, double-entry accounting core with reconciliation and an operator dashboard.",
    role: "Backend Lead",
    client: "Nexus Payments",
    platform: "Internal API, ops dashboard",
    year: "2024",
    scope: "Ledger design, APIs, reconciliation",
    liveUrl: "https://nexuspay.io",
    techStack: ["TypeScript", "NestJS", "PostgreSQL", "Redis", "AWS"],
    metrics: [
      { value: "$40M", label: "processed per month" },
      { value: "0", label: "balance mismatches since launch" },
      { value: "900", label: "transactions / second" },
      { value: "6h→5m", label: "daily reconciliation time" },
    ],
    problemStatement:
      "Balances were stored as mutable numbers. Retries created duplicate charges and the finance team reconciled by hand every morning.",
    outcome:
      "An append-only ledger with idempotency keys, automatic reconciliation against bank files and an audit trail regulators signed off on.",
    personas: [
      {
        role: "Finance Operator",
        context: "Reconciles accounts every morning",
        need: "Spot mismatches instantly",
        painPoint: "Six hours of spreadsheets per day",
      },
      {
        role: "Merchant",
        context: "Gets paid out weekly",
        need: "Accurate, predictable payouts",
        painPoint: "Occasional double charges to customers",
      },
      {
        role: "Compliance Officer",
        context: "Prepares for audits",
        need: "A complete, immutable history",
        painPoint: "No trail of who changed what",
      },
    ],
    insights: [
      {
        finding: "Network retries caused 0.3% duplicate transactions.",
        implication:
          "Every write requires an idempotency key enforced in the database.",
      },
      {
        finding: "Mutable balances made audits impossible.",
        implication: "Balances are derived from immutable journal entries.",
      },
      {
        finding: "Bank files arrive in five different formats.",
        implication: "Pluggable parsers feed one reconciliation engine.",
      },
    ],
    flow: [
      { title: "Authorize", detail: "Idempotent API call reserves funds." },
      {
        title: "Journal",
        detail: "Balanced debit and credit entries are written.",
      },
      { title: "Settle", detail: "Batch settlement with the acquiring bank." },
      {
        title: "Reconcile",
        detail: "Bank files matched automatically, exceptions flagged.",
      },
    ],
    decisions: [
      {
        label: "Integrity",
        title: "Append-only journal",
        rationale: "Updates to balances destroyed history.",
        solution:
          "Entries are immutable; corrections are new reversing entries.",
      },
      {
        label: "Reliability",
        title: "Idempotency at the edge",
        rationale: "Clients retry aggressively on timeouts.",
        solution: "Unique keys stored with the response, replayed on retry.",
      },
      {
        label: "Ops",
        title: "Exception-first dashboard",
        rationale: "Operators only care about what is wrong.",
        solution: "The dashboard opens on unmatched items, not totals.",
      },
    ],
    palette: [
      { name: "Ledger Green", hex: "#2F7D5B" },
      { name: "Trust Blue", hex: "#2D6DC4" },
      { name: "Ink", hex: "#151515" },
      { name: "Receipt", hex: "#FEFCF4" },
    ],
    reflection:
      "In fintech, boring is a feature. Saying no to clever shortcuts and choosing immutable data made every later feature simpler.",
    deliverables: [
      "Ledger service",
      "Payments API",
      "Reconciliation engine",
      "Ops dashboard",
      "Audit exports",
    ],
  },
  {
    ...caseBase,
    id: "synthflow",
    title: "SynthFlow AI",
    slug: "synthflow-ai",
    subtitle: "Visual builder for LLM agent workflows",
    category: "AI PRODUCT",
    eyebrow: "NEXT.JS · PYTHON · OPENAI",
    duration: "4M",
    pillar: "B",
    artTheme: "ai",
    summary:
      "SynthFlow lets product teams build, test and deploy AI agent workflows on a visual canvas — no glue code, with evaluation and cost tracking built in.",
    role: "Founding Engineer",
    client: "SynthFlow",
    platform: "Web app, Python runtime",
    year: "2025",
    scope: "Canvas editor, runtime, evals",
    liveUrl: "https://synthflow.ai",
    techStack: ["Next.js", "Python", "FastAPI", "OpenAI", "pgvector"],
    metrics: [
      { value: "2.1k", label: "workflows deployed" },
      { value: "-46%", label: "token cost with caching" },
      { value: "8 min", label: "from idea to deployed agent" },
      { value: "91%", label: "eval pass rate in prod" },
    ],
    problemStatement:
      "Teams prototyped agents in notebooks, then rewrote everything for production. Nobody could tell if a prompt change made things better or worse.",
    outcome:
      "A canvas where the prototype is the production workflow, with versioned prompts, evaluation suites and per-run cost tracking.",
    personas: [
      {
        role: "Product Manager",
        context: "Owns an AI feature",
        need: "Iterate on prompts without engineers",
        painPoint: "Every tweak requires a deploy",
      },
      {
        role: "ML Engineer",
        context: "Responsible for quality",
        need: "Measure regressions before shipping",
        painPoint: "No evals, only vibes",
      },
      {
        role: "CTO",
        context: "Watches the cloud bill",
        need: "Predictable AI spend",
        painPoint: "Token costs spike without warning",
      },
    ],
    insights: [
      {
        finding: "Most workflows reused the same 6 building blocks.",
        implication:
          "A small, composable node library beat a giant plugin system.",
      },
      {
        finding: "Prompt changes broke edge cases silently.",
        implication:
          "Every version runs against a saved eval set before publish.",
      },
      {
        finding: "40% of LLM calls were repeated inputs.",
        implication: "Semantic caching with pgvector cut costs almost in half.",
      },
    ],
    flow: [
      {
        title: "Compose",
        detail: "Drag nodes for prompts, tools and branches.",
      },
      {
        title: "Test",
        detail: "Run with sample inputs and inspect every step.",
      },
      {
        title: "Evaluate",
        detail: "Score against a dataset before publishing.",
      },
      { title: "Deploy", detail: "One click to an API endpoint with tracing." },
    ],
    decisions: [
      {
        label: "Canvas",
        title: "Graph as the source of truth",
        rationale: "Code export drifted from the visual editor.",
        solution:
          "The runtime executes the same JSON graph the canvas renders.",
      },
      {
        label: "Quality",
        title: "Evals as a publish gate",
        rationale: "Regressions reached users before anyone noticed.",
        solution: "Publishing is blocked when the pass rate drops.",
      },
      {
        label: "Cost",
        title: "Semantic cache",
        rationale: "Repeated questions burned tokens.",
        solution: "Embedding similarity serves cached answers safely.",
      },
    ],
    palette: [
      { name: "Synth Violet", hex: "#6D5BD0" },
      { name: "Electric Blue", hex: "#2D6DC4" },
      { name: "Spark", hex: "#FAD13B" },
      { name: "Night", hex: "#151515" },
    ],
    reflection:
      "AI products need the same discipline as any other software — tests, versioning and observability. The canvas was the hook; evals were the moat.",
    deliverables: [
      "Canvas editor",
      "Workflow runtime",
      "Eval suites",
      "Cost dashboard",
      "Public API",
    ],
  },
  {
    ...caseBase,
    id: "kubedeploy",
    title: "KubeDeploy",
    slug: "kubedeploy-cli",
    subtitle: "Zero-config deploys from the terminal",
    category: "OPEN SOURCE",
    eyebrow: "RUST · KUBERNETES · GITHUB ACTIONS",
    duration: "3M",
    pillar: "C",
    artTheme: "terminal",
    summary:
      "KubeDeploy is an open-source CLI that turns any repository into a production Kubernetes deployment with one command — previews, rollbacks and secrets included.",
    role: "Creator & Maintainer",
    client: "Open source",
    platform: "CLI, GitHub Action",
    year: "2023",
    scope: "CLI design, Rust core, docs",
    liveUrl: "https://kubedeploy.sh",
    techStack: ["Rust", "Kubernetes", "Helm", "GitHub Actions", "Docker"],
    metrics: [
      { value: "6.4k", label: "GitHub stars" },
      { value: "90s", label: "average first deploy" },
      { value: "140+", label: "contributors" },
      { value: "1.2M", label: "deploys run" },
    ],
    problemStatement:
      "Small teams wanted Kubernetes reliability without writing hundreds of lines of YAML or hiring a platform engineer.",
    outcome:
      "A single binary that detects your stack, builds the image, writes sane manifests and gives every pull request its own preview URL.",
    personas: [
      {
        role: "Indie Hacker",
        context: "Ships side projects on weekends",
        need: "Deploy in minutes, not days",
        painPoint: "Kubernetes docs are overwhelming",
      },
      {
        role: "Startup Engineer",
        context: "Team of four, no DevOps hire",
        need: "Previews and rollbacks",
        painPoint: "Fragile hand-written YAML",
      },
      {
        role: "Platform Engineer",
        context: "Supports many product teams",
        need: "Golden paths with guardrails",
        painPoint: "Every team reinvents deploys",
      },
    ],
    insights: [
      {
        finding: "80% of apps fit four deployment shapes.",
        implication:
          "Opinionated presets with escape hatches, not endless flags.",
      },
      {
        finding: "Developers feared rollbacks more than deploys.",
        implication:
          "Every release is a tagged, instantly revertible snapshot.",
      },
      {
        finding: "Secrets were the most common source of leaks.",
        implication: "Secrets are encrypted locally and never printed.",
      },
    ],
    flow: [
      {
        title: "Detect",
        detail: "Scans the repo to identify runtime and ports.",
      },
      { title: "Build", detail: "Creates a minimal, cached container image." },
      { title: "Deploy", detail: "Applies manifests with health checks." },
      { title: "Preview", detail: "Comments a live URL on the pull request." },
    ],
    decisions: [
      {
        label: "Core",
        title: "Rust single binary",
        rationale: "Node and Python CLIs had painful installs.",
        solution: "One static binary, starts in 8ms.",
      },
      {
        label: "DX",
        title: "Conventions over config",
        rationale: "Config files were the main drop-off point.",
        solution: "Zero config by default; a kubedeploy.toml only when needed.",
      },
      {
        label: "Community",
        title: "Docs as product",
        rationale: "Issues were mostly questions.",
        solution:
          "Interactive docs with copy-paste recipes for every framework.",
      },
    ],
    palette: [
      { name: "Terminal Black", hex: "#151515" },
      { name: "Prompt Green", hex: "#3FB950" },
      { name: "Kube Blue", hex: "#2D6DC4" },
      { name: "Cursor Yellow", hex: "#FAD13B" },
    ],
    reflection:
      "Open source taught me to design for the first five minutes. If the first deploy is magical, people forgive almost anything else.",
    deliverables: [
      "Rust CLI",
      "GitHub Action",
      "Helm presets",
      "Documentation site",
      "Plugin API",
    ],
  },
];

export const DEFAULT_ABOUT: About = {
  roles: [
    {
      title: "Software Developer",
      caption: "Prodios Lab · since Aug 2023",
      badge: "BY DAY",
      photo: photo("code", "Shipping at the desk"),
    },
    {
      title: "Full-Stack Builder",
      caption: "React · Next.js · NestJS · tRPC",
      badge: "BUILD MODE",
      photo: photo("keyboard", "Late-night refactors"),
    },
    {
      title: "Weekend Explorer",
      caption: "Photography, cricket & treks",
      badge: "WEEKENDS",
      photo: photo("mountain", "Somewhere above the clouds"),
    },
  ],
  story:
    "I am Rakesh Kumar Swain from Odisha — MSc Computer Science from Utkal University, trained as a full-stack developer at Masai School. I began professionally at SearchingYard in Bhubaneswar, and today I build e-governance platforms at Prodios Lab for the Government of Uttarakhand: citizen services like Apuni Sarkar and the UCC portal, with secure payments, Aadhaar authentication and type-safe APIs end to end.",
  stats: [
    { value: "2022", label: "Coding professionally since" },
    { value: "63", label: "Public GitHub repos" },
    { value: "4", label: "Live govt & festival platforms" },
    { value: "∞", label: "Cups of tea" },
  ],
  counterValue: "63",
  counterLabel: "public GitHub repos",
  song: { title: "Midnight Commit", artist: "Lo-Fi Compiler", cover: null },
  rituals: [
    "Morning standup with chai",
    "Deep work, notifications off",
    "Code review before lunch",
    "Evening walk, no screens",
    "Read one engineering blog",
  ],
  checklist: [
    { label: "Ship citizen-service features", done: true },
    { label: "Review type-safe API PRs", done: true },
    { label: "Keep learning AI agents", done: false },
    { label: "Publish a new blog post", done: false },
    { label: "Volleyball on the weekend", done: false },
  ],
  stack: [
    photo("desk", "Battle station"),
    photo("mountain", "Kedarkantha summit"),
    photo("coffee", "Fuel for deploys"),
    photo("city", "Conference trip"),
    photo("forest", "Weekend trail"),
  ],
  snapshots: [
    photo("ocean", "Offline mode"),
    photo("night", "Night shift"),
    photo("sunset", "Golden hour walk"),
  ],
  envelopeTitle: "Open the envelope",
  envelopePhotos: [
    photo("mountain", "Trail"),
    photo("desk", "Desk"),
    photo("sunset", "Sunset"),
    photo("code", "Hackathon"),
    photo("coffee", "Coffee"),
  ],
};

export const DEFAULT_PLAYGROUND: Playground = {
  titleLead: "If my life was",
  titleScript: "a movie",
  intro:
    "Behind-the-scenes frames — desks, trails, hackathons and late-night deploys. Select any frame to view.",
  frames: [
    {
      title: "Opening Scene",
      caption: "Where it all compiles",
      photo: photo("desk", "Desk"),
      shape: "portrait",
    },
    {
      title: "The Climb",
      caption: "Weekend summit push",
      photo: photo("mountain", "Mountain"),
      shape: "square",
    },
    {
      title: "Night Shift",
      caption: "Deploying at 2am",
      photo: photo("night", "Night"),
      shape: "landscape",
    },
    {
      title: "Fuel",
      caption: "Third cup today",
      photo: photo("coffee", "Coffee"),
      shape: "square",
    },
    {
      title: "Hackathon",
      caption: "36 hours, one idea",
      photo: photo("code", "Code"),
      shape: "portrait",
    },
    {
      title: "Golden Hour",
      caption: "Logging off on time",
      photo: photo("sunset", "Sunset"),
      shape: "landscape",
    },
    {
      title: "City Lights",
      caption: "Conference season",
      photo: photo("city", "City"),
      shape: "portrait",
    },
    {
      title: "Low Tide",
      caption: "Offline by choice",
      photo: photo("ocean", "Ocean"),
      shape: "square",
    },
    {
      title: "Mechanical",
      caption: "Clicky keys only",
      photo: photo("keyboard", "Keyboard"),
      shape: "landscape",
    },
    {
      title: "Into the Woods",
      caption: "Thinking without tabs",
      photo: photo("forest", "Forest"),
      shape: "portrait",
    },
    {
      title: "Base Camp",
      caption: "Tents & tea",
      photo: photo("mountain", "Camp"),
      shape: "landscape",
    },
    {
      title: "Ship It",
      caption: "Green checks everywhere",
      photo: photo("code", "Ship"),
      shape: "square",
    },
  ],
};

export const DEFAULT_BLOGS: BlogPost[] = [
  {
    id: "blog-1",
    title: "Designing Idempotent Payment APIs in Node & Postgres",
    slug: "idempotent-payment-apis-postgres",
    excerpt:
      "How we eliminated duplicate charges during network retries using idempotency keys, advisory locks, and serializable ledger writes.",
    category: "Backend",
    publishedAt: "Nov 2026",
    readTime: "6 min read",
    cover: null,
    scene: "code",
    tags: ["PostgreSQL", "Node.js", "Distributed Systems", "Fintech"],
    featured: true,
    content: `Retries are inevitable on mobile networks and flaky webhooks. If your payment endpoint isn't idempotent, a single timeout can charge a customer twice.

## Why naive unique constraints aren't enough

Putting a unique index on an order ID catches obvious duplicates, but it doesn't help when a client retries while the first request is still in-flight talking to a downstream gateway.

## The idempotency key pattern

Every mutating request carries an Idempotency-Key header generated by the client. Before touching any external provider, we insert the key into an idempotency_keys table with status = 'processing' inside a short transaction.

If a concurrent request arrives with the same key, it either waits briefly or returns 409 Conflict with a Retry-After header. Once the first request finishes, we store the serialized HTTP response and replay it verbatim for any future retry.

## Keeping the ledger append-only

Instead of updating a balance column in place, every transfer writes balanced debit and credit entries. That makes reconciliation trivial and gives auditors a complete trail without extra logging infrastructure.`,
  },
  {
    id: "blog-2",
    title: "Zero-Downtime Schema Migrations at 50M Rows",
    slug: "zero-downtime-schema-migrations",
    excerpt:
      "A practical checklist for expand-and-contract migrations in Postgres without locking production traffic.",
    category: "Database",
    publishedAt: "Oct 2026",
    readTime: "5 min read",
    cover: null,
    scene: "desk",
    tags: ["PostgreSQL", "DevOps", "Migrations"],
    featured: false,
    content: `Adding a NOT NULL column with a volatile default or renaming a column directly in production is the fastest way to trigger an incident.

## Expand, backfill, switch, contract

Always split breaking schema changes into four small deploys. First, add the new nullable column or table. Second, dual-write from application code and backfill historical rows in small batches with throttled pauses.

## Watch your lock timeout

Every migration script should start with SET lock_timeout = '2s' and SET statement_timeout = '30s'. If a migration can't acquire a lock quickly, it should fail fast instead of queueing every incoming query behind it.

## Creating indexes concurrently

Never run plain CREATE INDEX on a hot table. Use CREATE INDEX CONCURRENTLY outside a transaction block so reads and writes keep flowing while Postgres builds the index in the background.`,
  },
  {
    id: "blog-3",
    title: "Making Scroll Animations Feel Physical on the Web",
    slug: "physical-scroll-animations-web",
    excerpt:
      "Notes on spring physics, sticky containers, GPU-composited transforms, and why overflow-x: clip beats overflow-x: hidden.",
    category: "Frontend",
    publishedAt: "Sep 2026",
    readTime: "4 min read",
    cover: null,
    scene: "keyboard",
    tags: ["React", "Motion", "CSS", "UI Craft"],
    featured: false,
    content: `Great web motion shouldn't feel like a PowerPoint slide. It should respond directly to the user's pointer and scroll momentum.

## Stick to transform and opacity

Animating layout properties like width, height, or top forces the browser to recalculate layout on every frame. Stick to translate, scale, rotate, and opacity so work stays on the compositor thread.

## The sticky + overflow trap

One of the most common bugs with scroll-linked sticky sections is putting overflow-x: hidden on html or body. That turns the page into a scroll container and silently disables position: sticky. Switching to overflow-x: clip solves horizontal overflow without breaking sticky layouts.`,
  },
  {
    id: "blog-4",
    title: "Running Self-Hosted MinIO & Postgres for Side Projects",
    slug: "self-hosted-minio-postgres-docker",
    excerpt:
      "A lightweight Docker Compose setup that gives you S3-compatible media uploads and local Postgres in under 30 seconds.",
    category: "Infrastructure",
    publishedAt: "Aug 2026",
    readTime: "5 min read",
    cover: null,
    scene: "night",
    tags: ["Docker", "MinIO", "Payload CMS", "Self-Hosting"],
    featured: false,
    content: `You don't need three cloud accounts just to build a portfolio or SaaS prototype with file uploads and a relational database.

## S3 API locally with MinIO

MinIO speaks the exact same S3 protocol as AWS S3 and Cloudflare R2. With forcePathStyle enabled in your S3 client, you can upload images locally during development and swap only environment variables when deploying to production.

## Keep volumes named and backups simple

Use named Docker volumes for Postgres and MinIO data so recreating containers never wipes your work, and schedule a daily pg_dump to an offsite bucket once you go live.`,
  },
];

export const DEFAULT_EXPERIENCES: ExperienceItem[] = [
  {
    id: "exp-1",
    role: "Software Developer",
    company: "Prodios Lab",
    location: "Dehradun",
    period: "Aug 2023 — Present",
    type: "Full-time",
    summary:
      "Contributing to multiple e-Governance projects for the Government of Uttarakhand — Apuni Sarkar (e-Services), ITDA Portal, Uniform Civil Code (UCC Uttarakhand) and UKSRL (Uttarakhand Rural Livelihoods Mission).",
    highlights: [
      "Led the frontend and backend implementation for critical platforms using React.js, Next.js, NestJS, tRPC, ts-rest and Prisma.",
      "Integrated third-party services like Aadhaar Authentication, CSC Payment Gateway and SBI Payment Gateway to enable secure and reliable digital service delivery.",
      "Developed and maintained a custom CMS for the Positive Mind Care App, enabling streamlined content management for mental health services.",
      "Built dynamic, user-friendly UI components using shadcn/ui for consistent and accessible experiences across platforms.",
      "Ensured robust API communication and type safety with tRPC & ts-rest, improving developer productivity and reducing bugs.",
      "Collaborate closely with government stakeholders and internal teams to align digital solutions with public-service goals and compliance standards.",
    ],
    techStack: [
      "React",
      "Next.js",
      "NestJS",
      "Node.js",
      "TypeScript",
      "tRPC",
      "ts-rest",
      "Prisma",
      "Tailwind CSS",
      "shadcn/ui",
    ],
    companyUrl: "",
  },
  {
    id: "exp-2",
    role: "Software Developer",
    company: "SearchingYard Software Private Limited",
    location: "Bhubaneswar",
    period: "Dec 2022 — Jun 2023",
    type: "Full-time",
    summary:
      "Developed and maintained web applications using the MERN stack, ensuring end-to-end functionality and performance across front-end, back-end APIs and data storage.",
    highlights: [
      "Created user-friendly, visually appealing and responsive React.js interfaces for optimal experiences across devices and browsers.",
      "Designed server-side logic with Node.js and Express.js for data processing, user authentication and API development under concurrent load.",
      "Optimised application performance for fast loading times and smooth interactions by identifying and removing bottlenecks.",
    ],
    techStack: [
      "React",
      "Node.js",
      "Express.js",
      "MongoDB",
      "JavaScript",
      "HTML5",
      "CSS",
      "Tailwind CSS",
    ],
    companyUrl: "",
  },
];

export const DEFAULT_EDUCATION: EducationItem[] = [
  {
    id: "edu-1",
    degree: "MSc (Computer Science)",
    institution: "Utkal University",
    location: "Odisha",
    period: "Aug 2018 — Oct 2020",
    grade: "GPA 7.8",
    summary:
      "Masters in Computer Science (UGC), with extensive study of DSA and programming languages.",
    highlights: [
      "Studied concepts of DSA and other coding languages extensively as part of the curriculum.",
    ],
    coursework: ["Data Structures & Algorithms", "Programming Languages"],
  },
  {
    id: "edu-2",
    degree: "BSc (Computer Science)",
    institution: "Utkal University",
    location: "Odisha",
    period: "Jul 2015 — Jun 2018",
    grade: "82%",
    summary: "Bachelors in Computer Science.",
    highlights: [],
    coursework: [],
  },
  {
    id: "edu-3",
    degree: "Full Stack Development (Certification)",
    institution: "Masai School",
    location: "Bengaluru",
    period: "2023",
    grade: "Certified",
    summary:
      "Extensive training in web designing and development — designed a fully functional dynamic e-commerce webapp and 3 more major projects from scratch.",
    highlights: [
      "Gained experience working in a real-life tech environment alongside seasoned, experienced developers.",
      "Worked on projects in teams and individually; received extremely positive feedback from mentors.",
    ],
    coursework: ["HTML5", "CSS", "JavaScript", "React", "Node.js", "MongoDB"],
  },
];
