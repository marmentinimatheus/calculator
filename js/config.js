/*
 * Aventura da Lumi — Configuração global e constantes do jogo.
 * Tudo é desenhado em "unidades virtuais": a altura da tela é sempre 540
 * unidades, e a largura se adapta ao aparelho. Assim o jogo fica nítido e
 * proporcional em qualquer celular, em pé ou deitado.
 */
window.GAME = window.GAME || {};

GAME.CONFIG = {
  // Mundo virtual
  VH: 540, // altura virtual (constante)
  GROUND_Y: 462, // superfície do chão (topo)
  GROUND_H: 78, // espessura visual do chão

  // Física (unidades por segundo)
  GRAVITY: 2300,
  JUMP_V: 905, // velocidade inicial do pulo
  MIN_JUMP_V: 420, // pulo mínimo (toque rápido)
  MAX_FALL: 1500,
  COYOTE: 0.10, // tempo de tolerância para pular após sair da borda
  JUMP_BUFFER: 0.14, // tempo de "memória" do toque antes de cair no chão

  // Personagem
  PLAYER_W: 44,
  PLAYER_H: 50,

  // Itens
  COIN_R: 16,
  ENEMY_W: 46,
  ENEMY_H: 42,

  // Jogabilidade gentil para crianças de 4 anos
  START_HEARTS: 5,
  INVULN_TIME: 1.4, // segundos de invencibilidade após levar toque
  BOP_BOUNCE: 560, // quique ao pular em cima do inimigo

  // Paletas por tema dos mundos
  THEMES: {
    forest: {
      sky: ['#aef0ff', '#e9fff3'],
      hills: ['#7fd98a', '#5cc06f'],
      ground: '#6b4f2a',
      grass: '#69c46f',
      accent: '#3fa24a',
      cloud: '#ffffff'
    },
    beach: {
      sky: ['#bdecff', '#fff6d6'],
      hills: ['#ffe39a', '#ffd166'],
      ground: '#e0b873',
      grass: '#ffd98a',
      accent: '#36c5d6',
      cloud: '#ffffff'
    },
    night: {
      sky: ['#2a2a6a', '#5b4b9e'],
      hills: ['#3c3a7a', '#2c2a5e'],
      ground: '#3a2f5e',
      grass: '#6b5fb0',
      accent: '#ffd166',
      cloud: '#dfe6ff'
    }
  }
};

// Definição dos mundos e seus níveis (a geometria é gerada de forma
// determinística em levels.js, garantindo fases sempre jogáveis).
GAME.WORLDS = [
  {
    id: 'w1',
    name: 'Floresta Encantada',
    theme: 'forest',
    emoji: '🌳',
    story: 'A Lumi caiu numa floresta cheia de árvores fofas. Ajude ela a juntar as estrelinhas brilhantes!',
    levels: 3
  },
  {
    id: 'w2',
    name: 'Praia Ensolarada',
    theme: 'beach',
    emoji: '🏖️',
    story: 'Que sol gostoso! A Lumi corre pela areia quentinha em busca de mais estrelinhas.',
    levels: 3
  },
  {
    id: 'w3',
    name: 'Céu Estrelado',
    theme: 'night',
    emoji: '🌙',
    story: 'Quase em casa! A Lumi pula entre as nuvens da noite para reencontrar a Lua.',
    levels: 3
  }
];
