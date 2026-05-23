"""Constroi o conjunto de inativos a partir dos snapshots da lista de SCM.

Logica de churn: para cada empresa, olhamos em quais snapshots (ordenados por
data) ela aparece. Quem NAO esta no snapshot mais recente, mas apareceu antes,
e' considerada inativa. A janela de fechamento fica entre o ultimo snapshot em
que apareceu e o primeiro snapshot seguinte em que sumiu.
"""
from __future__ import annotations

import sqlite3
from dataclasses import dataclass, field
from pathlib import Path

from .parse import Record, parse_csv, snapshot_date_from_name


@dataclass
class Timeline:
    key: str
    cnpj: str = ""
    numero_anatel: str = ""
    processo: str = ""
    razao_social: str = ""
    uf: str = ""
    data_abertura: str = ""        # menor data de ato observada
    seen_dates: list[str] = field(default_factory=list)

    def update(self, rec: Record, snap_date: str) -> None:
        self.seen_dates.append(snap_date)
        if not self.cnpj and rec.cnpj:
            self.cnpj = rec.cnpj
        if not self.numero_anatel and rec.numero_anatel:
            self.numero_anatel = rec.numero_anatel
        if not self.processo and rec.processo:
            self.processo = rec.processo
        if not self.razao_social and rec.razao_social:
            self.razao_social = rec.razao_social
        if not self.uf and rec.uf:
            self.uf = rec.uf
        if rec.data_abertura:
            if not self.data_abertura or rec.data_abertura < self.data_abertura:
                self.data_abertura = rec.data_abertura

    @property
    def last_seen(self) -> str:
        return max(self.seen_dates)

    @property
    def first_seen(self) -> str:
        return min(self.seen_dates)


@dataclass
class Inactive:
    cnpj: str
    numero_anatel: str
    data_abertura: str
    data_fechamento: str          # estimativa (ver janela abaixo)
    fechamento_apos: str          # ultimo snapshot em que apareceu (limite inferior)
    fechamento_ate: str           # primeiro snapshot em que sumiu (limite superior)
    razao_social: str
    processo: str
    uf: str
    first_seen: str
    last_seen: str


def _fmt(yyyymmdd: str) -> str:
    if len(yyyymmdd) == 8 and yyyymmdd.isdigit():
        return f"{yyyymmdd[:4]}-{yyyymmdd[4:6]}-{yyyymmdd[6:]}"
    return yyyymmdd


def find_inactive(snapshots_dir: Path) -> list[Inactive]:
    files = sorted(
        (p for p in snapshots_dir.glob("*.csv")),
        key=lambda p: snapshot_date_from_name(p),
    )
    if len(files) < 2:
        raise RuntimeError(
            f"Preciso de pelo menos 2 snapshots em {snapshots_dir} para detectar churn; "
            f"encontrei {len(files)}."
        )

    snap_dates = [snapshot_date_from_name(p) for p in files]
    latest_date = max(snap_dates)

    timelines: dict[str, Timeline] = {}
    for path, sdate in zip(files, snap_dates):
        for rec in parse_csv(path):
            key = rec.key()
            tl = timelines.get(key)
            if tl is None:
                tl = timelines[key] = Timeline(key=key)
            tl.update(rec, sdate)

    ordered_dates = sorted(set(snap_dates))

    def next_snapshot_after(date: str) -> str:
        for d in ordered_dates:
            if d > date:
                return d
        return ""

    inactive: list[Inactive] = []
    for tl in timelines.values():
        if tl.last_seen >= latest_date:
            continue  # ainda presente no snapshot mais recente => ativo
        gap_start = tl.last_seen
        gap_end = next_snapshot_after(tl.last_seen)
        inactive.append(
            Inactive(
                cnpj=tl.cnpj,
                numero_anatel=tl.numero_anatel,
                data_abertura=tl.data_abertura,
                data_fechamento=_fmt(gap_end or gap_start),
                fechamento_apos=_fmt(gap_start),
                fechamento_ate=_fmt(gap_end),
                razao_social=tl.razao_social,
                processo=tl.processo,
                uf=tl.uf,
                first_seen=_fmt(tl.first_seen),
                last_seen=_fmt(tl.last_seen),
            )
        )
    inactive.sort(key=lambda x: (x.last_seen, x.razao_social))
    return inactive


SCHEMA = """
CREATE TABLE IF NOT EXISTS inativos (
    cnpj             TEXT,
    numero_anatel    TEXT,
    data_abertura    TEXT,
    data_fechamento  TEXT,
    fechamento_apos  TEXT,
    fechamento_ate   TEXT,
    razao_social     TEXT,
    processo         TEXT,
    uf               TEXT,
    first_seen       TEXT,
    last_seen        TEXT,
    rfb_situacao     TEXT,
    rfb_data_inicio  TEXT,
    rfb_data_baixa   TEXT,
    PRIMARY KEY (cnpj, processo, numero_anatel)
);
"""


def write_db(rows: list[Inactive], db_path: Path) -> None:
    db_path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(db_path)
    try:
        conn.executescript(SCHEMA)
        conn.execute("DELETE FROM inativos")
        conn.executemany(
            """INSERT OR REPLACE INTO inativos
               (cnpj, numero_anatel, data_abertura, data_fechamento,
                fechamento_apos, fechamento_ate, razao_social, processo, uf,
                first_seen, last_seen)
               VALUES (?,?,?,?,?,?,?,?,?,?,?)""",
            [
                (
                    r.cnpj, r.numero_anatel, r.data_abertura, r.data_fechamento,
                    r.fechamento_apos, r.fechamento_ate, r.razao_social, r.processo,
                    r.uf, r.first_seen, r.last_seen,
                )
                for r in rows
            ],
        )
        conn.commit()
    finally:
        conn.close()


def write_csv(rows: list[Inactive], csv_path: Path) -> None:
    import csv as _csv

    csv_path.parent.mkdir(parents=True, exist_ok=True)
    with csv_path.open("w", newline="", encoding="utf-8") as fh:
        w = _csv.writer(fh)
        w.writerow(
            [
                "cnpj", "numero_anatel", "data_abertura", "data_fechamento",
                "fechamento_apos", "fechamento_ate", "razao_social", "processo",
                "uf", "first_seen", "last_seen",
            ]
        )
        for r in rows:
            w.writerow(
                [
                    r.cnpj, r.numero_anatel, r.data_abertura, r.data_fechamento,
                    r.fechamento_apos, r.fechamento_ate, r.razao_social, r.processo,
                    r.uf, r.first_seen, r.last_seen,
                ]
            )
