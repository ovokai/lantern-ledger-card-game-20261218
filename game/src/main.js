// main.js — wiring: screens, mouse + keyboard input, Keeper turn animation,
// and the #title / #table / #win / #loss hash states used for screenshots.

import { newGame, playCard, endPlayerTurn, keeperStep, demoState } from './engine.js';
import { renderTable, renderTitle, renderEnd, floatText, shakeTable } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

let state = null;
let busy = false; // true while the Keeper is animating its turn

function showTable() {
  renderTable(state, onPlayerCard, onEndTurn);
  if (state.phase === 'won' || state.phase === 'lost') {
    setTimeout(() => { renderEnd(state, startGame); (state.phase === 'won' ? sfx.win : sfx.lose)(); }, 900);
  }
}

function applyEvents(events) {
  if (!events) return;
  for (const ev of events) {
    if (ev.type === 'play') { sfx.play(); if (ev.chained) { sfx.chain(); floatText('CHAIN +2!', 'float-chain', ev.who === 'keeper'); } }
    if (ev.type === 'damage' && ev.amount > 0) {
      sfx.hit(); shakeTable();
      floatText(`-${ev.amount}`, 'float-damage', ev.target === 'keeper');
    }
    if (ev.type === 'shield') { sfx.shield(); floatText(`⛨ +${ev.amount}`, 'float-shield', ev.target === 'keeper'); }
    if (ev.type === 'heal' && ev.amount > 0) { sfx.heal(); floatText(`+${ev.amount} ♥`, 'float-heal', ev.target === 'keeper'); }
    if (ev.type === 'draw') sfx.draw();
    if (ev.type === 'oil') sfx.oil();
  }
}

function onPlayerCard(index) {
  if (busy || !state || state.phase !== 'player') return;
  const events = playCard(state, 'player', index);
  if (!events) { sfx.deny(); return; }
  applyEvents(events);
  showTable();
}

function onEndTurn() {
  if (busy || !state || state.phase !== 'player') return;
  busy = true;
  endPlayerTurn(state);
  showTable();
  const step = () => {
    if (state.phase === 'won' || state.phase === 'lost') { busy = false; showTable(); return; }
    const events = keeperStep(state);
    if (events && events.type !== 'turn-end') {
      applyEvents(events);
      showTable();
      setTimeout(step, 850);
    } else {
      busy = false;
      sfx.deal();
      showTable();
    }
  };
  setTimeout(step, 650);
}

function startGame() {
  busy = false;
  state = newGame();
  sfx.deal();
  showTable();
}

function route() {
  const hash = location.hash.replace('#', '');
  if (hash === 'table') { state = demoState('player'); renderTable(state, onPlayerCard, onEndTurn); }
  else if (hash === 'win') { state = demoState('won'); renderEnd(state, startGame); }
  else if (hash === 'loss') { state = demoState('lost'); renderEnd(state, startGame); }
  else if (hash === 'title' || hash === '') renderTitle(startGame);
  else renderTitle(startGame);
}

document.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (key === 'm') { setMuted(!isMuted()); return; }
  if (!state || document.querySelector('.title-screen')) {
    if (key === 'enter' || key === ' ') { e.preventDefault(); startGame(); }
    return;
  }
  if (state.phase === 'won' || state.phase === 'lost') {
    if (key === 'r' || key === 'enter') startGame();
    return;
  }
  if (key === 'r') { startGame(); return; }
  if (key === 'enter' || key === 'e') { onEndTurn(); return; }
  const n = Number(key);
  if (n >= 1 && n <= 7) onPlayerCard(n - 1);
});

window.addEventListener('hashchange', route);
route();
