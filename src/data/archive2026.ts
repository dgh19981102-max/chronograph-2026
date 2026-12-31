export type TrackId = 'all' | 'agent-mcp' | 'neuro-web' | 'graphics-media' | 'systems-opt';

export interface ArchiveProject {
  id: string;
  code: string;
  title: string;
  tagline: string;
  month: string;
  track: Exclude<TrackId, 'all'>;
  trackLabel: string;
  repoUrl: string;
  liveUrl?: string;
  language: string;
  headlineMetric: string;
  metrics: { label: string; value: string }[];
  stack: string[];
  problem: string;
  architecture: string;
  lesson: string;
  accent: string;
}

export interface YearQuarter {
  quarter: string;
  title: string;
  theme: string;
  highlights: string[];
}

export const BUILDER_PROFILE = {
  handle: 'petter',
  githubUser: 'dgh19981102-max',
  githubUrl: 'https://github.com/dgh19981102-max',
  hqUrl: 'https://dgh19981102-max.github.io/company-homepage/',
  year: 2026,
  nextYear: 2027,
  headline: '10+ Shipped Open-Source Systems Across Agent Infra, 3D Graphics & Compliance AI',
  summary:
    '2026 was the year I stopped treating AI as a chat window and started engineering zero-dependency runtimes, neuro-symbolic compliance engines, federated agentic web nodes, and multi-agent operating systems.',
  stats: [
    { value: '12+', label: 'Public Systems Shipped', sub: 'Zero-fluff repos with tests & CI' },
    { value: '87.6%', label: 'Peak MCP Token Cut', sub: '42,227 → 5,230 tokens in 0.45ms' },
    { value: '0.12ms', label: 'Agent Firewall Latency', sub: '30/30 adversarial attacks blocked' },
    { value: '100 FPS', label: 'Cloud Video Render Farm', sub: 'Zero-disk HTML5 + CDP + FFmpeg' },
  ],
};

export const YEAR_QUARTERS: YearQuarter[] = [
  {
    quarter: 'Q1–Q2 2026',
    title: 'From Scientific Computing to Automated Pipelines',
    theme: 'Engineering Simulation · CAD Automation · Creative Pipelines',
    highlights: [
      'Transitioned heavy MATLAB/CAD engineering workflows into reproducible Python automation pipelines.',
      'Built programmatic video & 3D synthesis pipelines combining browser rendering, TTS, and FFmpeg.',
      'Established strict verification habits: offline smoke tests, deterministic benchmarks, and zero-PII hygiene.',
    ],
  },
  {
    quarter: 'Q3 2026',
    title: 'Multi-Agent Governance & Zero-Dependency Tooling',
    theme: 'MCP Infrastructure · Runtime Security · Neuro-Symbolic AI',
    highlights: [
      'Designed FinGuard GBA — a neuro-symbolic multi-agent compliance governance engine for HK/GBA financial workflows.',
      'Built zero-dependency Python tooling (Agent-Shield & MCP Skill Router) to solve real agent security and context bloat.',
      'Launched public multi-AI operations headquarters exploring coordinated specialized model roles.',
    ],
  },
  {
    quarter: 'Q4 2026',
    title: 'Open Agentic Web, 3D Engines & Cloud Render Farms',
    theme: 'Federated WebMCP · WebGL2/Three.js · Autonomous Factories',
    highlights: [
      'Shipped MeshForge v3 (zero-dependency 3D asset engine, 21/21 Khronos GLB validation pass) and 164KB 60FPS WebGL FPS SKYLINE OPS.',
      'Deployed federated Open Agentic Web apps (MorphCraft & PermitMesh) with cryptographic verification and live CAD SVG diagrams.',
      'Closed December with RelayMesh Meko, Exposure Dark Factory, Cloud Render Farm (100 FPS), and APEX-PLE harness.',
    ],
  },
];

export const ARCHIVE_PROJECTS: ArchiveProject[] = [
  {
    id: 'finguard-gba',
    code: 'ARC-01',
    title: 'FinGuard GBA',
    tagline: 'Neuro-Symbolic Multi-Agent Financial Compliance Governance SaaS',
    month: '2026.12',
    track: 'neuro-web',
    trackLabel: 'Neuro-Symbolic & Web',
    repoUrl: 'https://github.com/dgh19981102-max/finguard-gba',
    language: 'TypeScript',
    headlineMetric: '97.6% F1 · 100% Recall',
    metrics: [
      { label: 'Dual-Set F1', value: '97.6%' },
      { label: 'Recall', value: '100%' },
      { label: 'Vitest Suite', value: '86 / 86' },
      { label: 'L3 Arbitration', value: 'Cross-Family' },
    ],
    stack: ['React', 'TypeScript', 'Vite', 'Docker Sidecar', 'MCP Server', 'Neuro-Symbolic Rules'],
    problem:
      'Pure LLM compliance checkers hallucinate citations and fail auditability under Hong Kong / Greater Bay Area regulatory scrutiny.',
    architecture:
      'Combines deterministic symbolic policy rules with a 5-stage streaming multi-agent debate pipeline, zero-leakage 50-case blind holdout evaluation, and a runnable Docker Sidecar + HTTP/Stdio MCP server.',
    lesson:
      'High-stakes AI needs deterministic rails first and cross-family model arbitration second — never let a single model grade its own homework.',
    accent: '#38bdf8',
  },
  {
    id: 'agent-shield',
    code: 'ARC-02',
    title: 'Agent-Shield',
    tagline: 'Zero-Dependency 4-Layer Runtime Firewall for AI Coding Agents',
    month: '2026.12',
    track: 'agent-mcp',
    trackLabel: 'Agent & MCP Infra',
    repoUrl: 'https://github.com/dgh19981102-max/agent-shield',
    language: 'Python',
    headlineMetric: '30/30 Blocked in 0.12ms',
    metrics: [
      { label: 'Attack Block Rate', value: '30 / 30' },
      { label: 'Inspection Latency', value: '0.12 ms' },
      { label: 'Dependencies', value: '0 (Stdlib)' },
      { label: 'Defense Layers', value: '4 Layers' },
    ],
    stack: ['Python Stdlib', 'MCP Guard', 'Prompt Injection Defense', 'AST & Shell Sanitizer'],
    problem:
      'Autonomous coding agents (Claude Code, Codex, OpenCode, MCP tools) can be hijacked by indirect prompt injection to exfiltrate secrets or run destructive shell commands.',
    architecture:
      'A pure-stdlib 4-layer runtime interceptor inspecting tool calls, command ASTs, file paths, and outbound exfiltration vectors with sub-millisecond overhead.',
    lesson:
      'Security middleware that adds 500ms or 40 dependencies gets disabled by developers on day one. Sub-millisecond zero-dependency design makes safety effortless.',
    accent: '#f59e0b',
  },
  {
    id: 'mcp-skill-router',
    code: 'ARC-03',
    title: 'MCP Skill Router',
    tagline: 'Dynamic Zero-Dependency Context Router for Multi-Server MCP Setups',
    month: '2026.12',
    track: 'agent-mcp',
    trackLabel: 'Agent & MCP Infra',
    repoUrl: 'https://github.com/dgh19981102-max/mcp-skill-router',
    language: 'Python',
    headlineMetric: '-87.6% Token Bloat',
    metrics: [
      { label: 'Token Reduction', value: '87.6%' },
      { label: 'Baseline Bloat', value: '42,227 tok' },
      { label: 'Routing Latency', value: '0.45 ms' },
      { label: 'Test Suite', value: '8 / 8 Pass' },
    ],
    stack: ['Python', 'MCP Protocol', 'BM25 / Lexical Routing', 'Context Engineering'],
    problem:
      'Connecting 5+ MCP servers dumps 40k+ tokens of tool schemas into every single turn, burning context window and degrading tool selection accuracy.',
    architecture:
      'Lightweight intent-aware skill router that dynamically mounts only the minimal relevant MCP tool subset per turn in 0.45ms with zero external libraries.',
    lesson:
      'Context engineering beats brute-force context length — cutting 87% of schema noise simultaneously reduces cost and boosts agent precision.',
    accent: '#34d399',
  },
  {
    id: 'meshforge',
    code: 'ARC-04',
    title: 'MeshForge v3',
    tagline: 'AI-Native Zero-Dependency 3D Game Asset Engine (~45MB RAM)',
    month: '2026.12',
    track: 'graphics-media',
    trackLabel: '3D, Graphics & Media',
    repoUrl: 'https://github.com/dgh19981102-max/meshforge',
    language: 'JavaScript',
    headlineMetric: '21/21 Khronos GLB Pass',
    metrics: [
      { label: 'Khronos GLB', value: '21 / 21' },
      { label: 'RAM Footprint', value: '~45 MB' },
      { label: 'Dependencies', value: 'Zero' },
      { label: 'Export Targets', value: 'Godot / Unity' },
    ],
    stack: ['JavaScript', 'CSG & Loop Subdiv', '3D Sweep', 'glTF 2.0 / GLB', 'MCP Worker'],
    problem:
      'LLMs struggle to author clean, watertight, game-ready 3D assets because traditional DCC pipelines require gigabytes of GUI tooling and brittle scripts.',
    architecture:
      'Self-contained procedural geometry kernel implementing watertight CSG, Loop subdivision, 3D splines, curvature AO, LODs, compound colliders, and an isolated MCP worker.',
    lesson:
      'Giving AI agents a tight, mathematically sound DSL with formal validation (Khronos glTF Validator) turns unreliable 3D generation into deterministic engineering.',
    accent: '#c084fc',
  },
  {
    id: 'relaymesh-meko',
    code: 'ARC-05',
    title: 'RelayMesh Meko',
    tagline: 'Cross-Agent Shared Memory & PR Outage Guard on YugabyteDB',
    month: '2026.12',
    track: 'agent-mcp',
    trackLabel: 'Agent & MCP Infra',
    repoUrl: 'https://github.com/dgh19981102-max/relaymesh-meko',
    language: 'Python',
    headlineMetric: '-84.8% Tokens · 91.7% R@3',
    metrics: [
      { label: 'Prompt Cut', value: '84.8%' },
      { label: 'Cloud Recall@3', value: '91.7%' },
      { label: 'Relay Compliance', value: '0% → 80%' },
      { label: 'Pytest Suite', value: '6 / 6 Pass' },
    ],
    stack: ['Python', 'YugabyteDB Meko', 'Streamable HTTP MCP', 'Distributed Memory'],
    problem:
      'When multiple agents collaborate on a repository, each agent starts with amnesia — repeating mistakes, re-reading huge files, and triggering PR regressions.',
    architecture:
      'Persistent distributed memory plane backed by YugabyteDB Meko and exposed via Streamable HTTP MCP, giving every agent 2-minute decision traces and outage guardrails.',
    lesson:
      'One agent learning is nice; every agent remembering via shared transactional memory changes multi-agent reliability from 0% to 80%+. ',
    accent: '#fb7185',
  },
  {
    id: 'permitmesh',
    code: 'ARC-06',
    title: 'PermitMesh Federation',
    tagline: 'Federated Open Agentic Web Solar+BESS Configurator & NEC Oracle',
    month: '2026.12',
    track: 'neuro-web',
    trackLabel: 'Neuro-Symbolic & Web',
    repoUrl: 'https://github.com/dgh19981102-max/permitmesh-studio',
    language: 'JavaScript',
    headlineMetric: '5 US AHJs · Live CAD SLD',
    metrics: [
      { label: 'Jurisdictions', value: '5 US AHJs' },
      { label: 'Codes Covered', value: 'NEC 20–26' },
      { label: 'PII Leaked', value: 'Zero PII' },
      { label: 'Architecture', value: '2-Origin Fed' },
    ],
    stack: ['JavaScript', 'Open Agentic Web', 'Live SVG CAD SLD', 'NFPA 855 / NEC'],
    problem:
      'Residential solar + battery permitting involves fragmented municipal rules (NEC 2020/2023/2026, NFPA 855) and tedious manual Single-Line Diagram (SLD) drafting.',
    architecture:
      'Two federated public web nodes (PermitMesh Studio + independent AHJ Code Oracle) that generate live electrical SVG single-line diagrams and run zero-PII compliance audits.',
    lesson:
      'Separating the configurator UI from an independent compliance oracle mirrors how real-world regulation works and unlocks clean agent-to-agent verification.',
    accent: '#22d3ee',
  },
  {
    id: 'morphcraft',
    code: 'ARC-07',
    title: 'MorphCraft',
    tagline: 'Living Adaptive Open Agentic Web Storefront (3-Origin Federation)',
    month: '2026.12',
    track: 'neuro-web',
    trackLabel: 'Neuro-Symbolic & Web',
    repoUrl: 'https://github.com/dgh19981102-max/morphcraft',
    language: 'JavaScript',
    headlineMetric: 'ECDSA P-256 · WebMCP',
    metrics: [
      { label: 'Federation', value: '3 HTTPS Origins' },
      { label: 'Crypto Auth', value: 'ECDSA P-256' },
      { label: 'Unit Tests', value: '9 / 9 Pass' },
      { label: 'UI Engine', value: 'Intent Morph' },
    ],
    stack: ['JavaScript', 'WebMCP', 'ECDSA P-256', 'sly_data Firewall', 'Adaptive DOM'],
    problem:
      'Static e-commerce DOMs force AI agents into brittle screen-scraping while exposing sensitive user data across untrusted third-party pages.',
    architecture:
      'Implements Spec §7 intent-adaptive DOM morphing, cryptographic ECDSA P-256 attestation, a sly_data privacy firewall, and guarded irreversible-checkout interception.',
    lesson:
      'The next web is dual-citizen: human-readable visually, and cryptographically structured for autonomous agents underneath.',
    accent: '#a78bfa',
  },
  {
    id: 'skyline-pulse',
    code: 'ARC-08',
    title: 'SKYLINE OPS 3.0',
    tagline: '164KB 60FPS Three.js WebGL 3D FPS + Offline Dual-Screen Stage TV',
    month: '2026.12',
    track: 'graphics-media',
    trackLabel: '3D, Graphics & Media',
    repoUrl: 'https://github.com/dgh19981102-max/skyline-pulse',
    language: 'TypeScript',
    headlineMetric: '164 KB · 60 FPS WebGL',
    metrics: [
      { label: 'Bundle Size', value: '164 KB' },
      { label: 'Frame Rate', value: '60 FPS' },
      { label: 'Stage TV', value: '3.13 KB' },
      { label: 'Shaders', value: 'Custom GLSL' },
    ],
    stack: ['TypeScript', 'Three.js', 'WebGL / GLSL', 'Blender PBR', 'Dual-Screen Broadcast'],
    problem:
      'Browser 3D games often bloat to tens of megabytes and stutter on conference booth hardware without stable internet.',
    architecture:
      'Ultra-compact 164KB WebGL FPS built for Cloud9 × JetBrains Hackathon 2026 featuring tactical glove OLED ammo displays, custom hexagonal GLSL boss shields, and a 3.13KB offline Stage TV.',
    lesson:
      'Strict byte budgets force extraordinary clarity — every vertex, shader line, and audio cue has to earn its place.',
    accent: '#f43f5e',
  },
  {
    id: 'cloud-render-farm',
    code: 'ARC-09',
    title: 'Cloud Render Farm & YT Auto Studio',
    tagline: 'Zero-Disk 1080p HTML5 + Playwright CDP + FFmpeg Video Engine',
    month: '2026.12',
    track: 'graphics-media',
    trackLabel: '3D, Graphics & Media',
    repoUrl: 'https://github.com/dgh19981102-max/cloud-render-farm',
    language: 'Python',
    headlineMetric: '100 FPS · 0 MB Temp PNGs',
    metrics: [
      { label: 'Render Speed', value: '100 FPS' },
      { label: 'Speedup', value: '6.6× Faster' },
      { label: 'Temp Disk I/O', value: '0 MB PNGs' },
      { label: 'Audio Sync', value: 'Word-Level ms' },
    ],
    stack: ['Python', 'Playwright CDP', 'FFmpeg Pipes', 'Edge TTS', 'HTML5 Canvas'],
    problem:
      'Rendering programmatic 1080p tech videos by dumping thousands of PNG frames to disk destroys SSD endurance and crawls at <15 FPS.',
    architecture:
      'Streams raw browser frames from Playwright CDP directly through in-memory pipes into multi-core FFmpeg workers alongside millisecond word-level TTS subtitles and procedural SFX.',
    lesson:
      'Eliminating disk I/O with direct memory pipes turned video rendering from an overnight chore into a 100 FPS compiler step.',
    accent: '#fb923c',
  },
  {
    id: 'exposure-dark-factory',
    code: 'ARC-10',
    title: 'Dark Factory & APEX-PLE',
    tagline: 'Autonomous 4-Seat Multi-Model Factory & Pareto Kaggle Harness',
    month: '2026.12',
    track: 'systems-opt',
    trackLabel: 'Systems & Optimization',
    repoUrl: 'https://github.com/dgh19981102-max/exposure-dark-factory',
    language: 'Python',
    headlineMetric: '16× Planning Speedup',
    metrics: [
      { label: '54k Planning', value: '16× (~240ms)' },
      { label: '180k Pagination', value: '2 ms / page' },
      { label: 'Model Families', value: '3 Families' },
      { label: 'Offline CI', value: '100% Green' },
    ],
    stack: ['Python Stdlib', 'Docker CI', 'Multi-Model Orchestration', 'Pareto Optimization'],
    problem:
      'Single-model autonomous factories stall on edge cases, while naive data pipelines choke when scaling past 50k–180k records.',
    architecture:
      '4-seat autonomous software factory spanning 3 open-weight model families (zero human intervention across Stages 1–4) paired with APEX-PLE Pareto engineering loops.',
    lesson:
      'Heterogeneous model ensembles + ruthless algorithmic profiling (240ms planning, 2ms lazy pagination) beat throwing bigger models at slow code.',
    accent: '#10b981',
  },
];

export const ARCHIVE_CONTEXT_DIGEST = `
BUILDER PROFILE (2026):
- Handle: ${BUILDER_PROFILE.handle} (GitHub: ${BUILDER_PROFILE.githubUrl})
- Live Multi-AI Operations HQ: ${BUILDER_PROFILE.hqUrl}
- Core Philosophy: Zero-dependency systems craft, deterministic verification, neuro-symbolic AI governance, and multi-agent collaboration.
- Headline Metrics: 12+ public open-source systems shipped in 2026, 87.6% MCP token reduction (0.45ms), 30/30 attacks blocked (0.12ms), 100 FPS zero-disk cloud video rendering, 97.6% F1 / 100% Recall financial compliance governance.

SHIPPED 2026 OPEN-SOURCE ARCHIVE:
${ARCHIVE_PROJECTS.map(
  (p) =>
    `[${p.code}] ${p.title} (${p.language}, ${p.trackLabel}) — ${p.tagline}. Key metric: ${p.headlineMetric}. Stack: ${p.stack.join(', ')}. Problem: ${p.problem} Architecture: ${p.architecture} Lesson: ${p.lesson} Repo: ${p.repoUrl}`
).join('\n')}
`.trim();
