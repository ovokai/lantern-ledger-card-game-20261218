// render.js — draws Lantern Ledger into the DOM: title, table (both hands, life
// totals, oil, intent, ledger log), win and loss screens. Cards are pure CSS art.

import { SUITS, KIND_LABEL, cardById } from './cards.js';
import { MAX_LIFE } from './engine.js';

const $ = (sel) => document.querySelector(sel);

export function cardFaceHTML(card, { playable = false, index = -1, chainable = false } = {}) {
  const suit = SUITS[card.suit];
  return `
  <button class="card suit-${card.suit} ${playable ? 'playable' : 'unplayable'} ${chainable ? 'chainable' : ''}"
          data-index="${index}" style="--suit:${suit.color};--deep:${suit.deep}"
          aria-label="${card.name}, cost ${card.cost}, ${card.text}">
    <span class="card-top">
      <span class="cost" title="Lantern oil cost">${card.cost}</span>
      <span class="suit-glyph">${suit.glyph}</span>
      <span class="suit-name">${suit.name.toUpperCase()}</span>
    </span>
    <span class="card-art art-${card.suit}"><span class="art-glyph">${suit.glyph}</span></span>
    <span class="card-name">${card.name}</span>
    <span class="card-value"><b>${card.value}</b><small>${KIND_LABEL[card.kind]}</small></span>
    <span class="card-text">${card.text}</span>
    ${chainable ? '<span class="chain-tag">CHAIN +2</span>' : ''}
    ${index >= 0 ? `<span class="key-hint">${index + 1}</span>` : ''}
  </button>`;
}

function cardBackHTML(i) {
  return `<div class="card-back" style="--tilt:${(i - 2) * 4}deg" aria-hidden="true">
            <span class="back-lantern">✦</span><span class="back-ring"></span>
          </div>`;
}

function lifeBarHTML(label, side, accent) {
  const pct = Math.max(0, Math.round((side.life / MAX_LIFE) * 100));
  const shield = side.shield > 0 ? `<span class="shield-chip">⛨ ${side.shield}</span>` : '';
  return `
  <div class="fighter" style="--accent:${accent}">
    <div class="fighter-head"><span class="fighter-name">${label}</span>${shield}
      <span class="life-num">${side.life}<small>/${MAX_LIFE} LIFE</small></span></div>
    <div class="life-track"><div class="life-fill" style="width:${pct}%"></div></div>
    <div class="fighter-sub">Deck ${side.deck.length} · Discard ${side.discard.length} · Hand ${side.hand.length}</div>
  </div>`;
}

function oilHTML(side) {
  let pips = '';
  for (let i = 0; i < side.maxOil; i++)
    pips += `<span class="oil-pip ${i < side.oil ? 'full' : ''}">◆</span>`;
  return `<div class="oil"><span class="oil-label">LANTERN OIL</span>${pips}<b>${side.oil}/${side.maxOil}</b></div>`;
}

export function renderTable(state, onCard, onEndTurn) {
  const p = state.player, k = state.keeper;
  const yourTurn = state.phase === 'player';
  $('#screen').innerHTML = `
  <section class="table" id="table">
    <header class="topbar">
      <div class="brand">✦ LANTERN LEDGER</div>
      <div class="round-chip">ROUND ${state.round}</div>
      <div class="score-chip">SCORE <b>${state.score}</b></div>
      <div class="turn-chip ${yourTurn ? 'you' : 'foe'}">${yourTurn ? 'YOUR TURN' : 'KEEPER’S TURN'}</div>
    </header>

    <div class="side-row foe-row">
      ${lifeBarHTML('🕯 THE LANTERN KEEPER', k, '#ff7a3c')}
      <div class="intent intent-${state.intent?.kind || 'ward'}">
        <span class="intent-label">KEEPER INTENT</span>
        <b>${state.intent?.label || '—'}</b>
        <small>${state.intent?.hint || ''}</small>
      </div>
    </div>
    <div class="hand foe-hand" aria-label="Keeper hand, ${k.hand.length} cards face down">
      ${k.hand.map((_, i) => cardBackHTML(i)).join('')}
    </div>

    <div class="arena">
      <div class="arena-lantern">✦</div>
      <div class="last-played">
        ${state.lastPlayed ? `<span class="last-label">${state.lastPlayed.who === 'player' ? 'YOU PLAYED' : 'KEEPER PLAYED'}</span>
          <div class="mini-card suit-${cardById(state.lastPlayed.id).suit}" style="--suit:${SUITS[cardById(state.lastPlayed.id).suit].color}">
            <b>${SUITS[cardById(state.lastPlayed.id).suit].glyph} ${cardById(state.lastPlayed.id).name}</b>
            <span>${cardById(state.lastPlayed.id).value} ${KIND_LABEL[cardById(state.lastPlayed.id).kind]}</span>
          </div>` : '<span class="last-label">THE LEDGER AWAITS</span>'}
      </div>
      <div class="ledger">
        <div class="ledger-title">📜 LEDGER</div>
        ${state.log.map((line) => `<div class="ledger-line">${line}</div>`).join('')}
      </div>
    </div>

    <div class="side-row you-row">
      ${lifeBarHTML('✦ YOU, THE LAMPLIGHTER', p, '#ffd94d')}
      ${oilHTML(p)}
      <button id="end-turn" class="end-turn" ${yourTurn ? '' : 'disabled'}>END TURN ⏎</button>
    </div>
    <div class="hand you-hand" aria-label="Your hand">
      ${p.hand.map((id, i) => {
        const card = cardById(id);
        return cardFaceHTML(card, {
          index: i,
          playable: yourTurn && card.cost <= p.oil,
          chainable: yourTurn && state.chainSuit === card.suit && state.chainCount >= 1,
        });
      }).join('')}
    </div>
    <footer class="hintbar">Click a card or press <b>1–${p.hand.length}</b> to play · <b>Enter</b> end turn ·
      same suit twice in a turn = <b>CHAIN +2</b> · <b>M</b> mute · <b>R</b> restart</footer>
  </section>`;

  document.querySelectorAll('.you-hand .card').forEach((el) =>
    el.addEventListener('click', () => onCard(Number(el.dataset.index))));
  $('#end-turn')?.addEventListener('click', onEndTurn);
}

export function renderTitle(onStart) {
  const showcase = ['emberfall', 'tidalward', 'thorncrown', 'fallingstar'].map((id) => cardById(id));
  $('#screen').innerHTML = `
  <section class="title-screen">
    <div class="title-lantern">✦</div>
    <h1>LANTERN<br>LEDGER</h1>
    <p class="tagline">A duel of oil, suits and chains against the Lantern Keeper.<br>
       Spend lantern oil, chain one suit for <b>+2</b>, read the Keeper’s intent — and snuff its light first.</p>
    <div class="showcase">${showcase.map((c) => cardFaceHTML(c, { playable: true })).join('')}</div>
    <div class="suit-legend">
      ${Object.values(SUITS).map((s) => `<span class="legend-item" style="--suit:${s.color}">
        <b>${s.glyph} ${s.name}</b><small>${s.blurb}</small></span>`).join('')}
    </div>
    <button id="start-btn" class="big-btn">▶ &nbsp;LIGHT YOUR LANTERN</button>
    <p class="controls-line">Mouse or keys <b>1–7</b> play a card · <b>Enter</b> end turn · both duelists start at <b>30 LIFE</b></p>
  </section>`;
  $('#start-btn').addEventListener('click', onStart);
}

export function renderEnd(state, onRestart) {
  const won = state.phase === 'won';
  $('#screen').innerHTML = `
  <section class="end-screen ${won ? 'won' : 'lost'}">
    <div class="end-glyph">${won ? '✦' : '☾'}</div>
    <h1>${won ? 'THE LEDGER BALANCES' : 'YOUR LANTERN GUTTERS'}</h1>
    <p class="tagline">${won
      ? 'The Keeper’s light folds into your ledger. Every debt of flame is paid.'
      : 'Darkness keeps the page tonight. Relight, and chain your suits wiser.'}</p>
    <div class="end-stats">
      <div><b>${state.score}</b><small>FINAL SCORE</small></div>
      <div><b>${state.round}</b><small>ROUNDS</small></div>
      <div><b>${state.cardsPlayed}</b><small>CARDS PLAYED</small></div>
      <div><b>${state.player.life} – ${state.keeper.life}</b><small>LIFE YOU – KEEPER</small></div>
    </div>
    <button id="again-btn" class="big-btn">↻ &nbsp;PLAY AGAIN</button>
    <p class="controls-line">Press <b>R</b> or <b>Enter</b> for a fresh duel</p>
  </section>`;
  $('#again-btn').addEventListener('click', onRestart);
}

// Floating combat text + a shake on whoever got hit.
export function floatText(text, cls, nearTop) {
  const el = document.createElement('div');
  el.className = `float-text ${cls}`;
  el.textContent = text;
  el.style.top = nearTop ? '16%' : '62%';
  el.style.left = `${42 + Math.random() * 16}%`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1250);
}

export function shakeTable() {
  const t = $('#table');
  if (!t) return;
  t.classList.remove('shake');
  void t.offsetWidth;
  t.classList.add('shake');
}
