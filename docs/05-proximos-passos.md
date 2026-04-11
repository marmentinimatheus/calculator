# Próximos passos — do documento ao app

Este documento é o **contrato de decisões** entre nós. Se algo aqui não
bate com a sua visão, ajustamos antes de começar qualquer código.

---

## 1. Decisões que precisam de você (antes de eu começar a converter cursos)

### Marca e identidade
- [ ] Nome oficial do app
- [ ] Logo existe? Qual paleta da marca?
- [ ] Há um provedor real (NetSertão fictício) ou é sua empresa real?
- [ ] Qual é o "público zero" (primeiros 100 alunos)?

### Escopo do MVP
- [ ] Começamos com **1 cargo completo** (Auxiliar) ou **1 trilha vertical** (Auxiliar → Fibra)?
- [ ] O banco de contratação entra no MVP ou só depois?
- [ ] Prova prática em vídeo entra no MVP ou é fase 2?
- [ ] Lojinha física entra no MVP ou começa só digital?

### Mascote e personagens
- [ ] Confirma "Opti"/"Rota"/"Bit" ou sua sugestão?
- [ ] Os nomes **Seu Valdir, Bia, Marleninha, Fio Solto** ficam ou troca?
- [ ] "Cidade Baixa" como cidade fictícia ou usamos o nome da cidade real?

### Economia
- [ ] Nomes confirmados: PDR / Cabos / Jumpers / Plantão? Ou troca?
- [ ] Qual o orçamento previsto pra prateleira física da lojinha?
- [ ] Qual sua meta: alunos por mês? taxa de conclusão?

### Tecnologia (eu posso decidir, mas me diz se tem preferência)
- [ ] Mobile nativo (iOS + Android) ou híbrido (React Native/Flutter)?
- [ ] Tem time de dev? backend existente? banco de dados?
- [ ] Onde hospeda hoje? (AWS, GCP, on-premise)

---

## 2. O que eu posso fazer imediatamente

Assim que você me mandar **1 curso tradicional seu** (mesmo que seja
apenas o PDF ou o sumário), eu consigo já:

1. Rodar a **auditoria + atomização** completa
2. Entregar **os roteiros das primeiras 5 lições** no formato final
3. Desenhar **as insígnias e personagens específicos** daquele curso
4. Criar **o mapa visual da trilha** daquele curso
5. Escrever **a primeira "missão mensal"** temática

Isso serve tanto como prova de valor para você quanto como **blueprint
real** para o time de desenvolvimento.

---

## 3. O que eu recomendo como primeiro curso a converter

Na ordem que **maximiza aprendizado e minimiza risco**:

### Opção A — Curso mais curto que você tem
**Vantagem:** ciclo rápido, valida o framework inteiro em poucos dias.
**Risco:** pode ficar muito leve para provar o método.

### Opção B — O curso que hoje tem mais churn
**Vantagem:** prova que o método resolve o problema real.
**Risco:** é o mais difícil de converter bem.

### Opção C — O curso com maior demanda de mercado (vagas abertas)
**Vantagem:** alinha o app com o banco de contratação desde o dia 1.
**Risco:** pode ser longo demais para um primeiro teste.

**Minha recomendação:** **Opção C**, mas converter só **1 módulo**
dentro dele. Isso gera um "demo vertical" convincente sem explodir o
escopo, e já deixa o primeiro tijolo do banco de contratação no lugar.

---

## 4. Sugestão de ordem de construção

```
FASE 0 — Bíblia (este documento)                    [feito ✓]
FASE 1 — Primeiro curso convertido (1 módulo)       [aguarda seu curso]
FASE 2 — Protótipo visual (Figma/telas principais)  [depois da fase 1]
FASE 3 — MVP funcional (1 cargo completo)           [time de dev]
FASE 4 — Banco de contratação básico                [paralelo com fase 3]
FASE 5 — Lançamento interno (primeiros 100 alunos)  [+ medir]
FASE 6 — Expansão para novos cargos                 [iterar]
```

---

## 5. Métricas que vamos perseguir

Copiadas do Duolingo **adaptadas**:

| Métrica | Alvo fase 1 |
|---|---|
| DAU/MAU (engajamento diário) | > 30% |
| Taxa de conclusão do 1º módulo | > 40% |
| Plantão médio (streak médio) | > 5 dias |
| Lições por sessão | > 2 |
| Tempo médio por sessão | 5-12 min |
| **Taxa de contratação dos formados** (nosso norte) | > 20% em 90 dias |

A última é **a única que importa no final**. Todas as outras são meio,
não fim.

---

## 6. O que você faz agora

**Se quer seguir:**
1. Me mande 1 curso seu (PDF, link, vídeo, o que tiver)
2. Responda as decisões do item 1 deste doc (pode ser em bullet points rápidos)
3. Eu volto com os entregáveis do item 2

**Se quer ajustar a estratégia antes:**
1. Me diga o que discorda ou quer mudar nos docs 01-04
2. Refinamos a bíblia antes de começar qualquer conversão

**Se quer ver um protótipo primeiro:**
1. Me avise
2. Eu monto um esqueleto de app (Next.js/React/Flutter — a gente decide)
   com a trilha, mascote, 1 lição fake funcionando, só pra ver o feeling
