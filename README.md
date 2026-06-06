# 🌟 Aventura da Lumi

Um jogo de **correr e pular** (auto-runner) no estilo Mario, feito **especialmente para crianças de ~4 anos**. Ajude a estrelinha **Lumi**, que caiu do céu numa noite de vento, a juntar as estrelinhas brilhantes e voltar pra casa, pertinho da Lua. 🌙

- 📱 **Mobile-first** — controle de **um toque só** (toque na tela = pular).
- 🔌 **Funciona offline** — é um PWA (Progressive Web App) instalável no celular.
- 💾 **Salva o progresso** automaticamente no aparelho.
- 🎨 Tudo desenhado por código (sem imagens) e som gerado por código — leve e rápido.
- 🇧🇷 Em português, com personagem original (sem marcas registradas).

---

## 🎮 Como jogar

- **Tocar na tela** (ou tecla **Espaço / ↑**): a Lumi pula.
- **Segurar** o toque: pulo mais alto.
- A Lumi **corre sozinha** — a criança só precisa decidir a hora de pular.
- **Junte as estrelinhas** ⭐ e chegue na **Estrela Grande** no fim da fase.
- Dá pra **pular em cima** dos bichinhos fofos (caramujo, caranguejo) para afastá-los.

### Pensado para crianças pequenas (carinho no design)

- **5 corações** e **invencibilidade** depois de cada tropeço.
- Cair num buraco **não dá "game over"** — a Lumi volta para um ponto seguro.
- Fim de fase sempre **comemorativo** (1 a 3 estrelas, nunca punitivo).
- Tela de "não conseguiu" é gentil: _"Quase lá! Vamos tentar de novo?"_
- Botões grandes e coloridos, fáceis de acertar com dedinhos.

---

## 🗺️ Conteúdo

3 mundos, 3 fases cada (9 fases), com dificuldade crescente bem suave:

1. 🌳 **Floresta Encantada**
2. 🏖️ **Praia Ensolarada**
3. 🌙 **Céu Estrelado** → final feliz: a Lumi reencontra a Lua.

Cada mundo tem sua historinha de abertura e o jogo tem **abertura e final** narrados em texto simples.

As fases são geradas de forma **determinística e sempre vencível**: os buracos nunca passam do alcance do pulo, sempre há espaço de corrida antes de um buraco e as plataformas estão sempre ao alcance.

---

## ▶️ Como rodar

O jogo é só HTML/CSS/JS — não precisa instalar nada. Por causa do Service Worker
(offline), use um servidor local em vez de abrir o arquivo direto:

```bash
# Opção 1 (Python já costuma estar instalado)
python3 -m http.server 8080
# depois abra http://localhost:8080

# Opção 2
npm start
```

> Abrir o `index.html` direto (file://) também funciona para jogar, mas o modo
> offline/instalação (Service Worker) só liga via http(s)/localhost.

### Instalar no celular (offline de verdade)

1. Abra o endereço do jogo no navegador do celular (Chrome/Safari).
2. Menu → **"Adicionar à tela inicial" / "Instalar app"**.
3. Pronto: o ícone da Lumi aparece e o jogo abre **sem internet**.

---

## 🧪 Testes

```bash
npm test
```

- `tests/validate-levels.js` — valida que **todas as fases são jogáveis**
  (vãos puláveis, corrida antes dos buracos, plataformas alcançáveis, objetivo
  em chão sólido) e que a geração é determinística.
- `tests/smoke.js` — roda o **motor inteiro** num canvas/DOM falso, navegando
  por todas as telas e centenas de quadros de jogo, garantindo que nada quebra.

---

## 📁 Estrutura

```
index.html              # Página do jogo + registro do Service Worker
manifest.webmanifest    # Metadados do PWA (nome, ícone, tela cheia, paisagem)
service-worker.js       # Cache offline (cache-first)
assets/icon.svg         # Ícone da Lumi
css/style.css           # Layout tela cheia, mobile-first
js/config.js            # Constantes, temas e definição dos mundos
js/storage.js           # Salvar/carregar progresso (localStorage)
js/audio.js             # Efeitos e musiquinha gerados por código (Web Audio)
js/levels.js            # Gerador determinístico e sempre-vencível de fases
js/game.js              # Motor: entrada, física, colisões, render e telas
tests/                  # Validação das fases + smoke test do motor
```

---

## 🛠️ Personalizando

- **Velocidade / pulo / corações**: `js/config.js` (`GAME.CONFIG`).
- **Mundos e historinhas**: `js/config.js` (`GAME.WORLDS`).
- **Dificuldade e geração das fases**: `js/levels.js` (`difficulty()` e `buildLevel()`).
- **Cores dos temas**: `GAME.CONFIG.THEMES` em `js/config.js`.

Feito com carinho para os pequenos. ✨
