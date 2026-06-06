/*
 * Aventura da Lumi — motor do jogo.
 *
 * Auto-runner estilo Mario, pensado para crianças de ~4 anos:
 *  - Controle de UM toque: tocar a tela (ou Espaço) faz a Lumi pular.
 *  - A Lumi corre sozinha; segurar o toque deixa o pulo mais alto.
 *  - Bem gentil: 5 corações, invencibilidade após o toque, sem punições duras.
 *  - Cair num buraco apenas devolve a Lumi para um ponto seguro.
 *
 * Tudo é desenhado por código (sem imagens), em unidades virtuais de 540 de
 * altura, então funciona offline e fica nítido em qualquer celular.
 */
(function () {
  const C = GAME.CONFIG;
  const S = GAME.Storage;
  const A = GAME.Audio;

  // ---------------------------------------------------------------------------
  // Canvas / viewport
  // ---------------------------------------------------------------------------
  let canvas, ctx;
  const view = { w: 960, h: 540, scale: 1, dpr: 1 };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const cssW = window.innerWidth;
    const cssH = window.innerHeight;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';
    view.dpr = dpr;
    view.scale = cssH / C.VH;
    view.h = C.VH;
    view.w = cssW / view.scale; // largura virtual visível
  }

  // ---------------------------------------------------------------------------
  // Estado geral
  // ---------------------------------------------------------------------------
  const state = {
    screen: 'title', // title | story | worldmap | play | pause | complete | gameover | ending
    storyText: '',
    storyTitle: '',
    storyEmoji: '🌟',
    storyNext: null,
    pendingWorld: 0,
    pendingLevel: 0,
    transition: 0 // 0..1 fade
  };

  let uiButtons = []; // botões da tela atual (recalculados a cada render)

  // ---------------------------------------------------------------------------
  // Entrada (toque + teclado)
  // ---------------------------------------------------------------------------
  const input = { jumpHeld: false, jumpPressed: false };

  function clientToVirtual(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) / view.scale,
      y: (clientY - rect.top) / view.scale
    };
  }

  function onPointerDown(e) {
    e.preventDefault();
    A.unlock();
    const p = clientToVirtual(e.clientX, e.clientY);

    if (state.screen === 'play') {
      // Toque no botão de pausa tem prioridade; o resto da tela faz pular.
      if (hitButtons(p.x, p.y)) return;
      input.jumpHeld = true;
      input.jumpPressed = true;
      return;
    }
    // Telas de menu: testa os botões.
    hitButtons(p.x, p.y);
  }

  function onPointerUp() {
    input.jumpHeld = false;
  }

  function hitButtons(x, y) {
    for (let i = 0; i < uiButtons.length; i++) {
      const b = uiButtons[i];
      if (b.disabled) continue;
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        A.sfx('button');
        b.onTap();
        return true;
      }
    }
    return false;
  }

  function onKeyDown(e) {
    if (e.repeat) return;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      A.unlock();
      if (state.screen === 'play') {
        input.jumpHeld = true;
        input.jumpPressed = true;
      } else if (uiButtons[0]) {
        A.sfx('button');
        uiButtons[0].onTap();
      }
      e.preventDefault();
    } else if (e.code === 'Escape') {
      if (state.screen === 'play') pauseGame();
      else if (state.screen === 'pause') resumeGame();
    }
  }

  function onKeyUp(e) {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      input.jumpHeld = false;
    }
  }

  // ---------------------------------------------------------------------------
  // Partículas (efeitos fofos)
  // ---------------------------------------------------------------------------
  let particles = [];
  function burst(x, y, color, n, spread, up) {
    for (let i = 0; i < n; i++) {
      particles.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * spread,
        vy: -Math.random() * (up || 200) - 40,
        life: 0.5 + Math.random() * 0.4,
        max: 0.9,
        r: 3 + Math.random() * 4,
        color: color
      });
    }
  }
  function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy += 900 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  // ---------------------------------------------------------------------------
  // Fase em jogo
  // ---------------------------------------------------------------------------
  let level = null;
  let player = null;
  let camX = 0;
  let elapsed = 0;
  let floaty = 0; // tempo p/ animações de flutuação

  function startLevel(worldIndex, levelIndex) {
    level = GAME.Levels.buildLevel(worldIndex, levelIndex);
    state.pendingWorld = worldIndex;
    state.pendingLevel = levelIndex;

    player = {
      x: 120,
      y: C.GROUND_Y - C.PLAYER_H,
      w: C.PLAYER_W,
      h: C.PLAYER_H,
      vy: 0,
      grounded: true,
      coyote: 0,
      jumpBuffer: 0,
      hearts: C.START_HEARTS,
      coins: 0,
      invuln: 0,
      squash: 1,
      run: 0,
      safeX: 120,
      safeY: C.GROUND_Y - C.PLAYER_H,
      finished: false
    };
    camX = 0;
    elapsed = 0;
    particles = [];

    const tempos = { 0: 0.34, 1: 0.3, 2: 0.28 };
    A.startMusic(tempos[worldIndex] || 0.32);
    state.screen = 'play';
  }

  // Encontra a superfície de apoio mais alta sob o centro do jogador, dada a
  // trajetória de queda (colisão "de cima" — plataformas atravessáveis por baixo).
  function landingSurface(cx, prevFeet, feet, vy) {
    if (vy < 0) return null;
    let best = null;
    // Chão
    for (let i = 0; i < level.segments.length; i++) {
      const s = level.segments[i];
      if (cx >= s.x0 && cx <= s.x1) {
        considerSurface(C.GROUND_Y, true);
        break;
      }
    }
    // Plataformas
    for (let i = 0; i < level.platforms.length; i++) {
      const p = level.platforms[i];
      if (cx >= p.x && cx <= p.x + p.w) considerSurface(p.y, false);
    }
    function considerSurface(surfY, isGround) {
      if (prevFeet <= surfY + 1 && feet >= surfY) {
        if (!best || surfY < best.y) best = { y: surfY, ground: isGround };
      }
    }
    return best;
  }

  function onGroundNow(cx) {
    for (let i = 0; i < level.segments.length; i++) {
      const s = level.segments[i];
      if (cx >= s.x0 && cx <= s.x1) return true;
    }
    return false;
  }

  function updatePlay(dt) {
    elapsed += dt;
    const cx = player.x + player.w / 2;

    // Corrida automática.
    player.x += level.speed * dt;

    // Buffer e coyote do pulo.
    if (input.jumpPressed) {
      player.jumpBuffer = C.JUMP_BUFFER;
      input.jumpPressed = false;
    }
    player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);
    if (player.grounded) player.coyote = C.COYOTE;
    else player.coyote = Math.max(0, player.coyote - dt);

    // Inicia pulo.
    if (player.jumpBuffer > 0 && player.coyote > 0) {
      player.vy = -C.JUMP_V;
      player.grounded = false;
      player.coyote = 0;
      player.jumpBuffer = 0;
      player.squash = 1.25;
      A.sfx('jump');
      burst(cx, player.y + player.h, '#ffffff', 6, 120, 60);
    }

    // Pulo variável: soltar cedo encurta o pulo.
    if (!input.jumpHeld && player.vy < -C.MIN_JUMP_V) {
      player.vy = -C.MIN_JUMP_V;
    }

    // Gravidade.
    const prevFeet = player.y + player.h;
    player.vy = Math.min(player.vy + C.GRAVITY * dt, C.MAX_FALL);
    player.y += player.vy * dt;
    const feet = player.y + player.h;

    // Pouso em superfície.
    const wasGrounded = player.grounded;
    player.grounded = false;
    const surf = landingSurface(player.x + player.w / 2, prevFeet, feet, player.vy);
    if (surf) {
      player.y = surf.y - player.h;
      player.vy = 0;
      player.grounded = true;
      if (!wasGrounded) {
        player.squash = 0.78;
        burst(player.x + player.w / 2, surf.y, '#ffffff', 5, 90, 40);
      }
      if (surf.ground) {
        player.safeX = player.x;
        player.safeY = surf.y - player.h;
      }
    }

    // Animação de corrida e squash voltando ao normal.
    if (player.grounded) player.run += dt * 12;
    player.squash += (1 - player.squash) * Math.min(1, dt * 12);

    // Invencibilidade decai.
    if (player.invuln > 0) player.invuln -= dt;

    // Queda em buraco → volta ao ponto seguro (gentil).
    if (player.y > C.VH + 120) {
      loseHeart(true);
    }

    // Estrelinhas (coins).
    for (let i = 0; i < level.coins.length; i++) {
      const co = level.coins[i];
      if (co.taken) continue;
      const dx = co.x - (player.x + player.w / 2);
      const dy = co.y - (player.y + player.h / 2);
      if (dx * dx + dy * dy < (C.COIN_R + 24) * (C.COIN_R + 24)) {
        co.taken = true;
        player.coins++;
        A.sfx('coin');
        burst(co.x, co.y, '#ffe066', 8, 160, 160);
      }
    }

    // Inimigos.
    for (let i = 0; i < level.enemies.length; i++) {
      const en = level.enemies[i];
      if (en.dead) continue;
      en.t = (en.t || Math.random() * 6) + dt;
      const span = en.x1 - en.x0;
      en.cx = en.x0 + (Math.sin(en.t * 1.2) * 0.5 + 0.5) * span;
      en.cy = en.type === 'bat' ? C.GROUND_Y - 120 + Math.sin(en.t * 3) * 26 : C.GROUND_Y;

      // Colisão jogador x inimigo.
      const ew = C.ENEMY_W, eh = C.ENEMY_H;
      const ex = en.cx - ew / 2;
      const ey = en.cy - eh;
      const overlap =
        player.x + player.w > ex &&
        player.x < ex + ew &&
        player.y + player.h > ey &&
        player.y < ey + eh;
      if (overlap) {
        const stomping = player.vy > 0 && prevFeet <= ey + 14;
        if (stomping && en.type !== 'bat') {
          en.dead = true;
          player.vy = -C.BOP_BOUNCE;
          player.grounded = false;
          A.sfx('bop');
          burst(en.cx, ey, '#ffd1dc', 10, 200, 120);
        } else if (player.invuln <= 0) {
          loseHeart(false);
        }
      }
    }

    // Chegou no objetivo (Estrela Grande) → fase concluída.
    if (!player.finished && player.x + player.w / 2 >= level.goalX) {
      player.finished = true;
      finishLevel();
      return;
    }

    // Câmera segue a Lumi, presa nos limites da fase.
    const target = player.x - view.w * 0.34;
    camX = Math.max(0, Math.min(target, level.length - view.w));
    if (level.length < view.w) camX = 0;

    updateParticles(dt);
  }

  function loseHeart(fromPit) {
    player.hearts--;
    player.invuln = C.INVULN_TIME;
    A.sfx('hurt');
    burst(player.x + player.w / 2, player.y + player.h / 2, '#ff8fa3', 12, 220, 180);
    if (player.hearts <= 0) {
      gameOver();
      return;
    }
    if (fromPit) {
      // Volta ao último ponto seguro.
      player.x = player.safeX;
      player.y = player.safeY;
      player.vy = 0;
    } else {
      // Empurrãozinho para trás, sem ser frustrante.
      player.vy = -360;
      player.x = Math.max(player.safeX, player.x - 60);
    }
  }

  function finishLevel() {
    A.stopMusic();
    A.sfx('star');
    const ratio = level.totalCoins > 0 ? player.coins / level.totalCoins : 1;
    let stars = 1;
    if (ratio >= 0.85) stars = 3;
    else if (ratio >= 0.5) stars = 2;

    const wasUnlockedBefore = nextLevelUnlocked();
    S.completeLevel(state.pendingWorld, state.pendingLevel, stars);
    if (!wasUnlockedBefore) A.sfx('unlock');

    state.completeData = {
      stars,
      coins: player.coins,
      total: level.totalCoins,
      isLastOfAll: isLastLevelOfAll(state.pendingWorld, state.pendingLevel)
    };
    state.screen = 'complete';
  }

  function nextLevelUnlocked() {
    const w = state.pendingWorld, l = state.pendingLevel;
    const world = GAME.WORLDS[w];
    if (l + 1 < world.levels) return S.isUnlocked(w, l + 1);
    if (w + 1 < GAME.WORLDS.length) return S.isUnlocked(w + 1, 0);
    return true;
  }

  function isLastLevelOfAll(w, l) {
    return (
      w === GAME.WORLDS.length - 1 && l === GAME.WORLDS[w].levels - 1
    );
  }

  function gameOver() {
    A.stopMusic();
    state.screen = 'gameover';
  }

  function pauseGame() {
    if (state.screen !== 'play') return;
    A.stopMusic();
    state.screen = 'pause';
  }

  function resumeGame() {
    const tempos = { 0: 0.34, 1: 0.3, 2: 0.28 };
    A.startMusic(tempos[state.pendingWorld] || 0.32);
    state.screen = 'play';
  }

  // ---------------------------------------------------------------------------
  // Fluxo de telas
  // ---------------------------------------------------------------------------
  function goTitle() {
    A.stopMusic();
    state.screen = 'title';
  }

  function pressPlay() {
    if (!S.get().seenIntro) {
      showStory(
        'A Aventura da Lumi',
        '🌟',
        'A Lumi é uma estrelinha que caiu do céu numa noite de vento. ' +
          'Para voltar pra casa, ela precisa juntar as estrelinhas brilhantes ' +
          'espalhadas pelos mundos. Toque na tela para a Lumi pular. Vamos ajudar?',
        () => {
          S.markIntroSeen();
          state.screen = 'worldmap';
        }
      );
    } else {
      state.screen = 'worldmap';
    }
  }

  function showStory(title, emoji, text, next) {
    state.storyTitle = title;
    state.storyEmoji = emoji;
    state.storyText = text;
    state.storyNext = next;
    state.screen = 'story';
  }

  function selectLevel(worldIndex, levelIndex) {
    // Mostra a historinha do mundo ao entrar na primeira fase dele.
    if (levelIndex === 0) {
      const world = GAME.WORLDS[worldIndex];
      showStory(world.name, world.emoji, world.story, () =>
        startLevel(worldIndex, levelIndex)
      );
    } else {
      startLevel(worldIndex, levelIndex);
    }
  }

  function nextLevel() {
    const w = state.pendingWorld, l = state.pendingLevel;
    const world = GAME.WORLDS[w];
    if (l + 1 < world.levels) {
      startLevel(w, l + 1);
    } else if (w + 1 < GAME.WORLDS.length) {
      selectLevel(w + 1, 0);
    } else {
      // Terminou tudo!
      S.markEndingSeen();
      state.screen = 'ending';
    }
  }

  // ---------------------------------------------------------------------------
  // Loop principal
  // ---------------------------------------------------------------------------
  let lastTime = 0;
  function frame(now) {
    const dt = Math.min((now - lastTime) / 1000 || 0, 1 / 30);
    lastTime = now;
    floaty += dt;

    if (state.screen === 'play') updatePlay(dt);
    else updateParticles(dt);

    render();
    requestAnimationFrame(frame);
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  function render() {
    const sCss = view.scale * view.dpr;
    ctx.setTransform(sCss, 0, 0, sCss, 0, 0);
    ctx.clearRect(0, 0, view.w, view.h);

    if (state.screen === 'play' || state.screen === 'pause') {
      drawWorld();
      drawHud();
      if (state.screen === 'pause') drawPause();
    } else if (state.screen === 'title') {
      drawTitle();
    } else if (state.screen === 'worldmap') {
      drawWorldMap();
    } else if (state.screen === 'story') {
      drawStoryScreen();
    } else if (state.screen === 'complete') {
      drawWorld();
      drawComplete();
    } else if (state.screen === 'gameover') {
      drawWorld();
      drawGameOver();
    } else if (state.screen === 'ending') {
      drawEnding();
    }
  }

  // ---- Cenário ----
  function themeOf() {
    const w = state.pendingWorld;
    return C.THEMES[GAME.WORLDS[w] ? GAME.WORLDS[w].theme : 'forest'];
  }

  function drawBackground(theme) {
    const grad = ctx.createLinearGradient(0, 0, 0, C.VH);
    grad.addColorStop(0, theme.sky[0]);
    grad.addColorStop(1, theme.sky[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, view.w, C.VH);

    // Sol ou lua.
    const night = GAME.WORLDS[state.pendingWorld].theme === 'night';
    ctx.save();
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = night ? '#fff4c2' : '#fff1a8';
    const sx = view.w * 0.78, sy = 96;
    ctx.beginPath();
    ctx.arc(sx, sy, night ? 46 : 52, 0, Math.PI * 2);
    ctx.fill();
    if (night) {
      ctx.fillStyle = theme.sky[0];
      ctx.beginPath();
      ctx.arc(sx + 18, sy - 10, 40, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Estrelinhas de fundo (mundo noturno).
    if (night) {
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      for (let i = 0; i < 30; i++) {
        const bx = (i * 137.5) % view.w;
        const by = (i * 53) % 260;
        const tw = 1 + Math.sin(floaty * 2 + i) * 0.6;
        ctx.beginPath();
        ctx.arc(bx, by + 20, 1.6 * tw, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Morros parallax (camada distante).
    drawHills(theme.hills[0], 0.3, 360, 150);
    drawHills(theme.hills[1], 0.5, 410, 110);

    // Nuvens.
    ctx.fillStyle = theme.cloud;
    for (let i = 0; i < 6; i++) {
      const base = i * 520;
      const cxp = base - (camX * 0.35 % 520) - 100 + ((i * 80) % 200);
      const screenX = ((cxp % (view.w + 240)) + view.w + 240) % (view.w + 240) - 120;
      drawCloud(screenX, 80 + (i % 3) * 46);
    }
  }

  function drawHills(color, parallax, baseY, h) {
    ctx.fillStyle = color;
    const off = (camX * parallax) % 480;
    ctx.beginPath();
    ctx.moveTo(-100, C.VH);
    for (let x = -100; x <= view.w + 100; x += 10) {
      const wx = x + off;
      const y = baseY - Math.abs(Math.sin(wx * 0.004)) * h;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(view.w + 100, C.VH);
    ctx.closePath();
    ctx.fill();
  }

  function drawCloud(x, y) {
    ctx.save();
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.arc(x + 28, y + 6, 22, 0, Math.PI * 2);
    ctx.arc(x - 26, y + 8, 20, 0, Math.PI * 2);
    ctx.arc(x + 4, y + 16, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawWorld() {
    const theme = themeOf();
    drawBackground(theme);

    ctx.save();
    ctx.translate(-camX, 0);

    // Chão (segmentos com buracos).
    for (let i = 0; i < level.segments.length; i++) {
      const s = level.segments[i];
      const w = s.x1 - s.x0;
      // Terra
      ctx.fillStyle = theme.ground;
      ctx.fillRect(s.x0, C.GROUND_Y, w, C.GROUND_H + 8);
      // Grama no topo
      ctx.fillStyle = theme.grass;
      ctx.fillRect(s.x0, C.GROUND_Y, w, 16);
      ctx.fillStyle = theme.accent;
      ctx.fillRect(s.x0, C.GROUND_Y + 16, w, 5);
    }

    // Plataformas flutuantes.
    for (let i = 0; i < level.platforms.length; i++) {
      const p = level.platforms[i];
      ctx.fillStyle = theme.ground;
      roundRect(p.x, p.y, p.w, 26, 8);
      ctx.fill();
      ctx.fillStyle = theme.grass;
      roundRect(p.x, p.y, p.w, 12, 8);
      ctx.fill();
    }

    // Estrelinhas (coins).
    for (let i = 0; i < level.coins.length; i++) {
      const co = level.coins[i];
      if (co.taken) continue;
      const bob = Math.sin(floaty * 3 + co.x * 0.05) * 4;
      drawStarShape(co.x, co.y + bob, C.COIN_R, C.COIN_R * 0.45, 5, floaty * 1.5, '#ffd23f', '#ffae00');
    }

    // Objetivo: a Estrela Grande.
    drawGoal(level.goalX, C.GROUND_Y);

    // Inimigos.
    for (let i = 0; i < level.enemies.length; i++) {
      const en = level.enemies[i];
      if (en.dead) continue;
      drawEnemy(en);
    }

    // Partículas.
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Lumi.
    drawLumi();

    ctx.restore();
  }

  function drawGoal(x, groundY) {
    const pulse = 1 + Math.sin(floaty * 3) * 0.06;
    // Raios brilhantes.
    ctx.save();
    ctx.translate(x, groundY - 150);
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#fff6c2';
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-10, -90 * pulse);
      ctx.lineTo(10, -90 * pulse);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    // Pedestal.
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    roundRect(x - 30, groundY - 26, 60, 26, 8);
    ctx.fill();
    // Estrela grande.
    drawStarShape(x, groundY - 150, 46 * pulse, 20 * pulse, 5, floaty, '#ffe066', '#ffb703');
  }

  function drawEnemy(en) {
    const x = en.cx, y = en.cy;
    if (en.type === 'bat') {
      // Morceguinho fofo.
      const flap = Math.sin(en.t * 8) * 8;
      ctx.fillStyle = '#6c5ce7';
      ctx.beginPath();
      ctx.ellipse(x, y - 10, 16, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - 12, y - 12);
      ctx.quadraticCurveTo(x - 34, y - 20 - flap, x - 30, y);
      ctx.quadraticCurveTo(x - 20, y - 6, x - 12, y - 6);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + 12, y - 12);
      ctx.quadraticCurveTo(x + 34, y - 20 - flap, x + 30, y);
      ctx.quadraticCurveTo(x + 20, y - 6, x + 12, y - 6);
      ctx.fill();
      eyes(x, y - 12, 5);
    } else if (en.type === 'crab') {
      // Caranguejo.
      ctx.fillStyle = '#ff7043';
      roundRectAt(x - 22, y - 24, 44, 24, 12);
      ctx.fillRect(x - 26, y - 16, 8, 8);
      ctx.fillRect(x + 18, y - 16, 8, 8);
      eyes(x, y - 16, 5);
    } else {
      // Caramujo (snail) — bem fofinho.
      ctx.fillStyle = '#8d6e63';
      roundRectAt(x - 22, y - 14, 30, 14, 7); // corpo
      ctx.fillStyle = '#ff9f1c';
      ctx.beginPath();
      ctx.arc(x + 4, y - 18, 16, 0, Math.PI * 2); // casca
      ctx.fill();
      ctx.strokeStyle = '#e07a00';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x + 4, y - 18, 8, 0, Math.PI * 2);
      ctx.stroke();
      eyes(x - 16, y - 18, 4);
    }
  }

  function eyes(x, y, r) {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x - r, y, r, 0, Math.PI * 2);
    ctx.arc(x + r, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.arc(x - r, y, r * 0.5, 0, Math.PI * 2);
    ctx.arc(x + r, y, r * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawLumi() {
    const cx = player.x + player.w / 2;
    const cy = player.y + player.h / 2;
    const sq = player.squash;
    const stretch = 2 - sq;

    // Pisca durante invencibilidade.
    if (player.invuln > 0 && Math.floor(player.invuln * 12) % 2 === 0) return;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sq, stretch);

    // Perninhas (animam quando corre no chão).
    const legSwing = player.grounded ? Math.sin(player.run) * 6 : 4;
    ctx.fillStyle = '#ff8a5b';
    ctx.beginPath();
    ctx.ellipse(-8, player.h / 2 - 2, 5, 8 + legSwing * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(8, player.h / 2 - 2, 5, 8 - legSwing * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Corpo estrela.
    drawStarShapeLocal(0, 0, player.w * 0.62, player.w * 0.28, 5, Math.sin(floaty) * 0.05, '#ffe066', '#ffb703');

    // Carinha.
    const blink = Math.sin(floaty * 1.3) > 0.96 ? 0.2 : 1;
    ctx.fillStyle = '#3a2d1a';
    ctx.beginPath();
    ctx.ellipse(-8, -2, 3.4, 4.4 * blink, 0, 0, Math.PI * 2);
    ctx.ellipse(8, -2, 3.4, 4.4 * blink, 0, 0, Math.PI * 2);
    ctx.fill();
    // Bochechas.
    ctx.fillStyle = 'rgba(255,120,120,0.55)';
    ctx.beginPath();
    ctx.arc(-15, 6, 4, 0, Math.PI * 2);
    ctx.arc(15, 6, 4, 0, Math.PI * 2);
    ctx.fill();
    // Sorriso.
    ctx.strokeStyle = '#3a2d1a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 4, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    ctx.restore();
  }

  // ---- HUD ----
  function drawHud() {
    // Corações.
    for (let i = 0; i < C.START_HEARTS; i++) {
      drawHeart(28 + i * 34, 30, 12, i < player.hearts);
    }
    // Contagem de estrelinhas.
    const tx = view.w - 30;
    drawStarShape(tx - 96, 30, 14, 6, 5, 0, '#ffd23f', '#ffae00');
    ctx.fillStyle = '#2b2b3a';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(player.coins + '/' + level.totalCoins, tx - 76, 32);

    // Botão de pausa.
    addButton({
      id: 'pause',
      x: view.w - 64,
      y: 14,
      w: 50,
      h: 50,
      onTap: pauseGame,
      render: (b) => {
        panel(b.x, b.y, b.w, b.h, '#ffffff', 0.85);
        ctx.fillStyle = '#5b5bd6';
        ctx.fillRect(b.x + 16, b.y + 14, 6, 22);
        ctx.fillRect(b.x + 28, b.y + 14, 6, 22);
      }
    });
    renderButtons();
  }

  function drawHeart(x, y, r, full) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = full ? '#ff5d73' : 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.moveTo(0, r * 0.7);
    ctx.bezierCurveTo(r, -r * 0.4, r * 0.5, -r, 0, -r * 0.3);
    ctx.bezierCurveTo(-r * 0.5, -r, -r, -r * 0.4, 0, r * 0.7);
    ctx.fill();
    ctx.restore();
  }

  // ---- Telas de menu ----
  function drawTitle() {
    const theme = C.THEMES.forest;
    const g = ctx.createLinearGradient(0, 0, 0, C.VH);
    g.addColorStop(0, '#aef0ff');
    g.addColorStop(1, '#ffe9c7');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, view.w, C.VH);
    drawHills(theme.hills[1], 0, 430, 120);

    const cx = view.w / 2;
    // Lumi mascote grande flutuando.
    const fy = 168 + Math.sin(floaty * 2) * 10;
    drawStarShape(cx, fy, 64, 28, 5, Math.sin(floaty) * 0.1, '#ffe066', '#ffb703');
    ctx.fillStyle = '#3a2d1a';
    ctx.beginPath();
    ctx.ellipse(cx - 14, fy - 4, 5, 7, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 14, fy - 4, 5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3a2d1a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, fy + 8, 12, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Título.
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff6b6b';
    ctx.font = 'bold 56px system-ui, sans-serif';
    ctx.fillText('Aventura da Lumi', cx, 300);
    ctx.fillStyle = '#5b5bd6';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('A estrelinha que quer voltar pra casa', cx, 336);

    // Botão jogar (grande, fácil de acertar).
    addButton({
      id: 'play',
      x: cx - 130,
      y: 372,
      w: 260,
      h: 76,
      color: '#ff8a5b',
      label: '▶  Jogar',
      onTap: pressPlay
    });

    // Estrelas totais.
    ctx.fillStyle = '#2b2b3a';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(
      '⭐ ' + S.totalStars() + ' / ' + S.maxStars() + ' estrelas',
      cx,
      480
    );

    // Toggle de som/música.
    drawSettingsToggles(cx);
    renderButtons();
  }

  function drawSettingsToggles(cx) {
    const set = S.get().settings;
    addButton({
      id: 'sound',
      x: cx - 150,
      y: 496,
      w: 140,
      h: 36,
      color: set.sound ? '#7bc47f' : '#bbb',
      label: set.sound ? '🔊 Som' : '🔈 Som',
      small: true,
      onTap: () => {
        set.sound = !set.sound;
        S.setSetting('sound', set.sound);
        A.setSound(set.sound);
      }
    });
    addButton({
      id: 'music',
      x: cx + 10,
      y: 496,
      w: 140,
      h: 36,
      color: set.music ? '#7bc47f' : '#bbb',
      label: set.music ? '🎵 Música' : '🎵 Off',
      small: true,
      onTap: () => {
        set.music = !set.music;
        S.setSetting('music', set.music);
        A.setMusic(set.music);
      }
    });
  }

  function drawWorldMap() {
    const g = ctx.createLinearGradient(0, 0, 0, C.VH);
    g.addColorStop(0, '#cdeafe');
    g.addColorStop(1, '#fef3e0');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, view.w, C.VH);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#5b5bd6';
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.fillText('Escolha a aventura', view.w / 2, 60);

    const cols = GAME.WORLDS.length;
    const colW = view.w / cols;
    const itemW = Math.min(180, colW - 18);

    for (let w = 0; w < cols; w++) {
      const baseX = w * colW + colW / 2;
      const world = GAME.WORLDS[w];
      const worldOpen = w === 0 || S.isUnlocked(w, 0);

      ctx.textAlign = 'center';
      ctx.fillStyle = worldOpen ? '#2b2b3a' : '#9aa';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.fillText(world.emoji + ' ' + world.name, baseX, 118);

      for (let l = 0; l < world.levels; l++) {
        const unlocked = S.isUnlocked(w, l);
        const stars = S.bestStars(w, l);
        const by = 148 + l * 108;
        addButton({
          id: 'lvl-' + w + '-' + l,
          x: baseX - itemW / 2,
          y: by,
          w: itemW,
          h: 88,
          color: unlocked ? worldColor(world.theme) : '#c9c9d4',
          disabled: !unlocked,
          onTap: () => selectLevel(w, l),
          render: (b) => {
            panel(b.x, b.y, b.w, b.h, b.color, 1);
            ctx.fillStyle = '#fff';
            ctx.textAlign = 'center';
            ctx.font = 'bold 30px system-ui, sans-serif';
            if (unlocked) {
              ctx.fillText('Fase ' + (l + 1), b.x + b.w / 2, b.y + 30);
              // Estrelas conquistadas.
              for (let si = 0; si < 3; si++) {
                drawStarShape(
                  b.x + b.w / 2 - 36 + si * 36,
                  b.y + 62,
                  13,
                  6,
                  5,
                  0,
                  si < stars ? '#ffd23f' : 'rgba(255,255,255,0.4)',
                  si < stars ? '#ffae00' : 'rgba(255,255,255,0.2)'
                );
              }
            } else {
              ctx.font = '36px system-ui, sans-serif';
              ctx.fillText('🔒', b.x + b.w / 2, b.y + 52);
            }
          }
        });
      }
    }

    addButton({
      id: 'back',
      x: 20,
      y: 20,
      w: 120,
      h: 48,
      color: '#ff8a5b',
      label: '← Início',
      small: true,
      onTap: goTitle
    });
    renderButtons();
  }

  function worldColor(theme) {
    return theme === 'beach' ? '#36b3c2' : theme === 'night' ? '#6c5ce7' : '#5cb85c';
  }

  function drawStoryScreen() {
    const g = ctx.createLinearGradient(0, 0, 0, C.VH);
    g.addColorStop(0, '#fff0d6');
    g.addColorStop(1, '#ffd9e0');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, view.w, C.VH);

    const cx = view.w / 2;
    ctx.textAlign = 'center';
    ctx.font = '90px system-ui, sans-serif';
    ctx.fillText(state.storyEmoji, cx, 130 + Math.sin(floaty * 2) * 6);

    ctx.fillStyle = '#ff6b6b';
    ctx.font = 'bold 38px system-ui, sans-serif';
    ctx.fillText(state.storyTitle, cx, 200);

    ctx.fillStyle = '#3a3a4a';
    ctx.font = '24px system-ui, sans-serif';
    wrapText(state.storyText, cx, 250, view.w * 0.8, 34);

    addButton({
      id: 'storynext',
      x: cx - 120,
      y: C.VH - 110,
      w: 240,
      h: 70,
      color: '#7bc47f',
      label: 'Vamos! ▶',
      onTap: () => {
        const n = state.storyNext;
        state.storyNext = null;
        if (n) n();
      }
    });
    renderButtons();
  }

  function drawComplete() {
    overlay(0.45);
    const cx = view.w / 2;
    const d = state.completeData;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 46px system-ui, sans-serif';
    ctx.fillText('Você conseguiu! 🎉', cx, 110);

    // Estrelas grandes animadas.
    for (let i = 0; i < 3; i++) {
      const got = i < d.stars;
      const pop = got ? 1 + Math.sin(floaty * 4 + i) * 0.08 : 0.8;
      drawStarShape(
        cx - 110 + i * 110,
        200,
        44 * pop,
        20 * pop,
        5,
        0,
        got ? '#ffd23f' : 'rgba(255,255,255,0.25)',
        got ? '#ffae00' : 'rgba(255,255,255,0.15)'
      );
    }

    ctx.fillStyle = '#fff';
    ctx.font = '24px system-ui, sans-serif';
    ctx.fillText('Estrelinhas: ' + d.coins + '/' + d.total, cx, 290);

    addButton({
      id: 'next',
      x: cx - 220,
      y: 340,
      w: 200,
      h: 66,
      color: '#7bc47f',
      label: d.isLastOfAll ? 'Final ▶' : 'Próxima ▶',
      onTap: nextLevel
    });
    addButton({
      id: 'replay',
      x: cx + 20,
      y: 340,
      w: 200,
      h: 66,
      color: '#ffb703',
      label: '↻ De novo',
      onTap: () => startLevel(state.pendingWorld, state.pendingLevel)
    });
    addButton({
      id: 'map',
      x: cx - 100,
      y: 422,
      w: 200,
      h: 54,
      color: '#5b5bd6',
      label: '🗺️ Mapa',
      small: true,
      onTap: () => {
        A.stopMusic();
        state.screen = 'worldmap';
      }
    });
    renderButtons();
  }

  function drawGameOver() {
    overlay(0.5);
    const cx = view.w / 2;
    ctx.textAlign = 'center';
    ctx.font = '70px system-ui, sans-serif';
    ctx.fillText('🌟', cx, 150);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.fillText('Quase lá!', cx, 220);
    ctx.font = '24px system-ui, sans-serif';
    ctx.fillText('Vamos tentar de novo?', cx, 262);

    addButton({
      id: 'retry',
      x: cx - 120,
      y: 310,
      w: 240,
      h: 72,
      color: '#7bc47f',
      label: '↻ Tentar de novo',
      onTap: () => startLevel(state.pendingWorld, state.pendingLevel)
    });
    addButton({
      id: 'map2',
      x: cx - 100,
      y: 398,
      w: 200,
      h: 54,
      color: '#5b5bd6',
      label: '🗺️ Mapa',
      small: true,
      onTap: () => {
        A.stopMusic();
        state.screen = 'worldmap';
      }
    });
    renderButtons();
  }

  function drawPause() {
    overlay(0.45);
    const cx = view.w / 2;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.fillText('Pausa', cx, 150);

    addButton({
      id: 'resume',
      x: cx - 120,
      y: 200,
      w: 240,
      h: 72,
      color: '#7bc47f',
      label: '▶ Continuar',
      onTap: resumeGame
    });
    addButton({
      id: 'restart',
      x: cx - 120,
      y: 288,
      w: 240,
      h: 60,
      color: '#ffb703',
      label: '↻ Recomeçar',
      small: true,
      onTap: () => startLevel(state.pendingWorld, state.pendingLevel)
    });
    addButton({
      id: 'pmap',
      x: cx - 120,
      y: 360,
      w: 240,
      h: 60,
      color: '#5b5bd6',
      label: '🗺️ Mapa',
      small: true,
      onTap: () => {
        A.stopMusic();
        state.screen = 'worldmap';
      }
    });
    renderButtons();
  }

  function drawEnding() {
    const g = ctx.createLinearGradient(0, 0, 0, C.VH);
    g.addColorStop(0, '#2a2a6a');
    g.addColorStop(1, '#6c5ce7');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, view.w, C.VH);
    // Estrelinhas no céu.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 50; i++) {
      const bx = (i * 97.3) % view.w;
      const by = (i * 61.7) % C.VH;
      const tw = 1 + Math.sin(floaty * 2 + i) * 0.7;
      ctx.beginPath();
      ctx.arc(bx, by, 1.5 * tw, 0, Math.PI * 2);
      ctx.fill();
    }
    const cx = view.w / 2;
    // Lua.
    ctx.fillStyle = '#fff4c2';
    ctx.beginPath();
    ctx.arc(cx, 150, 60, 0, Math.PI * 2);
    ctx.fill();
    // Lumi ao lado da lua.
    const lx = cx + 80 + Math.sin(floaty * 2) * 6;
    drawStarShape(lx, 120, 30, 13, 5, floaty * 0.4, '#ffe066', '#ffb703');

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.fillText('A Lumi voltou pra casa! 🌙', cx, 280);
    ctx.font = '24px system-ui, sans-serif';
    wrapText(
      'Com todas as estrelinhas reunidas, a Lumi brilhou mais que nunca e ' +
        'abraçou a Lua. Obrigado por ajudar a Lumi nessa aventura!',
      cx,
      320,
      view.w * 0.8,
      32
    );

    addButton({
      id: 'endhome',
      x: cx - 130,
      y: C.VH - 90,
      w: 260,
      h: 66,
      color: '#ff8a5b',
      label: '🏠 Início',
      onTap: goTitle
    });
    renderButtons();
  }

  // ---------------------------------------------------------------------------
  // Helpers de UI / desenho
  // ---------------------------------------------------------------------------
  function addButton(b) {
    uiButtons.push(b);
  }
  function renderButtons() {
    for (let i = 0; i < uiButtons.length; i++) {
      const b = uiButtons[i];
      if (b.render) b.render(b);
      else defaultButton(b);
    }
  }
  function resetButtons() {
    uiButtons = [];
  }

  function defaultButton(b) {
    const dim = b.disabled ? 0.5 : 1;
    ctx.save();
    ctx.globalAlpha = dim;
    // Sombra.
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    roundRect(b.x, b.y + 5, b.w, b.h, 16);
    ctx.fill();
    ctx.fillStyle = b.color || '#7bc47f';
    roundRect(b.x, b.y, b.w, b.h, 16);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold ' + (b.small ? 20 : 30) + 'px system-ui, sans-serif';
    ctx.fillText(b.label || '', b.x + b.w / 2, b.y + b.h / 2 + 1);
    ctx.restore();
    ctx.textBaseline = 'alphabetic';
  }

  function panel(x, y, w, h, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    roundRect(x, y + 4, w, h, 14);
    ctx.fill();
    ctx.fillStyle = color;
    roundRect(x, y, w, h, 14);
    ctx.fill();
    ctx.restore();
  }

  function overlay(a) {
    ctx.fillStyle = 'rgba(30,20,50,' + a + ')';
    ctx.fillRect(0, 0, view.w, C.VH);
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function roundRectAt(x, y, w, h, r) {
    roundRect(x, y, w, h, r);
    ctx.fill();
  }

  // Desenha uma estrela preenchida (no espaço do mundo).
  function drawStarShape(cx, cy, outer, inner, points, rot, fill, stroke) {
    ctx.save();
    ctx.translate(cx, cy);
    drawStarShapeLocal(0, 0, outer, inner, points, rot, fill, stroke);
    ctx.restore();
  }
  function drawStarShapeLocal(cx, cy, outer, inner, points, rot, fill, stroke) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = rot + (Math.PI * i) / points - Math.PI / 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.lineWidth = 3;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  function wrapText(text, cx, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    const lines = [];
    for (let i = 0; i < words.length; i++) {
      const test = line + words[i] + ' ';
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = words[i] + ' ';
      } else {
        line = test;
      }
    }
    lines.push(line);
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i].trim(), cx, y + i * lineHeight);
    }
  }

  // ---------------------------------------------------------------------------
  // Bootstrap
  // ---------------------------------------------------------------------------
  // Reinicia a lista de botões no começo de cada render (antes de desenhar UI).
  const _render = render;
  render = function () {
    resetButtons();
    _render();
  };

  function init() {
    canvas = document.getElementById('game');
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);

    S.load();
    const set = S.get().settings;
    A.setSound(set.sound);
    A.setMusic(set.music);

    canvas.addEventListener('pointerdown', onPointerDown, { passive: false });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && state.screen === 'play') pauseGame();
    });

    requestAnimationFrame(frame);
  }

  GAME.Game = {
    init,
    // Acessor só para testes automatizados (inofensivo em produção).
    _screen: () => state.screen
  };
  window.addEventListener('load', init);
})();
