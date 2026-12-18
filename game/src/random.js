export function hashSeed(str) {
  let hash = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    hash = Math.imul(hash ^ str.charCodeAt(i), 3432918353);
    hash = (hash << 13) | (hash >>> 19);
  }
  hash = Math.imul(hash ^ (hash >>> 16), 2246822507);
  hash = Math.imul(hash ^ (hash >>> 13), 3266489909);
  return (hash ^ (hash >>> 16)) >>> 0;
}

export function createRandom(seedInput) {
  let initialSeed = 123456789;
  if (typeof seedInput === 'number') {
    initialSeed = seedInput >>> 0;
  } else if (typeof seedInput === 'string') {
    initialSeed = hashSeed(seedInput);
  }

  let t = initialSeed;
  let counter = 0;

  function next() {
    counter++;
    t += 0x6D2B79F5;
    let z = t;
    z = Math.imul(z ^ (z >>> 15), z | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  }

  function int(a, b) {
    const min = Math.ceil(a);
    const max = Math.floor(b);
    return Math.floor(next() * (max - min + 1)) + min;
  }

  function range(a, b) {
    return a + next() * (b - a);
  }

  function pick(arr) {
    if (!arr || arr.length === 0) return undefined;
    return arr[Math.floor(next() * arr.length)];
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      const temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  }

  function chance(p) {
    return next() < p;
  }

  return {
    get seed() {
      return initialSeed;
    },
    get counter() {
      return counter;
    },
    next,
    int,
    range,
    pick,
    shuffle,
    chance
  };
}
