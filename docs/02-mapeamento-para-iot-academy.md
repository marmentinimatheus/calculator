# Mapeamento Duolingo → IoT Academy (nome de trabalho)

> Tradução 1:1 das mecânicas do Duolingo para o contexto de formação de
> técnicos em provedores de internet / IoT. Cada linha é uma decisão de
> produto, não uma sugestão genérica.

---

## 1. Identidade do app

**Nome de trabalho:** `ProviderLab` / `ISP Academy` / `RedeUp` (validar com a marca real)

**Tagline:** "Forme-se como o técnico que constrói a internet do mundo real."

**Mascote:** em vez da coruja Duo, um personagem do universo ISP.
Sugestões:
- **"Opti"** — um pequeno robô feito de conectores SC/APC com um laser verde nos olhos (simboliza fibra)
- **"Rota"** — um gato preto e laranja que dorme em cima do rack (referência ao MikroTik + ao gato que todo técnico encontra na casa do cliente)
- **"Bit"** — um passarinho azul com asas de antena Wi-Fi

Escolher 1 principal + 2-3 personagens de apoio com backstory (ver doc de
narrativa).

---

## 2. Moedas, recursos e economias

| Duolingo | IoT Academy | Função | Como ganha |
|---|---|---|---|
| **XP** | **PDR** — Pontos de Rede | Métrica de esforço, alimenta ranking | Completar lição, lição perfeita, revisão |
| **Gemas** | **Cabos** 🔌 (moeda gastável) | Troca por insígnias físicas, prêmios da lojinha, boosts | Missões, conquistas, streak milestones |
| **Vidas / Corações** | **Jumpers** (5 por sessão) | Tolerância a erro | Regeneram ou compram com Cabos |
| **Streak diário** | **Plantão** 🔥 | Dias consecutivos de treino | 1+ lição/dia |
| **Streak freeze** | **Escala Extra** | Perdão de 1 dia | Compra ou recompensa semanal |
| **Liga semanal** | **Operação Semanal** | Ranking entre técnicos | XP/PDR acumulado na semana |
| **Super/Max (assinatura)** | N/A no início | Grátis por enquanto | — |

### Por que não cobrar assinatura
O app é grátis como isca para o banco de contratação. A monetização é
**a contratação dos formados**. A lojinha de prêmios existe para dar uma
**saída palpável para a moeda virtual** — caso contrário ela perde valor
simbólico.

---

## 3. Trilha de carreira (substitui seções/CEFR)

A trilha do Duolingo é linear com bifurcações. A nossa precisa refletir a
**progressão real de carreira** no mundo ISP. Proposta:

```
                    ┌─► CFTV (especialização)
                    │
AUXILIAR ──► FIBRA ──┼─► MIKROTIK (especialização)
                    │
                    └─► WI-FI ──► IOT
```

### Cargos como "seções" (trilhas principais)

| # | Cargo | Unidades estimadas | Insígnia final |
|---|---|---|---|
| 0 | **Auxiliar de Campo** | 6-8 | Crachá prata "Auxiliar Certificado" |
| 1 | **Técnico de Fibra Óptica** | 10-12 | Crachá ouro "Fiber Hero" |
| 2 | **Técnico em Wi-Fi** | 8-10 | Crachá ouro "Sinal Forte" |
| 3 | **Técnico IoT** | 12-14 | Crachá platina "Conector do Futuro" |

### Especializações (trilhas laterais, bloqueadas por cargo mínimo)

| Especialização | Pré-requisito | Insígnia |
|---|---|---|
| CFTV | Técnico de Fibra | "Olho que Tudo Vê" |
| MikroTik | Técnico Wi-Fi | "Mestre do Roteamento" |
| Solar Off-grid | Técnico IoT | "Energia Infinita" |
| Automação Residencial | Técnico IoT | "Casa Viva" |

Cada cargo conclui com uma **prova prática gravada em vídeo** (o aluno
grava e envia — tecnicamente é um "checkpoint" como o do Duolingo, mas
com validação humana/IA).

---

## 4. Unidades e lições

### Estrutura de unidade (analogia direta)

Duolingo: `Seção > Unidade > Lição > Exercício`
Nosso: `Cargo > Módulo > Aula > Exercício`

Exemplo de módulo dentro de "Técnico de Fibra Óptica":

```
MÓDULO 3 — "O último metro até a casa do cliente"

  ├─ Aula 1: Tipos de drop (estrela)
  ├─ Aula 2: Como identificar uma fusão ruim (字 → ícone fusão)
  ├─ Aula 3: [VÍDEO] Acompanhe o João numa instalação real (câmera)
  ├─ BAÚ: mistério
  ├─ Aula 4: Cuidados com laser (estrela)
  ├─ Aula 5: Teste de potência com power meter (revisão)
  ├─ Aula 6: [VÍDEO] Cliente difícil — como conversar (câmera)
  └─ CHECKPOINT: Prova prática em vídeo
```

### Tipos de nó na trilha

| Ícone | Tipo | O que é |
|---|---|---|
| ⭐ Estrela | Lição padrão | Exercícios de múltipla escolha, ordenação, drag & drop |
| 🔧 Chave | Lição prática simulada | Simulador (arrastar conectores, configurar roteador) |
| 🎥 Câmera | Videoaula curta (máx 3 min) + quiz | Cliente real, cenário real |
| 📻 Rádio | Áudio (para estudar no deslocamento) | Podcast curto com quiz |
| 🧰 Kit | Revisão espaçada | Mistura de aulas anteriores |
| 💬 Balão | Diálogo com cliente simulado | Treino de soft skill (entrar na casa, explicar problema) |
| 📦 Baú | Recompensa surpresa | Cabos, boost, insígnia rara |
| 🏁 Bandeira | Checkpoint de módulo | Prova curta cronometrada |
| 🎬 Claquete | Prova prática | Aluno grava vídeo executando tarefa |

---

## 5. Exercícios (tipos de interação dentro da lição)

O Duolingo tem ~15 tipos de exercício que se alternam para evitar tédio.
Nossos equivalentes, adaptados ao IoT:

| Duolingo | Nosso |
|---|---|
| Traduza a frase | **Identifique o componente** (foto → nome) |
| Qual destes é "maçã"? | **Qual destas ferramentas usar para...?** |
| Ordene as palavras | **Ordene o passo-a-passo da instalação** |
| Ouça e escreva | **Ouça o cliente e escolha o problema** |
| Fale a frase | **Grave-se explicando o procedimento** (fala → texto) |
| Preencha a lacuna | **Preencha o valor de configuração** (ex: IP, máscara) |
| Combine os pares | **Combine problema → solução** |
| Conte a história | **Acompanhe um chamado real** (cena em quadrinhos) |
| — | **Simulador de bancada** (arrastar cabos, crimpar virtualmente) |
| — | **Configurar roteador** (tela fake do Winbox/MikroTik) |
| — | **Ler um diagrama de rede** (tocar no ponto correto) |

Cada lição mistura 8-12 exercícios, **nunca 2 do mesmo tipo seguidos**.

---

## 6. Insígnias digitais (o novo "conquistas")

As insígnias são o **ativo gastável simbólico** do sistema e o principal
diferencial do nosso app. Elas existem em 3 camadas:

### Camada A — Insígnias de Habilidade (automáticas)
Ganhas ao terminar qualquer lição/módulo/cargo.
Ex: "Primeira fusão", "100 lições perfeitas", "Fiber Hero".

### Camada B — Insígnias de Conduta (comportamentais)
Ganhas por padrão de uso.
Ex: "Madrugador" (estudou antes das 6h por 7 dias),
"Maratonista" (5 lições seguidas), "Fim de semana ativo".

### Camada C — Insígnias de Mercado (verificadas)
Ganhas com validação externa. **Essas valem no banco de contratação.**
Ex: "Instalou 10 fibras reais" (comprovado por ISP parceiro),
"Certificado MikroTik oficial", "Indicação de empregador".

Insígnias da Camada C aparecem **no perfil público** e funcionam como um
CV de técnico. É o que o ISP contratante vê quando busca no banco.

---

## 7. Lojinha de prêmios (store)

Diferente da loja do Duolingo (só digital), a nossa é mista:

### Prateleira Virtual (gasta Cabos)
- Skins do mascote
- Avatares de crachá
- Temas do app (modo noturno "plantão", modo "caminhão")
- Boosts (2x XP por 30 min)
- Jumpers extras (vidas)

### Prateleira Física (gasta Cabos + insígnia mínima)
- Camiseta oficial
- Caneca "Fiber Hero"
- Kit de ferramentas básico (alicate de crimpar, testador)
- Voucher de curso pago pago
- Ingresso para evento ISP presencial
- **Ferramentas reais** (ex: power meter barato) — alto valor simbólico

A prateleira física é o que dá **peso real à moeda virtual**. Sem ela, o
Cabo vira inflação.

### Prateleira Carreira (gasta insígnias raras)
- Indicação prioritária no banco de contratação
- Análise de currículo por profissional
- Mentoria 1:1 com técnico sênior (30 min)
- Entrevista simulada

---

## 8. Banco de contratação (o produto de negócio)

Isso é **o business model** e precisa ser tratado como uma feature
first-class no app, não um extra.

### Fluxo do aluno
1. Conclui cargo mínimo (ex: Auxiliar) → perfil público automático
2. Lojinha oferece "turbinar perfil" (grátis, incentivando completar campos)
3. Recebe notificações de vagas compatíveis
4. Aplica com 1 toque (já tem insígnias no perfil)

### Fluxo do ISP contratante
1. Portal web separado (não precisa ser no app mobile)
2. Busca por: cidade, cargo, insígnias, disponibilidade
3. Filtros por Camada C (insígnias verificadas)
4. Contato direto ou via plataforma

### Como isso reforça o engajamento
- **"3 empresas viram seu perfil esta semana"** = nova notificação viciante
- **Vagas destacadas** aparecem na home como missões especiais
- **Conclua o módulo X para desbloquear a vaga Y** = purpose imediato

---

## 9. As 3 camadas de missão traduzidas

| Duolingo | Nosso | Exemplo |
|---|---|---|
| Missão mensal "Ganhe 30 pontos" | **Operação do Mês** | "Plante 30 fibras" (30 pontos de plantão) |
| Missão do fim de semana | **Plantão do Final de Semana** | "Treine sábado E domingo" |
| Missões do dia (3x) | **Ronda do Dia** | "Complete 1 aula prática", "Acerte 2 lições perfeitas", "Jogue o simulador de crimpagem" |

Tema mensal muda: **Janeiro = Fibra**, **Março = Wi-Fi**, **Julho = IoT**,
etc. Cada mês tem arte, personagem narrativo e recompensa única.

---

## 10. O que copiamos, o que NÃO copiamos

### Copiamos (fielmente)
- Trilha visual serpenteada
- 1 CTA grande por tela
- Sons de acerto/erro
- Streak + loss aversion
- Liga semanal
- 3 camadas de missão
- Mascote com personalidade
- Push personalizado por horário
- Baús com reforço variável
- Onboarding com motivação + meta diária

### NÃO copiamos (e por quê)
- **Assinatura premium com vidas infinitas** — nosso modelo é B2B via
  contratação, não B2C. Cobrar vidas friccionaria o aluno que já é
  potencial ativo de negócio.
- **Stories separadas** — nosso storytelling entra dentro da lição.
- **Cobrar boosts** — boosts são recompensa, não produto.
- **Punir erro com custo de vida em lição paga** — nosso erro é didático.
- **Gamificação só digital** — nossa força é a ponte para o mundo real
  (prateleira física, banco de contratação, prova prática em vídeo).

---

## 11. Riscos e antídotos

| Risco | Antídoto |
|---|---|
| App vira "jogo" e aluno não aprende | Prova prática em vídeo (Camada C) é requisito para cargo |
| Inflação de Cabos | Prateleira física e vagas gastáveis |
| Insígnias viram vazias | Camada C verificada por ISP parceiro |
| Churn após terminar trilha | Novas especializações lançadas trimestralmente |
| Aluno compara com cursos pagos | Diferencial: **vaga de emprego no fim** |
| Gamificação demais ofende público adulto | Tom de voz profissional-cringe, não infantil |
