// cards.js — the Lantern Ledger card pool: four suits told apart by colour AND shape.
// Ember (triangle, fire damage), Tide (circle, shields and draw),
// Thorn (diamond, damage plus guard), Star (star, oil and healing).

export const SUITS = {
  ember: { name: 'Ember', glyph: '▲', color: '#ff7a3c', deep: '#7a2b12', blurb: 'Fire damage. Chain Embers for +2.' },
  tide:  { name: 'Tide',  glyph: '●', color: '#39b6e8', deep: '#124a6b', blurb: 'Shields and extra cards.' },
  thorn: { name: 'Thorn', glyph: '◆', color: '#5fce6e', deep: '#1d5c2a', blurb: 'Strike while you guard.' },
  star:  { name: 'Star',  glyph: '★', color: '#ffd94d', deep: '#7a5c10', blurb: 'Lantern oil and mending light.' },
};

// kind drives the big readable number on the card face; fx is what the engine applies.
export const CARD_POOL = [
  { id: 'spark',      suit: 'ember', name: 'Spark',        cost: 1, kind: 'damage', value: 4,  fx: { damage: 4 },            text: 'Deal 4 damage.' },
  { id: 'cinder',     suit: 'ember', name: 'Cinder Lance', cost: 2, kind: 'damage', value: 7,  fx: { damage: 7 },            text: 'Deal 7 damage.' },
  { id: 'wildfire',   suit: 'ember', name: 'Wildfire',     cost: 3, kind: 'damage', value: 11, fx: { damage: 11 },           text: 'Deal 11 damage.' },
  { id: 'emberfall',  suit: 'ember', name: 'Emberfall',    cost: 4, kind: 'damage', value: 15, fx: { damage: 15 },           text: 'Deal 15 damage.' },
  { id: 'kindling',   suit: 'ember', name: 'Kindling',     cost: 0, kind: 'damage', value: 2,  fx: { damage: 2, oil: 1 },    text: 'Deal 2 damage. Gain 1 oil.' },
  { id: 'mistveil',   suit: 'tide',  name: 'Mist Veil',    cost: 1, kind: 'shield', value: 6,  fx: { shield: 6 },            text: 'Gain 6 shield.' },
  { id: 'tidalward',  suit: 'tide',  name: 'Tidal Ward',   cost: 2, kind: 'shield', value: 10, fx: { shield: 10, heal: 2 },  text: 'Gain 10 shield. Heal 2.' },
  { id: 'surge',      suit: 'tide',  name: 'Surge',        cost: 1, kind: 'draw',   value: 2,  fx: { draw: 2 },              text: 'Draw 2 cards.' },
  { id: 'undertow',   suit: 'tide',  name: 'Undertow',     cost: 2, kind: 'damage', value: 5,  fx: { damage: 5, draw: 1 },   text: 'Deal 5 damage. Draw 1.' },
  { id: 'deepcurrent',suit: 'tide',  name: 'Deep Current', cost: 3, kind: 'shield', value: 8,  fx: { shield: 8, draw: 2 },   text: 'Gain 8 shield. Draw 2.' },
  { id: 'briar',      suit: 'thorn', name: 'Briar',        cost: 1, kind: 'damage', value: 3,  fx: { damage: 3, shield: 3 }, text: 'Deal 3 damage. Gain 3 shield.' },
  { id: 'rootbind',   suit: 'thorn', name: 'Rootbind',     cost: 2, kind: 'damage', value: 5,  fx: { damage: 5, drain: 1 },  text: 'Deal 5 damage. Keeper loses 1 oil next turn.' },
  { id: 'thorncrown', suit: 'thorn', name: 'Thorn Crown',  cost: 3, kind: 'damage', value: 8,  fx: { damage: 8, shield: 6 }, text: 'Deal 8 damage. Gain 6 shield.' },
  { id: 'bramblewall',suit: 'thorn', name: 'Bramble Wall', cost: 2, kind: 'shield', value: 9,  fx: { shield: 9, damage: 2 }, text: 'Gain 9 shield. Deal 2 damage.' },
  { id: 'lanternoil', suit: 'star',  name: 'Lantern Oil',  cost: 0, kind: 'oil',    value: 2,  fx: { oil: 2 },               text: 'Gain 2 oil this turn.' },
  { id: 'wishlight',  suit: 'star',  name: 'Wishlight',    cost: 2, kind: 'heal',   value: 8,  fx: { heal: 8 },              text: 'Heal 8 life.' },
  { id: 'constell',   suit: 'star',  name: 'Constellation',cost: 3, kind: 'damage', value: 6,  fx: { damage: 6, draw: 2 },   text: 'Deal 6 damage. Draw 2.' },
  { id: 'dawnchorus', suit: 'star',  name: 'Dawn Chorus',  cost: 3, kind: 'heal',   value: 6,  fx: { heal: 6, shield: 6 },   text: 'Heal 6 life. Gain 6 shield.' },
  { id: 'fallingstar',suit: 'star',  name: 'Falling Star', cost: 4, kind: 'damage', value: 12, fx: { damage: 12, heal: 4 },  text: 'Deal 12 damage. Heal 4.' },
  { id: 'firstlight', suit: 'star',  name: 'First Light',  cost: 1, kind: 'heal',   value: 4,  fx: { heal: 4, draw: 1 },     text: 'Heal 4 life. Draw 1.' },
];

const BY_ID = new Map(CARD_POOL.map((c) => [c.id, c]));
export function cardById(id) { return BY_ID.get(id); }

// A 30-card deck: two copies of the commons, one of the heavy finishers.
export function buildDeck() {
  const heavy = new Set(['emberfall', 'fallingstar', 'wildfire']);
  const deck = [];
  for (const card of CARD_POOL) {
    deck.push(card.id);
    if (!heavy.has(card.id)) deck.push(card.id);
  }
  return deck; // 37 cards, shuffled by the engine
}

export const KIND_LABEL = {
  damage: 'DAMAGE', shield: 'SHIELD', heal: 'HEAL', draw: 'DRAW', oil: 'OIL',
};
