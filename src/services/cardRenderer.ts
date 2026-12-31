import type { TimeCapsuleData } from './geminiEngine';

/**
 * Renders a crisp 2x Retina 1200x675 (16:9) "CHRONOGRAPH // 2026→2027"
 * flight-recorder builder card onto an HTMLCanvasElement.
 */
export function renderTimeCapsuleCard(canvas: HTMLCanvasElement, data: TimeCapsuleData): void {
  const W = 1200;
  const H = 675;
  const dpr = 2;

  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.style.width = '100%';
  canvas.style.height = 'auto';

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.save();
  ctx.scale(dpr, dpr);

  // 1. Deep space obsidian base
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#07090f');
  bg.addColorStop(0.55, '#0b101d');
  bg.addColorStop(1, '#090d16');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Ambient glows
  const glow1 = ctx.createRadialGradient(220, 90, 10, 220, 90, 420);
  glow1.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
  glow1.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(990, 560, 10, 990, 560, 400);
  glow2.addColorStop(0, 'rgba(245, 158, 11, 0.17)');
  glow2.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  // Subtle engineering grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 30) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 30) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Outer instrument frame
  roundRect(ctx, 24, 24, W - 48, H - 48, 20);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.34)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Corner registration ticks
  drawCornerTicks(ctx, 24, 24, W - 48, H - 48);

  // 2. Top telemetry header
  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 13px "JetBrains Mono", monospace';
  ctx.fillText('CHRONOGRAPH // FLIGHT RECORDER', 54, 68);

  // Mode badge
  const isLive = data.stamp_mode === 'LIVE GEMINI';
  const badgeText = isLive
    ? `● LIVE GOOGLE AI · ${data.model_label.toUpperCase()}`
    : `◌ ${data.stamp_mode} · ${data.model_label.toUpperCase()}`;
  ctx.font = '600 12px "JetBrains Mono", monospace';
  const badgeW = ctx.measureText(badgeText).width + 26;
  roundRect(ctx, W - 54 - badgeW, 47, badgeW, 28, 999);
  ctx.fillStyle = isLive ? 'rgba(52, 211, 153, 0.16)' : 'rgba(245, 158, 11, 0.14)';
  ctx.fill();
  ctx.strokeStyle = isLive ? 'rgba(52, 211, 153, 0.5)' : 'rgba(245, 158, 11, 0.45)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = isLive ? '#6ee7b7' : '#fcd34d';
  ctx.fillText(badgeText, W - 54 - badgeW + 13, 65);

  // Horizontal divider
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.beginPath();
  ctx.moveTo(54, 92);
  ctx.lineTo(W - 54, 92);
  ctx.stroke();

  // 3. Left column: Identity & 2026→2027 Trajectory
  // Codename pill
  roundRect(ctx, 54, 114, 140, 28, 6);
  ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.38)';
  ctx.stroke();
  ctx.fillStyle = '#bae6fd';
  ctx.font = '700 13px "JetBrains Mono", monospace';
  ctx.fillText(data.codename, 68, 133);

  // Builder handle
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 15px "JetBrains Mono", monospace';
  ctx.fillText(`BUILDER // @${data.builder_name}`, 208, 133);

  // Archetype headline
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 38px "Space Grotesk", "Inter", sans-serif';
  const nextY = wrapText(ctx, data.archetype, 54, 192, 670, 44, 2);

  // Tagline
  ctx.fillStyle = '#38bdf8';
  ctx.font = '500 17px "Inter", sans-serif';
  const afterTagY = wrapText(ctx, data.tagline, 54, nextY + 12, 670, 25, 2);

  // Signal summary box
  const sigBoxY = Math.max(afterTagY + 18, 282);
  roundRect(ctx, 54, sigBoxY, 668, 92, 12);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.fillText('2026 TELEMETRY SIGNAL', 72, sigBoxY + 24);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '400 15px "Inter", sans-serif';
  wrapText(ctx, data.signal_summary, 72, sigBoxY + 48, 632, 22, 2);

  // 2027 North Star box
  const nsY = sigBoxY + 108;
  roundRect(ctx, 54, nsY, 668, 84, 12);
  const nsGrad = ctx.createLinearGradient(54, nsY, 722, nsY + 84);
  nsGrad.addColorStop(0, 'rgba(245, 158, 11, 0.14)');
  nsGrad.addColorStop(1, 'rgba(56, 189, 248, 0.08)');
  ctx.fillStyle = nsGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.36)';
  ctx.stroke();

  ctx.fillStyle = '#fbbf24';
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.fillText('2027 NORTH STAR', 72, nsY + 24);

  ctx.fillStyle = '#fffbeb';
  ctx.font = '600 16px "Space Grotesk", "Inter", sans-serif';
  wrapText(ctx, `“${data.north_star_2027}”`, 72, nsY + 50, 632, 22, 2);

  // First 30-day quest
  const questY = nsY + 104;
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.fillText('JANUARY 2027 // FIRST 30-DAY QUEST', 54, questY);

  data.first_30_day_quest.slice(0, 3).forEach((step, idx) => {
    const y = questY + 24 + idx * 24;
    ctx.fillStyle = '#34d399';
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillText(`0${idx + 1}`, 54, y);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '400 14px "Inter", sans-serif';
    ctx.fillText(truncateText(ctx, step, 620), 82, y);
  });

  // 4. Right column: 5-Axis Radar Telemetry Chart
  const panelX = 758;
  const panelY = 114;
  const panelW = 388;
  const panelH = 446;

  roundRect(ctx, panelX, panelY, panelW, panelH, 16);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.fillText('5-AXIS CAPABILITY TELEMETRY', panelX + 24, panelY + 30);

  drawRadarChart(ctx, panelX + panelW / 2, panelY + 210, 118, [
    { label: 'SYSTEMS', value: data.radar_scores.systems },
    { label: 'AI CRAFT', value: data.radar_scores.ai_craft },
    { label: 'VELOCITY', value: data.radar_scores.velocity },
    { label: 'RIGOR', value: data.radar_scores.rigor },
    { label: 'AMBITION', value: data.radar_scores.ambition },
  ]);

  // Score strip at bottom of radar panel
  const avg = Math.round(
    (data.radar_scores.systems +
      data.radar_scores.ai_craft +
      data.radar_scores.velocity +
      data.radar_scores.rigor +
      data.radar_scores.ambition) /
      5
  );
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.beginPath();
  ctx.moveTo(panelX + 24, panelY + 368);
  ctx.lineTo(panelX + panelW - 24, panelY + 368);
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 11px "JetBrains Mono", monospace';
  ctx.fillText('COMPOSITE INDEX', panelX + 24, panelY + 398);
  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 32px "Space Grotesk", sans-serif';
  ctx.fillText(`${avg}`, panelX + 24, panelY + 430);
  ctx.fillStyle = '#64748b';
  ctx.font = '500 14px "JetBrains Mono", monospace';
  ctx.fillText('/ 100', panelX + 68, panelY + 430);

  // Decorative barcode on bottom right of panel
  drawBarcode(ctx, panelX + 206, panelY + 388, 158, 40, data.codename + data.builder_name);

  // 5. Footer metadata bar
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.beginPath();
  ctx.moveTo(54, H - 72);
  ctx.lineTo(W - 54, H - 72);
  ctx.stroke();

  ctx.fillStyle = '#64748b';
  ctx.font = '500 12px "JetBrains Mono", monospace';
  ctx.fillText('DEV NEW YEAR CHALLENGE · 2026 ARCHIVE → 2027 BLUEPRINT', 54, H - 46);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(`ISSUED ${new Date().toISOString().slice(0, 10)} · POWERED BY @GOOGLE/GENAI`, W - 54, H - 46);

  ctx.restore();
}

function drawRadarChart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  axes: { label: string; value: number }[]
): void {
  const n = axes.length;
  const startAngle = -Math.PI / 2;

  // Concentric pentagons
  [0.25, 0.5, 0.75, 1].forEach((level) => {
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a = startAngle + (i * 2 * Math.PI) / n;
      const x = cx + Math.cos(a) * radius * level;
      const y = cy + Math.sin(a) * radius * level;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = level === 1 ? 'rgba(56, 189, 248, 0.25)' : 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  // Spokes & labels
  axes.forEach((axis, i) => {
    const a = startAngle + (i * 2 * Math.PI) / n;
    const x = cx + Math.cos(a) * radius;
    const y = cy + Math.sin(a) * radius;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.stroke();

    const lx = cx + Math.cos(a) * (radius + 28);
    const ly = cy + Math.sin(a) * (radius + 24);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillText(axis.label, lx, ly);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.fillText(String(axis.value), lx, ly + 14);
  });
  ctx.textAlign = 'left';

  // Data polygon
  ctx.beginPath();
  axes.forEach((axis, i) => {
    const a = startAngle + (i * 2 * Math.PI) / n;
    const r = (axis.value / 100) * radius;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();

  const fillGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius);
  fillGrad.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
  fillGrad.addColorStop(1, 'rgba(192, 132, 252, 0.25)');
  ctx.fillStyle = fillGrad;
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Vertices
  axes.forEach((axis, i) => {
    const a = startAngle + (i * 2 * Math.PI) / n;
    const r = (axis.value / 100) * radius;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.stroke();
  });
}

function drawBarcode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: string
): void {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  let cursor = x;
  while (cursor < x + w - 3) {
    hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
    const barW = (Math.abs(hash) % 3) + 1;
    const gap = ((Math.abs(hash >>> 4) % 3) + 1) * 1.4;
    ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.fillRect(cursor, y, barW, h);
    cursor += barW + gap;
  }
}

function drawCornerTicks(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  const len = 14;
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  const corners = [
    [x, y, 1, 1],
    [x + w, y, -1, 1],
    [x, y + h, 1, -1],
    [x + w, y + h, -1, -1],
  ];
  corners.forEach(([cx, cy, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(cx + dx * len, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + dy * len);
    ctx.stroke();
  });
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number
): void {
  const r = Math.min(radius, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
): number {
  const words = text.split(/\s+/);
  let line = '';
  let lineCount = 0;
  let currentY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      lineCount++;
      if (lineCount >= maxLines) {
        ctx.fillText(truncateText(ctx, `${line} ${words.slice(i).join(' ')}`, maxWidth), x, currentY);
        return currentY + lineHeight;
      }
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 3 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}…`;
}
