/*
 * Salvamento de progresso. Usa localStorage (funciona 100% offline e fica
 * salvo no aparelho). Guarda fases desbloqueadas, melhores estrelas por fase
 * e as preferências de som.
 */
(function () {
  const KEY = 'aventura-da-lumi:v1';

  function defaultData() {
    return {
      version: 1,
      // Mapa "w1l1" -> true para fases liberadas. A primeira já vem aberta.
      unlocked: { w1l1: true },
      // Mapa "w1l1" -> melhor número de estrelas (0..3)
      best: {},
      seenIntro: false,
      seenEnding: false,
      settings: { sound: true, music: true }
    };
  }

  let data = defaultData();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        // Mescla com os padrões para tolerar versões antigas.
        data = Object.assign(defaultData(), parsed);
        data.unlocked = Object.assign({ w1l1: true }, parsed.unlocked || {});
        data.best = parsed.best || {};
        data.settings = Object.assign(
          { sound: true, music: true },
          parsed.settings || {}
        );
      }
    } catch (e) {
      // Se algo der errado, começamos do zero sem quebrar o jogo.
      data = defaultData();
    }
    return data;
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {
      /* Sem espaço/permissão: o jogo continua, só não salva. */
    }
  }

  const Storage = {
    load,
    save,
    get: () => data,

    levelKey: (worldIndex, levelIndex) =>
      'w' + (worldIndex + 1) + 'l' + (levelIndex + 1),

    isUnlocked(worldIndex, levelIndex) {
      return !!data.unlocked[this.levelKey(worldIndex, levelIndex)];
    },

    bestStars(worldIndex, levelIndex) {
      return data.best[this.levelKey(worldIndex, levelIndex)] || 0;
    },

    // Registra a conclusão de uma fase, guarda o recorde de estrelas e
    // desbloqueia a próxima fase (ou o próximo mundo).
    completeLevel(worldIndex, levelIndex, stars) {
      const key = this.levelKey(worldIndex, levelIndex);
      data.best[key] = Math.max(data.best[key] || 0, stars);

      const world = GAME.WORLDS[worldIndex];
      if (levelIndex + 1 < world.levels) {
        data.unlocked[this.levelKey(worldIndex, levelIndex + 1)] = true;
      } else if (worldIndex + 1 < GAME.WORLDS.length) {
        data.unlocked[this.levelKey(worldIndex + 1, 0)] = true;
      }
      save();
    },

    totalStars() {
      return Object.values(data.best).reduce((a, b) => a + b, 0);
    },

    maxStars() {
      return GAME.WORLDS.reduce((a, w) => a + w.levels * 3, 0);
    },

    allComplete() {
      const last = GAME.WORLDS.length - 1;
      const lastLevel = GAME.WORLDS[last].levels - 1;
      return (data.best[this.levelKey(last, lastLevel)] || 0) > 0;
    },

    setSetting(name, value) {
      data.settings[name] = value;
      save();
    },

    markIntroSeen() {
      data.seenIntro = true;
      save();
    },

    markEndingSeen() {
      data.seenEnding = true;
      save();
    },

    reset() {
      data = defaultData();
      save();
    }
  };

  GAME.Storage = Storage;
})();
