/*
 * Teste de fumaça (smoke test) que roda o motor inteiro no Node, com um
 * canvas e um DOM falsos. Ele navega pelas telas (título → história → mapa →
 * jogar → fim de fase) e roda centenas de quadros de jogo para garantir que
 * nenhum caminho de renderização ou de lógica estoura uma exceção.
 *
 * Não desenha de verdade — só verifica que o código executa sem erros.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

// ---- Canvas 2D falso: todo método é no-op; getters/setters guardam valores.
function fakeCtx() {
  const grad = { addColorStop() {} };
  const target = { canvas: { width: 960, height: 540 } };
  return new Proxy(target, {
    get(t, prop) {
      if (prop === 'measureText') return () => ({ width: 50 });
      if (prop === 'createLinearGradient' || prop === 'createRadialGradient')
        return () => grad;
      if (prop in t) return t[prop];
      return () => {}; // qualquer método de desenho
    },
    set(t, prop, val) {
      t[prop] = val;
      return true;
    }
  });
}

// ---- Coletor de listeners.
function listenerHub() {
  const map = {};
  return {
    addEventListener(type, cb) {
      (map[type] = map[type] || []).push(cb);
    },
    removeEventListener() {},
    fire(type, ev) {
      (map[type] || []).forEach((cb) => cb(ev || {}));
    },
    _map: map
  };
}

const canvasHub = listenerHub();
const canvas = Object.assign(canvasHub, {
  getContext: () => fakeCtx(),
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 }),
  style: {},
  width: 960,
  height: 540
});

const documentHub = listenerHub();
const sandbox = {
  Math,
  JSON,
  console,
  Date,
  devicePixelRatio: 1,
  innerWidth: 960,
  innerHeight: 540,
  localStorage: (() => {
    const s = {};
    return {
      getItem: (k) => (k in s ? s[k] : null),
      setItem: (k, v) => (s[k] = String(v)),
      removeItem: (k) => delete s[k]
    };
  })()
};
// O próprio `window` (= sandbox) também recebe/dispara eventos.
Object.assign(sandbox, listenerHub());
sandbox.window = sandbox;
sandbox.document = Object.assign(documentHub, {
  getElementById: () => canvas,
  hidden: false
});
let rafCb = null;
sandbox.requestAnimationFrame = (cb) => {
  rafCb = cb;
  return 1;
};

vm.createContext(sandbox);
for (const f of [
  'js/config.js',
  'js/storage.js',
  'js/audio.js',
  'js/levels.js',
  'js/game.js'
]) {
  const code = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  vm.runInContext(code, sandbox, { filename: f });
}

let failed = false;
function guard(label, fn) {
  try {
    fn();
  } catch (e) {
    console.error('  ✗ ' + label + ': ' + e.stack);
    failed = true;
  }
}

// Inicia o jogo (game.js registra init no evento load).
guard('init', () => sandbox.window.fire('load'));

let now = 0;
function step(ms) {
  now += ms || 16;
  const cb = rafCb;
  rafCb = null;
  if (cb) cb(now);
}
function assertScreen(expected, when) {
  const got = sandbox.window.GAME.Game._screen();
  if (got !== expected) {
    console.error(
      '  ✗ tela errada ' + when + ': esperava "' + expected + '", veio "' + got + '"'
    );
    failed = true;
  }
}
function tap(x, y) {
  canvas.fire('pointerdown', { clientX: x, clientY: y, preventDefault() {} });
}
function release() {
  sandbox.window.fire('pointerup', {});
}

// view.w = innerWidth/scale = 960/1 = 960; centro horizontal = 480.
guard('render título', () => step(16));
guard('tocar Jogar', () => tap(480, 410)); // botão Jogar
guard('render história intro', () => step(16));
guard('tocar Vamos (intro)', () => tap(480, 465)); // botão da história
guard('render mapa', () => step(16));
assertScreen('worldmap', 'após intro');
guard('escolher fase 1', () => tap(160, 192)); // primeira fase do mundo 1
guard('render história mundo', () => step(16));
guard('tocar Vamos (mundo)', () => tap(480, 465));
assertScreen('play', 'ao iniciar a fase');

// Roda a fase: a cada quadro tocamos a tela para a Lumi pular sem parar,
// o que faz ela atravessar a fase inteira e chegar no objetivo.
guard('jogar a fase', () => {
  for (let i = 0; i < 900; i++) {
    tap(480, 300);
    step(33); // ~30fps
    release();
  }
});

guard('render fim de fase / etc', () => {
  for (let i = 0; i < 5; i++) step(33);
});
assertScreen('complete', 'após atravessar a fase pulando');

// Tenta avançar para a próxima fase a partir da tela de conclusão.
guard('tocar Próxima', () => tap(360, 373));
guard('rodar próxima fase', () => {
  for (let i = 0; i < 200; i++) {
    tap(480, 300);
    step(33);
    release();
  }
});

// Pausa e retoma.
guard('pausar (botão no canto)', () => tap(960 - 39, 39));
guard('render pausa', () => step(16));

if (failed) {
  console.error('\nSMOKE TEST FALHOU');
  process.exit(1);
}
console.log('Smoke test OK ✅ — motor roda todas as telas sem erros.');
