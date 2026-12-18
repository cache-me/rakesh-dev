import type { About, BlogPost, EducationItem, ExperienceItem, Playground, Profile, Project, Scene } from './types'

const photo = (scene: Scene, caption: string) => ({ image: null, caption, scene })

export const DEFAULT_PROFILE: Profile = {
  name: 'Rakesh Swain',
  role: 'Full-Stack Developer',
  headlineTop: 'Multidisciplinary',
  headlineBottom: 'developer',
  availabilityText: 'Taking up projects',
  availabilityActive: true,
  bio: 'Full-Stack Software Engineer with 4+ years building scalable web platforms, developer tools, and high-craft digital products.',
  greetings: ['HELLO', 'வணக்கம்', 'こんにちは', 'Hola', 'नमस्ते'],
  pillars: [
    {
      code: 'A',
      label: 'Systems',
      bio: 'Designing resilient backends, event pipelines and APIs that stay calm under real-world traffic and scale without drama.',
    },
    {
      code: 'B',
      label: 'Interfaces',
      bio: 'Crafting fast, accessible interfaces with motion and detail — product UI that feels as good as it looks.',
    },
    {
      code: 'C',
      label: 'Infrastructure',
      bio: 'Shipping with confidence through CI/CD, containers, observability and cloud infrastructure written as code.',
    },
  ],
  backdrop: null,
  heroVideo: null,
  statement:
    'I build reliable products end to end — from database schema and APIs to pixel-perfect interfaces — and I care about the craft at every layer.',
  email: 'rakeshswain2k26@gmail.com',
  phone: '+91 78946 82213',
  githubUrl: 'https://github.com/cache-me',
  linkedinUrl: 'https://www.linkedin.com/in/rakesh-kumar-swain-8259a7164',
  services: [
    'Web App',
    'SaaS Platform',
    'API / Backend',
    'Dashboard',
    'E-commerce',
    'DevOps / Cloud',
    'AI Integration',
    'Performance Audit',
  ],
}

const caseBase = {
  cover: null,
  screenshot: null,
  repoUrl: 'https://github.com',
}

export const DEFAULT_PROJECTS: Project[] = [
  {
    ...caseBase,
    id: 'cloudpulse',
    title: 'CloudPulse',
    slug: 'cloudpulse-telemetry',
    subtitle: 'Real-time telemetry for distributed systems',
    category: 'OBSERVABILITY',
    eyebrow: 'NEXT.JS · GO · CLICKHOUSE',
    duration: '1Y',
    pillar: 'A',
    artTheme: 'dashboard',
    summary:
      'CloudPulse is a real-time observability platform that ingests millions of events per minute and turns them into dashboards, alerts and traces engineers actually trust during an incident.',
    role: 'Lead Full-Stack Engineer',
    client: 'CloudPulse Inc.',
    platform: 'Web dashboard, ingestion API',
    year: '2025',
    scope: 'Architecture, backend, frontend, DevOps',
    liveUrl: 'https://cloudpulse.dev',
    techStack: ['Next.js', 'Go', 'ClickHouse', 'Kafka', 'Kubernetes'],
    metrics: [
      { value: '4.2M', label: 'events / minute ingested' },
      { value: '120ms', label: 'p95 query latency' },
      { value: '-38%', label: 'infra cost after migration' },
      { value: '99.98%', label: 'uptime over 12 months' },
    ],
    problemStatement:
      'On-call engineers were juggling five tools to debug a single incident. Dashboards lagged by minutes, queries timed out at peak, and nobody trusted the alerts.',
    outcome:
      'A single pane of glass with sub-second queries, alert rules that cut noise by 70%, and a mean time to resolution that dropped from 52 to 18 minutes.',
    personas: [
      {
        role: 'On-call SRE',
        context: 'Woken up at 3am by a page',
        need: 'Find the failing service in under a minute',
        painPoint: 'Alerts with no context and dashboards that are minutes behind',
      },
      {
        role: 'Product Engineer',
        context: 'Shipping features weekly',
        need: 'See the impact of a deploy immediately',
        painPoint: 'Has to ask the platform team for every new metric',
      },
      {
        role: 'Engineering Manager',
        context: 'Reports reliability to leadership',
        need: 'Clear SLO trends without spreadsheets',
        painPoint: 'Data scattered across tools that disagree',
      },
    ],
    insights: [
      {
        finding: 'Engineers spent 60% of incident time just correlating logs with metrics.',
        implication: 'Traces, logs and metrics had to share one timeline and one query bar.',
      },
      {
        finding: 'Most alerts were ignored because they fired on symptoms, not impact.',
        implication: 'Alerting was rebuilt around SLO burn rates instead of static thresholds.',
      },
      {
        finding: 'Postgres could not keep up with high-cardinality time series.',
        implication: 'Moved the hot path to ClickHouse with materialised rollups.',
      },
    ],
    flow: [
      { title: 'Ingest', detail: 'OpenTelemetry collectors stream events into Kafka.' },
      { title: 'Process', detail: 'Go workers enrich, sample and batch into ClickHouse.' },
      { title: 'Explore', detail: 'Unified query bar across traces, logs and metrics.' },
      { title: 'Alert', detail: 'SLO burn-rate rules page the right owner with context.' },
    ],
    decisions: [
      {
        label: 'Data',
        title: 'Columnar storage for the hot path',
        rationale: 'Time-series queries were scanning millions of rows in Postgres.',
        solution: 'ClickHouse with materialised views brought p95 down to 120ms.',
      },
      {
        label: 'Frontend',
        title: 'Streaming dashboards',
        rationale: 'Polling every 30s made dashboards feel stale during incidents.',
        solution: 'Server-sent events push deltas so charts update live.',
      },
      {
        label: 'Ops',
        title: 'Everything as code',
        rationale: 'Manual infrastructure changes caused two outages.',
        solution: 'Terraform + Argo CD with preview environments for every PR.',
      },
    ],
    palette: [
      { name: 'Signal Blue', hex: '#2D6DC4' },
      { name: 'Alert Amber', hex: '#FAD13B' },
      { name: 'Graphite', hex: '#151515' },
      { name: 'Paper', hex: '#FEFCF4' },
    ],
    reflection:
      'The biggest win was not a technology choice but listening to on-call engineers. Building the query bar first — before any dashboards — shaped everything that followed.',
    deliverables: [
      'System architecture',
      'Ingestion API',
      'Realtime dashboard',
      'Alerting engine',
      'Terraform modules',
      'Runbooks & docs',
    ],
  },
  {
    ...caseBase,
    id: 'aether',
    title: 'Aether Studio',
    slug: 'aether-studio-cms',
    subtitle: 'Headless CMS with live collaborative editing',
    category: 'DEVELOPER TOOLS',
    eyebrow: 'REACT · NODE · POSTGRES',
    duration: '8M',
    pillar: 'B',
    artTheme: 'editor',
    summary:
      'Aether Studio is a headless CMS where content teams edit together in real time and developers get a typed API, webhooks and instant previews out of the box.',
    role: 'Full-Stack Engineer',
    client: 'Aether Labs',
    platform: 'Web app, REST & GraphQL API',
    year: '2024',
    scope: 'Editor, realtime sync, API design',
    liveUrl: 'https://aether.studio',
    techStack: ['React', 'Node.js', 'PostgreSQL', 'Yjs', 'GraphQL'],
    metrics: [
      { value: '12k', label: 'monthly active editors' },
      { value: '35ms', label: 'collaboration sync latency' },
      { value: '3x', label: 'faster publishing workflow' },
      { value: '4.8★', label: 'average customer rating' },
    ],
    problemStatement:
      'Content teams were overwriting each other in a legacy CMS while developers maintained fragile, hand-written API clients for every site.',
    outcome:
      'Conflict-free live editing, generated TypeScript SDKs and preview links that let marketing publish three times faster without a developer in the loop.',
    personas: [
      {
        role: 'Content Editor',
        context: 'Publishes daily with a team of five',
        need: 'Edit together without losing work',
        painPoint: 'Last save wins — and someone always loses changes',
      },
      {
        role: 'Frontend Developer',
        context: 'Builds sites on top of the CMS',
        need: 'A typed, predictable API',
        painPoint: 'Schema changes silently break production',
      },
      {
        role: 'Marketing Lead',
        context: 'Runs campaigns on tight deadlines',
        need: 'Preview and schedule without tickets',
        painPoint: 'Every launch needs a developer to deploy',
      },
    ],
    insights: [
      {
        finding: 'Editors kept drafts in Google Docs because the CMS felt unsafe.',
        implication: 'Real-time CRDT editing with presence and history became the core.',
      },
      {
        finding: 'Developers lost hours debugging API shape changes.',
        implication: 'Schemas generate TypeScript SDKs on every publish.',
      },
      {
        finding: 'Previews were the #1 support request.',
        implication: 'Every draft gets a shareable, expiring preview URL.',
      },
    ],
    flow: [
      { title: 'Model', detail: 'Define content types with a visual schema builder.' },
      { title: 'Write', detail: 'Edit together with presence, comments and history.' },
      { title: 'Preview', detail: 'Share live previews on any frontend.' },
      { title: 'Publish', detail: 'Schedule releases and fire webhooks.' },
    ],
    decisions: [
      {
        label: 'Realtime',
        title: 'CRDTs over operational transforms',
        rationale: 'OT servers were complex to scale horizontally.',
        solution: 'Yjs documents synced over WebSockets with Postgres snapshots.',
      },
      {
        label: 'API',
        title: 'Schema-first codegen',
        rationale: 'Hand-written clients drifted from the real schema.',
        solution: 'GraphQL schema → generated, versioned TypeScript SDK.',
      },
      {
        label: 'UX',
        title: 'Keyboard-first editor',
        rationale: 'Power editors lived on shortcuts in their old tools.',
        solution: 'Command palette and slash commands for every action.',
      },
    ],
    palette: [
      { name: 'Ink', hex: '#151515' },
      { name: 'Studio Blue', hex: '#2D6DC4' },
      { name: 'Highlight', hex: '#FAD13B' },
      { name: 'Canvas', hex: '#F1EFED' },
    ],
    reflection:
      'Collaboration features are 20% sync engine and 80% trust. Small touches like presence cursors and undo history mattered more than raw speed.',
    deliverables: ['Collaborative editor', 'Schema builder', 'GraphQL API', 'TypeScript SDK', 'Webhooks', 'Preview service'],
  },
  {
    ...caseBase,
    id: 'nexus',
    title: 'Nexus Pay',
    slug: 'nexus-pay-ledger',
    subtitle: 'Double-entry ledger for a payments startup',
    category: 'FINTECH',
    eyebrow: 'TYPESCRIPT · NESTJS · REDIS',
    duration: '6M',
    pillar: 'A',
    artTheme: 'ledger',
    summary:
      'Nexus Pay needed a ledger that could never lose a cent. I designed and built an idempotent, double-entry accounting core with reconciliation and an operator dashboard.',
    role: 'Backend Lead',
    client: 'Nexus Payments',
    platform: 'Internal API, ops dashboard',
    year: '2024',
    scope: 'Ledger design, APIs, reconciliation',
    liveUrl: 'https://nexuspay.io',
    techStack: ['TypeScript', 'NestJS', 'PostgreSQL', 'Redis', 'AWS'],
    metrics: [
      { value: '$40M', label: 'processed per month' },
      { value: '0', label: 'balance mismatches since launch' },
      { value: '900', label: 'transactions / second' },
      { value: '6h→5m', label: 'daily reconciliation time' },
    ],
    problemStatement:
      'Balances were stored as mutable numbers. Retries created duplicate charges and the finance team reconciled by hand every morning.',
    outcome:
      'An append-only ledger with idempotency keys, automatic reconciliation against bank files and an audit trail regulators signed off on.',
    personas: [
      {
        role: 'Finance Operator',
        context: 'Reconciles accounts every morning',
        need: 'Spot mismatches instantly',
        painPoint: 'Six hours of spreadsheets per day',
      },
      {
        role: 'Merchant',
        context: 'Gets paid out weekly',
        need: 'Accurate, predictable payouts',
        painPoint: 'Occasional double charges to customers',
      },
      {
        role: 'Compliance Officer',
        context: 'Prepares for audits',
        need: 'A complete, immutable history',
        painPoint: 'No trail of who changed what',
      },
    ],
    insights: [
      {
        finding: 'Network retries caused 0.3% duplicate transactions.',
        implication: 'Every write requires an idempotency key enforced in the database.',
      },
      {
        finding: 'Mutable balances made audits impossible.',
        implication: 'Balances are derived from immutable journal entries.',
      },
      {
        finding: 'Bank files arrive in five different formats.',
        implication: 'Pluggable parsers feed one reconciliation engine.',
      },
    ],
    flow: [
      { title: 'Authorize', detail: 'Idempotent API call reserves funds.' },
      { title: 'Journal', detail: 'Balanced debit and credit entries are written.' },
      { title: 'Settle', detail: 'Batch settlement with the acquiring bank.' },
      { title: 'Reconcile', detail: 'Bank files matched automatically, exceptions flagged.' },
    ],
    decisions: [
      {
        label: 'Integrity',
        title: 'Append-only journal',
        rationale: 'Updates to balances destroyed history.',
        solution: 'Entries are immutable; corrections are new reversing entries.',
      },
      {
        label: 'Reliability',
        title: 'Idempotency at the edge',
        rationale: 'Clients retry aggressively on timeouts.',
        solution: 'Unique keys stored with the response, replayed on retry.',
      },
      {
        label: 'Ops',
        title: 'Exception-first dashboard',
        rationale: 'Operators only care about what is wrong.',
        solution: 'The dashboard opens on unmatched items, not totals.',
      },
    ],
    palette: [
      { name: 'Ledger Green', hex: '#2F7D5B' },
      { name: 'Trust Blue', hex: '#2D6DC4' },
      { name: 'Ink', hex: '#151515' },
      { name: 'Receipt', hex: '#FEFCF4' },
    ],
    reflection:
      'In fintech, boring is a feature. Saying no to clever shortcuts and choosing immutable data made every later feature simpler.',
    deliverables: ['Ledger service', 'Payments API', 'Reconciliation engine', 'Ops dashboard', 'Audit exports'],
  },
  {
    ...caseBase,
    id: 'synthflow',
    title: 'SynthFlow AI',
    slug: 'synthflow-ai',
    subtitle: 'Visual builder for LLM agent workflows',
    category: 'AI PRODUCT',
    eyebrow: 'NEXT.JS · PYTHON · OPENAI',
    duration: '4M',
    pillar: 'B',
    artTheme: 'ai',
    summary:
      'SynthFlow lets product teams build, test and deploy AI agent workflows on a visual canvas — no glue code, with evaluation and cost tracking built in.',
    role: 'Founding Engineer',
    client: 'SynthFlow',
    platform: 'Web app, Python runtime',
    year: '2025',
    scope: 'Canvas editor, runtime, evals',
    liveUrl: 'https://synthflow.ai',
    techStack: ['Next.js', 'Python', 'FastAPI', 'OpenAI', 'pgvector'],
    metrics: [
      { value: '2.1k', label: 'workflows deployed' },
      { value: '-46%', label: 'token cost with caching' },
      { value: '8 min', label: 'from idea to deployed agent' },
      { value: '91%', label: 'eval pass rate in prod' },
    ],
    problemStatement:
      'Teams prototyped agents in notebooks, then rewrote everything for production. Nobody could tell if a prompt change made things better or worse.',
    outcome:
      'A canvas where the prototype is the production workflow, with versioned prompts, evaluation suites and per-run cost tracking.',
    personas: [
      {
        role: 'Product Manager',
        context: 'Owns an AI feature',
        need: 'Iterate on prompts without engineers',
        painPoint: 'Every tweak requires a deploy',
      },
      {
        role: 'ML Engineer',
        context: 'Responsible for quality',
        need: 'Measure regressions before shipping',
        painPoint: 'No evals, only vibes',
      },
      {
        role: 'CTO',
        context: 'Watches the cloud bill',
        need: 'Predictable AI spend',
        painPoint: 'Token costs spike without warning',
      },
    ],
    insights: [
      {
        finding: 'Most workflows reused the same 6 building blocks.',
        implication: 'A small, composable node library beat a giant plugin system.',
      },
      {
        finding: 'Prompt changes broke edge cases silently.',
        implication: 'Every version runs against a saved eval set before publish.',
      },
      {
        finding: '40% of LLM calls were repeated inputs.',
        implication: 'Semantic caching with pgvector cut costs almost in half.',
      },
    ],
    flow: [
      { title: 'Compose', detail: 'Drag nodes for prompts, tools and branches.' },
      { title: 'Test', detail: 'Run with sample inputs and inspect every step.' },
      { title: 'Evaluate', detail: 'Score against a dataset before publishing.' },
      { title: 'Deploy', detail: 'One click to an API endpoint with tracing.' },
    ],
    decisions: [
      {
        label: 'Canvas',
        title: 'Graph as the source of truth',
        rationale: 'Code export drifted from the visual editor.',
        solution: 'The runtime executes the same JSON graph the canvas renders.',
      },
      {
        label: 'Quality',
        title: 'Evals as a publish gate',
        rationale: 'Regressions reached users before anyone noticed.',
        solution: 'Publishing is blocked when the pass rate drops.',
      },
      {
        label: 'Cost',
        title: 'Semantic cache',
        rationale: 'Repeated questions burned tokens.',
        solution: 'Embedding similarity serves cached answers safely.',
      },
    ],
    palette: [
      { name: 'Synth Violet', hex: '#6D5BD0' },
      { name: 'Electric Blue', hex: '#2D6DC4' },
      { name: 'Spark', hex: '#FAD13B' },
      { name: 'Night', hex: '#151515' },
    ],
    reflection:
      'AI products need the same discipline as any other software — tests, versioning and observability. The canvas was the hook; evals were the moat.',
    deliverables: ['Canvas editor', 'Workflow runtime', 'Eval suites', 'Cost dashboard', 'Public API'],
  },
  {
    ...caseBase,
    id: 'kubedeploy',
    title: 'KubeDeploy',
    slug: 'kubedeploy-cli',
    subtitle: 'Zero-config deploys from the terminal',
    category: 'OPEN SOURCE',
    eyebrow: 'RUST · KUBERNETES · GITHUB ACTIONS',
    duration: '3M',
    pillar: 'C',
    artTheme: 'terminal',
    summary:
      'KubeDeploy is an open-source CLI that turns any repository into a production Kubernetes deployment with one command — previews, rollbacks and secrets included.',
    role: 'Creator & Maintainer',
    client: 'Open source',
    platform: 'CLI, GitHub Action',
    year: '2023',
    scope: 'CLI design, Rust core, docs',
    liveUrl: 'https://kubedeploy.sh',
    techStack: ['Rust', 'Kubernetes', 'Helm', 'GitHub Actions', 'Docker'],
    metrics: [
      { value: '6.4k', label: 'GitHub stars' },
      { value: '90s', label: 'average first deploy' },
      { value: '140+', label: 'contributors' },
      { value: '1.2M', label: 'deploys run' },
    ],
    problemStatement:
      'Small teams wanted Kubernetes reliability without writing hundreds of lines of YAML or hiring a platform engineer.',
    outcome:
      'A single binary that detects your stack, builds the image, writes sane manifests and gives every pull request its own preview URL.',
    personas: [
      {
        role: 'Indie Hacker',
        context: 'Ships side projects on weekends',
        need: 'Deploy in minutes, not days',
        painPoint: 'Kubernetes docs are overwhelming',
      },
      {
        role: 'Startup Engineer',
        context: 'Team of four, no DevOps hire',
        need: 'Previews and rollbacks',
        painPoint: 'Fragile hand-written YAML',
      },
      {
        role: 'Platform Engineer',
        context: 'Supports many product teams',
        need: 'Golden paths with guardrails',
        painPoint: 'Every team reinvents deploys',
      },
    ],
    insights: [
      {
        finding: '80% of apps fit four deployment shapes.',
        implication: 'Opinionated presets with escape hatches, not endless flags.',
      },
      {
        finding: 'Developers feared rollbacks more than deploys.',
        implication: 'Every release is a tagged, instantly revertible snapshot.',
      },
      {
        finding: 'Secrets were the most common source of leaks.',
        implication: 'Secrets are encrypted locally and never printed.',
      },
    ],
    flow: [
      { title: 'Detect', detail: 'Scans the repo to identify runtime and ports.' },
      { title: 'Build', detail: 'Creates a minimal, cached container image.' },
      { title: 'Deploy', detail: 'Applies manifests with health checks.' },
      { title: 'Preview', detail: 'Comments a live URL on the pull request.' },
    ],
    decisions: [
      {
        label: 'Core',
        title: 'Rust single binary',
        rationale: 'Node and Python CLIs had painful installs.',
        solution: 'One static binary, starts in 8ms.',
      },
      {
        label: 'DX',
        title: 'Conventions over config',
        rationale: 'Config files were the main drop-off point.',
        solution: 'Zero config by default; a kubedeploy.toml only when needed.',
      },
      {
        label: 'Community',
        title: 'Docs as product',
        rationale: 'Issues were mostly questions.',
        solution: 'Interactive docs with copy-paste recipes for every framework.',
      },
    ],
    palette: [
      { name: 'Terminal Black', hex: '#151515' },
      { name: 'Prompt Green', hex: '#3FB950' },
      { name: 'Kube Blue', hex: '#2D6DC4' },
      { name: 'Cursor Yellow', hex: '#FAD13B' },
    ],
    reflection:
      'Open source taught me to design for the first five minutes. If the first deploy is magical, people forgive almost anything else.',
    deliverables: ['Rust CLI', 'GitHub Action', 'Helm presets', 'Documentation site', 'Plugin API'],
  },
]

export const DEFAULT_ABOUT: About = {
  roles: [
    {
      title: 'Full-Stack Engineer',
      caption: '4+ years · 30+ shipped products',
      badge: 'BY DAY',
      photo: photo('code', 'Shipping at the desk'),
    },
    {
      title: 'Systems Builder',
      caption: 'APIs, queues & cloud infra',
      badge: 'BY NIGHT',
      photo: photo('keyboard', 'Late-night refactors'),
    },
    {
      title: 'Weekend Explorer',
      caption: 'Treks, coffee & side projects',
      badge: 'WEEKENDS',
      photo: photo('mountain', 'Somewhere above the clouds'),
    },
  ],
  story:
    'I started by breaking my family computer and fixing it before anyone noticed. Today I design systems end to end — database schemas, APIs, infrastructure and the interfaces people touch. I care about clean architecture, fast feedback loops and the small details that make software feel effortless.',
  stats: [
    { value: '4+', label: 'Years building' },
    { value: '30+', label: 'Products shipped' },
    { value: '12', label: 'Open-source repos' },
    { value: '∞', label: 'Cups of coffee' },
  ],
  counterValue: '128',
  counterLabel: 'day commit streak',
  song: { title: 'Midnight Commit', artist: 'Lo-Fi Compiler', cover: null },
  rituals: [
    'Morning standup with chai',
    'Deep work, notifications off',
    'Code review before lunch',
    'Evening walk, no screens',
    'Read one engineering blog',
  ],
  checklist: [
    { label: 'Ship the auth refactor', done: true },
    { label: 'Write tests for billing', done: true },
    { label: 'Upgrade to Next.js 15', done: false },
    { label: 'Publish blog post on queues', done: false },
    { label: '10k steps, 5 days', done: false },
  ],
  stack: [
    photo('desk', 'Battle station'),
    photo('mountain', 'Kedarkantha summit'),
    photo('coffee', 'Fuel for deploys'),
    photo('city', 'Conference trip'),
    photo('forest', 'Weekend trail'),
  ],
  snapshots: [photo('ocean', 'Offline mode'), photo('night', 'Night shift'), photo('sunset', 'Golden hour walk')],
  envelopeTitle: 'Open the envelope',
  envelopePhotos: [
    photo('mountain', 'Trail'),
    photo('desk', 'Desk'),
    photo('sunset', 'Sunset'),
    photo('code', 'Hackathon'),
    photo('coffee', 'Coffee'),
  ],
}

export const DEFAULT_PLAYGROUND: Playground = {
  titleLead: 'If my life was',
  titleScript: 'a movie',
  intro: 'Behind-the-scenes frames — desks, trails, hackathons and late-night deploys. Select any frame to view.',
  frames: [
    { title: 'Opening Scene', caption: 'Where it all compiles', photo: photo('desk', 'Desk'), shape: 'portrait' },
    { title: 'The Climb', caption: 'Weekend summit push', photo: photo('mountain', 'Mountain'), shape: 'square' },
    { title: 'Night Shift', caption: 'Deploying at 2am', photo: photo('night', 'Night'), shape: 'landscape' },
    { title: 'Fuel', caption: 'Third cup today', photo: photo('coffee', 'Coffee'), shape: 'square' },
    { title: 'Hackathon', caption: '36 hours, one idea', photo: photo('code', 'Code'), shape: 'portrait' },
    { title: 'Golden Hour', caption: 'Logging off on time', photo: photo('sunset', 'Sunset'), shape: 'landscape' },
    { title: 'City Lights', caption: 'Conference season', photo: photo('city', 'City'), shape: 'portrait' },
    { title: 'Low Tide', caption: 'Offline by choice', photo: photo('ocean', 'Ocean'), shape: 'square' },
    { title: 'Mechanical', caption: 'Clicky keys only', photo: photo('keyboard', 'Keyboard'), shape: 'landscape' },
    { title: 'Into the Woods', caption: 'Thinking without tabs', photo: photo('forest', 'Forest'), shape: 'portrait' },
    { title: 'Base Camp', caption: 'Tents & tea', photo: photo('mountain', 'Camp'), shape: 'landscape' },
    { title: 'Ship It', caption: 'Green checks everywhere', photo: photo('code', 'Ship'), shape: 'square' },
  ],
}

export const DEFAULT_BLOGS: BlogPost[] = [
  {
    id: 'blog-1',
    title: 'Designing Idempotent Payment APIs in Node & Postgres',
    slug: 'idempotent-payment-apis-postgres',
    excerpt:
      'How we eliminated duplicate charges during network retries using idempotency keys, advisory locks, and serializable ledger writes.',
    category: 'Backend',
    publishedAt: 'Nov 2026',
    readTime: '6 min read',
    cover: null,
    scene: 'code',
    tags: ['PostgreSQL', 'Node.js', 'Distributed Systems', 'Fintech'],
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
    id: 'blog-2',
    title: 'Zero-Downtime Schema Migrations at 50M Rows',
    slug: 'zero-downtime-schema-migrations',
    excerpt:
      'A practical checklist for expand-and-contract migrations in Postgres without locking production traffic.',
    category: 'Database',
    publishedAt: 'Oct 2026',
    readTime: '5 min read',
    cover: null,
    scene: 'desk',
    tags: ['PostgreSQL', 'DevOps', 'Migrations'],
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
    id: 'blog-3',
    title: 'Making Scroll Animations Feel Physical on the Web',
    slug: 'physical-scroll-animations-web',
    excerpt:
      'Notes on spring physics, sticky containers, GPU-composited transforms, and why overflow-x: clip beats overflow-x: hidden.',
    category: 'Frontend',
    publishedAt: 'Sep 2026',
    readTime: '4 min read',
    cover: null,
    scene: 'keyboard',
    tags: ['React', 'Motion', 'CSS', 'UI Craft'],
    featured: false,
    content: `Great web motion shouldn't feel like a PowerPoint slide. It should respond directly to the user's pointer and scroll momentum.

## Stick to transform and opacity

Animating layout properties like width, height, or top forces the browser to recalculate layout on every frame. Stick to translate, scale, rotate, and opacity so work stays on the compositor thread.

## The sticky + overflow trap

One of the most common bugs with scroll-linked sticky sections is putting overflow-x: hidden on html or body. That turns the page into a scroll container and silently disables position: sticky. Switching to overflow-x: clip solves horizontal overflow without breaking sticky layouts.`,
  },
  {
    id: 'blog-4',
    title: 'Running Self-Hosted MinIO & Postgres for Side Projects',
    slug: 'self-hosted-minio-postgres-docker',
    excerpt:
      'A lightweight Docker Compose setup that gives you S3-compatible media uploads and local Postgres in under 30 seconds.',
    category: 'Infrastructure',
    publishedAt: 'Aug 2026',
    readTime: '5 min read',
    cover: null,
    scene: 'night',
    tags: ['Docker', 'MinIO', 'Payload CMS', 'Self-Hosting'],
    featured: false,
    content: `You don't need three cloud accounts just to build a portfolio or SaaS prototype with file uploads and a relational database.

## S3 API locally with MinIO

MinIO speaks the exact same S3 protocol as AWS S3 and Cloudflare R2. With forcePathStyle enabled in your S3 client, you can upload images locally during development and swap only environment variables when deploying to production.

## Keep volumes named and backups simple

Use named Docker volumes for Postgres and MinIO data so recreating containers never wipes your work, and schedule a daily pg_dump to an offsite bucket once you go live.`,
  },
]

export const DEFAULT_EXPERIENCES: ExperienceItem[] = [
  {
    id: 'exp-1',
    role: 'Senior Full-Stack Engineer',
    company: 'CloudPulse Labs',
    location: 'Bengaluru · Hybrid',
    period: '2024 — Present',
    type: 'Full-time',
    summary:
      'Leading full-stack architecture for a real-time observability platform ingesting 4M+ telemetry events per minute.',
    highlights: [
      'Architected a unified trace/log/metric query bar in Next.js + Go that cut mean time to resolution from 52m to 18m.',
      'Migrated hot time-series queries from Postgres to ClickHouse with materialized rollups, bringing p95 latency down to 120ms.',
      'Mentored 4 engineers and introduced Terraform + Argo CD preview environments for every pull request.',
    ],
    techStack: ['Next.js', 'TypeScript', 'Go', 'ClickHouse', 'Kafka', 'Kubernetes'],
    companyUrl: 'https://cloudpulse.dev',
  },
  {
    id: 'exp-2',
    role: 'Full-Stack Developer',
    company: 'Nexus Fintech',
    location: 'Remote',
    period: '2022 — 2024',
    type: 'Full-time',
    summary:
      'Built multi-currency payout APIs, double-entry ledger services, and merchant reconciliation dashboards.',
    highlights: [
      'Designed an idempotent payment API layer processing $12M+ monthly volume with zero duplicate settlement incidents.',
      'Built an internal operations portal with role-based access control and live webhook replay tooling.',
      'Reduced CI/CD build times by 55% using Turborepo remote caching and parallelized Playwright suites.',
    ],
    techStack: ['TypeScript', 'Node.js', 'PostgreSQL', 'Redis', 'React', 'Docker'],
    companyUrl: 'https://nexuspay.dev',
  },
  {
    id: 'exp-3',
    role: 'Software Engineer',
    company: 'Aether Digital Studio',
    location: 'New Delhi · On-site',
    period: '2021 — 2022',
    type: 'Full-time',
    summary:
      'Shipped headless CMS platforms, interactive marketing sites, and custom e-commerce storefronts for fast-growing startups.',
    highlights: [
      'Delivered 12+ production web apps with Next.js, Tailwind CSS, and headless CMS backends.',
      'Built a shared UI component library that cut new client project setup time in half.',
      'Improved Core Web Vitals to 95+ Lighthouse scores across flagship client launches.',
    ],
    techStack: ['Next.js', 'React', 'Tailwind CSS', 'Payload CMS', 'GraphQL', 'AWS'],
    companyUrl: 'https://aetherstudio.dev',
  },
]

export const DEFAULT_EDUCATION: EducationItem[] = [
  {
    id: 'edu-1',
    degree: 'B.Tech in Computer Science & Engineering',
    institution: 'National Institute of Technology',
    location: 'India',
    period: '2017 — 2021',
    grade: '8.7 / 10 CGPA',
    summary:
      'Focused on distributed systems, database internals, and human-computer interaction. Led the campus open-source and web engineering club.',
    highlights: [
      'Final-year thesis on low-latency event streaming and fault-tolerant consensus protocols.',
      'Winner of 3 national-level 36-hour hackathons building developer tools and civic portals.',
      'Organized annual coding workshops for 300+ freshmen on Git, Linux, and full-stack web development.',
    ],
    coursework: [
      'Data Structures & Algorithms',
      'Operating Systems',
      'Database Management Systems',
      'Computer Networks',
      'Distributed Systems',
      'Software Engineering',
    ],
  },
  {
    id: 'edu-2',
    degree: 'AWS Certified Solutions Architect — Associate',
    institution: 'Amazon Web Services',
    location: 'Online Certification',
    period: '2024',
    grade: 'Verified',
    summary:
      'Validated expertise in designing resilient, high-performing, and cost-optimized cloud architectures on AWS.',
    highlights: [
      'Hands-on focus on VPC networking, IAM least-privilege security, ECS/EKS, RDS, and S3/CloudFront.',
    ],
    coursework: ['Cloud Architecture', 'Networking & Security', 'Serverless', 'High Availability'],
  },
]
