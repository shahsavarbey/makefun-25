import { newGame, startMatch, checkEnd, endTurn, attackWith, playCard } from './engine.js';
import { starterCollection, OPPONENTS, CARDS, CARD_BY_ID } from './data.js';

export function richGame(game) {
  game.totalScore = 18450;
  game.wins = 6;
  game.losses = 2;
  game.beaten = [true, true, true, true, true, true, false, false, false, false, false, false];
  game.unlockedOpp = 8;
  game.collection = starterCollection();
  // Add reward ids of first 6 opponents plus several epic/legendary ids (aim ~44 owned)
  for (let i = 0; i < 6; i++) {
    const opp = OPPONENTS[i];
    if (opp && opp.reward) {
      for (let r = 0; r < opp.reward.length; r++) {
        if (!game.collection.includes(opp.reward[r])) {
          game.collection.push(opp.reward[r]);
        }
      }
    }
  }
  const extraEpics = ['ruby-08', 'sapphire-08', 'emerald-08', 'amber-07', 'violet-08', 'pearl-08', 'ruby-11', 'sapphire-11'];
  for (let i = 0; i < extraEpics.length; i++) {
    if (!game.collection.includes(extraEpics[i])) {
      game.collection.push(extraEpics[i]);
    }
  }
  game.oppIdx = 6;
  return game;
}

function makeCreature(cardId, attack, health, canAttack, shieldUp) {
  return {
    cardId,
    attack,
    health,
    maxHealth: health,
    canAttack,
    shieldUp
  };
}

export function stageShot(name, game) {
  richGame(game);

  if (name === 'cover') {
    startMatch(game, 6);
    // Directly set match fields for dense mid-match
    const match = game.match;
    match.round = 8;
    match.turn = 'player';
    match.score = 1240;
    match.cardsPlayed = 17;
    match.damageDealt = 26;
    match.kills = 5;
    match.combos = 3;

    match.player.life = 23;
    match.player.maxLife = 30;
    match.player.shield = 4;
    match.player.energy = 5;
    match.player.maxEnergy = 8;

    match.opp.life = 14;
    match.opp.maxLife = 34;
    match.opp.shield = 0;
    match.opp.energy = 3;
    match.opp.maxEnergy = 8;

    // Player board: FIVE creatures (added one more colourful creature per side, varied families)
    match.player.board = [
      makeCreature('ruby-07', 5, 3, true, true),   // Blazing Prowler, shieldUp
      makeCreature('sapphire-06', 3, 3, true, false), // Current Drifter, canAttack
      makeCreature('emerald-06', 4, 4, false, false), // Grove Monarch
      makeCreature('amber-06', 4, 4, false, false),   // Topaz Golem
      makeCreature('violet-07', 4, 3, false, false)   // Indigo Illusionist
    ];

    // Opponent board: FIVE creatures
    match.opp.board = [
      makeCreature('ruby-05', 4, 2, false, false),
      makeCreature('emerald-01', 1, 3, false, false), // Guard (Mossy Slider has guard)
      makeCreature('sapphire-05', 2, 4, false, false),
      makeCreature('violet-06', 2, 4, false, false),
      makeCreature('pearl-06', 3, 5, false, false)    // Lunar Crustacean
    ];

    // Player hand: exactly 6 cards (mixed families, one spell, one legendary, costs 1..8)
    match.player.hand = [
      'ruby-01',    // Sparkle Vixen (cost 1)
      'sapphire-09',// Tidal Gush (spell, cost 3)
      'emerald-06', // Grove Monarch (cost 4)
      'ruby-11',    // Ignis Sovereign (legendary, cost 8)
      'violet-03',  // Twilight Flitter (cost 2)
      'pearl-03'    // Shellguard Pincer (cost 2)
    ];

    // Opp hand: exactly 6 face-down cards
    match.opp.hand = ['ruby-03', 'sapphire-03', 'emerald-03', 'amber-03', 'violet-03', 'pearl-02'];

    // Decks ~14 and ~15 ids
    match.player.deck = ['ruby-02', 'ruby-04', 'sapphire-02', 'emerald-02', 'amber-02', 'violet-02', 'pearl-02', 'ruby-06', 'sapphire-04', 'emerald-04', 'amber-04', 'violet-04', 'pearl-04', 'ruby-09'];
    match.opp.deck = ['ruby-01', 'sapphire-01', 'emerald-01', 'amber-01', 'violet-01', 'pearl-01', 'ruby-05', 'sapphire-05', 'emerald-05', 'amber-05', 'violet-05', 'pearl-05', 'ruby-07', 'sapphire-07', 'emerald-07'];

    match.discards = ['ruby-01', 'sapphire-01'];
    match.player.discard = ['ruby-01', 'ruby-02', 'sapphire-01', 'emerald-01', 'amber-01', 'violet-01'];
    match.opp.discard = ['ruby-01', 'ruby-02', 'sapphire-01', 'emerald-01', 'amber-01', 'violet-01', 'pearl-01', 'ruby-03'];

    match.playedFamilies = ['ruby'];
    game.selectedHand = 0; // affordable card selected
    game.log = [
      'Welcome to the Grand Bazaar championship stage!',
      'Round 8 begins with fiery tension.',
      'Opponent summons Magma Stalker.',
      'You block incoming attack with Topaz Golem.',
      'Ruby Combo triggers energy refund!',
      'Shield popped on Blazing Prowler.',
      'Massive strike deals 6 damage to opponent hero.',
      'Guard creature blocks path to champion.',
      'Finish the champion in this decisive turn!'
    ];

    game.banner = 'RUBY COMBO! +1 energy';
    game.bannerT = 1.0;

    game.floaters = [
      { x: 0.42, y: 0.30, text: '-6', color: '#e63946', t: 0.8 },
      { x: 0.60, y: 0.62, text: '+50 COMBO', color: '#f2b705', t: 0.9 }
    ];

    // 40 deterministic confetti particles
    game.particles = [];
    for (let i = 0; i < 40; i++) {
      game.particles.push({
        x: (i * 32) % 1280,
        y: (i * 18) % 720,
        vx: (i % 5 - 2) * 40,
        vy: (i % 7 - 3) * 40,
        t: 2.0
      });
    }

    game.message = 'Your turn — round 8. Finish the champion!';
    game.screen = 'table';

  } else if (name === 'title') {
    startMatch(game, 6);
    game.screen = 'title';
    game.showHowto = false;
    game.banner = '';

  } else if (name === 'win') {
    startMatch(game, 6);
    const match = game.match;
    match.round = 9;
    match.damageDealt = 38;
    match.cardsPlayed = 21;
    match.kills = 7;
    match.combos = 4;
    match.player.life = 19;
    match.opp.life = 0;

    game.lastSummary = {
      result: 'win',
      oppIdx: 6,
      score: 2130,
      rounds: 9,
      damageDealt: 38,
      cardsPlayed: 21,
      kills: 7,
      combos: 4,
      lifeLeft: 19,
      stars: 3,
      reward: OPPONENTS[6].reward
    };
    game.beaten[6] = true;
    game.screen = 'win';
    game.banner = 'VICTORY!';
    game.bannerT = 0;

    game.particles = [];
    for (let i = 0; i < 60; i++) {
      game.particles.push({
        x: (i * 21) % 1280,
        y: (i * 12) % 720,
        vx: (i % 7 - 3) * 50,
        vy: (i % 5 - 2) * 50,
        t: 3.0
      });
    }

  } else if (name === 'loss') {
    startMatch(game, 7);
    game.oppIdx = 7;
    const match = game.match;
    match.round = 11;
    match.damageDealt = 21;
    match.cardsPlayed = 19;
    match.kills = 3;
    match.combos = 2;
    match.player.life = 0;
    match.opp.life = 9;

    match.opp.board = [
      makeCreature('ruby-11', 8, 5, false, false),
      makeCreature('ruby-07', 5, 2, false, false)
    ];

    game.lastSummary = {
      result: 'loss',
      oppIdx: 7,
      score: 640,
      rounds: 11,
      damageDealt: 21,
      cardsPlayed: 19,
      kills: 3,
      combos: 2,
      lifeLeft: 0,
      oppLifeLeft: 9,
      stars: 0,
      reward: []
    };
    game.screen = 'loss';
    game.banner = '';
  }
}
