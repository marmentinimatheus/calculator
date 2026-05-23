"""Enriquecimento das datas via base de CNPJ da Receita Federal.

Duas vias:
  - dump local: arquivos Estabelecimentos*.zip do repositorio de dados abertos
    da RFB (datas societarias confiaveis de abertura e baixa);
  - API por CNPJ (BrasilAPI), para listas pequenas, quando nao se quer baixar o
    dump inteiro (~varios GB).

Importante: a baixa do CNPJ na Receita NAO e' a mesma coisa que a extincao da
outorga SCM na Anatel. Por isso gravamos em colunas separadas (rfb_*), sem
sobrescrever a estimativa vinda do diff dos snapshots.
"""
from __future__ import annotations

import csv
import io
import sqlite3
import time
import zipfile
from pathlib import Path

import requests

# Posicoes (0-based) no arquivo Estabelecimentos da RFB (layout cnpj-metadados).
EST_CNPJ_BASICO = 0
EST_CNPJ_ORDEM = 1
EST_CNPJ_DV = 2
EST_SITUACAO = 5          # 01 nula, 02 ativa, 03 suspensa, 04 inapta, 08 baixada
EST_DATA_SITUACAO = 6     # AAAAMMDD
EST_DATA_INICIO = 10      # AAAAMMDD
EST_CNAE_PRINC = 11
EST_CNAE_SEC = 12

SITUACAO_LABEL = {
    "01": "NULA", "02": "ATIVA", "03": "SUSPENSA", "04": "INAPTA", "08": "BAIXADA",
    "1": "NULA", "2": "ATIVA", "3": "SUSPENSA", "4": "INAPTA", "8": "BAIXADA",
}

CNAE_SCM = "6110803"  # Servicos de comunicacao multimidia - SCM


def _fmt_rfb_date(s: str) -> str:
    s = (s or "").strip()
    if len(s) == 8 and s.isdigit() and s != "00000000":
        return f"{s[:4]}-{s[4:6]}-{s[6:]}"
    return ""


def _iter_estabelecimentos(zip_path: Path):
    with zipfile.ZipFile(zip_path) as zf:
        for name in zf.namelist():
            with zf.open(name) as raw:
                text = io.TextIOWrapper(raw, encoding="latin-1", newline="")
                yield from csv.reader(text, delimiter=";", quotechar='"')


def scan_rfb_dump(
    dump_dir: Path,
    cnpj_basico_set: set[str] | None = None,
    *,
    discover_scm: bool = False,
) -> dict[str, dict]:
    """Varre os Estabelecimentos*.zip e retorna dados por CNPJ basico.

    - se `cnpj_basico_set` for dado, filtra so esses (rapido, para enriquecer);
    - se `discover_scm`, inclui qualquer estabelecimento com CNAE SCM
      (principal ou secundario) baixado, para descobrir empresas que nem
      estavam nos snapshots.
    """
    zips = sorted(dump_dir.glob("*stabelecimentos*.zip")) or sorted(
        dump_dir.glob("*.zip")
    )
    if not zips:
        raise RuntimeError(f"Nenhum zip de Estabelecimentos encontrado em {dump_dir}")

    out: dict[str, dict] = {}
    for zp in zips:
        for row in _iter_estabelecimentos(zp):
            if len(row) <= EST_CNAE_SEC:
                continue
            basico = row[EST_CNPJ_BASICO].strip()
            cnae_p = row[EST_CNAE_PRINC].strip()
            cnae_s = row[EST_CNAE_SEC].strip()
            is_scm = cnae_p == CNAE_SCM or CNAE_SCM in cnae_s.split(",")

            wanted = cnpj_basico_set and basico in cnpj_basico_set
            if not wanted and not (discover_scm and is_scm):
                continue

            situacao = row[EST_SITUACAO].strip()
            full = basico + row[EST_CNPJ_ORDEM].strip() + row[EST_CNPJ_DV].strip()
            rec = {
                "cnpj": full,
                "cnpj_basico": basico,
                "rfb_situacao": SITUACAO_LABEL.get(situacao, situacao),
                "rfb_data_inicio": _fmt_rfb_date(row[EST_DATA_INICIO]),
                "rfb_data_baixa": _fmt_rfb_date(row[EST_DATA_SITUACAO])
                if situacao in ("08", "8")
                else "",
                "rfb_is_scm": is_scm,
            }
            # Preferimos a matriz (ordem 0001) quando ha mais de um estabelecimento.
            prev = out.get(basico)
            if prev is None or row[EST_CNPJ_ORDEM].strip() == "0001":
                out[basico] = rec
    return out


def apply_rfb_to_db(db_path: Path, dump_dir: Path) -> int:
    conn = sqlite3.connect(db_path)
    try:
        rows = conn.execute(
            "SELECT cnpj FROM inativos WHERE length(cnpj)=14"
        ).fetchall()
        basicos = {c[0][:8] for c in rows}
        info = scan_rfb_dump(dump_dir, cnpj_basico_set=basicos)
        updated = 0
        for basico, rec in info.items():
            cur = conn.execute(
                """UPDATE inativos
                   SET rfb_situacao=?, rfb_data_inicio=?, rfb_data_baixa=?,
                       data_abertura=COALESCE(NULLIF(data_abertura,''), ?)
                   WHERE substr(cnpj,1,8)=?""",
                (
                    rec["rfb_situacao"], rec["rfb_data_inicio"], rec["rfb_data_baixa"],
                    rec["rfb_data_inicio"], basico,
                ),
            )
            updated += cur.rowcount
        conn.commit()
        return updated
    finally:
        conn.close()


# --- via API por CNPJ (listas pequenas) --------------------------------------

BRASILAPI = "https://brasilapi.com.br/api/cnpj/v1/{cnpj}"


def fetch_cnpj_api(cnpj: str) -> dict | None:
    cnpj = "".join(ch for ch in cnpj if ch.isdigit())
    if len(cnpj) != 14:
        return None
    try:
        resp = requests.get(
            BRASILAPI.format(cnpj=cnpj), timeout=30,
            headers={"User-Agent": "scm-churn/0.1"},
        )
        if resp.status_code != 200:
            return None
        d = resp.json()
    except requests.RequestException:
        return None
    return {
        "rfb_situacao": (d.get("descricao_situacao_cadastral") or "").upper(),
        "rfb_data_inicio": d.get("data_inicio_atividade") or "",
        "rfb_data_baixa": d.get("data_situacao_cadastral") or ""
        if (d.get("descricao_situacao_cadastral") or "").upper() == "BAIXADA"
        else "",
    }


def apply_api_to_db(db_path: Path, sleep_s: float = 1.0) -> int:
    conn = sqlite3.connect(db_path)
    try:
        rows = conn.execute(
            "SELECT cnpj FROM inativos WHERE length(cnpj)=14 "
            "AND (rfb_situacao IS NULL OR rfb_situacao='')"
        ).fetchall()
        updated = 0
        for (cnpj,) in rows:
            rec = fetch_cnpj_api(cnpj)
            if rec:
                conn.execute(
                    """UPDATE inativos
                       SET rfb_situacao=?, rfb_data_inicio=?, rfb_data_baixa=?,
                           data_abertura=COALESCE(NULLIF(data_abertura,''), ?)
                       WHERE cnpj=?""",
                    (
                        rec["rfb_situacao"], rec["rfb_data_inicio"],
                        rec["rfb_data_baixa"], rec["rfb_data_inicio"], cnpj,
                    ),
                )
                updated += 1
            conn.commit()
            time.sleep(sleep_s)  # respeita rate limit publico
        return updated
    finally:
        conn.close()
