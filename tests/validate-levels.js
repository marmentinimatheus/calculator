/*
 * Teste de sanidade do gerador de fases (roda no Node, sem navegador).
 * Carrega config/storage/levels num "window" falso e valida que toda fase é
 * jogável: vãos dentro do alcance do pulo, corrida antes de cada buraco,
 * plataformas alcançáveis, objetivo em chão sólido e geração determinística.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

// Ambiente falso de navegador.
const store = {};
const sandbox = {
  localStorage: {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => (store[k] = String(v)),
    removeItem: (k) => delete store[k]
  },
  Math,
  JSON,
  console
};
// No navegador, `window` é o objeto global; replicamos isso para que
// `window.GAME = ...` exponha `GAME` como global, igual aos scripts do jogo.
sandbox.window = sandbox;
vm.createContext(sandbox);

for (const f of ['js/config.js', 'js/storage.js', 'js/levels.js']) {
  const code = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  vm.runInContext(code, sandbox, { filename: f });
}

const GAME = sandbox.window.GAME;
const C = GAME.CONFIG;

// Alcance horizontal máximo do pulo (física do jogo) na fase mais rápida.
function maxJumpReach(speed) {
  const airtime = (2 * C.JUMP_V) / C.GRAVITY;
  return speed * airtime;
}
const maxJumpHeight = (C.JUMP_V * C.JUMP_V) / (2 * C.GRAVITY);

let failures = 0;
function check(cond, msg) {
  if (!cond) {
    console.error('  ✗ ' + msg);
    failures++;
  }
}

function segmentContaining(level, x) {
  return level.segments.find((s) => x >= s.x0 && x <= s.x1);
}

let count = 0;
for (let w = 0; w < GAME.WORLDS.length; w++) {
  for (let l = 0; l < GAME.WORLDS[w].levels; l++) {
    count++;
    const lv = GAME.Levels.buildLevel(w, l);
    const label = lv.id;
    const reach = maxJumpReach(lv.speed);

    // Determinismo.
    const again = GAME.Levels.buildLevel(w, l);
    check(
      JSON.stringify(lv) === JSON.stringify(again),
      label + ': geração não é determinística'
    );

    // Segmentos ordenados e vãos puláveis com corrida antes.
    const segs = lv.segments.slice().sort((a, b) => a.x0 - b.x0);
    for (let i = 0; i < segs.length - 1; i++) {
      const gap = segs[i + 1].x0 - segs[i].x1;
      if (gap > 1) {
        check(
          gap <= reach * 0.9,
          label + ': buraco de ' + Math.round(gap) + 'px maior que o alcance (' + Math.round(reach) + 'px)'
        );
        const runUp = segs[i].x1 - segs[i].x0;
        check(
          runUp >= 150,
          label + ': pouca corrida (' + Math.round(runUp) + 'px) antes do buraco'
        );
      }
    }

    // Plataformas alcançáveis a partir do chão.
    for (const p of lv.platforms) {
      const height = C.GROUND_Y - p.y;
      check(
        height <= maxJumpHeight + 4,
        label + ': plataforma alta demais (' + Math.round(height) + ' > ' + Math.round(maxJumpHeight) + ')'
      );
      check(p.w >= 60, label + ': plataforma estreita demais');
    }

    // Objetivo em chão sólido.
    check(
      !!segmentContaining(lv, lv.goalX),
      label + ': objetivo não está sobre chão sólido'
    );

    // Início seguro e plano.
    check(!!segmentContaining(lv, 120), label + ': início sem chão');

    // Inimigos sobre um único segmento de chão (longe de buracos).
    for (const en of lv.enemies) {
      const sa = segmentContaining(lv, en.x0);
      const sb = segmentContaining(lv, en.x1);
      check(sa && sb && sa === sb, label + ': inimigo sobre um buraco');
    }

    // Há estrelinhas para coletar.
    check(lv.totalCoins > 0, label + ': fase sem estrelinhas');
    for (const co of lv.coins) {
      check(co.x >= 0 && co.x <= lv.length, label + ': estrelinha fora da fase');
    }

    console.log(
      'fase ' + label + ': ' + lv.segments.length + ' trechos, ' +
        lv.coins.length + ' estrelinhas, ' + lv.enemies.length + ' inimigos, ' +
        lv.platforms.length + ' plataformas  (alcance pulo ' + Math.round(reach) + 'px)'
    );
  }
}

console.log('\nFases validadas: ' + count);
if (failures > 0) {
  console.error('FALHAS: ' + failures);
  process.exit(1);
}
console.log('Tudo certo! ✅');
