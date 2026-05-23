"""Leitura tolerante a schema das planilhas de autorizadas do SCM.

As planilhas da Anatel mudam de nome de coluna, separador e encoding ao longo
dos anos. Em vez de fixar posicoes, identificamos cada coluna por casamento
difuso do cabecalho normalizado (sem acento, minusculo, so alfanumerico).
"""
from __future__ import annotations

import csv
import io
import re
import unicodedata
from dataclasses import dataclass
from pathlib import Path


def _norm(s: str) -> str:
    s = unicodedata.normalize("NFKD", s or "")
    s = "".join(c for c in s if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]", "", s.lower())


def only_digits(s: str) -> str:
    return re.sub(r"\D", "", s or "")


@dataclass
class Record:
    cnpj: str            # 14 digitos quando disponivel (senao vazio)
    numero_anatel: str   # numero do ato / termo / autorizacao
    processo: str
    data_abertura: str   # data do ato de outorga (AAAA-MM-DD quando parseavel)
    razao_social: str
    situacao: str
    uf: str

    def key(self) -> str:
        """Chave estavel para casar a mesma empresa entre snapshots."""
        if len(self.cnpj) == 14:
            return f"cnpj:{self.cnpj}"
        if self.processo:
            return f"proc:{only_digits(self.processo)}"
        if self.numero_anatel:
            return f"ato:{only_digits(self.numero_anatel)}"
        return f"nome:{_norm(self.razao_social)}"


# Mapeia campo -> predicado sobre o cabecalho normalizado. A ordem importa:
# campos mais especificos primeiro.
def _match_columns(headers: list[str]) -> dict[str, int]:
    norm = [_norm(h) for h in headers]
    out: dict[str, int] = {}

    def find(pred, exclude=()):
        for i, h in enumerate(norm):
            if i in out.values():
                continue
            if pred(h) and not any(x in h for x in exclude):
                return i
        return -1

    out_candidates = {
        # data do ato tem que sair antes de "numero do ato" para nao confundir
        "data_abertura": lambda h: "data" in h and ("ato" in h or "outorga" in h or "expedicao" in h),
        "numero_anatel": lambda h: ("ato" in h or "termo" in h or "autorizacao" in h)
        and any(k in h for k in ("num", "numero", "n")) and "data" not in h,
        "processo": lambda h: "processo" in h,
        "cnpj": lambda h: "cnpj" in h or h == "cpfcnpj",
        "razao_social": lambda h: "razaosocial" in h or "nomeempresarial" in h or h == "nome",
        "situacao": lambda h: "situacao" in h or "status" in h,
        "uf": lambda h: h == "uf" or "unidadefederacao" in h or "siglauf" in h,
    }
    for field, pred in out_candidates.items():
        idx = find(pred)
        if idx >= 0:
            out[field] = idx
    return out


def _sniff_reader(raw: bytes) -> csv.reader:
    # Anatel costuma usar ';' e latin-1; tentamos utf-8 primeiro.
    for enc in ("utf-8-sig", "latin-1"):
        try:
            text = raw.decode(enc)
            break
        except UnicodeDecodeError:
            continue
    else:
        text = raw.decode("latin-1", errors="replace")

    sample = text[:4096]
    delim = ";" if sample.count(";") >= sample.count(",") else ","
    return csv.reader(io.StringIO(text), delimiter=delim)


_DATE_RE = re.compile(r"(\d{1,2})/(\d{1,2})/(\d{2,4})|(\d{4})-(\d{2})-(\d{2})")


def _norm_date(s: str) -> str:
    s = (s or "").strip()
    m = _DATE_RE.search(s)
    if not m:
        return s
    if m.group(4):  # AAAA-MM-DD
        return f"{m.group(4)}-{m.group(5)}-{m.group(6)}"
    d, mth, y = m.group(1), m.group(2), m.group(3)
    if len(y) == 2:
        y = ("19" + y) if int(y) > 50 else ("20" + y)
    return f"{int(y):04d}-{int(mth):02d}-{int(d):02d}"


def parse_csv(path: Path) -> list[Record]:
    raw = path.read_bytes()
    reader = _sniff_reader(raw)
    rows = list(reader)
    if not rows:
        return []

    # Acha a linha de cabecalho (a Anatel as vezes tem linhas de titulo antes).
    header_idx = 0
    for i, row in enumerate(rows[:10]):
        if any("cnpj" in _norm(c) or "razao" in _norm(c) for c in row):
            header_idx = i
            break
    headers = rows[header_idx]
    cols = _match_columns(headers)

    records: list[Record] = []
    for row in rows[header_idx + 1 :]:
        if not any(cell.strip() for cell in row):
            continue

        def cell(field: str) -> str:
            idx = cols.get(field, -1)
            return row[idx].strip() if 0 <= idx < len(row) else ""

        rec = Record(
            cnpj=only_digits(cell("cnpj"))[:14],
            numero_anatel=cell("numero_anatel"),
            processo=cell("processo"),
            data_abertura=_norm_date(cell("data_abertura")),
            razao_social=cell("razao_social"),
            situacao=cell("situacao"),
            uf=cell("uf"),
        )
        if rec.cnpj or rec.processo or rec.razao_social:
            records.append(rec)
    return records


def snapshot_date_from_name(path: Path) -> str:
    """Extrai AAAAMMDD do nome do arquivo; senao usa a data de modificacao."""
    m = re.search(r"(\d{8})", path.name)
    if m:
        return m.group(1)
    import time

    return time.strftime("%Y%m%d", time.localtime(path.stat().st_mtime))
