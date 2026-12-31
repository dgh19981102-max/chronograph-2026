import { GoogleGenAI } from '@google/genai';
import {
  ARCHIVE_CONTEXT_DIGEST,
  ARCHIVE_PROJECTS,
  type ArchiveProject,
} from '../data/archive2026';

export type GeminiModelId = 'gemini-helium' | 'gemini-4-neon' | 'gemini-3.5-flash-lite';

export type VisitorLens = 'peer' | 'recruiter' | 'founder' | 'skeptic';

export interface CopilotStreamResult {
  text: string;
  interactionId: string;
  modelUsed: string;
  mode: 'live' | 'demo';
  totalTokens?: number;
}

export interface TimeCapsuleInput {
  builderName: string;
  wins2026: string;
  goal2027: string;
  focusStyle: 'systems' | 'ai-agents' | 'indie-product' | 'creative-code';
}

export interface TimeCapsuleData {
  builder_name: string;
  codename: string;
  archetype: string;
  tagline: string;
  signal_summary: string;
  radar_scores: {
    systems: number;
    ai_craft: number;
    velocity: number;
    rigor: number;
    ambition: number;
  };
  north_star_2027: string;
  first_30_day_quest: string[];
  stamp_mode: 'LIVE GEMINI' | 'DEMO SIMULATOR';
  model_label: string;
}

export const LENS_CONFIG: Record<
  VisitorLens,
  { label: string; short: string; description: string; systemAddendum: string }
> = {
  peer: {
    label: 'Engineering Peer',
    short: 'Peer',
    description: 'Deep-dive into architecture, latency tradeoffs, and zero-dependency craft.',
    systemAddendum:
      'Adopt the tone of a sharp staff engineer talking to another engineer. Focus on architectural tradeoffs, latency numbers, testing rigor, and why zero-dependency/neuro-symbolic choices matter.',
  },
  recruiter: {
    label: 'Tech Recruiter',
    short: 'Recruiter',
    description: '30-second capability signal, role fit, and verifiable shipping proof.',
    systemAddendum:
      'Adopt the tone of a technical talent advisor briefing a hiring manager. Highlight concrete shipped outcomes, verifiable GitHub benchmarks, cross-domain breadth, and ideal senior/staff roles.',
  },
  founder: {
    label: 'Client / Founder',
    short: 'Founder',
    description: 'Business ROI, deployment speed, and reusable system patterns.',
    systemAddendum:
      'Adopt the tone of a pragmatic technical co-founder. Translate engineering benchmarks into real business ROI: lower API bills, zero-PII compliance, rapid prototyping, and reliability.',
  },
  skeptic: {
    label: "Devil's Advocate",
    short: 'Skeptic',
    description: 'Blind-review critique: bottlenecks, edge cases, and what to harden in 2027.',
    systemAddendum:
      'Adopt a constructive blind-reviewer tone. Give credit where benchmarks are earned, then ruthlessly point out realistic production risks, scaling bottlenecks, and concrete 2027 hardening priorities.',
  },
};

const CAPSULE_JSON_SCHEMA = {
  type: 'object',
  properties: {
    codename: {
      type: 'string',
      description: 'Short uppercase callsign like ORBIT-26 or FORGE-27 (max 14 chars).',
    },
    archetype: {
      type: 'string',
      description: 'Memorable 3-5 word builder archetype title.',
    },
    tagline: {
      type: 'string',
      description: 'Punchy one-sentence summary of their 2026 trajectory (max 110 chars).',
    },
    signal_summary: {
      type: 'string',
      description: '2-sentence synthesis extracting their core technical edge from 2026.',
    },
    radar_scores: {
      type: 'object',
      properties: {
        systems: { type: 'integer', minimum: 55, maximum: 99 },
        ai_craft: { type: 'integer', minimum: 55, maximum: 99 },
        velocity: { type: 'integer', minimum: 55, maximum: 99 },
        rigor: { type: 'integer', minimum: 55, maximum: 99 },
        ambition: { type: 'integer', minimum: 55, maximum: 99 },
      },
      required: ['systems', 'ai_craft', 'velocity', 'rigor', 'ambition'],
    },
    north_star_2027: {
      type: 'string',
      description: 'One crisp, inspiring, concrete 2027 North Star manifesto (max 125 chars).',
    },
    first_30_day_quest: {
      type: 'array',
      items: { type: 'string' },
      minItems: 3,
      maxItems: 3,
      description: 'Three concrete, shippable actions for January 2027 (each under 72 chars).',
    },
  },
  required: [
    'codename',
    'archetype',
    'tagline',
    'signal_summary',
    'radar_scores',
    'north_star_2027',
    'first_30_day_quest',
  ],
};

function buildSystemInstruction(lens: VisitorLens): string {
  return [
    'You are CHRONOGRAPH Copilot, the interactive archive guide for petter’s 2026 open-source engineering archive.',
    'Answer concisely in crisp Markdown (short bullets, concrete metrics, zero fluff, under 220 words unless asked for more).',
    'Ground every claim strictly in the 2026 archive digest below. Never invent private emails, credentials, or revenue numbers.',
    LENS_CONFIG[lens].systemAddendum,
    '',
    ARCHIVE_CONTEXT_DIGEST,
  ].join('\n');
}

export async function streamArchiveCopilot(options: {
  apiKey: string;
  model: GeminiModelId;
  lens: VisitorLens;
  prompt: string;
  previousInteractionId?: string;
  selectedProjects?: ArchiveProject[];
  onDelta: (chunk: string) => void;
}): Promise<CopilotStreamResult> {
  const { apiKey, model, lens, prompt, previousInteractionId, selectedProjects, onDelta } = options;

  const trimmedKey = apiKey.trim();
  const contextNote =
    selectedProjects && selectedProjects.length > 0
      ? `\n[Focused archive entries: ${selectedProjects.map((p) => `${p.code} ${p.title}`).join(' vs ')}]`
      : '';

  if (trimmedKey) {
    const client = new GoogleGenAI({ apiKey: trimmedKey });
    const stream = await client.interactions.create({
      model,
      input: `${prompt}${contextNote}`,
      system_instruction: buildSystemInstruction(lens),
      ...(previousInteractionId ? { previous_interaction_id: previousInteractionId } : {}),
      stream: true,
    });

    let fullText = '';
    let interactionId = previousInteractionId ?? `int_${Date.now()}`;
    let totalTokens: number | undefined;

    for await (const event of stream) {
      if (event.event_type === 'interaction.created' && event.interaction?.id) {
        interactionId = event.interaction.id;
      } else if (event.event_type === 'step.delta' && event.delta?.type === 'text' && event.delta.text) {
        fullText += event.delta.text;
        onDelta(event.delta.text);
      } else if (event.event_type === 'interaction.completed') {
        if (event.interaction?.id) interactionId = event.interaction.id;
        totalTokens = event.interaction?.usage?.total_tokens;
      }
    }

    return {
      text: fullText || 'No text returned from Gemini.',
      interactionId,
      modelUsed: model,
      mode: 'live',
      totalTokens,
    };
  }

  // High-fidelity local simulator mode so reviewers can test every workflow immediately without an API key
  const simulatedText = generateSimulatedCopilotReply(prompt, lens, selectedProjects ?? []);
  const words = simulatedText.split(/(\s+)/);
  for (let i = 0; i < words.length; i += 2) {
    const piece = words[i] + (words[i + 1] ?? '');
    onDelta(piece);
    await new Promise((r) => setTimeout(r, 14));
  }

  return {
    text: simulatedText,
    interactionId: `sim_${Math.random().toString(36).slice(2, 10)}`,
    modelUsed: `${model} (demo simulator)`,
    mode: 'demo',
    totalTokens: Math.round(simulatedText.length * 1.45),
  };
}

function generateSimulatedCopilotReply(
  prompt: string,
  lens: VisitorLens,
  selectedProjects: ArchiveProject[]
): string {
  const lower = prompt.toLowerCase();

  // Cross-project architecture comparison
  if (selectedProjects.length === 2) {
    const [a, b] = selectedProjects;
    return [
      `### Architecture Synthesis: **${a.title}** × **${b.title}**`,
      '',
      `- **Shared DNA**: Both projects reflect petter's 2026 signature — deterministic verification wrapped around autonomous workflows (*${a.headlineMetric}* vs *${b.headlineMetric}*).`,
      `- **${a.code} (${a.title})**: ${a.architecture}`,
      `- **${b.code} (${b.title})**: ${b.architecture}`,
      `- **${LENS_CONFIG[lens].label} Takeaway**: ${
        lens === 'skeptic'
          ? `Both push aggressive latency/footprint targets; in 2027, unifying telemetry and publishing public benchmark harnesses for third-party repros will make these claims bulletproof.`
          : lens === 'founder'
            ? `Together they show a repeatable playbook: cut infrastructure waste first, then layer AI only where reasoning genuinely adds ROI.`
            : `Combining ${a.stack[0]} discipline with ${b.stack[0]} rigor demonstrates rare full-spectrum range across ${a.trackLabel} and ${b.trackLabel}.`
      }`,
      '',
      `> *Tip: Paste a free Google AI Studio key in the top bar to stream this synthesis live through the \`gemini-helium\` Interactions API with multi-turn state.*`,
    ].join('\n');
  }

  // Single focused project or keyword match
  const matched =
    selectedProjects[0] ??
    ARCHIVE_PROJECTS.find(
      (p) =>
        lower.includes(p.id.replace('-', ' ')) ||
        lower.includes(p.title.toLowerCase()) ||
        lower.includes(p.code.toLowerCase())
    );

  if (matched) {
    const lensInsight: Record<VisitorLens, string> = {
      peer: `**Systems Craft**: Look closely at *${matched.headlineMetric}*. ${matched.architecture}`,
      recruiter: `**Hiring Signal**: Proves senior ownership from problem framing to automated verification (${matched.metrics.map((m) => `${m.label}: ${m.value}`).join(' · ')}).`,
      founder: `**Business Impact**: Directly eliminates a real operational bottleneck — ${matched.problem.toLowerCase()}`,
      skeptic: `**Blind-Review Critique**: Strong benchmark hygiene, but for 2027 production scale it should add multi-tenant load testing, versioned migration guides, and external contributor CI templates.`,
    };
    return [
      `### ${matched.code} · ${matched.title} *(${LENS_CONFIG[lens].label} View)*`,
      '',
      `- **Problem Solved**: ${matched.problem}`,
      `- ${lensInsight[lens]}`,
      `- **2026 Engineering Lesson**: ${matched.lesson}`,
      `- **Source**: [${matched.repoUrl.replace('https://', '')}](${matched.repoUrl})`,
    ].join('\n');
  }

  if (lower.includes('2027') || lower.includes('next') || lower.includes('goal') || lower.includes('weak')) {
    return [
      `### 2026 → 2027 Strategic Diagnosis *(${LENS_CONFIG[lens].label} Lens)*`,
      '',
      `- **What worked in 2026**: Shipping **12+ verifiable public repos** with hard numbers — **87.6% MCP token cut** (\`mcp-skill-router\`), **0.12ms firewall** (\`agent-shield\`), **97.6% F1** (\`finguard-gba\`), and **100 FPS zero-disk rendering** (\`cloud-render-farm\`).`,
      `- **The 2027 Bottleneck**: Breadth is already proven; 2027 is about turning the strongest primitives (Agent-Shield + MCP Skill Router + FinGuard GBA) into a cohesive, widely adopted developer ecosystem.`,
      `- **Recommended 2027 Bet**: Consolidate the zero-dependency agent runtime stack into a single documented toolkit with live interactive demos powered by Google AI's Interactions API.`,
    ].join('\n');
  }

  return [
    `### 2026 Archive Briefing *(${LENS_CONFIG[lens].label} Lens)*`,
    '',
    `Across 2026, **petter** shipped 12+ public repositories uniting **zero-dependency systems engineering** with **practical multi-agent AI**:`,
    '',
    `- **Agent & MCP Infrastructure**: \`agent-shield\` (**30/30 attacks blocked in 0.12ms**), \`mcp-skill-router\` (**-87.6% token bloat in 0.45ms**), and \`relaymesh-meko\` (**91.7% Cloud Recall@3**).`,
    `- **Neuro-Symbolic & Agentic Web**: \`finguard-gba\` (**97.6% F1 / 100% Recall**), \`permitmesh-studio\` (live SVG CAD SLD + NEC compliance), and \`morphcraft\` (ECDSA P-256 + WebMCP).`,
    `- **3D Graphics & Media Engines**: \`meshforge\` (**21/21 Khronos GLB pass** in ~45MB RAM), \`skyline-pulse\` (**164KB 60FPS WebGL FPS**), and \`cloud-render-farm\` (**100 FPS**, 0 MB temp PNGs).`,
    '',
    `*Select any project card (or pick 2 cards to compare) to inspect deeper architecture notes — or connect your Google AI Studio key for live \`gemini-helium\` streaming.*`,
  ].join('\n');
}

export async function synthesizeTimeCapsule(options: {
  apiKey: string;
  model: GeminiModelId;
  input: TimeCapsuleInput;
}): Promise<TimeCapsuleData> {
  const { apiKey, model, input } = options;
  const trimmedKey = apiKey.trim();

  if (trimmedKey) {
    const client = new GoogleGenAI({ apiKey: trimmedKey });
    const prompt = [
      `Synthesize a 2026→2027 Developer Time-Capsule Card for this builder:`,
      `- Builder Name: ${input.builderName}`,
      `- Primary Craft Style: ${input.focusStyle}`,
      `- 2026 Milestones / Wins: ${input.wins2026}`,
      `- 2027 North Star / Goal: ${input.goal2027}`,
      '',
      'Return ONLY valid JSON conforming strictly to the provided schema. Keep every line punchy, concrete, and genuinely tailored to their exact milestones.',
    ].join('\n');

    const interaction = await client.interactions.create({
      model,
      input: prompt,
      system_instruction:
        'You are an editorial systems architect designing crisp, inspiring 2026 Year-in-Review & 2027 Blueprint cards for software builders. Avoid generic cliches.',
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: CAPSULE_JSON_SCHEMA,
      },
    });

    const raw = interaction.output_text ?? '';
    const parsed = JSON.parse(raw);

    return {
      builder_name: input.builderName.trim() || 'Builder',
      codename: String(parsed.codename || 'ORBIT-26').toUpperCase().slice(0, 14),
      archetype: String(parsed.archetype || 'Full-Spectrum Systems Builder'),
      tagline: String(parsed.tagline || 'Turning hard constraints into shipped 2026 software.'),
      signal_summary: String(
        parsed.signal_summary || 'Demonstrated relentless execution velocity across real-world engineering challenges in 2026.'
      ),
      radar_scores: {
        systems: clampScore(parsed.radar_scores?.systems, 84),
        ai_craft: clampScore(parsed.radar_scores?.ai_craft, 86),
        velocity: clampScore(parsed.radar_scores?.velocity, 88),
        rigor: clampScore(parsed.radar_scores?.rigor, 82),
        ambition: clampScore(parsed.radar_scores?.ambition, 91),
      },
      north_star_2027: String(parsed.north_star_2027 || input.goal2027.slice(0, 120)),
      first_30_day_quest: Array.isArray(parsed.first_30_day_quest)
        ? parsed.first_30_day_quest.slice(0, 3).map(String)
        : [
            'Ship one flagship benchmarked artifact before Jan 15',
            'Document the architecture publicly on DEV & GitHub',
            'Automate end-to-end verification and zero-friction onboarding',
          ],
      stamp_mode: 'LIVE GEMINI',
      model_label: model,
    };
  }

  // Local deterministic synthesis for zero-key Demo mode
  await new Promise((r) => setTimeout(r, 420));
  return buildLocalCapsule(input, model);
}

function clampScore(v: unknown, fallback: number): number {
  const n = Number(v);
  if (Number.isNaN(n)) return fallback;
  return Math.max(55, Math.min(99, Math.round(n)));
}

function buildLocalCapsule(input: TimeCapsuleInput, model: GeminiModelId): TimeCapsuleData {
  const name = input.builderName.trim() || 'petter';
  const combined = `${input.wins2026} ${input.goal2027}`.toLowerCase();

  const presetMap: Record<
    TimeCapsuleInput['focusStyle'],
    { codename: string; archetype: string; scores: TimeCapsuleData['radar_scores'] }
  > = {
    systems: {
      codename: 'KERNEL-26',
      archetype: 'Zero-Dependency Systems Alchemist',
      scores: { systems: 95, ai_craft: 88, velocity: 92, rigor: 94, ambition: 90 },
    },
    'ai-agents': {
      codename: 'NEXUS-26',
      archetype: 'Multi-Agent Runtime Architect',
      scores: { systems: 90, ai_craft: 96, velocity: 94, rigor: 89, ambition: 95 },
    },
    'indie-product': {
      codename: 'LAUNCH-26',
      archetype: 'Full-Stack Shipper & Builder',
      scores: { systems: 84, ai_craft: 89, velocity: 96, rigor: 83, ambition: 94 },
    },
    'creative-code': {
      codename: 'SHADER-26',
      archetype: 'Generative Graphics & Toolsmith',
      scores: { systems: 88, ai_craft: 91, velocity: 90, rigor: 86, ambition: 93 },
    },
  };

  const base = presetMap[input.focusStyle];
  const hasBenchmark = /ms|fps|%|f1|test|ci|benchmark|zero/.test(combined);
  const hasOpenSource = /open|github|oss|mcp|repo|ship/.test(combined);

  const scores = {
    systems: clampScore(base.scores.systems + (hasBenchmark ? 2 : -2), 88),
    ai_craft: clampScore(base.scores.ai_craft + (combined.includes('ai') || combined.includes('gemini') ? 2 : -3), 89),
    velocity: clampScore(base.scores.velocity + (hasOpenSource ? 1 : -1), 91),
    rigor: clampScore(base.scores.rigor + (hasBenchmark ? 3 : -2), 88),
    ambition: clampScore(base.scores.ambition, 92),
  };

  const cleanWin = input.wins2026.trim().replace(/\s+/g, ' ');
  const cleanGoal = input.goal2027.trim().replace(/\s+/g, ' ');

  return {
    builder_name: name,
    codename: base.codename,
    archetype: base.archetype,
    tagline:
      cleanWin.length > 16
        ? `From "${cleanWin.slice(0, 68)}${cleanWin.length > 68 ? '…' : ''}" to 2027 scale.`
        : 'Turning strict engineering constraints into verifiable 2026 launches.',
    signal_summary: `2026 proved high shipping density in ${input.focusStyle.replace('-', ' ')}: real benchmarks over slideware. Next leap: compounding those primitives into a durable 2027 ecosystem.`,
    radar_scores: scores,
    north_star_2027:
      cleanGoal.length > 10
        ? cleanGoal.slice(0, 122)
        : 'Turn 2026’s sharpest open-source primitives into a flagship, community-adopted 2027 product.',
    first_30_day_quest: [
      'Publish one flagship live demo with reproducible benchmarks',
      'Consolidate top 2026 repos into a unified developer quickstart',
      'Collect 10 real external builder reviews & iterate in public',
    ],
    stamp_mode: 'DEMO SIMULATOR',
    model_label: model,
  };
}
