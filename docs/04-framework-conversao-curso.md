# Framework — Como transformar um curso tradicional no nosso método

> Este é o **passo-a-passo replicável** para pegar um curso existente
> (PDF, slides, videoaulas longas, apostila) e convertê-lo numa trilha
> gamificada que cabe dentro do app.
>
> Quando você me enviar o curso, eu vou seguir esse framework à risca.

---

## 1. O que me mandar (insumos ideais)

Em ordem de utilidade, do mais útil ao menos:

1. **Sumário / ementa do curso** (índice com títulos e subtítulos)
2. **Objetivos de aprendizagem** (o que o aluno deve saber fazer no fim)
3. **Slides/PDF/apostila** (texto base)
4. **Videoaulas** (transcrição é ainda melhor; se não houver, o vídeo serve)
5. **Exercícios atuais** (questões, provas, trabalhos)
6. **Público-alvo real** (nível de escolaridade, acesso a ferramentas)
7. **Duração atual do curso** (horas totais)
8. **O que não funciona hoje** (onde aluno cai fora, onde trava)

Se não tiver tudo, funciona com **1 + 2 + 3 ou 4**.

---

## 2. Pipeline de conversão (6 passos)

```
[Curso tradicional]
      │
      ▼
1. AUDITORIA
      │
      ▼
2. ATOMIZAÇÃO
      │
      ▼
3. REEMBALAGEM narrativa
      │
      ▼
4. DESENHO de trilha
      │
      ▼
5. ROTEIRIZAÇÃO de lições
      │
      ▼
6. PRODUÇÃO de assets
      │
      ▼
[Trilha pronta no app]
```

---

## Passo 1 — Auditoria

**Objetivo:** entender o que o curso ensina de verdade e cortar gordura.

**Ações:**
- Ler/ver tudo 1x rápido
- Listar todos os **verbos de aprendizagem** ("identificar X", "configurar Y")
- Separar em 3 pilhas:
  - **Core** (o aluno precisa saber pra fazer o trabalho)
  - **Apoio** (ajuda mas não é essencial)
  - **Enciclopédico** (é curiosidade, pode virar nota de rodapé)
- Estimar duração real de cada tópico quando ensinado por quiz/interação

**Saída:** planilha com `[tópico] [verbo] [prioridade] [duração estimada]`.

**Sinal de que foi bem feito:** a pilha Core tem 30-50% do conteúdo
original. Se tem 90%, não auditei direito.

---

## Passo 2 — Atomização

**Objetivo:** quebrar o conteúdo em **átomos de aprendizagem** de 60 a 120
segundos cada.

**Regra de ouro:** 1 átomo = 1 ideia isolada que cabe em 1 exercício.

### Exemplo prático
Tópico original: **"Fusão de fibra óptica"** (video-aula de 45min)

Atomização:
```
ÁTOMO 1  — O que é fusão
ÁTOMO 2  — Diferença entre fusão e conector mecânico
ÁTOMO 3  — As 4 partes da máquina fusora
ÁTOMO 4  — Por que se clivamos a fibra
ÁTOMO 5  — O ângulo correto de clivagem (< 0,5°)
ÁTOMO 6  — O que é perda de inserção (dB)
ÁTOMO 7  — Causa 1 de fusão ruim: fibra suja
ÁTOMO 8  — Causa 2 de fusão ruim: clivagem torta
ÁTOMO 9  — Causa 3 de fusão ruim: alinhamento
ÁTOMO 10 — Como testar a fusão com power meter
ÁTOMO 11 — Quando refazer e quando deixar passar
ÁTOMO 12 — Segurança: laser invisível
```

Cada átomo vira **1 exercício** ou **1 pequeno grupo de exercícios
dentro de uma lição**.

### Regra dos 7
Uma lição cabe até 7 átomos. Se tem mais, vira 2 lições.

### Regra da variação
Nenhum átomo consecutivo pode usar o mesmo **tipo de exercício**. Se
átomo 3 é múltipla escolha, átomo 4 não pode ser múltipla escolha.

---

## Passo 3 — Reembalagem narrativa

**Objetivo:** plugar o conteúdo técnico no **universo da NetSertão**.

Para cada átomo, perguntar:
- Em que chamado real isso aparece?
- Qual personagem ensinaria isso? (Valdir para experiência, Bia para
  Wi-Fi/MikroTik, Marleninha para ética/conduta)
- Qual bairro da Cidade Baixa é o cenário natural?
- Que cliente está envolvido?

**Exemplo:**

| Átomo técnico | Embalagem narrativa |
|---|---|
| "O que é fusão" | "Primeiro dia do Valdir te explicando por que aquela maquininha vermelha custa 20 mil reais" |
| "Fibra suja causa perda" | "Chamado na padaria do seu Zé: sinal caiu depois da chuva. Por que será?" |
| "Segurança: laser invisível" | "Flashback do Valdir: 'Já vi colega usar o olho como power meter. Foi uma vez só.'" |

**Saída:** cada átomo ganha **1 frase de contexto narrativo** que abre
o exercício.

---

## Passo 4 — Desenho de trilha

**Objetivo:** organizar átomos em lições, lições em módulos, módulos em
cargos.

### Hierarquia
```
Cargo       = 8-14 módulos    = temporada (40-80h totais)
Módulo      = 6-10 lições     = bairro / cliente / tema (3-6h)
Lição       = 4-7 átomos      = 1 chamado / 1 aula (5-10min)
Exercício   = 1 átomo          = 1 interação (15-90s)
```

### Proporção por tipo de lição (dentro de um módulo típico)
- 50% lições padrão (estrela)
- 15% lições de vídeo (câmera)
- 10% lições práticas / simulador (chave)
- 10% lições de diálogo com cliente (balão)
- 10% revisão espaçada (kit)
- 5% baús surpresa

### Bloqueios
- Módulo N+1 só abre depois de 3 estrelas em 80% das lições do módulo N
- Checkpoint de cargo é obrigatório (prova prática em vídeo)
- Baús e missões são **desvios opcionais** — não bloqueiam

---

## Passo 5 — Roteirização de lições

Aqui cada lição vira um **roteiro tipo quadrinho** antes de virar código.

### Template de lição

```
=========================================
LIÇÃO: [nome]
MÓDULO: [nome]        CARGO: [nome]
DURAÇÃO ALVO: 5min    ÁTOMOS: 5
=========================================

ABERTURA (5s)
  Cenário: [ex: padaria do seu Zé, manhã]
  Fala: Valdir — "Hoje tu vai entender por que fusão ruim dá dor
  de cabeça semana que vem."

ÁTOMO 1 (15s)  [tipo: múltipla escolha]
  Pergunta: ...
  Opções: ...
  Correta: ...
  Feedback certo: "Isso. É isso que o power meter confirma."
  Feedback errado: "Olha de novo. Lembra que clivagem é o corte."

ÁTOMO 2 (25s)  [tipo: ordenação de passos]
  ...

[... até 5-7 átomos ...]

ENCERRAMENTO (5s)
  Fala: Marleninha — "Bom chamado. Próxima você vai sozinho."
  Recompensa: +10 PDR, 1 Cabo, possível baú
  Próxima: [link para a próxima lição]
=========================================
```

**Cada lição precisa passar nos 4 filtros:**
1. **Narrativo**: o universo aparece? tem contexto?
2. **Didático**: o aluno sabe mais do que sabia antes?
3. **Interativo**: tem pelo menos 4 tipos diferentes de exercício?
4. **Reforço**: tem feedback imediato, som, XP?

---

## Passo 6 — Produção de assets

### O que precisa ser produzido por lição
- Texto dos exercícios
- Ilustrações de cenário (reutilizáveis)
- Variações de expressão dos personagens (reutilizáveis)
- Áudio de dublagem curto (opcional, mas aumenta imersão)
- Som de feedback (reutilizável do banco)

### Reutilização é política
- Banco de 30-50 ilustrações de fundo
- Banco de 10-15 clientes recorrentes
- Banco de 20-30 sons
- Banco de 100+ ícones de componentes (conectores, cabos, etc.)

Uma nova lição deve custar **>80% de assets reutilizados**. O custo é
escrever roteiro e escolher assets, não desenhar do zero.

---

## 3. Regras invioláveis

Quando eu converter um curso seu, vou respeitar estas regras:

1. **Nunca transcrever videoaula em texto e chamar de "lição"**. É regressão, não conversão.
2. **Nunca ter exercício sem contexto narrativo**. Sempre abre com 1 linha de universo.
3. **Nunca punir erro**. Erro é professor disfarçado.
4. **Nunca criar lição com 1 tipo único de exercício**.
5. **Nunca bloquear conteúdo por tempo real** (ex: "volte amanhã"). Só por conclusão.
6. **Nunca pedir cadastro antes de entregar valor**. Lição 0 sem login.
7. **Nunca esconder a trilha**. Todo aluno deve ver onde vai chegar.
8. **Nunca misturar tom infantil e tom profissional**. É sempre profissional-cringe adulto.
9. **Nunca copiar o Duolingo visualmente sem adaptar ao universo ISP**.
10. **Sempre lembrar que o objetivo final é ser contratado**. Toda mecânica volta pra isso.

---

## 4. Checklist final de cada curso convertido

Antes de publicar, confirmar:
- [ ] Curso tem arco narrativo claro (começo, meio, promoção)
- [ ] Personagens recorrentes aparecem em >30% das lições
- [ ] Cada módulo tem pelo menos 1 lição em vídeo "chamado real"
- [ ] Checkpoint de prova prática existe e foi roteirizado
- [ ] Insígnias específicas do curso foram desenhadas
- [ ] Vocabulário do setor foi mantido (nada de traduzir pra "aluno")
- [ ] Missões mensais referenciando o curso foram criadas
- [ ] Lojinha recebeu pelo menos 1 item temático
- [ ] Banco de contratação sabe filtrar pela nova insígnia
- [ ] A primeira lição é gancho (engaja nos 60s iniciais)

---

## 5. Quanto tempo leva cada conversão

Depende do curso, mas como referência:
- Curso de 10h → ~30-50 lições → ~2-3 semanas de roteirização
- Curso de 40h → ~120-200 lições → ~1-2 meses
- Curso de 100h → vira um cargo inteiro → ~3-4 meses

Esses números caem drasticamente depois do 2º curso convertido, porque
o banco de personagens, ilustrações e sons já existe.

---

## 6. O que eu entrego quando você me mandar um curso

Dado um curso real seu, eu retorno:
1. **Auditoria** do curso (core vs apoio vs descartável)
2. **Lista de átomos** (planilha com todos)
3. **Mapa de trilha** (módulos, lições, ordem, pré-requisitos)
4. **Roteiros das primeiras 5 lições** completos
5. **Lista de assets a produzir** (o que é novo, o que é reuso)
6. **Insígnia(s) novas** desenhadas em pseudo-ASCII + descrição
7. **Personagem(ns) novo(s)** se o curso pedir
8. **Missões mensais** temáticas do curso
9. **Prova prática** (o que o aluno grava em vídeo no fim)
10. **Critérios de avaliação** (o que o humano valida)

Tudo em markdown, estruturado, pronto para um designer/dev pegar e
começar a implementar.
