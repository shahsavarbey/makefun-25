import { VIEW, FONT, PALETTE, FAMILIES, familyOf, LAYOUT, SCOPE_TEXT, KEYWORD_INFO } from './config.js';
import { CARD_BY_ID, CARDS, OPPONENTS, RARITY_COLORS } from './data.js';
import { drawBackground, drawTableFelt, drawCard, drawCardBack, drawHero, drawButton, drawPanel, drawGem, rr, wrapText, drawCreatureArt } from './art.js';

export function drawScene(ctx, game) {
  if (!game) return;
  ctx.save();
  ctx.imageSmoothingEnabled = true;

  // Background for all screens
  drawBackground(ctx, game);

  // Screen dispatcher
  const screen = game.screen || 'title';
  if (screen === 'table') {
    drawTableScreen(ctx, game);
  } else if (screen === 'title') {
    drawTitleScreen(ctx, game);
  } else if (screen === 'collection') {
    drawCollectionScreen(ctx, game);
  } else if (screen === 'win') {
    drawTableScreen(ctx, game);
    drawWinOverlay(ctx, game);
  } else if (screen === 'loss') {
    drawTableScreen(ctx, game);
    drawLossOverlay(ctx, game);
  } else {
    drawTitleScreen(ctx, game);
  }

  // Common Top HUD bar (y 0..52)
  drawTopHud(ctx, game);

  // Banner ribbon if game.banner and bannerT > 0
  if (game.banner && game.bannerT > 0) {
    drawBanner(ctx, game);
  }

  // Floaters & particles drawn last
  drawFloatersAndParticles(ctx, game);

  ctx.restore();
}

function drawTopHud(ctx, game) {
  ctx.save();
  // Bar background (dark plum/wood gradient)
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 0, VIEW.w, 52);
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 52);
  ctx.lineTo(VIEW.w, 52);
  ctx.stroke();

  // Left: JEWEL DUEL gold title
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 22px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('JEWEL DUEL', 20, 26);

  // Centre: context line / message
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `13px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const contextMsg = game.message || 'Grand Bazaar Championship';
  ctx.fillText(contextMsg, VIEW.w / 2, 26);

  // Right: score / wins / collection count
  let ownedCount = 0;
  if (Array.isArray(game.collection)) {
    const counted = {};
    for (let i = 0; i < game.collection.length; i++) {
      const id = game.collection[i];
      if (CARD_BY_ID[id] && !counted[id]) {
        counted[id] = true;
        ownedCount++;
      }
    }
  } else if (game.collection && typeof game.collection === 'object') {
    for (let id in game.collection) {
      if (CARD_BY_ID[id]) ownedCount++;
    }
  }
  const rightText = `Score: ${game.totalScore || 0}  |  Wins: ${game.wins || 0}  |  Cards ${ownedCount}/66`;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 13px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(rightText, VIEW.w - 20, 26);

  ctx.restore();
}

function drawBanner(ctx, game) {
  ctx.save();
  const t = Math.min(1, Math.max(0, game.bannerT));
  ctx.globalAlpha = t;

  ctx.font = `bold 28px ${FONT}`;
  const textWidth = ctx.measureText(game.banner || '').width;
  const bw = Math.min(900, textWidth + 80);
  const bh = 48;
  const bx = (VIEW.w - bw) / 2;
  const by = 58;

  // Semi-transparent dark plum background, gold border
  ctx.fillStyle = 'rgba(59, 20, 84, 0.92)';
  rr(ctx, bx, by, bw, bh, 8);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PALETTE.gold;
  ctx.stroke();

  // Bold cream text ~28px
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 28px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(game.banner, VIEW.w / 2, by + bh / 2);

  ctx.restore();
}

function drawFloatersAndParticles(ctx, game) {
  if (!game.floaters || game.floaters.length === 0) return;
  ctx.save();
  for (let i = 0; i < game.floaters.length; i++) {
    const f = game.floaters[i];
    const fx = f.x <= 1 ? f.x * VIEW.w : f.x;
    const fy = f.y <= 1 ? f.y * VIEW.h : f.y - (1 - f.t) * 35;
    ctx.globalAlpha = Math.max(0, f.t);
    ctx.fillStyle = f.color || PALETTE.gold;
    ctx.font = `bold 16px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(f.text, fx, fy);
  }
  ctx.restore();
}

function drawTableScreen(ctx, game) {
  // 1. drawTableFelt
  drawTableFelt(ctx);

  const match = game.match || {
    opp: { name: 'Champion', title: 'Grand Bazaar Master', life: 30, shield: 0, energy: 3, maxEnergy: 3, deck: [], hand: [], board: [], discard: [] },
    player: { life: 30, shield: 0, energy: 3, maxEnergy: 3, deck: [], hand: [], board: [], discard: [] },
    round: 1,
    turn: 'player'
  };

  const oppData = match.opp;
  const playerData = match.player;
  const oppChampion = OPPONENTS[game.oppIdx || 0] || OPPONENTS[0];
  const oppFam = familyOf(oppChampion.family);

  // 2. Opponent hero panel at OPP_HERO
  drawHero(ctx, LAYOUT.OPP_HERO.x, LAYOUT.OPP_HERO.y, LAYOUT.OPP_HERO.w, LAYOUT.OPP_HERO.h, {
    name: oppChampion.name,
    title: oppChampion.title,
    family: oppFam,
    life: oppData.life,
    shield: oppData.shield,
    energy: oppData.energy,
    maxEnergy: oppData.maxEnergy,
    art: oppChampion.art || 'dragon',
    active: match.turn === 'opp'
  });

  // 3. Player hero at PLAYER_HERO
  const playerFam = playerData.hand && playerData.hand.length > 0 ? familyOf(CARD_BY_ID[playerData.hand[0]] ? CARD_BY_ID[playerData.hand[0]].family : 'ruby') : FAMILIES[0];
  drawHero(ctx, LAYOUT.PLAYER_HERO.x, LAYOUT.PLAYER_HERO.y, LAYOUT.PLAYER_HERO.w, LAYOUT.PLAYER_HERO.h, {
    name: 'You',
    title: 'Bazaar Challenger',
    family: playerFam,
    life: playerData.life,
    shield: playerData.shield,
    energy: playerData.energy,
    maxEnergy: playerData.maxEnergy,
    art: 'fox',
    active: match.turn === 'player'
  });

  // 4. Opponent hand (face down cards) + label
  const oppHandN = oppData.hand ? oppData.hand.length : 0;
  for (let i = 0; i < oppHandN; i++) {
    const hr = LAYOUT.oppHandRect(i, oppHandN);
    drawCardBack(ctx, hr.x, hr.y, hr.w, hr.h);
  }
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `11px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(`Opponent hand: ${oppHandN}`, 540, 40);

  // 5. Deck piles + discard count under
  const oppDeckN = oppData.deck ? oppData.deck.length : 0;
  const oppDiscN = oppData.discard ? oppData.discard.length : 0;
  drawCardBack(ctx, LAYOUT.OPP_DECK.x, LAYOUT.OPP_DECK.y, LAYOUT.OPP_DECK.w, LAYOUT.OPP_DECK.h);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 10px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(`DECK ${oppDeckN}`, LAYOUT.OPP_DECK.x + 31, LAYOUT.OPP_DECK.y + 92);
  ctx.fillText(`Disc: ${oppDiscN}`, LAYOUT.OPP_DECK.x + 31, LAYOUT.OPP_DECK.y + 106);

  const playerDeckN = playerData.deck ? playerData.deck.length : 0;
  const playerDiscN = playerData.discard ? playerData.discard.length : 0;
  drawCardBack(ctx, LAYOUT.PLAYER_DECK.x, LAYOUT.PLAYER_DECK.y, LAYOUT.PLAYER_DECK.w, LAYOUT.PLAYER_DECK.h);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 10px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(`DECK ${playerDeckN}`, LAYOUT.PLAYER_DECK.x + 31, LAYOUT.PLAYER_DECK.y + 92);
  ctx.fillText(`Disc: ${playerDiscN}`, LAYOUT.PLAYER_DECK.x + 31, LAYOUT.PLAYER_DECK.y + 106);

  // 6. Board rows: 5 slots each
  for (let s = 0; s < 2; s++) {
    const sideKey = s === 0 ? 'opp' : 'player';
    const sideBoard = match[sideKey].board || [];
    for (let i = 0; i < 5; i++) {
      const slot = LAYOUT.boardSlotRect(sideKey, i);
      const creature = sideBoard[i];
      if (creature) {
        const cardDef = CARD_BY_ID[creature.cardId] || { name: 'Creature', type: 'creature', family: 'ruby', cost: 1, text: '', art: 'gem' };
        const isSelected = sideKey === 'player' && game.selectedBoard === i;
        drawCard(ctx, slot.x, slot.y, slot.w, slot.h, cardDef, {
          attack: creature.attack,
          health: creature.health,
          shieldUp: creature.shieldUp,
          canAttack: creature.canAttack && match.turn === 'player',
          selected: isSelected
        });
      } else {
        // Empty slot gem watermark
        ctx.save();
        drawGem(ctx, slot.x + slot.w / 2, slot.y + slot.h / 2, 18, FAMILIES[i % FAMILIES.length]);
        ctx.restore();
      }
    }
  }

  // 7. Centre divider (y ~322): ROUND medallion, turn indicator, combo hint, match score
  const cx = 538;
  const cy = 322;
  ctx.save();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.arc(cx, cy, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 11px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`ROUND ${match.round || 1}`, cx, cy - 8);

  const isYourTurn = match.turn === 'player';
  ctx.fillStyle = isYourTurn ? PALETTE.lime : PALETTE.red;
  ctx.font = `bold 10px ${FONT}`;
  ctx.fillText(isYourTurn ? 'YOUR TURN' : 'OPP TURN', cx, cy + 8);
  ctx.restore();

  // Combo hint & match score near center divider
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `11px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Play 2 of a family = COMBO +1 energy  |  Match Score: ' + (match.score || 0), cx, cy - 44);

  // 8. Player hand
  const playerHand = playerData.hand || [];
  const handN = playerHand.length;
  for (let i = 0; i < handN; i++) {
    const hr = LAYOUT.handCardRect(i, handN);
    const cardId = playerHand[i];
    const card = CARD_BY_ID[cardId] || { name: 'Card', type: 'creature', family: 'ruby', cost: 1, text: '', art: 'gem' };
    const playable = card.cost <= playerData.energy && (card.type === 'spell' || playerData.board.length < 5) && match.turn === 'player';
    const isSelected = game.selectedHand === i;

    drawCard(ctx, hr.x, hr.y, hr.w, hr.h, card, {
      playable: playable && match.turn === 'player',
      selected: isSelected,
      dim: !playable && match.turn === 'player'
    });
  }

  // Label above hand (ensuring no overlap with player board cards which end around y=512)
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `12px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText('Your hand — click a card, then a target. Keys 1-8 play, E ends turn.', 540, 520);

  // 9. Right rail (x 1072..1280)
  drawRightRail(ctx, game);

  // 10. Targeting hint bar ('Choose a target: ...') slim bar (~26 high) centred on divider between board rows (y about 330)
  if (game.selectedHand >= 0 || game.selectedBoard >= 0) {
    ctx.save();
    let hintText = 'Choose a target: enemy creature or champion portrait';
    if (game.selectedBoard >= 0) hintText = 'Click an enemy creature to attack';
    
    ctx.font = `bold 11px ${FONT}`;
    const tw = ctx.measureText(hintText).width;
    const thW = Math.max(200, tw + 28);
    const thX = (VIEW.w - thW) / 2;
    const thY = 317; // centred around 330 with height 26

    ctx.fillStyle = 'rgba(42, 20, 8, 0.92)';
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 1.5;
    rr(ctx, thX, thY, thW, 26, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PALETTE.gold;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(hintText, VIEW.w / 2, thY + 13);
    ctx.restore();
  }
}

function drawRightRail(ctx, game) {
  const rx = 1072;
  const ry = 56;
  const rw = 208;
  const rh = 656;

  // Rail background panel
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, rx, ry, rw, rh, 12);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.wood;
  ctx.stroke();

  // DUEL LOG section (top part of rail)
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 12px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('DUEL LOG', rx + 14, ry + 12);

  ctx.save();
  ctx.beginPath();
  ctx.rect(rx + 10, ry + 34, rw - 20, 230);
  ctx.clip();

  ctx.fillStyle = PALETTE.paper;
  ctx.font = `10px ${FONT}`;
  const logLines = game.log || [];
  const startIdx = Math.max(0, logLines.length - 12);
  let ly = ry + 38;
  for (let i = startIdx; i < logLines.length; i++) {
    const wrappedCount = wrapText(ctx, logLines[i], rx + 14, ly, rw - 28, 12, 2);
    ly += wrappedCount * 12 + 2;
  }
  ctx.restore();

  // Energy big readout & pips
  const match = game.match;
  const pEnergy = match ? match.player.energy : 3;
  const pMaxEnergy = match ? match.player.maxEnergy : 3;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 14px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(`ENERGY ${pEnergy}/${pMaxEnergy}`, rx + rw / 2, ry + 272);

  // Scope text in free rail space above END TURN button (below ENERGY readout, around y=296) wrapped to rail width
  ctx.save();
  ctx.fillStyle = 'rgba(255, 243, 214, 0.75)';
  ctx.font = `9px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  wrapText(ctx, SCOPE_TEXT, rx + 14, ry + 292, rw - 28, 11, 3);
  ctx.restore();

  // Buttons in right rail
  const btns = LAYOUT.BUTTONS;
  drawButton(ctx, btns.endTurn, 'END TURN', { primary: match && match.turn === 'player' });
  drawButton(ctx, btns.collection, 'COLLECTION');
  drawButton(ctx, btns.campaign, 'CAMPAIGN');
  drawButton(ctx, btns.restart, 'RESTART');
  drawButton(ctx, btns.sound, game.soundOn ? 'SOUND ON' : 'SOUND OFF');
}

function drawTitleScreen(ctx, game) {
  // 1. drawBackground
  // (already drawn in drawScene)

  // 2. Big title 'JEWEL DUEL' (gold, ~84px) + subtitle + tagline
  ctx.save();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 80px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 12;
  ctx.fillText('JEWEL DUEL', VIEW.w / 2, 60);

  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillText('Grand Bazaar Championship', VIEW.w / 2, 146);

  ctx.fillStyle = PALETTE.goldDark;
  ctx.font = `13px ${FONT}`;
  ctx.fillText('66 cards · 6 jewel families · 12 champions · roguelike deckbattler', VIEW.w / 2, 174);
  ctx.restore();

  // 3. Fan of 7 showcase cards across middle (legendary + epic)
  const legendaryCards = CARDS.filter(c => c.rarity === 'legendary');
  const epicCards = CARDS.filter(c => c.rarity === 'epic');
  const showcaseCards = legendaryCards.concat(epicCards.slice(0, 1));
  const fanW = 140;
  const fanH = 196;
  const startX = (VIEW.w - (7 * 110 + 30)) / 2;
  for (let i = 0; i < 7; i++) {
    const cardDef = showcaseCards[i % showcaseCards.length] || CARDS[0];
    const cx = startX + i * 112;
    const cy = 210 + Math.sin(i * 0.8) * 14;
    ctx.save();
    ctx.translate(cx + fanW / 2, cy + fanH / 2);
    ctx.rotate((i - 3) * 0.05);
    ctx.translate(-(fanW / 2), -(fanH / 2));
    drawCard(ctx, 0, 0, fanW, fanH, cardDef);
    ctx.restore();
  }

  // 4. Stats strip
  let ownedCount = 0;
  if (Array.isArray(game.collection)) {
    const counted = {};
    for (let i = 0; i < game.collection.length; i++) {
      const id = game.collection[i];
      if (CARD_BY_ID[id] && !counted[id]) {
        counted[id] = true;
        ownedCount++;
      }
    }
  } else if (game.collection && typeof game.collection === 'object') {
    for (let id in game.collection) {
      if (CARD_BY_ID[id]) ownedCount++;
    }
  }
  let beatenCount = 0;
  if (game.beaten) {
    for (let i = 0; i < game.beaten.length; i++) {
      if (game.beaten[i]) beatenCount++;
    }
  }

  ctx.save();
  ctx.fillStyle = 'rgba(42, 20, 8, 0.75)';
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  rr(ctx, 140, 420, 1000, 42, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 13px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const statsStr = `Wins: ${game.wins || 0}  |  Losses: ${game.losses || 0}  |  Total Score: ${game.totalScore || 0}  |  Cards ${ownedCount}/66  |  Champions Beaten ${beatenCount}/12`;
  ctx.fillText(statsStr, VIEW.w / 2, 441);
  ctx.restore();

  // 5. Buttons: titleCollection, play (primary with next opponent name), howto
  const nextOppIdx = game.oppIdx || 0;
  const nextOpp = OPPONENTS[nextOppIdx] || OPPONENTS[0];
  drawButton(ctx, LAYOUT.BUTTONS.titleCollection, 'COLLECTION');
  drawButton(ctx, LAYOUT.BUTTONS.play, `DUEL! vs ${nextOpp.name}`, { primary: true });
  drawButton(ctx, LAYOUT.BUTTONS.howto, 'HOW TO PLAY');

  // Campaign ladder preview / label above
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 13px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('CAMPAIGN — 12 BAZAAR CHAMPIONS', VIEW.w / 2, 532);

  // Draw 12 ladder nodes with shrunk font to fit 150px and plain 'NEXT' status
  for (let i = 0; i < 12; i++) {
    const nr = LAYOUT.ladderNodeRect(i);
    const opp = OPPONENTS[i] || OPPONENTS[0];
    const isBeaten = game.beaten && game.beaten[i];
    const isNext = i === (game.oppIdx || 0);

    ctx.save();
    ctx.fillStyle = isBeaten ? '#064e38' : (isNext ? '#7a3b12' : '#222');
    ctx.strokeStyle = isNext ? PALETTE.gold : (isBeaten ? PALETTE.green : '#555');
    ctx.lineWidth = isNext ? 2.5 : 1.5;
    rr(ctx, nr.x, nr.y, nr.w, nr.h, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PALETTE.cream;
    ctx.font = `bold 10px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`${i + 1}. ${opp.name}`, nr.x + 6, nr.y + 6, nr.w - 12);

    ctx.fillStyle = isBeaten ? PALETTE.lime : (isNext ? PALETTE.gold : '#aaa');
    ctx.font = `10px ${FONT}`;
    let badgeText = isBeaten ? 'BEATEN ✓' : (isNext ? 'NEXT' : 'LOCKED');
    ctx.fillText(badgeText, nr.x + 6, nr.y + 28, nr.w - 12);
    ctx.restore();
  }

  // How-to-play overlay if game.showHowto
  if (game.showHowto) {
    drawHowtoOverlay(ctx, game);
  }

  // Footer scope line
  drawFooterScope(ctx);
}

function drawHowtoOverlay(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.82)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  const pw = 760;
  const ph = 520;
  const px = (VIEW.w - pw) / 2;
  const py = (VIEW.h - ph) / 2;

  drawPanel(ctx, px, py, pw, ph);

  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 22px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('HOW TO PLAY JEWEL DUEL', VIEW.w / 2, py + 24);

  const rules = [
    '• Objective: Reduce the Bazaar Champion champion life to 0 before they defeat you.',
    '• Energy: Gain max energy each round (up to 10). Play cards from your hand by paying energy cost.',
    '• Board Combat: Summon creatures to board slots (max 5). Creatures can attack enemy creatures or the champion portrait on subsequent turns (Swift creatures attack immediately).',
    '• Combos: Playing two cards of the same Jewel family in a match awards COMBO +1 Energy!',
    '• Keywords: Guard (enemies must attack first), Shield (ignores first damage), Drain (heals hero).',
    '• Controls: Click card then target. Keys 1-8 play hand cards. Press E to End Turn.',
    '• Campaign: Defeat 12 increasingly powerful champions across the Grand Bazaar to win the championship!'
  ];

  ctx.fillStyle = PALETTE.ink;
  ctx.font = `13px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  let ry = py + 72;
  for (let i = 0; i < rules.length; i++) {
    wrapText(ctx, rules[i], px + 36, ry, pw - 72, 18, 3);
    ry += 48;
  }

  ctx.fillStyle = PALETTE.goldDark;
  ctx.font = `bold 12px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText('Click anywhere or press any key to close', VIEW.w / 2, py + ph - 20);

  ctx.restore();
}

function drawCollectionScreen(ctx, game) {
  // Title & counts
  let ownedCount = 0;
  if (Array.isArray(game.collection)) {
    const counted = {};
    for (let i = 0; i < game.collection.length; i++) {
      const id = game.collection[i];
      if (CARD_BY_ID[id] && !counted[id]) {
        counted[id] = true;
        ownedCount++;
      }
    }
  } else if (game.collection && typeof game.collection === 'object') {
    for (let id in game.collection) {
      if (CARD_BY_ID[id]) ownedCount++;
    }
  }

  ctx.save();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 28px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(`COLLECTION — ${ownedCount}/66 cards owned`, VIEW.w / 2, 24);
  ctx.restore();

  // Family counts row (6 family chips with real owned/total per family computed from CARDS + collection)
  const chipW = 160;
  const chipH = 34;
  const chipStart = (VIEW.w - (6 * 170 - 10)) / 2;
  for (let i = 0; i < FAMILIES.length; i++) {
    const fam = FAMILIES[i];
    const cx = chipStart + i * 170;
    const cy = 68;

    // Compute real owned/total for this family
    const familyCards = CARDS.filter(c => c.family === fam.id);
    const famTotal = familyCards.length;
    let famOwned = 0;
    for (let j = 0; j < familyCards.length; j++) {
      const cId = familyCards[j].id;
      let isOwned = false;
      if (Array.isArray(game.collection)) {
        isOwned = game.collection.includes(cId);
      } else if (game.collection && typeof game.collection === 'object') {
        isOwned = Boolean(game.collection[cId]);
      }
      if (isOwned) famOwned++;
    }

    ctx.save();
    ctx.fillStyle = fam.dark;
    ctx.strokeStyle = fam.color;
    ctx.lineWidth = 2;
    rr(ctx, cx, cy, chipW, chipH, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PALETTE.cream;
    ctx.font = `bold 12px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${fam.name}: ${famOwned}/${famTotal} owned`, cx + chipW / 2, cy + chipH / 2);
    ctx.restore();
  }

  // Grid: 12 cards per page via collectionCardRect
  const page = game.collectionPage || 0;
  const cardIds = Object.keys(CARD_BY_ID);
  const pageSize = 12;
  const startIndex = page * pageSize;

  for (let i = 0; i < pageSize; i++) {
    const cardIdx = startIndex + i;
    if (cardIdx >= cardIds.length) break;
    const cardId = cardIds[cardIdx];
    const cardDef = CARD_BY_ID[cardId];
    const cr = LAYOUT.collectionCardRect(i);
    
    let isOwned = false;
    if (Array.isArray(game.collection)) {
      isOwned = game.collection.includes(cardId);
    } else if (game.collection && typeof game.collection === 'object') {
      isOwned = Boolean(game.collection[cardId]);
    }

    drawCard(ctx, cr.x, cr.y, cr.w, cr.h, cardDef, { dim: !isOwned });

    if (!isOwned) {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      rr(ctx, cr.x, cr.y, cr.w, cr.h, 10);
      ctx.fill();

      ctx.fillStyle = PALETTE.gold;
      ctx.font = `bold 11px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('LOCKED', cr.x + cr.w / 2, cr.y + cr.h / 2 - 10);
      ctx.fillText('Beat champions', cr.x + cr.w / 2, cr.y + cr.h / 2 + 8);
      ctx.restore();
    }
  }

  // Buttons back, pagePrev, pageNext
  drawButton(ctx, LAYOUT.BUTTONS.back, 'BACK');
  drawButton(ctx, LAYOUT.BUTTONS.pagePrev, '< PREV');
  drawButton(ctx, LAYOUT.BUTTONS.pageNext, 'NEXT >');

  // Footer note inside collection screen positioned nicely so it doesn't overlap buttons (which are at y=650)
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `12px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Page ${page + 1} of 6  |  Your 30-card deck is built from owned cards: balanced curve, max 2 copies.`, 640, 616);

  drawFooterScope(ctx);
}

function drawWinOverlay(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.82)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  const x = 240, y = 90, w = 800, h = 600;
  drawPanel(ctx, x, y, w, h);

  // Victory Title
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 42px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('VICTORY!', VIEW.w / 2, y + 24);

  const opp = OPPONENTS[game.oppIdx || 0] || OPPONENTS[0];
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 16px ${FONT}`;
  ctx.fillText(`You beat ${opp.name}, ${opp.title}`, VIEW.w / 2, y + 76);

  // Stars (3 filled star shapes)
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `24px ${FONT}`;
  ctx.fillText('★ ★ ★', VIEW.w / 2, y + 104);

  // Score breakdown lines from game.lastSummary
  const sum = game.lastSummary || { score: 150, rounds: 5, damage: 45, cardsPlayed: 14, kills: 3, combos: 2, lifeLeft: 12 };
  const breakdown = [
    `Match Score: +${sum.score || 150}`,
    `Rounds Survived: ${sum.rounds || 5}`,
    `Damage Dealt: ${sum.damage || 45}`,
    `Cards Played: ${sum.cardsPlayed || 14}`,
    `Creature Kills: ${sum.kills || 3}`,
    `Families Combos: ${sum.combos || 2}`,
    `Hero Life Left: ${sum.lifeLeft || 12}`
  ];

  ctx.fillStyle = PALETTE.ink;
  ctx.font = `13px ${FONT}`;
  ctx.textAlign = 'left';
  let by = y + 144;
  for (let i = 0; i < breakdown.length; i++) {
    ctx.fillText(breakdown[i], x + 60, by);
    by += 22;
  }

  // NEW CARDS UNLOCKED + up to 3 reward cards drawn big (150x210)
  ctx.fillStyle = PALETTE.goldDark;
  ctx.font = `bold 14px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('NEW CARDS UNLOCKED!', x + w / 2, y + 310);

  const rewardCardIds = (game.lastSummary && game.lastSummary.reward && game.lastSummary.reward.length ? game.lastSummary.reward : OPPONENTS[game.oppIdx || 0].reward);
  const cardW = 120;
  const cardH = 168;
  const rcStartX = VIEW.w / 2 - (3 * cardW + 30) / 2;
  for (let i = 0; i < 3; i++) {
    const cId = rewardCardIds[i];
    const cdef = CARD_BY_ID[cId] || CARD_BY_ID['ruby-01'];
    if (cdef) {
      drawCard(ctx, rcStartX + i * 138, y + 334, cardW, cardH, cdef);
    }
  }

  // Buttons winCampaign + winNext
  drawButton(ctx, LAYOUT.BUTTONS.winCampaign, 'CAMPAIGN');
  drawButton(ctx, LAYOUT.BUTTONS.winNext, 'NEXT OPPONENT', { primary: true });

  ctx.restore();
}

function drawLossOverlay(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.82)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  const x = 240, y = 90, w = 800, h = 600;
  drawPanel(ctx, x, y, w, h);

  // Defeat Title
  ctx.fillStyle = PALETTE.red;
  ctx.font = `bold 42px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('DEFEAT', VIEW.w / 2, y + 28);

  const opp = OPPONENTS[game.oppIdx || 0] || OPPONENTS[0];
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `italic 15px ${FONT}`;
  ctx.fillText(`"${opp.quote || 'The Bazaar claims another challenger.'}" — ${opp.name}`, VIEW.w / 2, y + 80);

  const sum = game.lastSummary || { rounds: 4, damage: 30, cardsPlayed: 10, oppLifeLeft: 8 };
  ctx.fillStyle = PALETTE.wood;
  ctx.font = `bold 14px ${FONT}`;
  ctx.fillText(`The champion had ${sum.oppLifeLeft || 8} life left.`, VIEW.w / 2, y + 116);

  // Stats & rotating tips
  const statsLines = [
    `Rounds Survived: ${sum.rounds || 4}`,
    `Total Damage Dealt: ${sum.damage || 30}`,
    `Cards Played: ${sum.cardsPlayed || 10}`
  ];

  ctx.font = `13px ${FONT}`;
  let sy = y + 150;
  for (let i = 0; i < statsLines.length; i++) {
    ctx.fillText(statsLines[i], VIEW.w / 2, sy);
    sy += 22;
  }

  // Loss tips inside panel, centred/wrapped, no left overflow
  const tips = [
    'Tip: Use Guard creatures to protect your hero from incoming attacks.',
    'Tip: Trigger family combos by playing two cards of the same family for bonus Energy.',
    'Tip: Build your 30-card deck with a balanced mana curve and max 2 copies.'
  ];

  ctx.fillStyle = PALETTE.goldDark;
  ctx.font = `bold 12px ${FONT}`;
  let ty = y + 230;
  for (let i = 0; i < tips.length; i++) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    wrapText(ctx, tips[i], VIEW.w / 2, ty, w - 100, 18, 2);
    ctx.restore();
    ty += 46;
  }

  ctx.fillStyle = PALETTE.ink;
  ctx.font = `12px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('Consolation: Score added to career total. Refine your deck in the Collection!', VIEW.w / 2, y + 390);

  // Buttons lossCampaign + lossRetry
  drawButton(ctx, LAYOUT.BUTTONS.lossCampaign, 'CAMPAIGN');
  drawButton(ctx, LAYOUT.BUTTONS.lossRetry, 'REMATCH', { primary: true });

  ctx.restore();
}

function drawFooterScope(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 243, 214, 0.7)';
  ctx.font = `10px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText(SCOPE_TEXT, VIEW.w / 2, VIEW.h - 10);
  ctx.restore();
}
