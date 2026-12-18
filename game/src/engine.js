// engine.js — Lantern Ledger rules: turns, oil, shields, suit chains, the Keeper AI.
// Pure logic, no DOM: render.js draws whatever state this module produces.

import { buildDeck, cardById } from './cards.js';

export const MAX_LIFE = 30;
export const HAND_LIMIT = 7;

function shuffled(ids, rng) {
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeSide(rng) {
  return {
    life: MAX_LIFE, shield: 0, oil: 0, maxOil: 3,
    deck: shuffled(buildDeck(), rng), hand: [], discard: [], drainNext: 0,
  };
}

export function newGame(rng = Math.random) {
  const state = {
    phase: 'player', round: 1, score: 0, cardsPlayed: 0,
    player: makeSide(rng), keeper: makeSide(rng),
    chainSuit: null, chainCount: 0, log: [], lastPlayed: null, intent: null,
  };
  drawCards(state.player, 5);
  drawCards(state.keeper, 5);
  startTurn(state, 'player');
  state.intent = keeperIntent(state);
  log(state, 'Round 1 — your lantern is lit. Play cards, then End Turn.');
  return state;
}

export function log(state, text) {
  state.log.unshift(text);
  if (state.log.length > 6) state.log.pop();
}

export function drawCards(side, n) {
  let drawn = 0;
  for (let i = 0; i < n; i++) {
    if (side.deck.length === 0) { side.deck = shuffled(side.discard, Math.random); side.discard = []; }
    if (side.deck.length === 0 || side.hand.length >= HAND_LIMIT) break;
    side.hand.push(side.deck.pop());
    drawn++;
  }
  return drawn;
}

function startTurn(state, who) {
  const side = state[who];
  side.shield = 0; // shields guard for one enemy turn, then fade
  side.maxOil = Math.min(8, 2 + state.round);
  side.oil = Math.max(0, side.maxOil - side.drainNext);
  side.drainNext = 0;
  state.chainSuit = null;
  state.chainCount = 0;
}

// Damage eats shield first; returns life actually lost.
export function dealDamage(state, targetKey, amount) {
  const side = state[targetKey];
  const absorbed = Math.min(side.shield, amount);
  side.shield -= absorbed;
  const through = amount - absorbed;
  side.life = Math.max(0, side.life - through);
  return through;
}

// Play hand[index] for `who` ('player' | 'keeper'). Returns an event list for effects,
// or null if the card is not affordable. Suit chain: the 2nd+ card of the same suit in
// one turn gains +2 to its damage / shield / heal (the "ledger entry" combo).
export function playCard(state, who, index) {
  const me = state[who];
  const foeKey = who === 'player' ? 'keeper' : 'player';
  const id = me.hand[index];
  if (!id) return null;
  const card = cardById(id);
  if (card.cost > me.oil) return null;
  me.oil -= card.cost;
  me.hand.splice(index, 1);
  me.discard.push(id);
  state.cardsPlayed++;
  state.lastPlayed = { who, id };

  const chained = state.chainSuit === card.suit && state.chainCount >= 1;
  state.chainCount = state.chainSuit === card.suit ? state.chainCount + 1 : 1;
  state.chainSuit = card.suit;
  const bonus = chained ? 2 : 0;

  const events = [{ type: 'play', who, card, chained }];
  const fx = card.fx;
  if (fx.damage) {
    const dealt = dealDamage(state, foeKey, fx.damage + bonus);
    events.push({ type: 'damage', target: foeKey, amount: fx.damage + bonus, dealt });
    if (who === 'player') state.score += dealt * 10 + (chained ? 15 : 0);
  }
  if (fx.shield) { me.shield += fx.shield + bonus; events.push({ type: 'shield', target: who, amount: fx.shield + bonus }); }
  if (fx.heal) {
    const healed = Math.min(MAX_LIFE - me.life, fx.heal + bonus);
    me.life += healed;
    events.push({ type: 'heal', target: who, amount: healed });
  }
  if (fx.draw) events.push({ type: 'draw', target: who, amount: drawCards(me, fx.draw) });
  if (fx.oil) { me.oil += fx.oil; events.push({ type: 'oil', target: who, amount: fx.oil }); }
  if (fx.drain) { state[foeKey].drainNext += fx.drain; events.push({ type: 'drain', target: foeKey, amount: fx.drain }); }

  const whoName = who === 'player' ? 'You play' : 'Keeper plays';
  log(state, `${whoName} ${card.name}${chained ? ' (chain +2!)' : ''}.`);
  if (state.keeper.life <= 0) state.phase = 'won';
  if (state.player.life <= 0) state.phase = 'lost';
  if (state.phase === 'won') state.score += 500 + state.player.life * 20;
  return events;
}

// The Keeper telegraphs its plan so the player can counter it (shield a strike,
// race a mend, spend fast before a ward). Read from its actual hand.
export function keeperIntent(state) {
  const k = state.keeper;
  const affordable = k.hand.map(cardById).filter((c) => c.cost <= Math.min(8, 3 + state.round));
  const dmg = affordable.reduce((s, c) => s + (c.fx.damage || 0), 0);
  const heal = affordable.reduce((s, c) => s + (c.fx.heal || 0), 0);
  if (dmg >= state.player.life + state.player.shield && dmg > 0)
    return { kind: 'lethal', label: '⚔ LETHAL STRIKE', hint: 'Shield up or finish it now!' };
  if (k.life <= 12 && heal >= 6)
    return { kind: 'mend', label: '✚ MENDING', hint: 'It will heal — burst it down.' };
  if (dmg >= 9) return { kind: 'strike', label: '⚔ HEAVY STRIKE', hint: 'Expect big damage — shield!' };
  if (dmg >= 4) return { kind: 'strike', label: '⚔ STRIKE', hint: 'Some damage is coming.' };
  return { kind: 'ward', label: '⛨ WARDING', hint: 'It will shield and draw — strike now.' };
}

export function endPlayerTurn(state) {
  if (state.phase !== 'player') return;
  state.phase = 'keeper';
  startTurn(state, 'keeper');
  drawCards(state.keeper, 1);
  log(state, 'The Keeper stirs…');
}

// One AI decision per call so render.js can animate the Keeper card by card.
// Heuristic: lethal first, heal when hurt, then best damage per oil, then guard/draw.
export function keeperStep(state) {
  if (state.phase !== 'keeper') return null;
  const k = state.keeper;
  const options = k.hand
    .map((id, index) => ({ card: cardById(id), index }))
    .filter((o) => o.card.cost <= k.oil);
  if (options.length === 0) return finishKeeperTurn(state);

  const scoreOf = ({ card }) => {
    const fx = card.fx;
    let s = (fx.damage || 0) * 3 + (fx.shield || 0) * 1.6 + (fx.draw || 0) * 5 + (fx.oil || 0) * 4;
    if (fx.heal) s += (k.life <= 14 ? fx.heal * 3.2 : fx.heal * 0.7);
    if (fx.damage && fx.damage >= state.player.life + state.player.shield) s += 1000; // lethal
    if (state.chainSuit === card.suit) s += 6; // chase the chain bonus
    return s / (card.cost + 0.6);
  };
  options.sort((a, b) => scoreOf(b) - scoreOf(a));
  const best = options[0];
  if (scoreOf(best) < 1.2 && k.hand.length <= 5) return finishKeeperTurn(state);
  return playCard(state, 'keeper', best.index);
}

function finishKeeperTurn(state) {
  if (state.phase === 'keeper') {
    state.round++;
    state.phase = 'player';
    startTurn(state, 'player');
    drawCards(state.player, 1);
    state.intent = keeperIntent(state);
    log(state, `Round ${state.round} — your move. Oil refilled to ${state.player.oil}.`);
  }
  return { type: 'turn-end' };
}

// A fixed, representative mid-game state for screenshots (#table / #win / #loss):
// real engine state, just dealt from a known position instead of a fresh shuffle.
export function demoState(phase) {
  const rng = mulberry(20261218);
  const state = newGame(rng);
  state.round = 4;
  state.score = 1240;
  state.cardsPlayed = 11;
  state.player.life = 24; state.player.shield = 6;
  state.player.maxOil = 6; state.player.oil = 4;
  state.player.hand = ['cinder', 'mistveil', 'thorncrown', 'lanternoil', 'wishlight'];
  state.keeper.life = 18; state.keeper.shield = 4;
  state.keeper.maxOil = 6; state.keeper.oil = 6;
  state.keeper.hand = ['wildfire', 'briar', 'surge', 'firstlight'];
  state.chainSuit = 'ember'; state.chainCount = 1;
  state.lastPlayed = { who: 'player', id: 'spark' };
  state.intent = keeperIntent(state);
  state.log = [
    'You play Spark. Keeper shield holds 4.',
    'Keeper plays Bramble Wall.',
    'Round 4 — chain an Ember for +2!',
  ];
  if (phase === 'won') {
    state.phase = 'won'; state.keeper.life = 0; state.player.life = 21;
    state.score = 2160; state.lastPlayed = { who: 'player', id: 'emberfall' };
  }
  if (phase === 'lost') {
    state.phase = 'lost'; state.player.life = 0; state.keeper.life = 9;
    state.score = 980; state.lastPlayed = { who: 'keeper', id: 'wildfire' };
  }
  return state;
}

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
