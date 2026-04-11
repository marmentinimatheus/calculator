# Storytelling — O Mundo dos Provedores

> O aluno não está "fazendo curso". Ele está **entrando num universo**.
> Toda tela, som, cor, personagem e frase tem que reforçar a mesma ideia:
> "eu faço parte do povo que constrói a internet do Brasil real".

---

## 1. Premissa narrativa (a bíblia)

**"Cidade Baixa"** é uma cidade fictícia brasileira de 80 mil habitantes,
cercada por bairros, sítios e uma zona rural. A cidade tem 3 provedores
locais concorrentes, um monopólio antigo de operadora grande que está
saindo, e centenas de clientes reais — da padaria do seu Zé ao CFTV da
escola municipal.

O aluno é **recém-contratado por uma dessas ISPs** — a **NetSertão**,
provedor local fictício — e precisa **evoluir de Auxiliar até Técnico
IoT** para virar referência na cidade.

Cada módulo é um **bairro** ou **cliente** novo que ele conhece:
- Bairro Centro → instalações comerciais
- Vila das Flores → residencial simples
- Condomínio Jardim → Wi-Fi mesh, mais técnico
- Zona Rural Km 18 → enlace de longa distância, solar
- Distrito Industrial → IoT, sensores, CFTV

Isso dá **lugar, não lição**. O aluno não completa "módulo 3", ele
**atende o primeiro chamado na Vila das Flores**.

---

## 2. Personagens (o elenco)

### Protagonista — **o próprio aluno**
Nome escolhido no onboarding. Avatar customizável (cabelo, pele, cor do
uniforme, capacete). Começa como Auxiliar com uniforme simples. A cada
promoção **o uniforme muda visualmente** (cinza → azul → laranja →
pretinho NetSertão).

### Mentor — **Seu Valdir "Cabo" Pereira**
Técnico veterano, 58 anos, 30 anos de ISP. Conhece todos os clientes pelo
nome. Personalidade: calmo, irônico, conta causo, às vezes reclama do
trânsito. É quem **aparece depois de cada erro grave** com uma explicação
("Olha, filho, se tu tivesse...").

**Função narrativa**: voz da experiência, reduz a vergonha de errar.

### Colega — **Bia Moura**
26 anos, técnica de Wi-Fi formada na mesma escola. Aparece no **feed de
amigos** sempre um passo à frente do aluno, puxando o ritmo. Gosta de
rotear MikroTik e odeia cabo UTP velho.

**Função narrativa**: prova social, FOMO positivo, representa diversidade
no setor.

### Gestor — **Dona Marlene "Marleninha"**
Dona da NetSertão, 52 anos, dura mas justa. Aparece nos **checkpoints**
(prova prática). Cobra resultado, elogia quem entrega.

**Função narrativa**: autoridade, legitimação da conquista, vínculo com o
"mundo real" da empresa.

### Nêmesis leve — **"Fio Solto"**
Um técnico da concorrente (NetCorreia, provedor fictício rival) que
aparece em **missões especiais**. Não é vilão mau, é o cara que faz
gambiarra. Usado como contra-exemplo ("Não seja o Fio Solto").

**Função narrativa**: humor, contraste, define identidade profissional
pelo que NÃO se é.

### Mascote — **Opti**
Pequeno robô/bicho feito de conectores de fibra. Fica na trilha (como o
Duo). Reage às ações do aluno. Não fala em texto, faz ícones.

**Função narrativa**: presença constante, microinterações fofas, acessível.

---

## 3. Arco narrativo por cargo

```
CARGO 0 — AUXILIAR (Tutorial estendido)
"Primeiro dia na NetSertão. Seu Valdir te espera na porta com um café."
- Conhece a empresa
- Aprende ferramentas básicas
- Faz seu primeiro chamado simples (roteador reiniciar)
- CHECKPOINT: Instalar um extensor Wi-Fi simples (simulado)
- Promovido pela Marleninha

CARGO 1 — TÉCNICO DE FIBRA
"A fibra chegou forte em Cidade Baixa. Valdir te ensina a trabalhar
com luz."
- Tipos de cabo, conectores, fusão
- Power meter, OTDR básico
- Instalações residenciais
- Clientes difíceis
- CHECKPOINT: Prova prática em vídeo (instalar um drop real)

CARGO 2 — TÉCNICO WI-FI
"O pessoal do Condomínio Jardim tá reclamando de sinal. Ninguém
entende nada de RF aqui, exceto a Bia."
- Ondas, canais, interferência
- Mesh, roaming
- Captive portal
- Clientes premium
- CHECKPOINT: Projetar uma cobertura Wi-Fi para o cliente fictício

CARGO 3 — TÉCNICO IOT
"O Distrito Industrial virou prioridade. Sensores, CFTV, automação.
Você é a ponta."
- Protocolos (MQTT, LoRa, Zigbee)
- Integração com cloud
- CFTV completo
- Automação residencial
- CHECKPOINT: Implantar sensor IoT real + dashboard
```

Cada cargo é uma **temporada**. Tem abertura (cutscene de 20s), arco,
vilão do arco (não humano — é o "problema do módulo"), e encerramento
com promoção narrada pela Marleninha.

---

## 4. Voz e tom

### Linguagem
- **Português brasileiro informal profissional**
- Gírias do setor: "drop", "PON", "POP", "CCK", "crimpar", "pingar"
- Nada de "aluno", "estudante", "educando". Sempre **"técnico"**, **"você"**, **"time"**
- Nada de infantilização. Gamificação sim, mas tom adulto
- Humor sutil, especialmente no erro

### Exemplos de microcopy

| Contexto | Evitar | Usar |
|---|---|---|
| Início de lição | "Vamos aprender!" | "Bora pro chamado." |
| Acerto | "Muito bem!" | "Limpo." / "Tá redondo." |
| Erro leve | "Ops, tente de novo" | "Foi quase. Dá uma olhada." |
| Erro grave | "Errado!" | "Opa. Se isso fosse campo, era retrabalho." |
| Streak em risco | "Não perca sua sequência!" | "Seu plantão tá por um fio." |
| Fim de lição | "Você ganhou 10 XP" | "+10 pontos de rede. Tá construindo." |
| Missão do dia | "Complete 3 lições" | "Bate 3 chamados hoje" |
| Lojinha | "Loja" | "Almoxarifado" |
| Perfil | "Perfil" | "Crachá" |
| Conquistas | "Conquistas" | "Insígnias" / "Patch" |
| Ranking | "Ranking semanal" | "Escala da semana" |

---

## 5. Elementos visuais e atmosfera

### Paleta (proposta inicial — validar com marca real)
- **Base escura** (como Duolingo): preto/cinza 900 como fundo
- **Fibra**: verde laser `#00FF85` (eventos de fibra, completude)
- **Wi-Fi**: azul `#1FA8FF` (eventos de RF/sinal)
- **IoT**: laranja quente `#FF7A1A` (eventos de IoT/energia)
- **Perigo**: vermelho `#FF2D55` (erros graves)
- **Ouro/conquista**: `#FFC93C`

As cores **contam a história**: quando o usuário está no módulo de fibra,
o fundo tem linhas verdes sutis; no Wi-Fi, ondas azuis; no IoT, pontos
alaranjados piscando. **A tela respira o conteúdo**.

### Ícones
- Nunca icon pack genérico. Todos ícones desenhados com **conectores,
  antenas, cabos, capacetes, alicates**
- Cada ferramenta real do setor tem seu ícone próprio e reutilizável
- Mascote tem ~20 variações (feliz, triste, dormindo, de capacete, com
  escada, com laser, no caminhão, chuva etc.)

### Som
- **Abertura**: ruído ambiente leve de rua + caminhão ligando
- **Acerto**: "click" de conector encaixando + tom ascendente
- **Acerto perfeito (combo)**: "beep" de power meter dando nível ótimo
- **Erro**: buzz curto, como curto-circuito
- **Fim de lição**: barulho de caminhão saindo + chimes
- **Streak mantido**: som de rádio HT chamando "copiou, copiou"
- **Nova insígnia**: som de gravação metálica (carimbo)

O som é **do mundo real do técnico**, não som genérico de jogo. Quem é
do setor sente em casa. Quem não é, aprende o som.

### Ilustração
- Personagens ilustrados em estilo similar ao Duolingo (vector flat, leve
  3D em sombras)
- **Cenários reais brasileiros**: poste com miolo de espaguete, muro
  pichado, caminhão UNO branco, cachorro amarrado, padaria de esquina,
  rack com ventoinha empoeirada
- **Nunca** cenário genérico de big tech (open space, escritório limpo)
- Roupas dos personagens: capacete, camisa polo com logo, calça cargo,
  bota, coldre de alicate

---

## 6. Micro-histórias dentro das lições

O Duolingo tem "Stories" como módulo separado. Nós integramos dentro de
cada lição com o formato **"Chamado"**.

### Formato do Chamado (60-90 segundos)

```
1. Abertura (5s): "Cliente abriu chamado. Vamos."
   Ilustração: celular tocando, mapa pulsando num ponto
2. Contexto (10s): fala do cliente em balão
   "Moço, minha internet tá picando desde ontem."
3. Viagem (3s): cutscene do caminhão indo
4. Chegada (15s): diálogo com cliente
   Aluno escolhe como responder (2-3 opções) → treino de soft skill
5. Diagnóstico (20s): exercícios técnicos mascarados como "olhar o
   equipamento" — tocar nos pontos certos
6. Ação (15s): simulador ou quiz
7. Entrega (5s): cliente reage à solução
8. Volta (5s): XP, relatório, mascote
```

Isso vira **diegese total**: exercício = trabalho. O aluno não está
"respondendo quiz", está **atendendo chamado**.

---

## 7. Cutscenes e momentos WOW

Momentos raros mas intensos que o usuário lembra:

1. **Primeiro dia** — cutscene de 20s apresentando a empresa
2. **Primeira promoção** — uniforme muda, Marleninha aparece
3. **Primeiro chamado noturno** — tela fica noite, chuva
4. **Descoberta de especialização** — porta nova da trilha se abre
5. **Prova prática em vídeo** — UI muda totalmente: você grava
6. **Chegada a 100 dias de plantão** — festa na garagem da ISP
7. **Primeira vaga aplicada** — "Seu crachá saiu do app."

Cutscenes devem ser **raras** (1 a cada 10-15 lições no máximo) para
manter peso. Duolingo usa o mesmo princípio com "legendary" e subida
de liga.

---

## 8. Como esse mundo cresce depois

Essa bíblia é **expansível**:
- Novas cidades (Cidade Alta, Serra, Litoral) = novos cenários/dialetos
- Novos personagens (cada trimestre introduz 1-2)
- Eventos sazonais (São João da NetSertão, Copa do Mundo das Fibras)
- Parcerias reais com ISPs que viram "bairros especiais"
- Usuário top pode virar NPC permanente do próprio jogo (fotografa e
  vira personagem secundário)

A narrativa **não é custo de produção, é produto**. Investir em 1 bíblia
sólida de 40 personagens faz cada nova lição custar metade pra produzir.
