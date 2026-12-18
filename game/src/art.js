import { VIEW, FONT, PALETTE, FAMILIES, familyOf, LAYOUT } from './config.js';
import { RARITY_COLORS } from './data.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (typeof r === 'number') {
    r = { tl: r, tr: r, br: r, bl: r };
  } else {
    r = Object.assign({ tl: 0, tr: 0, br: 0, bl: 0 }, r);
  }
  ctx.moveTo(x + r.tl, y);
  ctx.lineTo(x + w - r.tr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r.tr);
  ctx.lineTo(x + w, y + h - r.br);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r.br, y + h);
  ctx.lineTo(x + r.bl, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r.bl);
  ctx.lineTo(x, y + r.tl);
  ctx.quadraticCurveTo(x, y, x + r.tl, y);
  ctx.closePath();
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = (text || '').split(/\s+/);
  let line = '';
  let linesDrawn = 0;
  
  for (let n = 0; n < words.length; n++) {
    const testLine = line + (line === '' ? '' : ' ') + words[n];
    const metrics = ctx.measureText(testLine);
    const testWidth = metrics.width;
    if (testWidth > maxWidth && n > 0) {
      if (maxLines && linesDrawn >= maxLines - 1) {
        line += '…';
        ctx.fillText(line, x, y);
        linesDrawn++;
        return linesDrawn;
      }
      ctx.fillText(line, x, y);
      line = words[n];
      y += lineHeight;
      linesDrawn++;
      if (maxLines && linesDrawn >= maxLines) {
        return linesDrawn;
      }
    } else {
      line = testLine;
    }
  }
  if (line !== '') {
    ctx.fillText(line, x, y);
    linesDrawn++;
  }
  return linesDrawn;
}

export function drawBackground(ctx, game) {
  ctx.save();
  ctx.fillStyle = PALETTE.plum;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  // Rich gradient backdrop
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  grad.addColorStop(0, '#2d0a31');
  grad.addColorStop(0.3, '#4a154b');
  grad.addColorStop(0.7, '#0f4c3a');
  grad.addColorStop(1, '#062d22');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  // Diamond carpet pattern
  ctx.save();
  ctx.strokeStyle = 'rgba(242, 183, 5, 0.06)';
  ctx.lineWidth = 1.5;
  const step = 48;
  for (let x = -step; x < VIEW.w + step * 2; x += step) {
    for (let y = -step; y < VIEW.h + step * 2; y += step) {
      ctx.beginPath();
      ctx.moveTo(x, y - 20);
      ctx.lineTo(x + 20, y);
      ctx.lineTo(x, y + 20);
      ctx.lineTo(x - 20, y);
      ctx.closePath();
      ctx.stroke();
    }
  }
  ctx.restore();

  // Bazaar arch silhouettes along top edge
  ctx.save();
  ctx.fillStyle = 'rgba(10, 20, 15, 0.35)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  for (let ax = 0; ax <= VIEW.w; ax += 160) {
    ctx.lineTo(ax, 0);
    ctx.lineTo(ax + 80, 36);
    ctx.lineTo(ax + 160, 0);
  }
  ctx.lineTo(VIEW.w, 0);
  ctx.fill();
  ctx.restore();

  // Hanging lantern dots along top edge
  const lanternCols = [PALETTE.gold, PALETTE.red, PALETTE.teal, PALETTE.purple, PALETTE.pink, PALETTE.amber || '#f59e0b'];
  for (let lx = 60; lx < VIEW.w; lx += 80) {
    const colorIdx = Math.floor(lx / 80) % lanternCols.length;
    ctx.save();
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx, 14);
    ctx.stroke();

    ctx.fillStyle = lanternCols[colorIdx];
    ctx.beginPath();
    ctx.arc(lx, 18, 5, 0, Math.PI * 2);
    ctx.fill();

    // Glow
    const lglow = ctx.createRadialGradient(lx, 18, 1, lx, 18, 12);
    lglow.addColorStop(0, 'rgba(255, 255, 200, 0.6)');
    lglow.addColorStop(1, 'rgba(255, 255, 200, 0)');
    ctx.fillStyle = lglow;
    ctx.beginPath();
    ctx.arc(lx, 18, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Vignette
  const vig = ctx.createRadialGradient(VIEW.w / 2, VIEW.h / 2, 300, VIEW.w / 2, VIEW.h / 2, 700);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  ctx.restore();
}

export function drawTableFelt(ctx) {
  ctx.save();
  const x = 8, y = 56, w = 1056, h = 656;

  // Wood frame outer
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = PALETTE.wood;
  ctx.stroke();

  // Inner felt mat
  const fx = x + 12, fy = y + 12, fw = w - 24, fh = h - 24;
  ctx.fillStyle = PALETTE.felt;
  rr(ctx, fx, fy, fw, fh, 10);
  ctx.fill();

  // Felt gradient for depth
  const fgrad = ctx.createRadialGradient(fx + fw / 2, fy + fh / 2, 50, fx + fw / 2, fy + fh / 2, 600);
  fgrad.addColorStop(0, 'rgba(14, 159, 110, 0.15)');
  fgrad.addColorStop(1, 'rgba(0, 40, 25, 0.45)');
  ctx.fillStyle = fgrad;
  rr(ctx, fx, fy, fw, fh, 10);
  ctx.fill();

  // Subtle diamond pattern on felt
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 1;
  for (let dx = fx + 30; dx < fx + fw; dx += 60) {
    for (let dy = fy + 30; dy < fy + fh; dy += 60) {
      ctx.beginPath();
      ctx.moveTo(dx, dy - 12);
      ctx.lineTo(dx + 12, dy);
      ctx.lineTo(dx, dy + 12);
      ctx.lineTo(dx - 12, dy);
      ctx.closePath();
      ctx.stroke();
    }
  }
  ctx.restore();

  // Centre divider line
  ctx.save();
  ctx.strokeStyle = 'rgba(242, 183, 5, 0.25)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(fx + 20, fy + fh / 2);
  ctx.lineTo(fx + fw - 20, fy + fh / 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Centre gold medallion
  const mcx = fx + fw / 2;
  const mcy = fy + fh / 2;
  ctx.save();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.arc(mcx, mcy, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(mcx, mcy, 26, 0, Math.PI * 2);
  ctx.stroke();

  // Gem inside medallion
  drawGem(ctx, mcx, mcy, 16, FAMILIES[0]);
  ctx.restore();

  // 5 board slots per row (opp and player)
  for (let s = 0; s < 2; s++) {
    const side = s === 0 ? 'opp' : 'player';
    for (let i = 0; i < 5; i++) {
      const slot = LAYOUT.boardSlotRect(side, i);
      ctx.save();
      ctx.strokeStyle = 'rgba(242, 183, 5, 0.2)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
      rr(ctx, slot.x, slot.y, slot.w, slot.h, 8);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  ctx.restore();
}

export function drawGem(ctx, cx, cy, r, family) {
  ctx.save();
  const fam = familyOf(family ? family.id || family : 'ruby');
  const baseCol = fam.color;
  const darkCol = fam.dark;
  const lightCol = fam.light;

  // Outer glow
  const glow = ctx.createRadialGradient(cx, cy, 1, cx, cy, r * 1.5);
  glow.addColorStop(0, lightCol);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Facet body (octagon / gem shape)
  ctx.fillStyle = baseCol;
  ctx.beginPath();
  const dr = r * 0.82;
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx + dr * 0.7, cy - dr * 0.7);
  ctx.lineTo(cx + r, cy);
  ctx.lineTo(cx + dr * 0.7, cy + dr * 0.7);
  ctx.lineTo(cx, cy + r);
  ctx.lineTo(cx - dr * 0.7, cy + dr * 0.7);
  ctx.lineTo(cx - r, cy);
  ctx.lineTo(cx - dr * 0.7, cy - dr * 0.7);
  ctx.closePath();
  ctx.fill();

  // Dark facets (bottom/right)
  ctx.fillStyle = darkCol;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + r, cy);
  ctx.lineTo(cx + dr * 0.7, cy + dr * 0.7);
  ctx.lineTo(cx, cy + r);
  ctx.lineTo(cx - dr * 0.7, cy + dr * 0.7);
  ctx.closePath();
  ctx.fill();

  // Light facets (top/left)
  ctx.fillStyle = lightCol;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, cy - r);
  ctx.lineTo(cx + dr * 0.7, cy - dr * 0.7);
  ctx.closePath();
  ctx.fill();

  // White sparkle highlight
  ctx.fillStyle = PALETTE.white;
  ctx.beginPath();
  ctx.arc(cx - r * 0.3, cy - r * 0.3, r * 0.28, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawCreatureEyes(ctx, cx, cy, size) {
  ctx.save();
  ctx.fillStyle = PALETTE.cream;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  const ew = size * 0.14;
  const eh = size * 0.18;
  const dist = size * 0.18;

  // Left eye
  ctx.beginPath();
  ctx.ellipse(cx - dist, cy - size * 0.05, ew, eh, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Right eye
  ctx.beginPath();
  ctx.ellipse(cx + dist, cy - size * 0.05, ew, eh, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Pupils
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(cx - dist + ew * 0.2, cy - size * 0.05, ew * 0.45, 0, Math.PI * 2);
  ctx.arc(cx + dist + ew * 0.2, cy - size * 0.05, ew * 0.45, 0, Math.PI * 2);
  ctx.fill();

  // Tiny highlight in eyes
  ctx.fillStyle = PALETTE.white;
  ctx.beginPath();
  ctx.arc(cx - dist, cy - size * 0.08, ew * 0.2, 0, Math.PI * 2);
  ctx.arc(cx + dist, cy - size * 0.08, ew * 0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawCreatureArt(ctx, cx, cy, size, card) {
  ctx.save();
  const kind = card && card.art ? card.art : 'gem';
  const fam = familyOf(card && card.family ? card.family : 'ruby');
  const col = fam.color;
  const darkCol = fam.dark;
  const lightCol = fam.light;

  // Sunburst / rays backdrop
  ctx.save();
  const numRays = 12;
  const rayAngle = (Math.PI * 2) / numRays;
  for (let i = 0; i < numRays; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.08)';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    const a1 = i * rayAngle;
    const a2 = (i + 1) * rayAngle;
    ctx.arc(cx, cy, size * 0.8, a1, a2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Draw based on kind
  switch (kind) {
    case 'fox':
      // Ember Fox: head silhouette, pointy ears, snout
      ctx.fillStyle = col;
      ctx.strokeStyle = darkCol;
      ctx.lineWidth = 3;
      // Ears
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.35, cy - size * 0.25);
      ctx.lineTo(cx - size * 0.12, cy - size * 0.55);
      ctx.lineTo(cx - size * 0.02, cy - size * 0.22);
      ctx.closePath();
      ctx.moveTo(cx + size * 0.35, cy - size * 0.25);
      ctx.lineTo(cx + size * 0.12, cy - size * 0.55);
      ctx.lineTo(cx + size * 0.02, cy - size * 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner ears
      ctx.fillStyle = lightCol;
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.28, cy - size * 0.28);
      ctx.lineTo(cx - size * 0.12, cy - size * 0.48);
      ctx.lineTo(cx - size * 0.06, cy - size * 0.25);
      ctx.closePath();
      ctx.moveTo(cx + size * 0.28, cy - size * 0.28);
      ctx.lineTo(cx + size * 0.12, cy - size * 0.48);
      ctx.lineTo(cx + size * 0.06, cy - size * 0.25);
      ctx.closePath();
      ctx.fill();

      // Face
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(cx, cy + size * 0.4);
      ctx.lineTo(cx - size * 0.38, cy - size * 0.15);
      ctx.lineTo(cx + size * 0.38, cy - size * 0.15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawCreatureEyes(ctx, cx, cy - size * 0.05, size);

      // Snout & nose
      ctx.fillStyle = lightCol;
      ctx.beginPath();
      ctx.moveTo(cx, cy + size * 0.35);
      ctx.lineTo(cx - size * 0.15, cy + size * 0.05);
      ctx.lineTo(cx + size * 0.15, cy + size * 0.05);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = PALETTE.ink;
      ctx.beginPath();
      ctx.arc(cx, cy + size * 0.15, size * 0.07, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'owl':
      // Blue Owl: round body, big tuft ears, round eyes
      ctx.fillStyle = col;
      ctx.strokeStyle = darkCol;
      ctx.lineWidth = 3;
      // Body
      ctx.beginPath();
      ctx.arc(cx, cy + size * 0.05, size * 0.36, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Ear tufts
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.28, cy - size * 0.2);
      ctx.lineTo(cx - size * 0.38, cy - size * 0.45);
      ctx.lineTo(cx - size * 0.12, cy - size * 0.28);
      ctx.closePath();
      ctx.moveTo(cx + size * 0.28, cy - size * 0.2);
      ctx.lineTo(cx + size * 0.38, cy - size * 0.45);
      ctx.lineTo(cx + size * 0.12, cy - size * 0.28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Belly patch
      ctx.fillStyle = lightCol;
      ctx.beginPath();
      ctx.ellipse(cx, cy + size * 0.15, size * 0.24, size * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();

      drawCreatureEyes(ctx, cx, cy - size * 0.08, size * 1.1);

      // Beak
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.moveTo(cx, cy + size * 0.02);
      ctx.lineTo(cx - size * 0.08, cy - size * 0.05);
      ctx.lineTo(cx + size * 0.08, cy - size * 0.05);
      ctx.closePath();
      ctx.fill();
      break;

    case 'turtle':
      // Emerald Turtle: domed hexagonal shell, head, flippers
      // Flippers
      ctx.fillStyle = darkCol;
      ctx.beginPath();
      ctx.ellipse(cx - size * 0.32, cy + size * 0.2, size * 0.15, size * 0.08, 0.5, 0, Math.PI * 2);
      ctx.ellipse(cx + size * 0.32, cy + size * 0.2, size * 0.15, size * 0.08, -0.5, 0, Math.PI * 2);
      ctx.ellipse(cx - size * 0.25, cy - size * 0.15, size * 0.12, size * 0.07, -0.5, 0, Math.PI * 2);
      ctx.ellipse(cx + size * 0.25, cy - size * 0.15, size * 0.12, size * 0.07, 0.5, 0, Math.PI * 2);
      ctx.fill();

      // Head
      ctx.beginPath();
      ctx.arc(cx, cy - size * 0.35, size * 0.14, 0, Math.PI * 2);
      ctx.fill();
      drawCreatureEyes(ctx, cx, cy - size * 0.35, size * 0.7);

      // Shell domed
      ctx.fillStyle = col;
      ctx.strokeStyle = darkCol;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Shell pattern
      ctx.strokeStyle = lightCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.22, 0, Math.PI * 2);
      ctx.stroke();
      break;

    case 'serpent':
    case 'dragon':
      // Serpent / Dragon: coiled body, horned head
      ctx.strokeStyle = col;
      ctx.lineWidth = size * 0.16;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy + size * 0.1, size * 0.28, Math.PI * 0.8, Math.PI * 2.2);
      ctx.stroke();

      // Head
      ctx.fillStyle = col;
      ctx.strokeStyle = darkCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.25, cy - size * 0.25);
      ctx.lineTo(cx - size * 0.05, cy - size * 0.45);
      ctx.lineTo(cx + size * 0.15, cy - size * 0.25);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Horns
      ctx.fillStyle = lightCol;
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.18, cy - size * 0.4);
      ctx.lineTo(cx - size * 0.32, cy - size * 0.58);
      ctx.lineTo(cx - size * 0.12, cy - size * 0.45);
      ctx.closePath();
      ctx.moveTo(cx + size * 0.08, cy - size * 0.4);
      ctx.lineTo(cx + size * 0.22, cy - size * 0.58);
      ctx.lineTo(cx + size * 0.02, cy - size * 0.45);
      ctx.closePath();
      ctx.fill();

      drawCreatureEyes(ctx, cx - size * 0.05, cy - size * 0.32, size * 0.8);
      break;

    case 'beetle':
      // Amber Beetle: oval shield body, pincers, legs
      ctx.fillStyle = darkCol;
      for (let i = -1; i <= 1; i += 2) {
        ctx.fillRect(cx + i * size * 0.3, cy - size * 0.1, size * 0.15, size * 0.06);
        ctx.fillRect(cx + i * size * 0.32, cy + size * 0.1, size * 0.15, size * 0.06);
      }

      ctx.fillStyle = col;
      ctx.strokeStyle = darkCol;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, cy + size * 0.05, size * 0.28, size * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Wing split
      ctx.strokeStyle = darkCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - size * 0.3);
      ctx.lineTo(cx, cy + size * 0.38);
      ctx.stroke();

      // Head & Pincers
      ctx.fillStyle = lightCol;
      ctx.beginPath();
      ctx.arc(cx, cy - size * 0.35, size * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;

    case 'sunbird':
      // Sunbird: fiery wings, majestic crest
      ctx.fillStyle = lightCol;
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.45, cy - size * 0.1);
      ctx.lineTo(cx - size * 0.1, cy - size * 0.2);
      ctx.lineTo(cx - size * 0.35, cy + size * 0.3);
      ctx.closePath();
      ctx.moveTo(cx + size * 0.45, cy - size * 0.1);
      ctx.lineTo(cx + size * 0.1, cy - size * 0.2);
      ctx.lineTo(cx + size * 0.35, cy + size * 0.3);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = col;
      ctx.strokeStyle = darkCol;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Crest
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.moveTo(cx, cy - size * 0.26);
      ctx.lineTo(cx - size * 0.12, cy - size * 0.5);
      ctx.lineTo(cx, cy - size * 0.35);
      ctx.lineTo(cx + size * 0.12, cy - size * 0.5);
      ctx.closePath();
      ctx.fill();

      drawCreatureEyes(ctx, cx, cy - size * 0.05, size);
      break;

    case 'golem':
      // Golem: chunky blocky shoulders, gem core
      ctx.fillStyle = darkCol;
      ctx.fillRect(cx - size * 0.38, cy - size * 0.25, size * 0.76, size * 0.6);

      ctx.fillStyle = col;
      ctx.strokeStyle = PALETTE.woodDark;
      ctx.lineWidth = 3;
      ctx.fillRect(cx - size * 0.3, cy - size * 0.35, size * 0.6, size * 0.55);
      ctx.strokeRect(cx - size * 0.3, cy - size * 0.35, size * 0.6, size * 0.55);

      // Core gem
      drawGem(ctx, cx, cy - size * 0.1, size * 0.22, fam);
      break;

    case 'sprite':
      // Sprite: glowing orb with fairy wings
      ctx.fillStyle = lightCol;
      ctx.beginPath();
      ctx.ellipse(cx - size * 0.25, cy - size * 0.1, size * 0.25, size * 0.12, -0.3, 0, Math.PI * 2);
      ctx.ellipse(cx + size * 0.25, cy - size * 0.1, size * 0.25, size * 0.12, 0.3, 0, Math.PI * 2);
      ctx.fill();

      drawGem(ctx, cx, cy, size * 0.32, fam);
      drawCreatureEyes(ctx, cx, cy - size * 0.05, size * 0.7);
      break;

    case 'whale':
      // Whale: huge sleek body, blowhole sprout
      ctx.fillStyle = col;
      ctx.strokeStyle = darkCol;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, cy + size * 0.05, size * 0.42, size * 0.26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Tail fluke
      ctx.beginPath();
      ctx.moveTo(cx + size * 0.38, cy + size * 0.05);
      ctx.lineTo(cx + size * 0.58, cy - size * 0.2);
      ctx.lineTo(cx + size * 0.52, cy + size * 0.1);
      ctx.lineTo(cx + size * 0.58, cy + size * 0.3);
      ctx.closePath();
      ctx.fill();

      // Belly light
      ctx.fillStyle = lightCol;
      ctx.beginPath();
      ctx.ellipse(cx - size * 0.05, cy + size * 0.15, size * 0.28, size * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();

      // Eye
      ctx.fillStyle = PALETTE.ink;
      ctx.beginPath();
      ctx.arc(cx - size * 0.25, cy - size * 0.05, size * 0.05, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'stag':
      // Stag: magnificent branching antlers, snout
      // Antlers
      ctx.strokeStyle = PALETTE.wood;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.1, cy - size * 0.15);
      ctx.lineTo(cx - size * 0.35, cy - size * 0.55);
      ctx.moveTo(cx - size * 0.25, cy - size * 0.4);
      ctx.lineTo(cx - size * 0.45, cy - size * 0.48);
      ctx.moveTo(cx + size * 0.1, cy - size * 0.15);
      ctx.lineTo(cx + size * 0.35, cy - size * 0.55);
      ctx.moveTo(cx + size * 0.25, cy - size * 0.4);
      ctx.lineTo(cx + size * 0.45, cy - size * 0.48);
      ctx.stroke();

      // Head
      ctx.fillStyle = col;
      ctx.strokeStyle = darkCol;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy + size * 0.35);
      ctx.lineTo(cx - size * 0.22, cy - size * 0.15);
      ctx.lineTo(cx + size * 0.22, cy - size * 0.15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawCreatureEyes(ctx, cx, cy - size * 0.05, size * 0.9);
      break;

    case 'crab':
      // Moon Crab: big round body, large claws
      ctx.fillStyle = darkCol;
      ctx.beginPath();
      ctx.arc(cx - size * 0.32, cy - size * 0.15, size * 0.15, 0, Math.PI * 2);
      ctx.arc(cx + size * 0.32, cy - size * 0.15, size * 0.15, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = col;
      ctx.strokeStyle = darkCol;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, cy + size * 0.05, size * 0.38, size * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      drawCreatureEyes(ctx, cx, cy - size * 0.1, size * 0.8);
      break;

    case 'moth':
      // Dusk Moth: massive wide patterned wings
      ctx.fillStyle = darkCol;
      ctx.beginPath();
      ctx.ellipse(cx, cy, size * 0.1, size * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = col;
      ctx.strokeStyle = lightCol;
      ctx.lineWidth = 2;
      // Wings
      ctx.beginPath();
      ctx.moveTo(cx, cy - size * 0.2);
      ctx.bezierCurveTo(cx - size * 0.6, cy - size * 0.5, cx - size * 0.6, cy + size * 0.4, cx, cy + size * 0.2);
      ctx.bezierCurveTo(cx + size * 0.6, cy + size * 0.4, cx + size * 0.6, cy - size * 0.5, cx, cy - size * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Wing eyespots
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.arc(cx - size * 0.25, cy, size * 0.1, 0, Math.PI * 2);
      ctx.arc(cx + size * 0.25, cy, size * 0.1, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'lamp':
    case 'teapot':
    case 'vase':
    case 'scroll':
    case 'coin':
    case 'crown':
    case 'key':
    case 'star':
    case 'wave':
    case 'leaf':
    case 'flame':
    case 'gem':
    case 'kite':
    case 'lantern':
    default:
      // Relic / Spell icons: draw centered iconic object
      drawGem(ctx, cx, cy, size * 0.55, fam);
      ctx.fillStyle = PALETTE.gold;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
  }

  ctx.restore();
}

export function drawCard(ctx, x, y, w, h, card, opts) {
  ctx.save();
  opts = opts || {};
  if (opts.faceDown) {
    drawCardBack(ctx, x, y, w, h);
    ctx.restore();
    return;
  }

  const fam = familyOf(card ? card.family : 'ruby');
  const rarityCol = RARITY_COLORS[card ? card.rarity : 'common'] || RARITY_COLORS.common;

  // Selected lift / glow
  if (opts.selected) {
    ctx.save();
    ctx.shadowColor = PALETTE.lime;
    ctx.shadowBlur = 18;
    ctx.strokeStyle = PALETTE.lime;
    ctx.lineWidth = 5;
    rr(ctx, x - 3, y - 3, w + 6, h + 6, 14);
    ctx.stroke();
    ctx.restore();
    y -= 6; // lift
  } else if (opts.playable) {
    ctx.save();
    ctx.shadowColor = PALETTE.gold;
    ctx.shadowBlur = 14;
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 4;
    rr(ctx, x - 2, y - 2, w + 4, h + 4, 12);
    ctx.stroke();
    ctx.restore();
  }

  // Outer gold / rarity border
  ctx.fillStyle = rarityCol;
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.stroke();

  // Family-colour frame inner
  const px = x + 3, py = y + 3, pw = w - 6, ph = h - 6;
  ctx.fillStyle = fam.dark;
  rr(ctx, px, py, pw, ph, 8);
  ctx.fill();

  // Cream face background
  const fx = px + 4, fy = py + 4, fw = pw - 8, fh = ph - 8;
  ctx.fillStyle = PALETTE.cream;
  rr(ctx, fx, fy, fw, fh, 6);
  ctx.fill();

  // Name banner top (fit-shrunk for long names like 'Magma Stalker', 'Blazing Prowler', 'Ignis Sovereign')
  const bannerH = Math.round(h * 0.16);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(fx, fy, fw, bannerH);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(fx, fy, fw, bannerH);

  const cname = card ? card.name : 'Unknown';
  const costOrbRadius = Math.max(12, Math.round(h * 0.09));
  const costOrbDiameter = costOrbRadius * 2;
  const nameStartX = fx + costOrbDiameter + 6;
  const nameRightLimit = fx + fw - 8;
  const maxNameWidth = nameRightLimit - nameStartX;

  let nameFontSz = Math.max(9, Math.round(h * 0.08));
  ctx.font = `bold ${nameFontSz}px ${FONT}`;
  while (ctx.measureText(cname).width > maxNameWidth && nameFontSz > 8) {
    nameFontSz--;
    ctx.font = `bold ${nameFontSz}px ${FONT}`;
  }
  ctx.fillStyle = PALETTE.cream;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(cname, nameStartX, fy + bannerH / 2);

  // Art window middle (~45% of height)
  const artH = Math.round(h * 0.42);
  const artY = fy + bannerH;
  ctx.save();
  ctx.beginPath();
  ctx.rect(fx, artY, fw, artH);
  ctx.clip();

  // Art background gradient
  const ag = ctx.createLinearGradient(fx, artY, fx, artY + artH);
  ag.addColorStop(0, fam.light);
  ag.addColorStop(1, fam.dark);
  ctx.fillStyle = ag;
  ctx.fillRect(fx, artY, fw, artH);

  // Patterned arch in art
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(fx + fw / 2, artY + artH, fw * 0.4, Math.PI, 0);
  ctx.stroke();

  // Creature art
  drawCreatureArt(ctx, fx + fw / 2, artY + artH / 2, artH * 0.75, card);

  // ShieldUp bubble over art
  if (opts.shieldUp) {
    ctx.fillStyle = 'rgba(20, 100, 200, 0.35)';
    ctx.fillRect(fx, artY, fw, artH);
    ctx.strokeStyle = PALETTE.blue;
    ctx.lineWidth = 3;
    ctx.strokeRect(fx, artY, fw, artH);
  }
  ctx.restore();

  // Type line (fit-shrunk so full text fits inside inner card width without clipping)
  const typeY = artY + artH + 10;
  const rawTypeStr = `${(card ? card.type : 'creature').toUpperCase()} · ${fam.name.toUpperCase()}`;
  let typeFontSz = Math.max(8, Math.round(h * 0.065));
  ctx.font = `bold ${typeFontSz}px ${FONT}`;
  const maxTypeWidth = fw - 16;
  while (ctx.measureText(rawTypeStr).width > maxTypeWidth && typeFontSz > 7) {
    typeFontSz--;
    ctx.font = `bold ${typeFontSz}px ${FONT}`;
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(rawTypeStr, fx + fw / 2, typeY);

  // Rules text wrapped up to 3 lines, inset 10px each side, ending above the attack/health orbs
  const textY = typeY + 10;
  const botAreaTop = y + h - 34; // clear of bottom attack/health or spell orbs
  const textH = botAreaTop - textY;
  const insetX = 10; // inset 10px each side
  const innerRulesW = fw - (insetX * 2);
  const rulesLineH = Math.max(9, Math.round(h * 0.055));
  const maxRulesLines = 3; // up to 3 wrapped lines

  ctx.save();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `${Math.max(10, Math.round(h * 0.055))}px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  wrapText(ctx, card ? card.text : '', fx + insetX, textY, innerRulesW, rulesLineH, maxRulesLines);
  ctx.restore();

  // BIG cost orb top-left (gold circle, dark number)
  const costX = fx + costOrbRadius + 2;
  const costY = fy + bannerH / 2;
  const costR = costOrbRadius;
  ctx.save();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.arc(costX, costY, costR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold ${Math.round(costR * 1.3)}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(card ? card.cost : 0), costX, costY + 1);
  ctx.restore();

  // Bottom orbs: attack / health or spell effect
  const botY = y + h - 16;
  const isSpell = card && card.type === 'spell';

  if (isSpell) {
    // Spell effect orb center
    ctx.save();
    ctx.fillStyle = PALETTE.wood;
    rr(ctx, x + 16, botY - 14, w - 32, 24, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold ${Math.max(10, Math.round(h * 0.07))}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let effLabel = 'SPELL';
    if (card.effect) {
      if (card.effect.kind === 'damage') effLabel = `DMG ${card.effect.amount}`;
      else if (card.effect.kind === 'draw') effLabel = `DRAW ${card.effect.amount}`;
      else if (card.effect.kind === 'heal') effLabel = `HEAL ${card.effect.amount}`;
      else if (card.effect.kind === 'energy') effLabel = `ENERGY +${card.effect.amount}`;
      else if (card.effect.kind === 'buff') effLabel = `BUFF +${card.effect.amount}`;
      else if (card.effect.kind === 'damageAll') effLabel = `ALL DMG ${card.effect.amount}`;
    }
    ctx.fillText(effLabel, x + w / 2, botY - 2);
    ctx.restore();
  } else {
    // Attack orb bottom-left
    const atkVal = opts.attack !== undefined ? opts.attack : (card ? card.attack : 0);
    const atkX = x + 20;
    const orbR = Math.max(11, Math.round(h * 0.08));
    ctx.save();
    ctx.fillStyle = PALETTE.red;
    ctx.beginPath();
    ctx.arc(atkX, botY, orbR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = PALETTE.white;
    ctx.font = `bold ${Math.round(orbR * 1.2)}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(atkVal), atkX, botY + 1);
    ctx.restore();

    // Health orb bottom-right
    const hpVal = opts.health !== undefined ? opts.health : (card ? card.health : 0);
    const hpX = x + w - 20;
    ctx.save();
    ctx.fillStyle = PALETTE.green;
    ctx.beginPath();
    ctx.arc(hpX, botY, orbR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = PALETTE.white;
    ctx.font = `bold ${Math.round(orbR * 1.2)}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(hpVal), hpX, botY + 1);
    ctx.restore();
  }

  // Dim overlay
  if (opts.dim) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    rr(ctx, x, y, w, h, 10);
    ctx.fill();
  }

  // CanAttack pulsing lime ring
  if (opts.canAttack) {
    ctx.strokeStyle = PALETTE.lime;
    ctx.lineWidth = 4;
    rr(ctx, x - 2, y - 2, w + 4, h + 4, 12);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawCardBack(ctx, x, y, w, h) {
  ctx.save();
  // Outer gold border
  ctx.fillStyle = PALETTE.gold;
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.stroke();

  // Deep plum inner
  const px = x + 4, py = y + 4, pw = w - 8, ph = h - 8;
  ctx.fillStyle = PALETTE.plum;
  rr(ctx, px, py, pw, ph, 7);
  ctx.fill();

  // Gold diamond lattice pattern
  ctx.save();
  ctx.strokeStyle = 'rgba(242, 183, 5, 0.25)';
  ctx.lineWidth = 1.5;
  const step = 24;
  for (let dx = px; dx < px + pw + step; dx += step) {
    for (let dy = py; dy < py + ph + step; dy += step) {
      ctx.beginPath();
      ctx.moveTo(dx, dy - 10);
      ctx.lineTo(dx + 10, dy);
      ctx.lineTo(dx, dy + 10);
      ctx.lineTo(dx - 10, dy);
      ctx.closePath();
      ctx.stroke();
    }
  }
  ctx.restore();

  // Big central gem
  drawGem(ctx, x + w / 2, y + h / 2, Math.min(w, h) * 0.22, FAMILIES[0]);

  // 'JEWEL DUEL' curved-ish straight text
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold ${Math.max(10, Math.round(h * 0.08))}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('JEWEL DUEL', x + w / 2, y + h - 18);

  ctx.restore();
}

export function drawHero(ctx, x, y, w, h, opts) {
  ctx.save();
  opts = opts || {};
  const fam = familyOf(opts.family ? opts.family.id || opts.family : 'ruby');

  // Active turn glow
  if (opts.active) {
    ctx.save();
    ctx.shadowColor = PALETTE.gold;
    ctx.shadowBlur = 16;
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 5;
    rr(ctx, x - 3, y - 3, w + 6, h + 6, 14);
    ctx.stroke();
    ctx.restore();
  }

  // Wood/gold frame
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = PALETTE.wood;
  ctx.stroke();

  // Inner family gradient backdrop
  const fx = x + 6, fy = y + 6, fw = w - 12, fh = h - 12;
  const hgrad = ctx.createLinearGradient(fx, fy, fx, fy + fh);
  hgrad.addColorStop(0, fam.dark);
  hgrad.addColorStop(1, PALETTE.woodDark);
  ctx.fillStyle = hgrad;
  rr(ctx, fx, fy, fw, fh, 8);
  ctx.fill();

  // Portrait circle for hero creature art
  const pcx = fx + fw / 2;
  const pcy = fy + 32;
  const pr = 22;
  ctx.save();
  ctx.fillStyle = fam.light;
  ctx.beginPath();
  ctx.arc(pcx, pcy, pr + 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.stroke();

  drawCreatureArt(ctx, pcx, pcy, pr * 1.5, { art: opts.art || 'fox', family: fam.id });
  ctx.restore();

  // Hero name line below portrait
  const heroName = opts.name || 'Hero';
  let nameFontSz = Math.max(10, Math.round(h * 0.075));
  ctx.font = `bold ${nameFontSz}px ${FONT}`;
  const maxTitleW = fw - 16;
  while (ctx.measureText(heroName).width > maxTitleW && nameFontSz > 8) {
    nameFontSz--;
    ctx.font = `bold ${nameFontSz}px ${FONT}`;
  }
  ctx.fillStyle = PALETTE.cream;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const nameY = pcy + pr + 6;
  ctx.fillText(heroName, fx + fw / 2, nameY);

  // Title line below name line
  const heroTitle = opts.title || fam.motto || '';
  let titleFontSz = Math.max(8, Math.round(h * 0.055));
  ctx.font = `${titleFontSz}px ${FONT}`;
  while (ctx.measureText(heroTitle).width > maxTitleW && titleFontSz > 7) {
    titleFontSz--;
    ctx.font = `${titleFontSz}px ${FONT}`;
  }
  ctx.fillStyle = PALETTE.gold;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const titleY = nameY + 16;
  ctx.fillText(heroTitle, fx + fw / 2, titleY);

  // Bottom row: Life orb left, energy label + pips right — each on its own baseline with at least 16px vertical separation
  const bottomRowY = titleY + 34;

  // Life orb bottom-left
  const lifeX = fx + 26;
  const lifeY = bottomRowY;
  ctx.save();
  ctx.fillStyle = PALETTE.red;
  ctx.beginPath();
  ctx.arc(lifeX, lifeY, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = PALETTE.white;
  ctx.font = `bold 13px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(opts.life !== undefined ? opts.life : 30), lifeX, lifeY + 1);
  ctx.restore();

  // Shield badge if shield > 0 next to life orb
  const shield = opts.shield || 0;
  if (shield > 0) {
    const shieldX = lifeX + 32;
    ctx.save();
    ctx.fillStyle = PALETTE.blue;
    ctx.beginPath();
    ctx.arc(shieldX, lifeY, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = PALETTE.white;
    ctx.font = `bold 11px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(shield), shieldX, lifeY + 1);
    ctx.restore();
  }

  // Energy label + pips on bottom row right side
  const energy = opts.energy || 0;
  const maxEnergy = opts.maxEnergy || 0;

  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 10px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(`ENERGY ${energy}/${maxEnergy}`, fx + fw - 10, bottomRowY - 10);

  // Pips right-aligned or compactly laid out on bottom right
  const pipStartX = fx + fw - 82;
  const pipY = bottomRowY + 6;
  for (let i = 0; i < Math.max(maxEnergy, energy); i++) {
    const px = pipStartX + (i % 5) * 13;
    const py = pipY + (i >= 5 ? 10 : 0);
    ctx.save();
    ctx.fillStyle = i < energy ? PALETTE.gold : 'transparent';
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(px, py - 5);
    ctx.lineTo(px + 5, py);
    ctx.lineTo(px, py + 5);
    ctx.lineTo(px - 5, py);
    ctx.closePath();
    if (i < energy) ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

export function drawButton(ctx, rect, label, opts) {
  ctx.save();
  opts = opts || {};
  const { x, y, w, h } = rect;

  // Disabled vs hover vs normal
  let gradCol1 = PALETTE.wood;
  let gradCol2 = PALETTE.woodDark;
  if (opts.disabled) {
    gradCol1 = '#444';
    gradCol2 = '#222';
  } else if (opts.primary) {
    gradCol1 = PALETTE.gold;
    gradCol2 = PALETTE.goldDark;
  } else if (opts.hover) {
    gradCol1 = '#9a4b16';
    gradCol2 = PALETTE.wood;
  }

  // Bevel / shadow
  ctx.fillStyle = gradCol2;
  rr(ctx, x, y + 3, w, h, 8);
  ctx.fill();

  const bgrad = ctx.createLinearGradient(x, y, x, y + h);
  bgrad.addColorStop(0, gradCol1);
  bgrad.addColorStop(1, gradCol2);
  ctx.fillStyle = bgrad;
  rr(ctx, x, y, w, h, 8);
  ctx.fill();

  ctx.strokeStyle = opts.primary ? PALETTE.cream : PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Label
  ctx.fillStyle = opts.primary ? PALETTE.ink : PALETTE.cream;
  if (opts.disabled) ctx.fillStyle = '#888';
  ctx.font = `bold ${Math.max(12, Math.round(h * 0.38))}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label || '', x + w / 2, y + h / 2 + 1);

  ctx.restore();
}

export function drawPanel(ctx, x, y, w, h, opts) {
  ctx.save();
  opts = opts || {};

  // Wood frame outer
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = PALETTE.wood;
  ctx.stroke();

  // Cream inner panel
  const px = x + 8, py = y + 8, pw = w - 16, ph = h - 16;
  ctx.fillStyle = PALETTE.cream;
  rr(ctx, px, py, pw, ph, 10);
  ctx.fill();

  // Gold trim inner border
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(px + 4, py + 4, pw - 8, ph - 8);

  ctx.restore();
}
