export const RARITY_COLORS = {
  common: '#9ca3af',
  rare: '#1464c8',
  epic: '#7c3aed',
  legendary: '#f2b705'
};

export const CARDS = [
  // ==================== 1. RUBY (Ember Foxes, Sunbirds, Aggressive Swift/Drain) ====================
  {
    id: 'ruby-01',
    name: 'Sparkle Vixen',
    family: 'ruby',
    cost: 1,
    attack: 2,
    health: 1,
    type: 'creature',
    rarity: 'common',
    keyword: 'swift',
    effect: null,
    text: 'Swift. A nimble fox with fiery whiskers.',
    art: 'fox'
  },
  {
    id: 'ruby-02',
    name: 'Kindling Pup',
    family: 'ruby',
    cost: 1,
    attack: 1,
    health: 2,
    type: 'creature',
    rarity: 'common',
    keyword: '',
    effect: null,
    text: 'A playful pup trailing warm sparks.',
    art: 'fox'
  },
  {
    id: 'ruby-03',
    name: 'Ember Hatchling',
    family: 'ruby',
    cost: 2,
    attack: 3,
    health: 1,
    type: 'creature',
    rarity: 'common',
    keyword: 'swift',
    effect: null,
    text: 'Swift. Hatched from a glowing hot rock.',
    art: 'sunbird'
  },
  {
    id: 'ruby-04',
    name: 'Flamebeak',
    family: 'ruby',
    cost: 2,
    attack: 2,
    health: 2,
    type: 'creature',
    rarity: 'common',
    keyword: '',
    effect: null,
    text: 'A bird whose feathers burn like oil.',
    art: 'sunbird'
  },
  {
    id: 'ruby-05',
    name: 'Magma Stalker',
    family: 'ruby',
    cost: 3,
    attack: 4,
    health: 2,
    type: 'creature',
    rarity: 'common',
    keyword: 'drain',
    effect: null,
    text: 'Drain. Leaches warmth from foes it touches.',
    art: 'fox'
  },
  {
    id: 'ruby-06',
    name: 'Suncrest Fowl',
    family: 'ruby',
    cost: 3,
    attack: 3,
    health: 3,
    type: 'creature',
    rarity: 'rare',
    keyword: '',
    effect: null,
    text: 'Radiates the bright fury of noon.',
    art: 'sunbird'
  },
  {
    id: 'ruby-07',
    name: 'Blazing Prowler',
    family: 'ruby',
    cost: 4,
    attack: 5,
    health: 3,
    type: 'creature',
    rarity: 'rare',
    keyword: 'swift',
    effect: null,
    text: 'Swift. Hunts through the red market stalls.',
    art: 'fox'
  },
  {
    id: 'ruby-08',
    name: 'Cinder Seraph',
    family: 'ruby',
    cost: 5,
    attack: 5,
    health: 5,
    type: 'creature',
    rarity: 'epic',
    keyword: '',
    effect: null,
    text: 'Wings of pure coal and roaring flame.',
    art: 'sunbird'
  },
  {
    id: 'ruby-09',
    name: 'Spark Strike',
    family: 'ruby',
    cost: 1,
    attack: 0,
    health: 0,
    type: 'spell',
    rarity: 'common',
    keyword: '',
    effect: { kind: 'damage', amount: 2 },
    text: 'Deal 2 damage to any target.',
    art: 'flame'
  },
  {
    id: 'ruby-10',
    name: 'Ruby Hearth',
    family: 'ruby',
    cost: 3,
    attack: 0,
    health: 5,
    type: 'relic',
    rarity: 'rare',
    keyword: '',
    effect: { kind: 'energy', amount: 1 },
    text: 'Each turn: Gain 1 energy.',
    art: 'lamp'
  },
  {
    id: 'ruby-11',
    name: 'Ignis Sovereign',
    family: 'ruby',
    cost: 8,
    attack: 8,
    health: 8,
    type: 'creature',
    rarity: 'legendary',
    keyword: 'swift',
    effect: null,
    text: 'Swift. The undisputed monarch of the ruby flame.',
    art: 'sunbird'
  },

  // ==================== 2. SAPPHIRE (Tide Whales, Owls, Draw/Shield) ====================
  {
    id: 'sapphire-01',
    name: 'Azure Pip',
    family: 'sapphire',
    cost: 1,
    attack: 1,
    health: 2,
    type: 'creature',
    rarity: 'common',
    keyword: '',
    effect: null,
    text: 'A quiet blue owl watching the tide channels.',
    art: 'owl'
  },
  {
    id: 'sapphire-02',
    name: 'Ripple Scout',
    family: 'sapphire',
    cost: 1,
    attack: 1,
    health: 1,
    type: 'creature',
    rarity: 'common',
    keyword: 'draw',
    effect: { kind: 'draw', amount: 1 },
    text: 'Draw. Slips through harbor ripples unseen.',
    art: 'sprite'
  },
  {
    id: 'sapphire-03',
    name: 'Deepwater Minnow',
    family: 'sapphire',
    cost: 2,
    attack: 2,
    health: 2,
    type: 'creature',
    rarity: 'common',
    keyword: '',
    effect: null,
    text: 'Swims in schools of cold lapis lazuli.',
    art: 'wave'
  },
  {
    id: 'sapphire-04',
    name: 'Wavelet Sprite',
    family: 'sapphire',
    cost: 2,
    attack: 1,
    health: 3,
    type: 'creature',
    rarity: 'common',
    keyword: '',
    effect: null,
    text: 'Weaves tiny bubbles of protective glass.',
    art: 'sprite'
  },
  {
    id: 'sapphire-05',
    name: 'Tidal Sage',
    family: 'sapphire',
    cost: 3,
    attack: 2,
    health: 4,
    type: 'creature',
    rarity: 'common',
    keyword: '',
    effect: null,
    text: 'Predicts market crashes by lunar phases.',
    art: 'owl'
  },
  {
    id: 'sapphire-06',
    name: 'Current Drifter',
    family: 'sapphire',
    cost: 3,
    attack: 3,
    health: 3,
    type: 'creature',
    rarity: 'rare',
    keyword: 'draw',
    effect: { kind: 'draw', amount: 1 },
    text: 'Draw. Carried on deep subterranean streams.',
    art: 'whale'
  },
  {
    id: 'sapphire-07',
    name: 'Abyssal Leviathan',
    family: 'sapphire',
    cost: 5,
    attack: 4,
    health: 6,
    type: 'creature',
    rarity: 'rare',
    keyword: '',
    effect: null,
    text: 'A gentle whale draped in sapphire barnacles.',
    art: 'whale'
  },
  {
    id: 'sapphire-08',
    name: 'Glacial Guardian',
    family: 'sapphire',
    cost: 6,
    attack: 5,
    health: 7,
    type: 'creature',
    rarity: 'epic',
    keyword: 'guard',
    effect: null,
    text: 'Guard. Sculpted from eternal blue glacier ice.',
    art: 'golem'
  },
  {
    id: 'sapphire-09',
    name: 'Tidal Gush',
    family: 'sapphire',
    cost: 2,
    attack: 0,
    health: 0,
    type: 'spell',
    rarity: 'common',
    keyword: '',
    effect: { kind: 'draw', amount: 2 },
    text: 'Draw 2 cards.',
    art: 'wave'
  },
  {
    id: 'sapphire-10',
    name: 'Azure Fountain',
    family: 'sapphire',
    cost: 4,
    attack: 0,
    health: 6,
    type: 'relic',
    rarity: 'rare',
    keyword: '',
    effect: { kind: 'shield', amount: 2 },
    text: 'Each turn: Your hero gains 2 shield.',
    art: 'vase'
  },
  {
    id: 'sapphire-11',
    name: 'Oceanus Monarch',
    family: 'sapphire',
    cost: 9,
    attack: 9,
    health: 9,
    type: 'creature',
    rarity: 'legendary',
    keyword: 'draw',
    effect: { kind: 'draw', amount: 2 },
    text: 'Draw 2. The ancient leviathan of the deep blue.',
    art: 'whale'
  },

  // ==================== 3. EMERALD (Garden Stags, Turtles, Guard/Heal/Buff) ====================
  {
    id: 'emerald-01',
    name: 'Mossy Slider',
    family: 'emerald',
    cost: 1,
    attack: 1,
    health: 3,
    type: 'creature',
    rarity: 'common',
    keyword: 'guard',
    effect: null,
    text: 'Guard. A tiny turtle carrying an entire lawn.',
    art: 'turtle'
  },
  {
    id: 'emerald-02',
    name: 'Sprout Fawn',
    family: 'emerald',
    cost: 1,
    attack: 2,
    health: 1,
    type: 'creature',
    rarity: 'common',
    keyword: '',
    effect: null,
    text: 'Fresh grass antlers sprout with every breath.',
    art: 'stag'
  },
  {
    id: 'emerald-03',
    name: 'Leafback Terrapin',
    family: 'emerald',
    cost: 2,
    attack: 2,
    health: 3,
    type: 'creature',
    rarity: 'common',
    keyword: 'guard',
    effect: null,
    text: 'Guard. Shell covered in sweet clover.',
    art: 'turtle'
  },
  {
    id: 'emerald-04',
    name: 'Fern Stride',
    family: 'emerald',
    cost: 2,
    attack: 3,
    health: 2,
    type: 'creature',
    rarity: 'common',
    keyword: '',
    effect: null,
    text: 'Leaps gracefully over greenhouse trellises.',
    art: 'stag'
  },
  {
    id: 'emerald-05',
    name: 'Verdant Warden',
    family: 'emerald',
    cost: 3,
    attack: 2,
    health: 5,
    type: 'creature',
    rarity: 'common',
    keyword: 'guard',
    effect: null,
    text: 'Guard. Protects the herb merchant quarter.',
    art: 'turtle'
  },
  {
    id: 'emerald-06',
    name: 'Grove Monarch',
    family: 'emerald',
    cost: 4,
    attack: 4,
    health: 4,
    type: 'creature',
    rarity: 'rare',
    keyword: '',
    effect: null,
    text: 'A stately stag crowned with jade ferns.',
    art: 'stag'
  },
  {
    id: 'emerald-07',
    name: 'Jade Tortoise',
    family: 'emerald',
    cost: 5,
    attack: 4,
    health: 7,
    type: 'creature',
    rarity: 'rare',
    keyword: 'guard',
    effect: null,
    text: 'Guard. Carries boulders of polished malachite.',
    art: 'turtle'
  },
  {
    id: 'emerald-08',
    name: 'Rootbound Titan',
    family: 'emerald',
    cost: 7,
    attack: 7,
    health: 8,
    type: 'creature',
    rarity: 'epic',
    keyword: 'guard',
    effect: null,
    text: 'Guard. An ancient ent rooted in bazaar soil.',
    art: 'golem'
  },
  {
    id: 'emerald-09',
    name: 'Nature Bloom',
    family: 'emerald',
    cost: 2,
    attack: 0,
    health: 0,
    type: 'spell',
    rarity: 'common',
    keyword: '',
    effect: { kind: 'buff', amount: 1 },
    text: 'Give all your creatures +1/+1.',
    art: 'leaf'
  },
  {
    id: 'emerald-10',
    name: 'Healing Sprout',
    family: 'emerald',
    cost: 3,
    attack: 0,
    health: 6,
    type: 'relic',
    rarity: 'rare',
    keyword: '',
    effect: { kind: 'heal', amount: 2 },
    text: 'Each turn: Heal your hero for 2.',
    art: 'leaf'
  },
  {
    id: 'emerald-11',
    name: 'Sylva Grandis',
    family: 'emerald',
    cost: 8,
    attack: 8,
    health: 9,
    type: 'creature',
    rarity: 'legendary',
    keyword: 'guard',
    effect: null,
    text: 'Guard. The primordial stag of the emerald canopy.',
    art: 'stag'
  },

  // ==================== 4. AMBER (Coin Golems, Beetles, Energy/Shield) ====================
  {
    id: 'amber-01',
    name: 'Coin Beetle',
    family: 'amber',
    cost: 1,
    attack: 1,
    health: 2,
    type: 'creature',
    rarity: 'common',
    keyword: '',
    effect: null,
    text: 'Rolls golden nuggets across the floor.',
    art: 'beetle'
  },
  {
    id: 'amber-02',
    name: 'Resin Nymph',
    family: 'amber',
    cost: 1,
    attack: 2,
    health: 1,
    type: 'creature',
    rarity: 'common',
    keyword: '',
    effect: null,
    text: 'Sticky golden sprite of the pine forest.',
    art: 'sprite'
  },
  {
    id: 'amber-03',
    name: 'Gilded Scarab',
    family: 'amber',
    cost: 2,
    attack: 2,
    health: 2,
    type: 'creature',
    rarity: 'common',
    keyword: 'shield',
    effect: null,
    text: 'Shield. Armored in hardened yellow sap.',
    art: 'beetle'
  },
  {
    id: 'amber-04',
    name: 'Honey Construct',
    family: 'amber',
    cost: 2,
    attack: 1,
    health: 4,
    type: 'creature',
    rarity: 'common',
    keyword: '',
    effect: null,
    text: 'A small automaton carved from fossilized gum.',
    art: 'golem'
  },
  {
    id: 'amber-05',
    name: 'Tribute Beetle',
    family: 'amber',
    cost: 3,
    attack: 3,
    health: 3,
    type: 'creature',
    rarity: 'common',
    keyword: '',
    effect: null,
    text: 'Collects taxes for the amber guildmaster.',
    art: 'beetle'
  },
  {
    id: 'amber-06',
    name: 'Topaz Golem',
    family: 'amber',
    cost: 4,
    attack: 4,
    health: 4,
    type: 'creature',
    rarity: 'rare',
    keyword: 'shield',
    effect: null,
    text: 'Shield. Reflects the warm bazaar torchlight.',
    art: 'golem'
  },
  {
    id: 'amber-07',
    name: 'Sunstone Beetle',
    family: 'amber',
    cost: 6,
    attack: 6,
    health: 6,
    type: 'creature',
    rarity: 'epic',
    keyword: 'shield',
    effect: null,
    text: 'Shield. Traps sunlight within ancient shell plates.',
    art: 'beetle'
  },
  {
    id: 'amber-08',
    name: 'Bazaar Banker',
    family: 'amber',
    cost: 7,
    attack: 6,
    health: 8,
    type: 'creature',
    rarity: 'epic',
    keyword: '',
    effect: null,
    text: 'Finances entire fleets with golden reserves.',
    art: 'coin'
  },
  {
    id: 'amber-09',
    name: 'Golden Vault',
    family: 'amber',
    cost: 3,
    attack: 0,
    health: 0,
    type: 'spell',
    rarity: 'common',
    keyword: '',
    effect: { kind: 'energy', amount: 2 },
    text: 'Gain 2 energy this turn.',
    art: 'coin'
  },
  {
    id: 'amber-10',
    name: 'Amber Ledger',
    family: 'amber',
    cost: 3,
    attack: 0,
    health: 5,
    type: 'relic',
    rarity: 'rare',
    keyword: '',
    effect: { kind: 'energy', amount: 1 },
    text: 'Each turn: Gain 1 energy.',
    art: 'scroll'
  },
  {
    id: 'amber-11',
    name: 'Aurelian Prime',
    family: 'amber',
    cost: 8,
    attack: 8,
    health: 8,
    type: 'creature',
    rarity: 'legendary',
    keyword: 'shield',
    effect: null,
    text: 'Shield. The immaculate king of golden amber.',
    art: 'golem'
  },

  // ==================== 5. VIOLET (Dusk Moths, Sprites, Splash/Tricks) ====================
  {
    id: 'violet-01',
    name: 'Dusk Moth',
    family: 'violet',
    cost: 1,
    attack: 2,
    health: 1,
    type: 'creature',
    rarity: 'common',
    keyword: 'splash',
    effect: null,
    text: 'Splash. Flutters purple dust across targets.',
    art: 'moth'
  },
  {
    id: 'violet-02',
    name: 'Amethyst Pixie',
    family: 'violet',
    cost: 1,
    attack: 1,
    health: 2,
    type: 'creature',
    rarity: 'common',
    keyword: '',
    effect: null,
    text: 'A mischievous sprite in velvet slippers.',
    art: 'sprite'
  },
  {
    id: 'violet-03',
    name: 'Twilight Flitter',
    family: 'violet',
    cost: 2,
    attack: 2,
    health: 2,
    type: 'creature',
    rarity: 'common',
    keyword: 'splash',
    effect: null,
    text: 'Splash. Dances in the shadow of awnings.',
    art: 'moth'
  },
  {
    id: 'violet-04',
    name: 'Velvet Trickster',
    family: 'violet',
    cost: 2,
    attack: 3,
    health: 1,
    type: 'creature',
    rarity: 'common',
    keyword: '',
    effect: null,
    text: 'Swaps price tags and confuses guards.',
    art: 'sprite'
  },
  {
    id: 'violet-05',
    name: 'Nightshade Sprite',
    family: 'violet',
    cost: 3,
    attack: 3,
    health: 2,
    type: 'creature',
    rarity: 'common',
    keyword: 'splash',
    effect: null,
    text: 'Splash. Brews concoctions of violet nightshade.',
    art: 'sprite'
  },
  {
    id: 'violet-06',
    name: 'Glimmering Moth',
    family: 'violet',
    cost: 3,
    attack: 2,
    health: 4,
    type: 'creature',
    rarity: 'rare',
    keyword: '',
    effect: null,
    text: 'Mesmerizes onlookers with hypnotic wingbeats.',
    art: 'moth'
  },
  {
    id: 'violet-07',
    name: 'Indigo Illusionist',
    family: 'violet',
    cost: 4,
    attack: 4,
    health: 3,
    type: 'creature',
    rarity: 'rare',
    keyword: 'splash',
    effect: null,
    text: 'Splash. Appears in three places at once.',
    art: 'sprite'
  },
  {
    id: 'violet-08',
    name: 'Cosmic Sphinx',
    family: 'violet',
    cost: 7,
    attack: 7,
    health: 6,
    type: 'creature',
    rarity: 'epic',
    keyword: 'splash',
    effect: null,
    text: 'Splash. Asks riddles written in purple stars.',
    art: 'golem'
  },
  {
    id: 'violet-09',
    name: 'Purple Blast',
    family: 'violet',
    cost: 2,
    attack: 0,
    health: 0,
    type: 'spell',
    rarity: 'common',
    keyword: '',
    effect: { kind: 'damageAll', amount: 2 },
    text: 'Deal 2 damage to all enemy creatures.',
    art: 'gem'
  },
  {
    id: 'violet-10',
    name: 'Crystal Prism',
    family: 'violet',
    cost: 3,
    attack: 0,
    health: 5,
    type: 'relic',
    rarity: 'rare',
    keyword: '',
    effect: { kind: 'draw', amount: 1 },
    text: 'Each turn: Draw a card.',
    art: 'gem'
  },
  {
    id: 'violet-11',
    name: 'Vespera Queen',
    family: 'violet',
    cost: 8,
    attack: 8,
    health: 8,
    type: 'creature',
    rarity: 'legendary',
    keyword: 'splash',
    effect: null,
    text: 'Splash. The sovereign of purple twilight.',
    art: 'moth'
  },

  // ==================== 6. PEARL (Moon Crabs, Calm Guardians, Shield/Heal/Drain) ====================
  {
    id: 'pearl-01',
    name: 'Moon Crab',
    family: 'pearl',
    cost: 1,
    attack: 1,
    health: 3,
    type: 'creature',
    rarity: 'common',
    keyword: 'guard',
    effect: null,
    text: 'Guard. Scuttles in silvery lunar tides.',
    art: 'crab'
  },
  {
    id: 'pearl-02',
    name: 'Pearlescent Pip',
    family: 'pearl',
    cost: 1,
    attack: 2,
    health: 1,
    type: 'creature',
    rarity: 'common',
    keyword: '',
    effect: null,
    text: 'Gleams with soft mother-of-pearl luster.',
    art: 'gem'
  },
  {
    id: 'pearl-03',
    name: 'Shellguard Pincer',
    family: 'pearl',
    cost: 2,
    attack: 2,
    health: 3,
    type: 'creature',
    rarity: 'common',
    keyword: 'shield',
    effect: null,
    text: 'Shield. Wards off greedy bargain hunters.',
    art: 'crab'
  },
  {
    id: 'pearl-04',
    name: 'Lustrous Nymph',
    family: 'pearl',
    cost: 2,
    attack: 1,
    health: 4,
    type: 'creature',
    rarity: 'common',
    keyword: '',
    effect: null,
    text: 'Soothes tired merchants with calm songs.',
    art: 'sprite'
  },
  {
    id: 'pearl-05',
    name: 'Mother-of-Pearl Warden',
    family: 'pearl',
    cost: 3,
    attack: 2,
    health: 5,
    type: 'creature',
    rarity: 'common',
    keyword: 'guard',
    effect: null,
    text: 'Guard. Stands firm at the grand bazaar gate.',
    art: 'crab'
  },
  {
    id: 'pearl-06',
    name: 'Lunar Crustacean',
    family: 'pearl',
    cost: 4,
    attack: 3,
    health: 5,
    type: 'creature',
    rarity: 'rare',
    keyword: 'shield',
    effect: null,
    text: 'Shield. Armored in unbreakable white pearl.',
    art: 'crab'
  },
  {
    id: 'pearl-07',
    name: 'Calm Sanctuary',
    family: 'pearl',
    cost: 5,
    attack: 4,
    health: 6,
    type: 'creature',
    rarity: 'rare',
    keyword: 'drain',
    effect: null,
    text: 'Drain. Restores peace to wounded allies.',
    art: 'vase'
  },
  {
    id: 'pearl-08',
    name: 'Pearl Sovereign',
    family: 'pearl',
    cost: 6,
    attack: 5,
    health: 7,
    type: 'creature',
    rarity: 'epic',
    keyword: 'guard',
    effect: null,
    text: 'Guard. Adorned with the largest sea pearl.',
    art: 'crown'
  },
  {
    id: 'pearl-09',
    name: 'Divine Grace',
    family: 'pearl',
    cost: 2,
    attack: 0,
    health: 0,
    type: 'spell',
    rarity: 'common',
    keyword: '',
    effect: { kind: 'heal', amount: 5 },
    text: 'Heal your hero for 5 health.',
    art: 'star'
  },
  {
    id: 'pearl-10',
    name: 'Pearl Altar',
    family: 'pearl',
    cost: 3,
    attack: 0,
    health: 6,
    type: 'relic',
    rarity: 'rare',
    keyword: '',
    effect: { kind: 'heal', amount: 2 },
    text: 'Each turn: Heal your hero for 2.',
    art: 'lamp'
  },
  {
    id: 'pearl-11',
    name: 'Nacreous Monarch',
    family: 'pearl',
    cost: 8,
    attack: 8,
    health: 9,
    type: 'creature',
    rarity: 'legendary',
    keyword: 'guard',
    effect: null,
    text: 'Guard. The pristine queen of the pearl depths.',
    art: 'crown'
  }
];

export const CARD_BY_ID = {};
for (let i = 0; i < CARDS.length; i++) {
  CARD_BY_ID[CARDS[i].id] = CARDS[i];
}

export const OPPONENTS = [
  {
    id: 'opp-1',
    name: 'Madame Ember',
    title: 'Keeper of the Ruby Stall',
    family: 'ruby',
    life: 22,
    power: 1,
    reward: ['ruby-01', 'ruby-03', 'ruby-09'],
    quote: 'My flames will burn your stall to ash!',
    art: 'fox'
  },
  {
    id: 'opp-2',
    name: 'Barnaby Tide',
    title: 'Master of the Blue Wharf',
    family: 'sapphire',
    life: 24,
    power: 2,
    reward: ['sapphire-01', 'sapphire-03', 'sapphire-09'],
    quote: 'The tide comes in, and losers wash away.',
    art: 'whale'
  },
  {
    id: 'opp-3',
    name: 'Grandpa Moss',
    title: 'Keeper of the Jade Hedge',
    family: 'emerald',
    life: 26,
    power: 3,
    reward: ['emerald-01', 'emerald-03', 'emerald-09'],
    quote: 'Roots grow deep where fools tread.',
    art: 'turtle'
  },
  {
    id: 'opp-4',
    name: 'Gilding Greta',
    title: 'Baroness of Bullion',
    family: 'amber',
    life: 28,
    power: 4,
    reward: ['amber-01', 'amber-03', 'amber-09'],
    quote: 'Every coin in this bazaar has my face on it.',
    art: 'coin'
  },
  {
    id: 'opp-5',
    name: 'Vesper Night',
    title: 'Duchess of Dusk Market',
    family: 'violet',
    life: 30,
    power: 5,
    reward: ['violet-01', 'violet-03', 'violet-09'],
    quote: 'Shadows conceal the true bargains.',
    art: 'moth'
  },
  {
    id: 'opp-6',
    name: 'Pearl Warden Nalu',
    title: 'Guardian of the Moon Gate',
    family: 'pearl',
    life: 32,
    power: 6,
    reward: ['pearl-01', 'pearl-03', 'pearl-09'],
    quote: 'My shield is pure as the moonlit sea.',
    art: 'crab'
  },
  {
    id: 'opp-7',
    name: 'Ignatius Sun',
    title: 'High Lord of Flames',
    family: 'ruby',
    life: 34,
    power: 7,
    reward: ['ruby-06', 'ruby-08', 'ruby-11'],
    quote: 'Feel the true wrath of the sunbird!',
    art: 'sunbird'
  },
  {
    id: 'opp-8',
    name: 'Abyssal Maris',
    title: 'Sovereign of the Deep Trench',
    family: 'sapphire',
    life: 36,
    power: 8,
    reward: ['sapphire-06', 'sapphire-08', 'sapphire-11'],
    quote: 'You sink into the fathomless blue.',
    art: 'whale'
  },
  {
    id: 'opp-9',
    name: 'Silvanus Green',
    title: 'Archdruid of the Great Grove',
    family: 'emerald',
    life: 38,
    power: 9,
    reward: ['emerald-06', 'emerald-08', 'emerald-11'],
    quote: 'The forest reclaims all debts.',
    art: 'stag'
  },
  {
    id: 'opp-10',
    name: 'King Midas Gold',
    title: 'Emperor of the Treasury',
    family: 'amber',
    life: 40,
    power: 10,
    reward: ['amber-06', 'amber-07', 'amber-11'],
    quote: 'Turn to solid gold and pay the toll!',
    art: 'golem'
  },
  {
    id: 'opp-11',
    name: 'Noxiana Void',
    title: 'Grand Vizier of Illusions',
    family: 'violet',
    life: 40,
    power: 11,
    reward: ['violet-06', 'violet-08', 'violet-11'],
    quote: 'Reality is just a suggestion here.',
    art: 'moth'
  },
  {
    id: 'opp-12',
    name: 'Grand Bazaar Grandmaster',
    title: 'Champion of the Grand Bazaar',
    family: 'pearl',
    life: 40,
    power: 11,
    reward: ['pearl-06', 'pearl-08', 'pearl-11'],
    quote: 'Welcome to the pinnacle of the championship!',
    art: 'crown'
  }
];

export function starterCollection() {
  const ids = [];
  for (let i = 0; i < CARDS.length; i++) {
    if (CARDS[i].rarity === 'common') {
      ids.push(CARDS[i].id);
    }
  }
  return ids;
}

export function buildPlayerDeck(collectionIds) {
  const available = [...collectionIds];
  available.sort((a, b) => {
    const ca = CARD_BY_ID[a] ? CARD_BY_ID[a].cost : 99;
    const cb = CARD_BY_ID[b] ? CARD_BY_ID[b].cost : 99;
    return ca - cb;
  });

  const deck = [];
  const counts = {};

  for (let i = 0; i < available.length; i++) {
    const id = available[i];
    if (!CARD_BY_ID[id]) continue;
    const currentCount = counts[id] || 0;
    if (currentCount < 2 && deck.length < 30) {
      deck.push(id);
      counts[id] = currentCount + 1;
    }
  }

  if (deck.length < 30) {
    const commons = CARDS.filter(c => c.rarity === 'common').map(c => c.id);
    let idx = 0;
    while (deck.length < 30 && commons.length > 0) {
      const cid = commons[idx % commons.length];
      const currentCount = counts[cid] || 0;
      if (currentCount < 2) {
        deck.push(cid);
        counts[cid] = currentCount + 1;
      }
      idx++;
      if (idx > 200) {
        deck.push(cid);
      }
    }
  }

  return deck.slice(0, 30);
}

export function buildOpponentDeck(opp) {
  const familyCards = CARDS.filter(c => c.family === opp.family);
  const otherCards = CARDS.filter(c => c.family !== opp.family);

  const deck = [];
  const counts = {};

  for (let i = 0; i < familyCards.length; i++) {
    const c = familyCards[i];
    if (opp.power < 3 && c.rarity === 'legendary') continue;
    
    deck.push(c.id);
    counts[c.id] = (counts[c.id] || 0) + 1;
    if (deck.length < 30) {
      deck.push(c.id);
      counts[c.id] = counts[c.id] + 1;
    }
  }

  let idx = 0;
  while (deck.length < 30) {
    const pool = opp.power >= 5 ? otherCards : familyCards;
    const c = pool[idx % pool.length];
    if (opp.power < 3 && c.rarity === 'legendary') {
      idx++;
      continue;
    }
    const cnt = counts[c.id] || 0;
    if (cnt < 2) {
      deck.push(c.id);
      counts[c.id] = cnt + 1;
    }
    idx++;
    if (idx > 500) {
      deck.push(familyCards[0].id);
    }
  }

  return deck.slice(0, 30);
}
