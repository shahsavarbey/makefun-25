import { createRandom } from './random.js';
import { CARD_BY_ID, OPPONENTS, starterCollection, buildPlayerDeck, buildOpponentDeck } from './data.js';

export function newGame(seedInput = 12345) {
  const rand = createRandom(seedInput);
  const collection = starterCollection();
  const beaten = new Array(12).fill(false);
  const game = {
    seed: rand.seed,
    rand,
    screen: 'title',
    oppIdx: 0,
    unlockedOpp: 1,
    beaten,
    collection,
    totalScore: 0,
    wins: 0,
    losses: 0,
    soundOn: true,
    collectionPage: 0,
    showHowto: false,
    selectedHand: -1,
    selectedBoard: -1,
    message: 'Welcome to Jewel Duel: Grand Bazaar Championship!',
    banner: '',
    bannerT: 0,
    log: ['Welcome to the Grand Bazaar! Choose your opponent and begin.'],
    floaters: [],
    particles: [],
    animT: 0,
    mouse: { x: 0, y: 0 },
    lastSummary: null,
    match: null
  };
  return game;
}

export function addLog(game, text) {
  if (!game || !text) return;
  if (!game.log) game.log = [];
  game.log.push(text);
  if (game.log.length > 30) {
    game.log.shift();
  }
}

export function addFloater(game, x, y, text, color = '#f2b705') {
  if (!game) return;
  if (!game.floaters) game.floaters = [];
  game.floaters.push({
    x,
    y,
    text,
    color,
    t: 1.0
  });
}

export function drawCards(game, sideKey, n = 1) {
  if (!game || !game.match) return;
  const match = game.match;
  const side = match[sideKey];
  if (!side) return;

  for (let i = 0; i < n; i++) {
    if (side.deck.length === 0) {
      side.fatigue++;
      side.life -= side.fatigue;
      addLog(game, `${sideKey === 'player' ? 'You' : 'Opponent'} suffered ${side.fatigue} fatigue damage! (Life: ${side.life})`);
      addFloater(game, sideKey === 'player' ? 0.2 : 0.8, 0.5, `Fatigue -${side.fatigue}`, '#e63946');
      checkEnd(game);
      if (game.screen !== 'table') break;
    }
    if (side.deck.length > 0) {
      const cardId = side.deck.shift();
      if (side.hand.length < 8) {
        side.hand.push(cardId);
      } else {
        side.discard.push(cardId);
        const cardDef = CARD_BY_ID[cardId];
        const cardName = cardDef ? cardDef.name : cardId;
        addLog(game, `${sideKey === 'player' ? 'Your' : "Opponent's"} hand is full! Burned ${cardName}.`);
      }
    }
  }
}

export function canPlay(game, handIdx) {
  if (!game || game.screen !== 'table' || !game.match) return false;
  const match = game.match;
  if (match.turn !== 'player') return false;
  const player = match.player;
  if (handIdx < 0 || handIdx >= player.hand.length) return false;

  const cardId = player.hand[handIdx];
  const card = CARD_BY_ID[cardId];
  if (!card) return false;

  if (card.cost > player.energy) return false;

  if (card.type === 'creature' || card.type === 'relic') {
    if (player.board.length >= 5) return false;
  }

  return true;
}

export function playCard(game, handIdx, target = null) {
  return playCardFor(game, 'player', handIdx, target);
}

function playCardFor(game, sideKey, handIdx, target = null) {
  if (!game || !game.match) return false;
  const match = game.match;
  const side = match[sideKey];
  if (!side) return false;

  if (handIdx < 0 || handIdx >= side.hand.length) return false;
  const cardId = side.hand[handIdx];
  const card = CARD_BY_ID[cardId];
  if (!card) return false;

  if (sideKey === 'player') {
    if (!canPlay(game, handIdx)) return false;
  } else {
    if (card.cost > side.energy) return false;
    if ((card.type === 'creature' || card.type === 'relic') && side.board.length >= 5) return false;
  }

  side.energy -= card.cost;
  side.hand.splice(handIdx, 1);

  const cardName = card.name;
  const isPlayer = sideKey === 'player';

  if (isPlayer) {
    match.cardsPlayed++;
    match.score += 15;
  }

  addLog(game, `${isPlayer ? 'You' : 'Opponent'} played ${cardName} (${card.cost} Energy).`);

  if (isPlayer) {
      if (match.playedFamilies.includes(card.family)) {
        match.combos++;
        match.score += 50;
        const familyName = card.family.toUpperCase();
        side.energy = Math.min(side.maxEnergy + 2, side.energy + 1);
        game.banner = `${familyName} COMBO! +1 Energy`;
        game.bannerT = 1.2;
        addLog(game, `✨ ${familyName} COMBO! Energy refunded + 1.`);
        addFloater(game, 0.5, 0.3, `COMBO +1 Energy!`, '#f2b705');
      } else {
      match.playedFamilies.push(card.family);
    }
  }

  if (card.type === 'creature' || card.type === 'relic') {
    const creature = {
      cardId,
      attack: card.attack,
      health: card.health,
      maxHealth: card.health,
      canAttack: card.keyword === 'swift',
      shieldUp: card.keyword === 'shield'
    };
    side.board.push(creature);

    if (card.keyword === 'draw') {
      drawCards(game, sideKey, 1);
      addLog(game, `${isPlayer ? 'You' : 'Opponent'} drew a card from Draw keyword.`);
    }

    if (card.type === 'relic' && card.effect) {
      resolveRelicEffect(game, sideKey, card.effect);
    }
  } else if (card.type === 'spell' && card.effect) {
    side.discard.push(cardId);
    resolveSpellEffect(game, sideKey, card.effect, target);
  } else {
    side.discard.push(cardId);
  }

  if (isPlayer) {
    game.selectedHand = -1;
    game.selectedBoard = -1;
  }

  checkEnd(game);
  return true;
}

function resolveRelicEffect(game, sideKey, effect) {
  if (!game || !game.match) return;
  const match = game.match;
  const side = match[sideKey];
  const oppKey = sideKey === 'player' ? 'opp' : 'player';
  const oppSide = match[oppKey];

  if (effect.kind === 'energy') {
    side.energy = Math.min(side.maxEnergy, side.energy + effect.amount);
    addLog(game, `Relic activated: +${effect.amount} Energy.`);
  } else if (effect.kind === 'shield') {
    side.shield += effect.amount;
    addLog(game, `Relic activated: +${effect.amount} Shield.`);
  } else if (effect.kind === 'heal') {
    const oldLife = side.life;
    side.life = Math.min(side.maxLife, side.life + effect.amount);
    const healed = side.life - oldLife;
    if (healed > 0) {
      addLog(game, `Relic activated: Healed ${healed} HP.`);
    }
  } else if (effect.kind === 'draw') {
    drawCards(game, sideKey, effect.amount);
    addLog(game, `Relic activated: Drew ${effect.amount} card(s).`);
  } else if (effect.kind === 'damage') {
    if (oppSide.board.length > 0) {
      damageCreature(game, oppKey, 0, effect.amount, sideKey);
    } else {
      damageHero(game, oppKey, effect.amount, sideKey);
    }
  }
}

function resolveSpellEffect(game, sideKey, effect, target) {
  if (!game || !game.match) return;
  const match = game.match;
  const side = match[sideKey];
  const oppKey = sideKey === 'player' ? 'opp' : 'player';
  const oppSide = match[oppKey];

  const kind = effect.kind;
  const amount = effect.amount || 0;

  if (kind === 'damage') {
    if (target && target.kind === 'creature') {
      damageCreature(game, target.side, target.index, amount, sideKey);
    } else if (target && target.kind === 'hero') {
      damageHero(game, target.side, amount, sideKey);
    } else {
      if (oppSide.board.length > 0) {
        damageCreature(game, oppKey, 0, amount, sideKey);
      } else {
        damageHero(game, oppKey, amount, sideKey);
      }
    }
  } else if (kind === 'damageAll') {
    const creatures = [...oppSide.board];
    for (let i = creatures.length - 1; i >= 0; i--) {
      // Find current index
      const idx = oppSide.board.indexOf(creatures[i]);
      if (idx !== -1) {
        damageCreature(game, oppKey, idx, amount, sideKey);
      }
    }
    addLog(game, `${sideKey === 'player' ? 'You' : 'Opponent'} dealt ${amount} damage to all enemy creatures!`);
  } else if (kind === 'draw') {
    drawCards(game, sideKey, amount);
  } else if (kind === 'heal') {
    const oldLife = side.life;
    side.life = Math.min(side.maxLife, side.life + amount);
    const healed = side.life - oldLife;
    addLog(game, `${sideKey === 'player' ? 'You' : 'Opponent'} healed ${healed} HP.`);
    addFloater(game, sideKey === 'player' ? 0.2 : 0.8, 0.6, `+${healed} HP`, '#0e9f6e');
  } else if (kind === 'buff') {
    for (let i = 0; i < side.board.length; i++) {
      const c = side.board[i];
      c.attack += amount;
      c.health += amount;
      c.maxHealth += amount;
    }
    addLog(game, `${sideKey === 'player' ? 'You' : 'Opponent'} buffed all creatures by +${amount}/+${amount}.`);
  } else if (kind === 'shield') {
    side.shield += amount;
    addLog(game, `${sideKey === 'player' ? 'You' : 'Opponent'} gained ${amount} Shield.`);
  } else if (kind === 'energy') {
    side.energy = Math.min(side.maxEnergy + 2, side.energy + amount);
    addLog(game, `${sideKey === 'player' ? 'You' : 'Opponent'} gained ${amount} Energy this turn.`);
  } else if (kind === 'drain') {
    damageHero(game, oppKey, amount, sideKey);
    side.life = Math.min(side.maxLife, side.life + amount);
    addLog(game, `${sideKey === 'player' ? 'You' : 'Opponent'} drained ${amount} HP from enemy hero.`);
  }
}

export function damageCreature(game, sideKey, index, amount, sourceSideKey) {
  if (!game || !game.match) return;
  const match = game.match;
  const side = match[sideKey];
  if (!side || index < 0 || index >= side.board.length) return;

  const creature = side.board[index];
  const cardDef = CARD_BY_ID[creature.cardId];
  const cName = cardDef ? cardDef.name : 'Creature';

  if (creature.shieldUp) {
    creature.shieldUp = false;
    addLog(game, `${cName}'s Shield popped!`);
    addFloater(game, sideKey === 'player' ? 0.5 : 0.5, sideKey === 'player' ? 0.4 : 0.6, 'Shield Popped!', '#1464c8');
    return;
  }

  creature.health -= amount;
  addLog(game, `${cName} took ${amount} damage (${creature.health}/${creature.maxHealth} HP).`);
  addFloater(game, sideKey === 'player' ? 0.3 + index * 0.1 : 0.3 + index * 0.1, sideKey === 'player' ? 0.45 : 0.55, `-${amount}`, '#e63946');

  if (creature.health <= 0) {
    side.board.splice(index, 1);
    side.discard.push(creature.cardId);
    addLog(game, `${cName} was destroyed.`);

    if (sourceSideKey === 'player') {
      match.kills++;
      match.score += 40;
    }
  }
}

export function damageHero(game, sideKey, amount, sourceSideKey) {
  if (!game || !game.match) return;
  const match = game.match;
  const side = match[sideKey];
  if (!side) return;

  let rest = amount;
  if (side.shield > 0) {
    if (side.shield >= rest) {
      side.shield -= rest;
      rest = 0;
    } else {
      rest -= side.shield;
      side.shield = 0;
    }
  }

  if (rest > 0) {
    side.life -= rest;
  }

  const isPlayerTarget = sideKey === 'player';
  addLog(game, `${isPlayerTarget ? 'Your' : "Opponent's"} hero took ${amount} damage! (Life: ${side.life})`);
  addFloater(game, isPlayerTarget ? 0.2 : 0.8, 0.2, `-${amount} HP`, '#e63946');

  if (sourceSideKey === 'player' && !isPlayerTarget) {
    match.damageDealt += amount;
    match.score += amount * 10;
  }

  checkEnd(game);
}

export function attackWith(game, boardIdx, target) {
  if (!game || game.screen !== 'table' || !game.match) return false;
  const match = game.match;
  if (match.turn !== 'player') return false;
  const player = match.player;
  const opp = match.opp;

  if (boardIdx < 0 || boardIdx >= player.board.length) return false;
  const attacker = player.board[boardIdx];
  if (!attacker.canAttack || attacker.attack <= 0) return false;

  const guards = opp.board.filter(c => c.cardId && CARD_BY_ID[c.cardId] && CARD_BY_ID[c.cardId].keyword === 'guard');
  
  if (target && target.kind === 'creature' && target.side === 'opp') {
    const oppCreature = opp.board[target.index];
    if (!oppCreature) return false;
    if (guards.length > 0) {
      const isTargetGuard = guards.includes(oppCreature);
      if (!isTargetGuard) {
        addLog(game, 'Must attack a creature with Guard!');
        return false;
      }
    }

    const attCard = CARD_BY_ID[attacker.cardId];
    const defCard = CARD_BY_ID[oppCreature.cardId];
    addLog(game, `${attCard ? attCard.name : 'Creature'} attacks ${defCard ? defCard.name : 'Creature'}.`);

    const attDmg = attacker.attack;
    const defDmg = oppCreature.attack;

    damageCreature(game, 'opp', target.index, attDmg, 'player');
    damageCreature(game, 'player', boardIdx, defDmg, 'opp');

    if (attCard && attCard.keyword === 'splash') {
      if (target.index > 0) damageCreature(game, 'opp', target.index - 1, 1, 'player');
      if (target.index < opp.board.length - 1) damageCreature(game, 'opp', target.index + 1, 1, 'player');
      addLog(game, 'Splash damage hit adjacent creatures!');
    }

    if (attCard && attCard.keyword === 'drain') {
      player.life = Math.min(player.maxLife, player.life + attDmg);
      addLog(game, `Drain healed your hero for ${attDmg}.`);
    }

    attacker.canAttack = false;
    game.selectedBoard = -1;
    checkEnd(game);
    return true;
  } else if (!target || target.kind === 'hero') {
    if (guards.length > 0) {
      addLog(game, 'Cannot attack hero while an enemy has Guard!');
      return false;
    }

    const attCard = CARD_BY_ID[attacker.cardId];
    addLog(game, `${attCard ? attCard.name : 'Creature'} attacks opponent hero for ${attacker.attack}!`);
    damageHero(game, 'opp', attacker.attack, 'player');

    if (attCard && attCard.keyword === 'drain') {
      player.life = Math.min(player.maxLife, player.life + attacker.attack);
      addLog(game, `Drain healed your hero for ${attacker.attack}.`);
    }

    attacker.canAttack = false;
    game.selectedBoard = -1;
    checkEnd(game);
    return true;
  }

  return false;
}

export function endTurn(game) {
  if (!game || game.screen !== 'table' || !game.match) return false;
  const match = game.match;
  if (match.turn !== 'player') return false;

  match.turn = 'opp';
  game.selectedHand = -1;
  game.selectedBoard = -1;
  addLog(game, 'Ended turn. Opponent is thinking...');

  runOpponentTurn(game);

  if (game.screen === 'table') {
    match.round++;
    match.turn = 'player';
    const player = match.player;
    player.maxEnergy = Math.min(10, match.round);
    player.energy = player.maxEnergy;
    match.playedFamilies = [];

    for (let i = 0; i < player.board.length; i++) {
      player.board[i].canAttack = player.board[i].attack > 0;
    }

    // Relic triggers at start of turn
    for (let i = 0; i < player.board.length; i++) {
      const c = player.board[i];
      const cardDef = CARD_BY_ID[c.cardId];
      if (cardDef && cardDef.type === 'relic' && cardDef.effect) {
        resolveRelicEffect(game, 'player', cardDef.effect);
      }
    }

    drawCards(game, 'player', 1);
    game.banner = `Round ${match.round}`;
    game.bannerT = 1.2;
    game.message = `Your turn — round ${match.round}`;
    addLog(game, `--- Round ${match.round} ---`);
  }

  checkEnd(game);
  return true;
}

function runOpponentTurn(game) {
  if (!game || !game.match) return;
  const match = game.match;
  const opp = match.opp;
  const player = match.player;

  // At start of opponent turn, set canAttack for existing board creatures
  for (let i = 0; i < opp.board.length; i++) {
    opp.board[i].canAttack = opp.board[i].attack > 0;
  }

  opp.maxEnergy = Math.min(10, match.round);
  opp.energy = opp.maxEnergy;

  // Relic triggers
  for (let i = 0; i < opp.board.length; i++) {
    const c = opp.board[i];
    const cardDef = CARD_BY_ID[c.cardId];
    if (cardDef && cardDef.type === 'relic' && cardDef.effect) {
      resolveRelicEffect(game, 'opp', cardDef.effect);
    }
  }

  drawCards(game, 'opp', 1);

  // AI Play cards greedily
  let iterations = 0;
  while (iterations < 10) {
    iterations++;
    let playedSomething = false;

    // Find affordable playable cards in opp hand
    for (let i = 0; i < opp.hand.length; i++) {
      const cardId = opp.hand[i];
      const card = CARD_BY_ID[cardId];
      if (!card) continue;

      if (card.cost <= opp.energy) {
        if ((card.type === 'creature' || card.type === 'relic') && opp.board.length >= 5) {
          continue;
        }

        // Target selection for spells
        let target = null;
        if (card.type === 'spell' && card.effect) {
          const kind = card.effect.kind;
          const amount = card.effect.amount || 0;
          if (kind === 'damage') {
            // Try to kill a player creature
            let bestKillIdx = -1;
            for (let pc = 0; pc < player.board.length; pc++) {
              if (player.board[pc].health <= amount) {
                bestKillIdx = pc;
                break;
              }
            }
            if (bestKillIdx !== -1) {
              target = { kind: 'creature', side: 'player', index: bestKillIdx };
            } else if (player.board.length > 0) {
              target = { kind: 'creature', side: 'player', index: 0 };
            } else {
              target = { kind: 'hero', side: 'player' };
            }
          } else if (kind === 'drain') {
            target = { kind: 'hero', side: 'player' };
          }
        }

        if (playCardFor(game, 'opp', i, target)) {
          playedSomething = true;
          break;
        }
      }
    }

    if (!playedSomething) break;
    if (game.screen !== 'table') return;
  }

  // AI Attack with creatures one by one, re-checking board state after each attack
  while (game.screen === 'table') {
    // Find first ready attacker on opp board
    let attackerIdx = -1;
    for (let i = 0; i < opp.board.length; i++) {
      if (opp.board[i] && opp.board[i].canAttack && opp.board[i].attack > 0) {
        attackerIdx = i;
        break;
      }
    }

    if (attackerIdx === -1) break;

    const attacker = opp.board[attackerIdx];
    const attCard = CARD_BY_ID[attacker.cardId];
    const attName = attCard ? attCard.name : 'Creature';

    const guards = player.board.filter(c => c.cardId && CARD_BY_ID[c.cardId] && CARD_BY_ID[c.cardId].keyword === 'guard');

    let target = null;
    if (guards.length > 0) {
      // Prefer one it can kill
      let killGuardIdx = -1;
      for (let g = 0; g < guards.length; g++) {
        const pIdx = player.board.indexOf(guards[g]);
        if (pIdx !== -1 && player.board[pIdx].health <= attacker.attack) {
          killGuardIdx = pIdx;
          break;
        }
      }
      const targetIdx = killGuardIdx !== -1 ? killGuardIdx : player.board.indexOf(guards[0]);
      target = { kind: 'creature', side: 'player', index: targetIdx };
    } else {
      // Decide whether to attack player hero directly (~70% chance via game.rand) or trade/kill
      const roll = game.rand.next(); // 0 to 1
      const goDirect = roll < 0.7;

      if (!goDirect) {
        // Look for a player creature it can kill and survive, or trade up (kill creature with attack >= its own)
        let bestTarget = -1;
        for (let pc = 0; pc < player.board.length; pc++) {
          const pCreature = player.board[pc];
          // Can kill and survive OR trade up (pCreature.attack >= attacker.attack and we kill it)
          if (pCreature.health <= attacker.attack) {
            if (attacker.health > pCreature.attack || pCreature.attack >= attacker.attack) {
              bestTarget = pc;
              break;
            }
          }
        }
        if (bestTarget !== -1) {
          target = { kind: 'creature', side: 'player', index: bestTarget };
        }
      }

      if (!target) {
        target = { kind: 'hero', side: 'player' };
      }
    }

    if (target.kind === 'creature') {
      const defCreature = player.board[target.index];
      const defCard = defCreature ? CARD_BY_ID[defCreature.cardId] : null;
      const defName = defCard ? defCard.name : 'Creature';

      addLog(game, `Opponent ${attName} attacks ${defName}.`);
      const attDmg = attacker.attack;
      const defDmg = defCreature ? defCreature.attack : 0;

      damageCreature(game, 'player', target.index, attDmg, 'opp');
      damageCreature(game, 'opp', attackerIdx, defDmg, 'player');

      if (attCard && attCard.keyword === 'splash') {
        if (target.index > 0) damageCreature(game, 'player', target.index - 1, 1, 'opp');
        if (target.index < player.board.length - 1) damageCreature(game, 'player', target.index + 1, 1, 'opp');
        addLog(game, 'Splash damage hit adjacent creatures!');
      }

      if (attCard && attCard.keyword === 'drain') {
        opp.life = Math.min(opp.maxLife, opp.life + attDmg);
        addLog(game, `Drain healed opponent hero for ${attDmg}.`);
      }
    } else {
      addLog(game, `Opponent ${attName} attacks you for ${attacker.attack}!`);
      damageHero(game, 'player', attacker.attack, 'opp');

      if (attCard && attCard.keyword === 'drain') {
        opp.life = Math.min(opp.maxLife, opp.life + attacker.attack);
        addLog(game, `Drain healed opponent hero for ${attacker.attack}.`);
      }
    }

    attacker.canAttack = false;
    checkEnd(game);
  }
}

export function checkEnd(game) {
  if (!game || game.screen !== 'table' || !game.match) return false;
  const match = game.match;
  const opp = match.opp;
  const player = match.player;
  const oppDef = OPPONENTS[game.oppIdx] || OPPONENTS[0];

  if (opp.life <= 0) {
    game.screen = 'win';
    game.wins++;
    game.beaten[game.oppIdx] = true;
    game.unlockedOpp = Math.max(game.unlockedOpp, Math.min(12, game.oppIdx + 2));

    const rewardIds = oppDef.reward || [];
    for (let i = 0; i < rewardIds.length; i++) {
      if (!game.collection.includes(rewardIds[i])) {
        game.collection.push(rewardIds[i]);
      }
    }

    const bonus = 300 + player.life * 10;
    const finalScore = match.score + bonus;
    game.totalScore += finalScore;

    const stars = 1 + (player.life >= 15 ? 1 : 0) + (player.life >= 25 ? 1 : 0);

    game.lastSummary = {
      result: 'win',
      oppIdx: game.oppIdx,
      score: finalScore,
      rounds: match.round,
      damageDealt: match.damageDealt,
      cardsPlayed: match.cardsPlayed,
      kills: match.kills,
      combos: match.combos,
      lifeLeft: player.life,
      stars,
      reward: rewardIds
    };

    game.banner = 'VICTORY!';
    game.bannerT = 3.0;
    game.message = `Victory against ${oppDef.name}! Rewards unlocked.`;
    addLog(game, `VICTORY! Defeated ${oppDef.name}. Score: ${finalScore}`);
    return true;
  }

  if (player.life <= 0) {
    game.screen = 'loss';
    game.losses++;

    game.lastSummary = {
      result: 'loss',
      oppIdx: game.oppIdx,
      score: match.score,
      rounds: match.round,
      oppLifeLeft: opp.life,
      stars: 0,
      reward: []
    };

    game.banner = 'DEFEAT';
    game.bannerT = 3.0;
    game.message = `Defeated by ${oppDef.name}. Try again!`;
    addLog(game, `DEFEAT. Fallen against ${oppDef.name}.`);
    return true;
  }

  return false;
}

export function startMatch(game, oppIdx) {
  if (!game) return null;
  game.oppIdx = Math.max(0, Math.min(11, oppIdx));
  const oppDef = OPPONENTS[game.oppIdx];

  const playerDeckCards = buildPlayerDeck(game.collection);
  const oppDeckCards = buildOpponentDeck(oppDef);

  const playerDeck = game.rand.shuffle(playerDeckCards);
  const oppDeck = game.rand.shuffle(oppDeckCards);

  const playerHand = [];
  for (let i = 0; i < 4; i++) {
    if (playerDeck.length > 0) playerHand.push(playerDeck.shift());
  }

  const oppHand = [];
  for (let i = 0; i < 4; i++) {
    if (oppDeck.length > 0) oppHand.push(oppDeck.shift());
  }

  game.match = {
    round: 1,
    turn: 'player',
    score: 0,
    cardsPlayed: 0,
    damageDealt: 0,
    kills: 0,
    combos: 0,
    player: {
      life: 30,
      maxLife: 30,
      shield: 0,
      energy: 1,
      maxEnergy: 1,
      hand: playerHand,
      deck: playerDeck,
      discard: [],
      board: [],
      fatigue: 0
    },
    opp: {
      life: oppDef.life,
      maxLife: oppDef.life,
      shield: 0,
      energy: 0,
      maxEnergy: 0,
      hand: oppHand,
      deck: oppDeck,
      discard: [],
      board: [],
      fatigue: 0
    },
    playedFamilies: []
  };

  game.screen = 'table';
  game.selectedHand = -1;
  game.selectedBoard = -1;
  game.banner = 'DUEL!';
  game.bannerT = 1.2;
  game.message = `Duel started against ${oppDef.name}!`;

  game.log = [
    `Duel started against ${oppDef.name} (${oppDef.title}).`,
    `"${oppDef.quote}"`,
    'Your turn — round 1'
  ];

  return game;
}

export function updateGame(game, dt) {
  if (!game) return;
  game.animT += dt;

  if (game.bannerT > 0) {
    game.bannerT -= dt;
  }

  if (game.floaters) {
    for (let i = game.floaters.length - 1; i >= 0; i--) {
      const f = game.floaters[i];
      f.y -= dt * 0.15;
      f.t -= dt;
      if (f.t <= 0) {
        game.floaters.splice(i, 1);
      }
    }
  }

  if (game.particles) {
    for (let i = game.particles.length - 1; i >= 0; i--) {
      const p = game.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.t -= dt;
      if (p.t <= 0) {
        game.particles.splice(i, 1);
      }
    }
  }
}

export function serializeGame(game) {
  if (!game) return '';
  const data = {
    seed: game.seed,
    randCounter: game.rand.counter,
    oppIdx: game.oppIdx,
    unlockedOpp: game.unlockedOpp,
    beaten: game.beaten,
    collection: game.collection,
    totalScore: game.totalScore,
    wins: game.wins,
    losses: game.losses,
    soundOn: game.soundOn
  };
  return JSON.stringify(data);
}

export function deserializeGame(json) {
  try {
    const data = JSON.parse(json);
    if (!data || typeof data.seed !== 'number') {
      return newGame(1);
    }
    const game = newGame(data.seed);
    // Advance rand counter
    const targetCounter = data.randCounter || 0;
    for (let i = 0; i < targetCounter; i++) {
      game.rand.next();
    }
    game.oppIdx = typeof data.oppIdx === 'number' ? data.oppIdx : 0;
    game.unlockedOpp = typeof data.unlockedOpp === 'number' ? data.unlockedOpp : 1;
    game.beaten = Array.isArray(data.beaten) ? data.beaten : new Array(12).fill(false);
    game.collection = Array.isArray(data.collection) ? data.collection : starterCollection();
    game.totalScore = typeof data.totalScore === 'number' ? data.totalScore : 0;
    game.wins = typeof data.wins === 'number' ? data.wins : 0;
    game.losses = typeof data.losses === 'number' ? data.losses : 0;
    game.soundOn = typeof data.soundOn === 'boolean' ? data.soundOn : true;
    return game;
  } catch (e) {
    return newGame(1);
  }
}

export function collectionCount(game) {
  if (!game || !Array.isArray(game.collection)) return 0;
  const uniqueIds = new Set(game.collection.filter(id => CARD_BY_ID[id]));
  return uniqueIds.size;
}
