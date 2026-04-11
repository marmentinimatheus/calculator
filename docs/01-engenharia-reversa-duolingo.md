# Engenharia Reversa — Duolingo (camada de engajamento)

> Objetivo: mapear 100% dos pontos de contato e mecânicas de gamificação do
> Duolingo para replicar o **método de engajamento** (não o conteúdo) no app
> de formação de técnicos IoT.

---

## 1. O que é visível nas telas analisadas

### Tela 1 — Mapa da trilha (Home / Aprender)
| Elemento | Função psicológica | Mecânica |
|---|---|---|
| Bandeira + nível `5` (topo esq.) | Identidade/curso ativo, status de proficiência | Seletor de idioma + XP acumulado do curso |
| Chama `0` (ofensiva/streak) | Loss aversion, hábito diário | Streak counter — zera se perder o dia |
| Gema azul `366` | Moeda premium, recompensa variável | Currency ganho por missão, streak, conquista |
| Raio + ∞ | Status / assinatura Super | Vidas infinitas = remove fricção do pagante |
| Banner amarelo "SEÇÃO 1, UNIDADE 1 — Nomeie comidas e bebidas" | Narrativa de objetivo imediato (goal framing) | Título temático por unidade |
| Ícone de caderno | Guia da unidade (vocabulário) | Referência/consulta fora do fluxo de lição |
| Trilha serpenteada com nós | Progressão visual clara, dopamina de avanço | Path linear bloqueado — só avança quem conclui |
| Nó estrela (dourado) | Lição padrão | 3 estrelas = domínio |
| Nó 字 (caractere) | Lição de vocabulário específico | Variação de exercício |
| Nó câmera 🎥 | Lição em vídeo | Diversificação de mídia |
| Baú | Recompensa surpresa | Drop aleatório — reforço variável |
| Nó "passado" (cinza/estrelas preenchidas) | Prova de progresso | Histórico visível, orgulho |
| Personagem Duo animado na trilha | Presença social/mascote | Companheiro, não "professor" |
| Nota musical flutuante 🎵 | Microinteração ambiente | Vida ao cenário |
| Botão ↓ (descer) | Controle do usuário no mapa | Redução de ansiedade de localização |
| Nav inferior (Casa, Baú, Troféu, Coração, Perfil, Chat) | Funis secundários | Cada aba = loop paralelo |

### Tela 2 — Modo "início de lição" (trilha escurecida)
Quando o usuário toca um nó, os **outros nós somem de foco** e o nó ativo
mostra **sub-título contextual**: "Fale sobre nacionalidades".

| Elemento | Função |
|---|---|
| Nó ampliado em destaque roxo | Foco total no próximo passo (flow state) |
| Ícone de "repetir" | Refazer para manter 3 estrelas / revisão espaçada |
| Sub-título da lição | Contexto narrativo imediato — o que vou aprender AGORA |
| Demais nós esmaecidos | Reduz sobrecarga cognitiva, evita FOMO |
| Estrelas vazias abaixo | Convite ao domínio (0/3 → alvo claro) |

### Tela 3 — Missões
Três camadas de metas concorrentes, cada uma com timer próprio:

| Camada | Duração | Exemplo | Função |
|---|---|---|---|
| **Missão mensal** (topo azul) | 20 dias | "Ganhe 30 pontos de missão" | Macro-loop, objetivo de longo prazo |
| **Missão do fim de semana** | 2 dias | "Pratique 2 dias seguidos" | Quebra da rotina, evita churn de sábado/domingo |
| **Missões do dia** | 56 min restantes | "Comece uma ofensiva", "Complete um nível", "Faça 2 lições perfeitas" | Micro-loop diário, múltiplos gatilhos |

Cada missão tem:
- Barra de progresso numérica (`0/30`, `0/1`, `0/2`)
- Recompensa visual ao lado (baús diferentes = raridades diferentes)
- Personagem ilustrado com expressão temática (personagem suando no calor → "Missão de abril")

---

## 2. Inventário completo de mecânicas do Duolingo (além das telas)

### 2.1 Moedas e economias
- **XP** — pontos de experiência, não gastáveis. Medem esforço, alimentam ligas.
- **Gemas / Lingots** — moeda gastável. Ganho por streak, conquistas, compra.
- **Vidas / Corações** — "energia" que limita erros. 5 vidas, regeneram com tempo ou compra.
- **Gemas infinitas (Super/Max)** — camada premium.

### 2.2 Ciclos temporais
- **Streak diário** (ofensiva) — hábito. Usa loss aversion + streak freeze comprável.
- **Streak de lições perfeitas** — qualidade, não só presença.
- **Liga semanal** — competição social (Bronze → Diamante → Obsidiana). Reset toda segunda.
- **Missões diárias** — 3 metas com timer 24h.
- **Missão do fim de semana** — especial 48h.
- **Missão mensal** — campanha temática (ex: "Missão de abril").
- **Quests sazonais** — Halloween, Natal, verão etc.

### 2.3 Progressão de conteúdo
- **Unidades** — conjunto temático de lições (ex: "Nomeie comidas e bebidas").
- **Seções** — agrupamento de unidades (CEFR A1, A2...).
- **Níveis por lição** — 1 a 5 (bronze, prata, ouro, legendary).
- **Estrelas por nó** — 0 a 3, medindo domínio.
- **Checkpoints** — prova de unidade. Se passar, pula unidade.
- **Lendário** — modo hard, sem ajuda, para ganhar coroa lendária.

### 2.4 Feedback micro (intra-lição)
- Som de **acerto** (ding ascendente).
- Som de **erro** (buzz grave).
- Animação de **combo** (acertos consecutivos).
- Barra de **progresso da lição** (topo) enchendo a cada acerto.
- **Duo reagindo**: olhos seguem o cursor, fica triste no erro, celebra no acerto.
- **Revelação de personagens** (Lily, Oscar, Vikram etc.) — storytelling leve.
- **Tela de fim de lição** com: XP ganho, tempo, % de acerto, combo máximo.

### 2.5 Feedback macro (pós-lição)
- **Chuva de XP**
- **Treasure chest pulo** (baú abre com gemas)
- **Level up** da unidade com animação
- **Streak salvo** / **streak estendido** com confete
- **Liga atualizada** em tempo real (subir/cair)
- **Amigo completou** — notificação social

### 2.6 Notificações e re-engajamento
- Push diário personalizado ("Duo está triste") — culpa sutil.
- E-mail de streak perdido.
- Widget no home screen do telefone com contador.
- Reminder do horário de treino preferido do usuário (aprendido por ML).

### 2.7 Social
- **Amigos** (follow)
- **Feed de atividade** (amigo subiu de liga, completou lição)
- **Liga** — 30 pessoas aleatórias, top 10 sobem
- **Quest em dupla** — missão compartilhada
- **Clubes** (foram removidos, mas o conceito voltou como "times")
- **Perfil público** com conquistas

### 2.8 Narrativa e personagens
- **Duo** (coruja) — mascote principal, personalidade definida (passivo-agressivo simpático).
- **Elenco recorrente** — cada personagem tem backstory, idade, profissão. Aparecem em lições, histórias, vídeos.
- **Stories / Histórias** — formato de lição em diálogo, avança a lore.
- **Duolingo Radio / Podcasts** — extensão narrativa fora do app.
- **Sede do Duolingo** (cenário visual) — o usuário "visita" ambientes diferentes.

### 2.9 Anti-churn / fricção controlada
- **Streak Freeze** (gastável) — um dia de perdão.
- **Streak Repair** (premium) — reverter streak perdido.
- **Easier lesson after 2 fails** — baixa dificuldade silenciosamente.
- **Remind me later** — aceita "não agora" mas volta em 2h.

### 2.10 Onboarding
- Pede **motivação** (viagem, escola, cérebro, família, trabalho)
- Pede **meta diária** (5/10/15/20 min)
- **Lição 0** antes de login — prova de valor imediato
- **Pede e-mail só depois de ganchar**

---

## 3. Os 5 loops que sustentam o app

```
LOOP 1 — Sessão (30s a 5min)
  Abrir app → ver trilha → tocar nó → lição → acerto/erro → XP → tela vitória
  [Recompensa: dopamina imediata, barra de progresso]

LOOP 2 — Dia (meta diária)
  Push → streak em risco → fazer 1+ lição → missões do dia → ofensiva +1
  [Recompensa: streak mantido, gemas, missões completas]

LOOP 3 — Semana (liga)
  Ganhar XP → subir na liga → top 10 sobe → nova liga na segunda
  [Recompensa: status social, promoção, troféu]

LOOP 4 — Mês (campanha / missão mensal)
  30 dias temáticos → pontos de missão → recompensa única temporal
  [Recompensa: item exclusivo, FOMO positivo]

LOOP 5 — Longo prazo (proficiência / seção)
  Dezenas de unidades → seção completa → certificado/título
  [Recompensa: identidade — "eu falo chinês básico"]
```

Cada loop **não pode existir sozinho**: eles se retroalimentam. Um usuário
que só olha streak cansa. Um que só olha liga frustra. A estratégia é
**ter sempre 3 camadas ativas** em qualquer tela.

---

## 4. Princípios psicológicos por trás (mapa explícito)

| Princípio | Onde aparece |
|---|---|
| **Loss aversion** | Streak, vidas, streak freeze |
| **Reforço variável** | Baús, gemas, chest drops |
| **Goal gradient** | Barra de lição, barra de unidade |
| **Zeigarnik** (tarefa inacabada) | Unidade incompleta fica destacada |
| **Prova social** | Liga, amigos, feed |
| **Status / identidade** | Nível, liga, conquistas, mascote |
| **Autonomia** | Escolha de meta, escolha de trilha lateral |
| **Maestria** | Estrelas, lendário, níveis de lição |
| **Propósito** | Motivação inicial no onboarding |
| **Endowed progress** | Onboarding já dá XP antes de começar |
| **Sunk cost** | Quanto mais unidades feitas, mais doloroso sair |
| **Habit loop (Hook)** | Gatilho (push) → Ação (lição) → Recompensa (XP) → Investimento (streak) |

---

## 5. Pontos de contato (exhaustive)

1. **App aberto** (home da trilha)
2. **Lição em curso** (exercícios)
3. **Fim de lição** (tela de vitória)
4. **Fim de unidade** (animação de seção)
5. **Missões** (aba dedicada)
6. **Liga** (aba dedicada)
7. **Loja** (compra de gemas, boosts, trajes)
8. **Perfil** (estatísticas, conquistas)
9. **Amigos** (feed, convites)
10. **Push notifications** (vários tipos)
11. **E-mail** (streak, conquistas, semanal)
12. **Widget** (home screen)
13. **Stories** (narrativa)
14. **Podcast / Radio** (conteúdo externo)
15. **Website** (versão desktop)
16. **Merchandising** (plushies, roupas)
17. **Campanhas sazonais** (eventos in-app)
18. **YouTube / Redes sociais** (Duo como personagem viral)

---

## 6. O que NÃO é óbvio mas é crítico

- **Frictionless re-entry**: o app sempre abre no ponto exato do próximo passo. Zero menus.
- **Hierarquia visual brutal**: 1 único CTA por tela, sempre. Nunca dois botões do mesmo peso.
- **Tempo máximo até o primeiro "ding"**: < 15 segundos após abrir.
- **Tom de voz consistente**: Duo é engraçado, levemente cringe, nunca formal.
- **Celebrar o mínimo**: acertar uma questão já gera som, animação, XP visível.
- **Erro sem punição emocional**: erro é leve, retomada é imediata, sem "você falhou".
- **Previsibilidade + surpresa**: 80% das recompensas são esperadas, 20% são surpresa (baú).
- **Tudo é diegético**: até a tela de pagamento tem o Duo. Nunca quebra a ilusão.
