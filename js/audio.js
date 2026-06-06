/*
 * Áudio gerado por código (Web Audio API). Não usa arquivos de som, então
 * funciona offline sem baixar nada. Inclui efeitos fofos e uma musiquinha
 * suave de fundo, com volume baixo e amigável para crianças.
 */
(function () {
  let ctx = null;
  let master = null;
  let musicGain = null;
  let sfxGain = null;
  let musicTimer = null;
  let enabledSound = true;
  let enabledMusic = true;
  let unlocked = false;

  function ensure() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);

    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.5;
    sfxGain.connect(master);

    musicGain = ctx.createGain();
    musicGain.gain.value = 0.16;
    musicGain.connect(master);
  }

  // Toca uma nota simples com envelope suave.
  function note(freq, time, dur, type, gainNode, vol) {
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, time);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.exponentialRampToValueAtTime(vol || 0.3, time + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(g);
    g.connect(gainNode || sfxGain);
    osc.start(time);
    osc.stop(time + dur + 0.05);
  }

  // ---- Efeitos sonoros ----
  function sfx(name) {
    if (!ctx || !enabledSound) return;
    const t = ctx.currentTime;
    switch (name) {
      case 'jump':
        note(420, t, 0.16, 'square', sfxGain, 0.28);
        note(680, t + 0.06, 0.14, 'square', sfxGain, 0.22);
        break;
      case 'coin':
        note(988, t, 0.09, 'square', sfxGain, 0.3);
        note(1319, t + 0.08, 0.14, 'square', sfxGain, 0.3);
        break;
      case 'bop':
        note(300, t, 0.1, 'sawtooth', sfxGain, 0.25);
        note(180, t + 0.05, 0.12, 'sawtooth', sfxGain, 0.22);
        break;
      case 'hurt':
        note(330, t, 0.18, 'triangle', sfxGain, 0.3);
        note(220, t + 0.1, 0.22, 'triangle', sfxGain, 0.28);
        break;
      case 'button':
        note(660, t, 0.08, 'square', sfxGain, 0.25);
        break;
      case 'star': // estrela grande / objetivo
        [523, 659, 784, 1047].forEach((f, i) =>
          note(f, t + i * 0.09, 0.18, 'square', sfxGain, 0.28)
        );
        break;
      case 'win':
        [523, 659, 784, 1047, 1319].forEach((f, i) =>
          note(f, t + i * 0.12, 0.24, 'square', sfxGain, 0.3)
        );
        break;
      case 'unlock':
        [659, 880].forEach((f, i) =>
          note(f, t + i * 0.12, 0.2, 'triangle', sfxGain, 0.28)
        );
        break;
    }
  }

  // ---- Musiquinha de fundo (alegre e repetitiva) ----
  // Melodia simples em dó maior. Cada mundo recebe um andamento diferente.
  const MELODY = [
    523, 587, 659, 784, 659, 587, 523, 587,
    659, 784, 880, 784, 659, 587, 523, 0
  ];
  let melodyStep = 0;
  let stepDur = 0.32;

  function scheduleMusic() {
    if (!ctx || !enabledMusic) return;
    const t = ctx.currentTime + 0.02;
    const f = MELODY[melodyStep % MELODY.length];
    if (f > 0) {
      note(f, t, stepDur * 0.9, 'triangle', musicGain, 0.5);
      // Baixinho de acompanhamento uma oitava abaixo a cada 4 passos.
      if (melodyStep % 4 === 0) {
        note(f / 2, t, stepDur * 1.8, 'sine', musicGain, 0.45);
      }
    }
    melodyStep++;
  }

  function startMusic(tempo) {
    ensure();
    if (!ctx) return;
    stepDur = tempo || 0.32;
    stopMusic();
    if (!enabledMusic) return;
    musicTimer = setInterval(scheduleMusic, stepDur * 1000);
  }

  function stopMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  const Audio = {
    // Deve ser chamado a partir de um toque/clique do usuário.
    unlock() {
      ensure();
      if (ctx && ctx.state === 'suspended') ctx.resume();
      unlocked = true;
    },
    isUnlocked: () => unlocked,
    sfx,
    startMusic,
    stopMusic,
    setSound(on) {
      enabledSound = on;
    },
    setMusic(on) {
      enabledMusic = on;
      if (!on) stopMusic();
    },
    musicOn: () => enabledMusic
  };

  GAME.Audio = Audio;
})();
