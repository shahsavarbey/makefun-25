export const VIEW = { w: 1280, h: 720 };

export const FONT = "Georgia, 'Trebuchet MS', Verdana, sans-serif";

export const PALETTE = {
  ink: '#2a1408',
  paper: '#fff3d6',
  cream: '#fffaf0',
  gold: '#f2b705',
  goldDark: '#b97e04',
  red: '#e63946',
  blue: '#1464c8',
  green: '#0e9f6e',
  lime: '#8ee82e',
  purple: '#6d28d9',
  pink: '#ec4899',
  orange: '#f97316',
  teal: '#0d9488',
  white: '#ffffff',
  plum: '#3b1454',
  felt: '#0b6e4f',
  feltDark: '#064e38',
  wood: '#7a3b12',
  woodDark: '#4a2208'
};

export const FAMILIES = [
  { id: 'ruby', name: 'Ruby', short: 'R', color: '#e63946', dark: '#8f1220', light: '#ffb3ab', motto: 'Strike first, shine after' },
  { id: 'sapphire', name: 'Sapphire', short: 'S', color: '#1464c8', dark: '#0a2f66', light: '#a9d6ff', motto: 'Deep water, deeper plans' },
  { id: 'emerald', name: 'Emerald', short: 'E', color: '#0e9f6e', dark: '#064e38', light: '#a7f3c9', motto: 'Grow what the desert cannot' },
  { id: 'amber', name: 'Amber', short: 'A', color: '#f59e0b', dark: '#92400e', light: '#fde68a', motto: 'Old gold never sleeps' },
  { id: 'violet', name: 'Violet', short: 'V', color: '#7c3aed', dark: '#3b1470', light: '#d8b4fe', motto: 'Every trick has a twin' },
  { id: 'pearl', name: 'Pearl', short: 'P', color: '#ec4899', dark: '#9d1c5c', light: '#fbcfe8', motto: 'Calm seas, bright shields' }
];

export function familyOf(id) {
  for (let i = 0; i < FAMILIES.length; i++) {
    if (FAMILIES[i].id === id) return FAMILIES[i];
  }
  return FAMILIES[0];
}

export const LAYOUT = {
  OPP_HERO: { x: 14, y: 62, w: 158, h: 146 },
  PLAYER_HERO: { x: 14, y: 548, w: 158, h: 158 },
  OPP_DECK: { x: 930, y: 62, w: 62, h: 88 },
  PLAYER_DECK: { x: 930, y: 600, w: 62, h: 88 },
  boardSlotRect(side, i) {
    const y = side === 'opp' ? 158 : 342;
    const x = 196 + i * 134;
    return { x, y, w: 122, h: 170 };
  },
  handCardRect(i, n) {
    const w = 130;
    const h = 182;
    const y = 526;
    const step = n <= 6 ? 134 : 118;
    const totalW = (n - 1) * step + w;
    let startX = 640 - totalW / 2;
    if (startX < 186) startX = 186;
    const x = startX + i * step;
    return { x, y, w, h };
  },
  oppHandRect(i, n) {
    const w = 64;
    const h = 90;
    const y = 60;
    const step = 52;
    const totalW = (n - 1) * step + w;
    const startX = 640 - totalW / 2;
    const x = startX + i * step;
    return { x, y, w, h };
  },
  collectionCardRect(i) {
    const w = 168;
    const h = 238;
    const col = i % 6;
    const row = Math.floor(i / 6);
    const x = 30 + col * 176;
    const y = 118 + row * 262;
    return { x, y, w, h };
  },
  ladderNodeRect(i) {
    const w = 150;
    const h = 54;
    const col = i % 6;
    const row = Math.floor(i / 6);
    const x = 196 + col * 162;
    const y = 560 + row * 64;
    return { x, y, w, h };
  },
  BUTTONS: {
    endTurn: { x: 1086, y: 470, w: 180, h: 64, label: 'END TURN' },
    collection: { x: 1086, y: 544, w: 180, h: 48, label: 'COLLECTION' },
    campaign: { x: 1086, y: 600, w: 180, h: 48, label: 'CAMPAIGN' },
    restart: { x: 1086, y: 654, w: 86, h: 44, label: 'RESTART' },
    sound: { x: 1180, y: 654, w: 86, h: 44, label: 'SOUND' },
    play: { x: 490, y: 452, w: 300, h: 64, label: 'DUEL!' },
    titleCollection: { x: 180, y: 452, w: 260, h: 64, label: 'COLLECTION' },
    howto: { x: 840, y: 452, w: 260, h: 64, label: 'HOW TO PLAY' },
    back: { x: 30, y: 650, w: 180, h: 52, label: 'BACK' },
    pagePrev: { x: 880, y: 650, w: 120, h: 52, label: '< PREV' },
    pageNext: { x: 1020, y: 650, w: 120, h: 52, label: 'NEXT >' },
    winNext: { x: 700, y: 588, w: 280, h: 64, label: 'NEXT OPPONENT' },
    winCampaign: { x: 300, y: 588, w: 280, h: 64, label: 'CAMPAIGN' },
    lossRetry: { x: 700, y: 588, w: 280, h: 64, label: 'REMATCH' },
    lossCampaign: { x: 300, y: 588, w: 280, h: 64, label: 'CAMPAIGN' }
  }
};

export const SAVE_KEY = 'jewel-duel-save-v1';
export const BEST_KEY = 'jewel-duel-best-v1';

export const SCOPE_TEXT = '66 cards · 6 jewel families · 12 bazaar champions · 30-card decks · combos · keywords · collection';

export function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export const KEYWORD_INFO = {
  swift: 'Swift: can attack the turn it is played.',
  guard: 'Guard: enemies must attack this first.',
  shield: 'Shield: ignores the first damage it takes.',
  drain: 'Drain: heals your hero for damage dealt.',
  splash: 'Splash: neighbours take 1 damage too.',
  draw: 'Draw: draw a card when played.'
};
