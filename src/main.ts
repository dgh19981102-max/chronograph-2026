import './styles.css';
import {
  ARCHIVE_PROJECTS,
  BUILDER_PROFILE,
  YEAR_QUARTERS,
  type ArchiveProject,
  type TrackId,
} from './data/archive2026';
import {
  LENS_CONFIG,
  streamArchiveCopilot,
  synthesizeTimeCapsule,
  type GeminiModelId,
  type TimeCapsuleData,
  type TimeCapsuleInput,
  type VisitorLens,
} from './services/geminiEngine';
import { renderTimeCapsuleCard } from './services/cardRenderer';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  meta?: string;
  streaming?: boolean;
}

const STORAGE_KEY_API = 'chronograph_gemini_api_key';
const STORAGE_KEY_MODEL = 'chronograph_gemini_model';

const state = {
  apiKey: sessionStorage.getItem(STORAGE_KEY_API) ?? '',
  model: (sessionStorage.getItem(STORAGE_KEY_MODEL) as GeminiModelId) || 'gemini-helium',
  apiDrawerOpen: false,
  activeTrack: 'all' as TrackId,
  expandedProjectId: 'finguard-gba' as string | null,
  compareIds: [] as string[],
  lens: 'peer' as VisitorLens,
  previousInteractionId: undefined as string | undefined,
  isStreaming: false,
  messages: [
    {
      id: 'welcome',
      role: 'assistant',
      meta: 'CHRONOGRAPH COPILOT · READY',
      content: [
        `### Welcome to petter's 2026 Flight Recorder`,
        `Switch between **4 visitor lenses** above, click **Ask Gemini** on any shipped system, or select **2 projects** to run a cross-architecture synthesis.`,
        `- **Live Google AI Mode**: Connect a free Google AI Studio key in the top-right pill to stream directly via \`@google/genai\` \`interactions.create()\` (\`gemini-helium\`, stateful \`previous_interaction_id\`).`,
        `- **Zero-Key Demo Mode**: Works immediately out of the box so you can test every workflow right now.`,
      ].join('\n'),
    },
  ] as ChatMessage[],
  capsuleInput: {
    builderName: 'petter',
    wins2026:
      'Shipped 12+ open-source systems including FinGuard GBA (97.6% F1 compliance AI), Agent-Shield (0.12ms firewall), MCP Skill Router (-87.6% token bloat), MeshForge v3 3D engine, and a 100 FPS zero-disk cloud video render farm.',
    goal2027:
      'Unify zero-dependency agent safety, dynamic MCP routing, and Google AI Interactions into an open developer runtime adopted by real engineering teams.',
    focusStyle: 'ai-agents',
  } as TimeCapsuleInput,
  capsuleData: null as TimeCapsuleData | null,
  isSynthesizing: false,
};

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderMiniMarkdown(md: string): string {
  const escaped = escapeHtml(md);
  const lines = escaped.split('\n');
  const html: string[] = [];
  let inList = false;

  const formatInline = (text: string) =>
    text
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(
        /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
        '<a href="$2" target="_blank" rel="noopener noreferrer">$1 ↗</a>'
      );

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      if (inList) {
        html.push('</ul>');
        inList = false;
      }
      continue;
    }
    if (line.startsWith('### ')) {
      if (inList) {
        html.push('</ul>');
        inList = false;
      }
      html.push(`<h3>${formatInline(line.slice(4))}</h3>`);
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      if (!inList) {
        html.push('<ul>');
        inList = true;
      }
      html.push(`<li>${formatInline(line.slice(2))}</li>`);
    } else if (line.startsWith('&gt; ')) {
      if (inList) {
        html.push('</ul>');
        inList = false;
      }
      html.push(`<blockquote>${formatInline(line.slice(5))}</blockquote>`);
    } else {
      if (inList) {
        html.push('</ul>');
        inList = false;
      }
      html.push(`<p>${formatInline(line)}</p>`);
    }
  }
  if (inList) html.push('</ul>');
  return html.join('');
}

function renderApp(): void {
  const app = document.getElementById('app');
  if (!app) return;

  const isLive = Boolean(state.apiKey.trim());
  const filteredProjects =
    state.activeTrack === 'all'
      ? ARCHIVE_PROJECTS
      : ARCHIVE_PROJECTS.filter((p) => p.track === state.activeTrack);

  const comparedProjects = state.compareIds
    .map((id) => ARCHIVE_PROJECTS.find((p) => p.id === id))
    .filter((p): p is ArchiveProject => Boolean(p));

  app.innerHTML = `
    <header class="topbar">
      <div class="topbar-inner">
        <a class="brand" href="#top">
          <span class="brand-dot" aria-hidden="true"></span>
          <span>CHRONOGRAPH</span>
          <span class="brand-tag">2026 // 2027</span>
        </a>
        <nav class="nav-links" aria-label="Primary navigation">
          <a href="#trajectory">Trajectory</a>
          <a href="#archive">2026 Archive</a>
          <a href="#copilot">Gemini Copilot</a>
          <a href="#capsule">Time-Capsule Studio</a>
        </nav>
        <button id="toggle-api-btn" class="engine-pill ${isLive ? 'is-live' : ''}" type="button">
          <span class="status-dot" aria-hidden="true"></span>
          <span>${isLive ? `LIVE · ${state.model}` : 'DEMO SIMULATOR · ADD KEY'}</span>
        </button>
      </div>
      <div id="api-drawer" class="api-drawer ${state.apiDrawerOpen ? 'open' : ''}">
        <div class="api-drawer-inner">
          <div class="api-controls">
            <input
              id="api-key-input"
              class="api-input"
              type="password"
              placeholder="Paste Google AI Studio API Key (stored only in browser sessionStorage)..."
              value="${escapeHtml(state.apiKey)}"
              autocomplete="off"
            />
            <select id="model-select" class="select-input" aria-label="Select Gemini Model">
              <option value="gemini-helium" ${state.model === 'gemini-helium' ? 'selected' : ''}>gemini-helium (Fast Default)</option>
              <option value="gemini-4-neon" ${state.model === 'gemini-4-neon' ? 'selected' : ''}>gemini-4-neon (Frontier)</option>
              <option value="gemini-3.5-flash-lite" ${state.model === 'gemini-3.5-flash-lite' ? 'selected' : ''}>gemini-3.5-flash-lite (Ultra-Fast)</option>
            </select>
            <button id="save-api-btn" class="btn btn-primary btn-sm" type="button">Apply Engine</button>
            ${
              isLive
                ? '<button id="clear-api-btn" class="btn btn-sm" type="button">Clear Key</button>'
                : ''
            }
          </div>
          <p class="api-hint">
            Powered by the official <code>@google/genai</code> SDK (<strong>Interactions API</strong> with streaming, stateful <code>previous_interaction_id</code>, and structured JSON <code>response_format</code>).
            Get a free key in <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">Google AI Studio ↗</a> — or leave empty to explore in full Demo Simulator mode.
          </p>
        </div>
      </div>
    </header>

    <main id="top">
      <section class="hero">
        <div class="hero-eyebrow">
          <span>DEV NEW YEAR CHALLENGE · BUILD YOUR 2026 ARCHIVE · BEST USE OF GOOGLE AI</span>
        </div>
        <h1>2026 Engineering Flight Recorder &amp; Gemini Time-Capsule</h1>
        <p class="hero-lead">${escapeHtml(BUILDER_PROFILE.summary)}</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#archive">Explore 10 Shipped Systems ↓</a>
          <a class="btn btn-amber" href="#capsule">Generate Your 2026→2027 Card ✦</a>
          <a class="btn" href="${BUILDER_PROFILE.githubUrl}" target="_blank" rel="noopener noreferrer">GitHub Profile ↗</a>
          <a class="btn" href="${BUILDER_PROFILE.hqUrl}" target="_blank" rel="noopener noreferrer">5-AI Operations HQ ↗</a>
        </div>
        <div class="stats-grid">
          ${BUILDER_PROFILE.stats
            .map(
              (s) => `
            <div class="stat-card">
              <div class="stat-value">${escapeHtml(s.value)}</div>
              <div class="stat-label">${escapeHtml(s.label)}</div>
              <div class="stat-sub">${escapeHtml(s.sub)}</div>
            </div>`
            )
            .join('')}
        </div>
      </section>

      <section id="trajectory" class="section">
        <div class="section-head">
          <div>
            <div class="section-kicker">01 // ANNUAL TELEMETRY</div>
            <h2>How 2026 Evolved Quarter by Quarter</h2>
            <p class="section-desc">From deterministic scientific automation to zero-dependency agent runtimes, federated WebMCP apps, and 100 FPS rendering.</p>
          </div>
        </div>
        <div class="quarters-grid">
          ${YEAR_QUARTERS.map(
            (q) => `
            <article class="quarter-card">
              <div class="quarter-badge">${escapeHtml(q.quarter)}</div>
              <h3>${escapeHtml(q.title)}</h3>
              <div class="quarter-theme">${escapeHtml(q.theme)}</div>
              <ul class="quarter-list">
                ${q.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
              </ul>
            </article>`
          ).join('')}
        </div>
      </section>

      <section id="archive" class="section">
        <div class="section-head">
          <div>
            <div class="section-kicker">02 // VERIFIABLE 2026 ARCHIVE</div>
            <h2>Shipped Open-Source Systems (${filteredProjects.length}/${ARCHIVE_PROJECTS.length})</h2>
            <p class="section-desc">Every entry links to a public repository with real benchmarks. Select any 2 projects to run a live Gemini architecture comparison.</p>
          </div>
          <div class="filter-bar" role="tablist" aria-label="Filter projects by track">
            ${(
              [
                ['all', 'All Tracks'],
                ['agent-mcp', 'Agent & MCP'],
                ['neuro-web', 'Neuro-Symbolic & Web'],
                ['graphics-media', '3D & Media'],
                ['systems-opt', 'Systems & Opt'],
              ] as [TrackId, string][]
            )
              .map(
                ([id, label]) => `
              <button class="filter-pill ${state.activeTrack === id ? 'active' : ''}" data-track="${id}" type="button">
                ${label}
              </button>`
              )
              .join('')}
          </div>
        </div>

        <div class="projects-grid">
          ${filteredProjects
            .map((p) => {
              const isExpanded = state.expandedProjectId === p.id;
              const isCompared = state.compareIds.includes(p.id);
              return `
              <article class="project-card ${isCompared ? 'is-compared' : ''}" style="--accent: ${p.accent}">
                <div class="project-top">
                  <div class="project-code-group">
                    <span class="project-code">${escapeHtml(p.code)}</span>
                    <span class="project-lang">${escapeHtml(p.language)} · ${escapeHtml(p.month)}</span>
                  </div>
                  <span class="metric-chip">${escapeHtml(p.headlineMetric)}</span>
                </div>
                <div>
                  <h3 class="project-title">${escapeHtml(p.title)}</h3>
                  <p class="project-tagline">${escapeHtml(p.tagline)}</p>
                </div>
                <div class="mini-metrics">
                  ${p.metrics
                    .map(
                      (m) => `
                    <div class="mini-metric">
                      <div class="mini-metric-val">${escapeHtml(m.value)}</div>
                      <div class="mini-metric-lbl">${escapeHtml(m.label)}</div>
                    </div>`
                    )
                    .join('')}
                </div>
                <div class="stack-row">
                  ${p.stack.map((t) => `<span class="stack-tag">${escapeHtml(t)}</span>`).join('')}
                </div>
                ${
                  isExpanded
                    ? `
                  <div class="project-details">
                    <div><strong>Problem:</strong> ${escapeHtml(p.problem)}</div>
                    <div><strong>Architecture:</strong> ${escapeHtml(p.architecture)}</div>
                    <div><strong>2026 Lesson:</strong> ${escapeHtml(p.lesson)}</div>
                  </div>`
                    : ''
                }
                <div class="project-footer">
                  <div class="project-actions">
                    <button class="btn btn-sm" data-action="expand" data-id="${p.id}" type="button">
                      ${isExpanded ? 'Hide Notes' : 'Inspect Notes'}
                    </button>
                    <button class="btn btn-sm" data-action="ask" data-id="${p.id}" type="button">
                      Ask Gemini ✦
                    </button>
                    <button class="btn btn-sm ${isCompared ? 'btn-amber' : ''}" data-action="compare" data-id="${p.id}" type="button">
                      ${isCompared ? '✓ Selected' : '+ Compare'}
                    </button>
                  </div>
                  <a class="repo-link" href="${p.repoUrl}" target="_blank" rel="noopener noreferrer">GitHub Repo ↗</a>
                </div>
              </article>`;
            })
            .join('')}
        </div>
      </section>

      <section id="copilot" class="section">
        <div class="section-head">
          <div>
            <div class="section-kicker">03 // GOOGLE AI INTERACTIONS API</div>
            <h2>Gemini Archive Copilot</h2>
            <p class="section-desc">Stateful multi-turn exploration grounded in petter's 2026 archive. Switch visitor lenses to reframe the same engineering facts for peers, recruiters, founders, or blind reviewers.</p>
          </div>
        </div>

        <div class="copilot-shell">
          <div class="copilot-header">
            <div class="lens-bar" role="group" aria-label="Select visitor lens">
              ${(Object.keys(LENS_CONFIG) as VisitorLens[])
                .map(
                  (lensKey) => `
                <button
                  class="lens-btn ${state.lens === lensKey ? 'active' : ''}"
                  data-lens="${lensKey}"
                  title="${escapeHtml(LENS_CONFIG[lensKey].description)}"
                  type="button"
                >
                  ${escapeHtml(LENS_CONFIG[lensKey].label)}
                </button>`
                )
                .join('')}
            </div>
            <div class="thread-meta">
              <span>${state.previousInteractionId ? `STATE: ${escapeHtml(state.previousInteractionId.slice(0, 14))}…` : 'STATE: NEW THREAD'}</span>
              <button id="reset-thread-btn" class="btn btn-sm" type="button">Reset Thread</button>
            </div>
          </div>

          <div id="copilot-messages" class="copilot-messages">
            ${state.messages
              .map(
                (m) => `
              <div class="msg ${m.role}">
                ${m.meta ? `<div class="msg-meta"><span>${escapeHtml(m.meta)}</span></div>` : ''}
                <div class="msg-body ${m.streaming ? 'cursor-blink' : ''}">
                  ${m.role === 'user' ? `<p>${escapeHtml(m.content)}</p>` : renderMiniMarkdown(m.content)}
                </div>
              </div>`
              )
              .join('')}
          </div>

          <div class="quick-prompts">
            <button class="prompt-chip" data-prompt="Give me a 30-second briefing of petter's strongest 2026 engineering signals." type="button">
              30s 2026 Briefing
            </button>
            <button class="prompt-chip" data-prompt="How do Agent-Shield and MCP Skill Router work together to fix real AI agent bottlenecks?" type="button">
              Agent-Shield + MCP Router
            </button>
            <button class="prompt-chip" data-prompt="Critique FinGuard GBA and MeshForge: what are the hardest 2027 scaling bottlenecks?" type="button">
              Blind-Review 2027 Risks
            </button>
            <button class="prompt-chip" data-prompt="What should be petter's highest-leverage 2027 goal based on 2026 momentum?" type="button">
              Recommend 2027 Bet
            </button>
          </div>

          <form id="copilot-form" class="copilot-form">
            <input
              id="copilot-input"
              class="text-input"
              type="text"
              placeholder="Ask anything about these 2026 projects (${LENS_CONFIG[state.lens].label} lens)..."
              ${state.isStreaming ? 'disabled' : ''}
            />
            <button class="btn btn-primary" type="submit" ${state.isStreaming ? 'disabled' : ''}>
              ${state.isStreaming ? 'Streaming…' : 'Send to Gemini ✦'}
            </button>
          </form>
        </div>
      </section>

      <section id="capsule" class="section">
        <div class="section-head">
          <div>
            <div class="section-kicker">04 // STRUCTURED JSON → 2× RETINA CANVAS</div>
            <h2>2026 → 2027 Time-Capsule Card Studio</h2>
            <p class="section-desc">Try it with your own 2026 wins! Uses Gemini's structured JSON <code>response_format</code> schema to compute a 5-axis telemetry radar, builder archetype, and downloadable 16:9 flight card PNG.</p>
          </div>
        </div>

        <div class="studio-grid">
          <form id="capsule-form" class="studio-form-card">
            <div class="preset-row">
              <button id="preset-petter-btn" class="btn btn-sm" type="button">Load petter's 2026</button>
              <button id="preset-visitor-btn" class="btn btn-sm" type="button">Try Sample Indie Dev</button>
            </div>

            <div class="field-group">
              <label for="cap-name">Builder Handle / Name</label>
              <input id="cap-name" class="text-input" type="text" value="${escapeHtml(state.capsuleInput.builderName)}" required />
            </div>

            <div class="field-group">
              <label for="cap-style">Primary 2026 Craft Style</label>
              <select id="cap-style" class="select-input">
                <option value="ai-agents" ${state.capsuleInput.focusStyle === 'ai-agents' ? 'selected' : ''}>AI Agents &amp; Multi-Model Infra</option>
                <option value="systems" ${state.capsuleInput.focusStyle === 'systems' ? 'selected' : ''}>Zero-Dependency Systems &amp; Perf</option>
                <option value="indie-product" ${state.capsuleInput.focusStyle === 'indie-product' ? 'selected' : ''}>Indie Product &amp; Full-Stack Shipping</option>
                <option value="creative-code" ${state.capsuleInput.focusStyle === 'creative-code' ? 'selected' : ''}>3D Graphics, Shaders &amp; Creative Code</option>
              </select>
            </div>

            <div class="field-group">
              <label for="cap-wins">Your 2026 Wins &amp; Shipped Artifacts</label>
              <textarea id="cap-wins" class="textarea-input" required>${escapeHtml(state.capsuleInput.wins2026)}</textarea>
            </div>

            <div class="field-group">
              <label for="cap-goal">Your 2027 North Star Goal</label>
              <textarea id="cap-goal" class="textarea-input" required>${escapeHtml(state.capsuleInput.goal2027)}</textarea>
            </div>

            <button class="btn btn-primary" style="width: 100%;" type="submit" ${state.isSynthesizing ? 'disabled' : ''}>
              ${state.isSynthesizing ? 'Synthesizing Structured JSON…' : 'Synthesize 2026→2027 Capsule ✦'}
            </button>
          </form>

          <div class="studio-preview-card">
            <div class="canvas-frame">
              <canvas id="capsule-canvas"></canvas>
            </div>
            <div class="preview-toolbar">
              <span style="font-family: var(--font-mono); font-size: 12px; color: var(--text-sub);">
                2400×1350 Retina PNG · 16:9 Share Card
              </span>
              <button id="download-png-btn" class="btn btn-amber btn-sm" type="button">
                Download PNG ↓
              </button>
            </div>
            <details class="json-details">
              <summary>Inspect Structured JSON Output (Gemini response_format schema)</summary>
              <pre id="capsule-json" class="json-pre">${escapeHtml(
                JSON.stringify(state.capsuleData ?? {}, null, 2)
              )}</pre>
            </details>
          </div>
        </div>
      </section>
    </main>

    <div class="compare-bar ${comparedProjects.length > 0 ? 'visible' : ''}" role="region" aria-label="Project comparison bar">
      <span class="compare-text">
        ${
          comparedProjects.length === 1
            ? `Selected ${comparedProjects[0].code} (${comparedProjects[0].title}) — pick 1 more to compare`
            : comparedProjects.length === 2
              ? `Ready: ${comparedProjects[0].title} × ${comparedProjects[1].title}`
              : ''
        }
      </span>
      ${
        comparedProjects.length === 2
          ? '<button id="run-compare-btn" class="btn btn-amber btn-sm" type="button">Synthesize Comparison ✦</button>'
          : ''
      }
      <button id="clear-compare-btn" class="btn btn-sm" type="button">Clear</button>
    </div>

    <footer>
      <div>Built for the <strong>DEV New Year Challenge (2026 → 2027)</strong> · Best Use of Google AI Track</div>
      <div style="display:flex; gap:16px; flex-wrap:wrap;">
        <a href="https://github.com/dgh19981102-max/chronograph-2026" target="_blank" rel="noopener noreferrer">Source Code ↗</a>
        <a href="${BUILDER_PROFILE.hqUrl}" target="_blank" rel="noopener noreferrer">5-AI Operations HQ ↗</a>
        <a href="${BUILDER_PROFILE.githubUrl}" target="_blank" rel="noopener noreferrer">@${BUILDER_PROFILE.githubUser} ↗</a>
      </div>
    </footer>
  `;

  bindEvents();
  if (state.capsuleData) {
    const canvas = document.getElementById('capsule-canvas') as HTMLCanvasElement | null;
    if (canvas) renderTimeCapsuleCard(canvas, state.capsuleData);
  }
}

function bindEvents(): void {
  document.getElementById('toggle-api-btn')?.addEventListener('click', () => {
    state.apiDrawerOpen = !state.apiDrawerOpen;
    renderApp();
  });

  document.getElementById('save-api-btn')?.addEventListener('click', () => {
    const keyInput = document.getElementById('api-key-input') as HTMLInputElement | null;
    const modelSelect = document.getElementById('model-select') as HTMLSelectElement | null;
    if (keyInput) {
      state.apiKey = keyInput.value.trim();
      if (state.apiKey) sessionStorage.setItem(STORAGE_KEY_API, state.apiKey);
      else sessionStorage.removeItem(STORAGE_KEY_API);
    }
    if (modelSelect) {
      state.model = modelSelect.value as GeminiModelId;
      sessionStorage.setItem(STORAGE_KEY_MODEL, state.model);
    }
    state.previousInteractionId = undefined;
    state.apiDrawerOpen = false;
    renderApp();
    void refreshCapsule();
  });

  document.getElementById('clear-api-btn')?.addEventListener('click', () => {
    state.apiKey = '';
    sessionStorage.removeItem(STORAGE_KEY_API);
    state.previousInteractionId = undefined;
    renderApp();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-track]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeTrack = btn.dataset.track as TrackId;
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.action;
      const id = btn.dataset.id!;
      const project = ARCHIVE_PROJECTS.find((p) => p.id === id);
      if (!project) return;

      if (action === 'expand') {
        state.expandedProjectId = state.expandedProjectId === id ? null : id;
        renderApp();
      } else if (action === 'compare') {
        if (state.compareIds.includes(id)) {
          state.compareIds = state.compareIds.filter((x) => x !== id);
        } else if (state.compareIds.length < 2) {
          state.compareIds = [...state.compareIds, id];
        } else {
          state.compareIds = [state.compareIds[1], id];
        }
        renderApp();
      } else if (action === 'ask') {
        document.getElementById('copilot')?.scrollIntoView({ behavior: 'smooth' });
        void sendCopilotMessage(
          `Analyze ${project.title} (${project.code}) from my current lens: what makes its architecture stand out, and what would you harden in 2027?`,
          [project]
        );
      }
    });
  });

  document.getElementById('run-compare-btn')?.addEventListener('click', () => {
    const selected = state.compareIds
      .map((id) => ARCHIVE_PROJECTS.find((p) => p.id === id))
      .filter((p): p is ArchiveProject => Boolean(p));
    if (selected.length === 2) {
      document.getElementById('copilot')?.scrollIntoView({ behavior: 'smooth' });
      void sendCopilotMessage(
        `Compare ${selected[0].title} and ${selected[1].title}: what shared engineering principles unite them and how do they complement each other in 2027?`,
        selected
      );
    }
  });

  document.getElementById('clear-compare-btn')?.addEventListener('click', () => {
    state.compareIds = [];
    renderApp();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-lens]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.lens = btn.dataset.lens as VisitorLens;
      renderApp();
    });
  });

  document.getElementById('reset-thread-btn')?.addEventListener('click', () => {
    state.previousInteractionId = undefined;
    state.messages = state.messages.slice(0, 1);
    renderApp();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-prompt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prompt = btn.dataset.prompt;
      if (prompt) void sendCopilotMessage(prompt);
    });
  });

  document.getElementById('copilot-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('copilot-input') as HTMLInputElement | null;
    const text = input?.value.trim();
    if (text) {
      if (input) input.value = '';
      void sendCopilotMessage(text);
    }
  });

  document.getElementById('preset-petter-btn')?.addEventListener('click', () => {
    state.capsuleInput = {
      builderName: 'petter',
      wins2026:
        'Shipped 12+ open-source systems including FinGuard GBA (97.6% F1 compliance AI), Agent-Shield (0.12ms firewall), MCP Skill Router (-87.6% token bloat), MeshForge v3 3D engine, and a 100 FPS zero-disk cloud video render farm.',
      goal2027:
        'Unify zero-dependency agent safety, dynamic MCP routing, and Google AI Interactions into an open developer runtime adopted by real engineering teams.',
      focusStyle: 'ai-agents',
    };
    renderApp();
    void refreshCapsule();
  });

  document.getElementById('preset-visitor-btn')?.addEventListener('click', () => {
    state.capsuleInput = {
      builderName: 'alex_dev',
      wins2026:
        'Migrated legacy monolith to edge TypeScript, launched my first SaaS to 400 weekly users, and contributed 18 PRs to open-source AI dev tools.',
      goal2027:
        'Ship a sustainable developer tool powered by Gemini Interactions API and publish weekly engineering deep dives on DEV.',
      focusStyle: 'indie-product',
    };
    renderApp();
    void refreshCapsule();
  });

  document.getElementById('capsule-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameEl = document.getElementById('cap-name') as HTMLInputElement;
    const styleEl = document.getElementById('cap-style') as HTMLSelectElement;
    const winsEl = document.getElementById('cap-wins') as HTMLTextAreaElement;
    const goalEl = document.getElementById('cap-goal') as HTMLTextAreaElement;

    state.capsuleInput = {
      builderName: nameEl.value.trim() || 'Builder',
      focusStyle: styleEl.value as TimeCapsuleInput['focusStyle'],
      wins2026: winsEl.value.trim(),
      goal2027: goalEl.value.trim(),
    };
    void refreshCapsule();
  });

  document.getElementById('download-png-btn')?.addEventListener('click', () => {
    const canvas = document.getElementById('capsule-canvas') as HTMLCanvasElement | null;
    if (!canvas || !state.capsuleData) return;
    const link = document.createElement('a');
    link.download = `chronograph-2026-${state.capsuleData.codename.toLowerCase()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  });
}

async function sendCopilotMessage(prompt: string, selectedProjects?: ArchiveProject[]): Promise<void> {
  if (state.isStreaming) return;
  state.isStreaming = true;

  const userMsg: ChatMessage = {
    id: `u_${Date.now()}`,
    role: 'user',
    content: prompt,
  };
  const assistantId = `a_${Date.now()}`;
  const assistantMsg: ChatMessage = {
    id: assistantId,
    role: 'assistant',
    meta: `${LENS_CONFIG[state.lens].label.toUpperCase()} · ${state.apiKey ? `LIVE ${state.model}` : 'DEMO SIMULATOR'}`,
    content: '',
    streaming: true,
  };

  state.messages = [...state.messages, userMsg, assistantMsg];
  renderApp();
  scrollChatBottom();

  try {
    const result = await streamArchiveCopilot({
      apiKey: state.apiKey,
      model: state.model,
      lens: state.lens,
      prompt,
      previousInteractionId: state.previousInteractionId,
      selectedProjects,
      onDelta: (chunk) => {
        assistantMsg.content += chunk;
        updateStreamingDom(assistantMsg.content);
      },
    });

    state.previousInteractionId = result.interactionId;
    assistantMsg.streaming = false;
    assistantMsg.content = result.text;
    assistantMsg.meta = `${LENS_CONFIG[state.lens].label.toUpperCase()} · ${result.modelUsed}${
      result.totalTokens ? ` · ~${result.totalTokens} tokens` : ''
    }`;
  } catch (err) {
    assistantMsg.streaming = false;
    const errText = err instanceof Error ? err.message : String(err);
    assistantMsg.content = [
      `### Gemini API Error`,
      `Could not complete the live \`interactions.create()\` request: \`${errText}\`.`,
      `- Double-check your Google AI Studio API key in the top bar (or clear the key to continue in Demo Simulator mode).`,
    ].join('\n');
  } finally {
    state.isStreaming = false;
    renderApp();
    scrollChatBottom();
  }
}

function updateStreamingDom(content: string): void {
  const container = document.getElementById('copilot-messages');
  if (!container) return;
  const lastBody = container.querySelector('.msg.assistant:last-child .msg-body');
  if (lastBody) {
    lastBody.innerHTML = renderMiniMarkdown(content);
    container.scrollTop = container.scrollHeight;
  }
}

function scrollChatBottom(): void {
  const container = document.getElementById('copilot-messages');
  if (container) container.scrollTop = container.scrollHeight;
}

async function refreshCapsule(): Promise<void> {
  state.isSynthesizing = true;
  renderApp();
  try {
    state.capsuleData = await synthesizeTimeCapsule({
      apiKey: state.apiKey,
      model: state.model,
      input: state.capsuleInput,
    });
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    state.capsuleData = {
      builder_name: state.capsuleInput.builderName,
      codename: 'RETRY-26',
      archetype: 'Fallback Telemetry Card',
      tagline: `Live Gemini call returned an error: ${errMsg.slice(0, 75)}`,
      signal_summary: 'Verify your Google AI Studio key or clear the key to run the offline simulator.',
      radar_scores: { systems: 85, ai_craft: 85, velocity: 85, rigor: 85, ambition: 85 },
      north_star_2027: state.capsuleInput.goal2027.slice(0, 115),
      first_30_day_quest: [
        'Check API key quota in Google AI Studio',
        'Test structured JSON output with gemini-helium',
        'Export your 2026→2027 capsule card as PNG',
      ],
      stamp_mode: 'DEMO SIMULATOR',
      model_label: state.model,
    };
  } finally {
    state.isSynthesizing = false;
    renderApp();
  }
}

function initStarfield(): void {
  const canvas = document.getElementById('bg-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  const particles = Array.from({ length: 48 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.25,
    vy: (Math.random() - 0.5) * 0.25,
    r: Math.random() * 1.6 + 0.5,
  }));

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  function tick() {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      p.x = (p.x + p.vx + width) % width;
      p.y = (p.y + p.vy + height) % height;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  tick();
}

initStarfield();
renderApp();
void refreshCapsule();
