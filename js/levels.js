/*
 * Gerador de fases determinístico.
 *
 * Em vez de desenhar cada fase à mão, geramos a geometria a partir de uma
 * "semente" fixa por fase. Isso mantém o código enxuto E garante que toda
 * fase seja sempre vencível: os vãos nunca passam do alcance do pulo, sempre
 * há corrida de aproximação antes de um buraco, e os inimigos ficam longe das
 * bordas. Como a semente é fixa, a mesma fase é idêntica toda vez.
 */
(function () {
  const C = GAME.CONFIG;

  // Gerador de números pseudoaleatório simples (mulberry32) — determinístico.
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Dificuldade por índice global de fase (0..8). Suave e crescente, mas
  // sempre gentil — é para crianças de 4 anos.
  function difficulty(globalIndex) {
    return {
      speed: 270 + globalIndex * 12, // velocidade da corrida automática
      gaps: 1 + Math.floor(globalIndex / 2), // quantidade de buracos
      enemies: Math.floor(globalIndex / 1.5), // quantidade de inimigos
      platforms: 2 + Math.floor(globalIndex / 2)
    };
  }

  function buildLevel(worldIndex, levelIndex) {
    const world = GAME.WORLDS[worldIndex];
    const globalIndex = worldIndex * 3 + levelIndex;
    const diff = difficulty(globalIndex);
    const rand = rng((worldIndex + 1) * 1000 + (levelIndex + 1) * 7 + 13);

    const GY = C.GROUND_Y;
    const segments = [];
    const platforms = [];
    const coins = [];
    const enemies = [];

    // Área inicial segura e plana para a criança se situar.
    let x = 0;
    const startFlat = 760;
    let segStart = 0;

    // Estrelinhas de boas-vindas no começo.
    coinRow(coins, 360, GY - 70, 4, 56);

    x = startFlat;

    const targetLength = 3400 + globalIndex * 260;
    let gapsLeft = diff.gaps;
    let enemiesLeft = diff.enemies;
    let platformsLeft = diff.platforms;

    while (x < targetLength) {
      // Decide se abre um buraco aqui (com corrida de aproximação garantida).
      const runUp = x - segStart;
      const canGap = gapsLeft > 0 && runUp > 320 && x < targetLength - 700;

      if (canGap && rand() < 0.55) {
        // Fecha o segmento de chão antes do buraco.
        segments.push({ x0: segStart, x1: x });

        // Buraco pequeno e pulável (alcance seguro ~200px; usamos 110..165).
        const gap = 110 + Math.floor(rand() * 55);

        // Estrelinhas em arco por cima do buraco, recompensando o pulo.
        coinArc(coins, x + gap / 2, GY - 96, 5, gap);

        // Às vezes uma plataforma no meio do caminho do pulo (opcional).
        if (platformsLeft > 0 && rand() < 0.4) {
          platforms.push({ x: x + gap / 2 - 50, y: GY - 132, w: 100 });
          platformsLeft--;
        }

        x += gap;
        segStart = x;
        gapsLeft--;
        // Garante chão plano logo após o buraco para o pouso.
        x += 280;
        continue;
      }

      // Trecho plano: às vezes coloca recompensa ou inimigo.
      const chunk = 180 + Math.floor(rand() * 140);

      // Plataforma flutuante com estrelinhas (sempre alcançável do chão).
      if (platformsLeft > 0 && runUp > 260 && rand() < 0.3) {
        const pw = 120 + Math.floor(rand() * 80);
        const py = GY - (110 + Math.floor(rand() * 30));
        platforms.push({ x: x, y: py, w: pw });
        coinRow(coins, x + 24, py - 44, Math.max(2, Math.floor(pw / 50)), 50);
        platformsLeft--;
      } else if (rand() < 0.5) {
        // Fileira de estrelinhas no chão.
        coinRow(coins, x + 20, GY - 64, 3, 52);
      }

      // Inimigo num trecho plano largo, longe das bordas dos buracos.
      if (enemiesLeft > 0 && runUp > 360 && chunk > 220 && rand() < 0.5) {
        const ex = x + chunk / 2;
        enemies.push({
          x: ex,
          x0: ex - 60,
          x1: ex + 60,
          type: world.theme === 'beach' ? 'crab' : world.theme === 'night' ? 'bat' : 'snail'
        });
        enemiesLeft--;
      }

      x += chunk;
    }

    // Trecho final plano até o objetivo (a Estrela Grande).
    const goalX = x + 360;
    segments.push({ x0: segStart, x1: goalX + 220 });

    // Estrelinhas de "reta final" levando ao objetivo.
    coinRow(coins, x + 80, GY - 70, 4, 60);

    const length = goalX + 360;

    return {
      id: GAME.Storage.levelKey(worldIndex, levelIndex),
      worldIndex,
      levelIndex,
      name: world.name + ' ' + (levelIndex + 1),
      theme: world.theme,
      speed: diff.speed,
      segments,
      platforms,
      coins,
      enemies,
      goalX,
      length,
      totalCoins: coins.length
    };
  }

  function coinRow(arr, x, y, count, gap) {
    for (let i = 0; i < count; i++) arr.push({ x: x + i * gap, y: y });
  }

  // Estrelinhas dispostas num arco, como a trajetória de um pulo.
  function coinArc(arr, cx, baseY, count, span) {
    const half = (count - 1) / 2;
    for (let i = 0; i < count; i++) {
      const t = (i - half) / (half || 1);
      const x = cx + t * (span * 0.7);
      const y = baseY - (1 - t * t) * 70;
      arr.push({ x: x, y: y });
    }
  }

  GAME.Levels = { buildLevel, difficulty };
})();
