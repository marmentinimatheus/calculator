# scm-churn — BD de provedores SCM inativos (Anatel)

Pipeline para descobrir **quem tirou outorga de SCM no Brasil e deixou de ser
ativo** (churn de provedor). Saída: CNPJ, número da Anatel, data de abertura e
data de fechamento, em CSV e SQLite — **somente os inativos**.

## Ideia

A "Relação de empresas autorizadas do SCM" só lista quem está **ativo hoje**.
Para achar os inativos, comparamos **snapshots históricos** dessa lista: quem
apareceu antes e **não está no snapshot mais recente** = churn.

- `data_abertura`  → data do ato de outorga (vem do próprio snapshot)
- `numero_anatel`  → número do ato/autorização (do snapshot)
- `data_fechamento`→ estimada pela janela entre o último snapshot em que a
  empresa apareceu (`fechamento_apos`) e o primeiro em que sumiu (`fechamento_ate`)
- enriquecimento opcional pela **base de CNPJ da Receita Federal** preenche
  `data de início de atividade` e, se baixada, `data da baixa` (colunas `rfb_*`).

> A baixa do CNPJ na Receita **não** é a mesma coisa que a extinção da outorga
> na Anatel (a empresa pode largar o SCM e seguir viva). Por isso o churn é
> definido pelo sumiço da lista da Anatel; os campos `rfb_*` são complemento.

## Rede

A coleta acessa `dados.gov.br`, `web.archive.org` e (opcional)
`arquivos.receitafederal.gov.br` / `brasilapi.com.br`. Rode onde esses hosts
são alcançáveis. Em ambientes com allowlist de egress restrita eles podem estar
bloqueados — nesse caso use o modo **offline** (abaixo) com snapshots que você
já tem, ou amplie a política de rede do ambiente.

## Uso

```bash
pip install -r requirements.txt

# 1) coleta a lista atual + todo o histórico do Wayback
python -m scm_churn fetch --snapshots-dir data/snapshots

# 2) gera o BD de inativos
python -m scm_churn diff --snapshots-dir data/snapshots \
    --out-csv out/scm_inativos.csv --db out/scm_inativos.sqlite

# 3) (opcional) enriquece datas com o dump da Receita...
python -m scm_churn enrich --db out/scm_inativos.sqlite --rfb-dir /caminho/rfb_estabelecimentos
# ...ou via API por CNPJ (listas pequenas)
python -m scm_churn enrich --db out/scm_inativos.sqlite --api

# atalho: faz tudo
python -m scm_churn run --snapshots-dir data/snapshots --rfb-dir /caminho/rfb_estabelecimentos
```

### Modo offline

Se você já tem cópias antigas da lista (você disse que tem as ativas), basta
colocá-las em `data/snapshots/` e rodar só o `diff`. Cada arquivo deve ter a
data no nome no formato `AAAAMMDD` (ex.: `20180115-anatel-scm.csv`); senão usa a
data de modificação do arquivo. **Mínimo de 2 snapshots** para detectar churn —
quanto mais, mais precisa fica a data de fechamento.

O parser é tolerante a variações: detecta colunas por nome (CNPJ, ato, processo,
razão social, data do ato…), separador (`;`/`,`) e encoding (utf-8/latin-1).

## Dump da Receita Federal

Baixe os `Estabelecimentos*.zip` da pasta mensal em
`https://arquivos.receitafederal.gov.br/dados/cnpj/dados_abertos_cnpj/AAAA-MM/`
e aponte `--rfb-dir` para a pasta. O scan filtra pelos CNPJs já encontrados
(rápido); use `discover_scm=True` em `enrich.scan_rfb_dump` para também descobrir
empresas com CNAE 6110-8/03 baixadas que nem estavam nos snapshots.

## Saída

CSV/SQLite com: `cnpj, numero_anatel, data_abertura, data_fechamento,
fechamento_apos, fechamento_ate, razao_social, processo, uf, first_seen,
last_seen, rfb_situacao, rfb_data_inicio, rfb_data_baixa`.

## Testes

```bash
pytest -q
```
