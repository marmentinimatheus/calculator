"""Download das fontes: lista atual da Anatel (via dados.gov.br) e snapshots
historicos via Wayback Machine.

Nenhuma URL de arquivo e' hardcoded: o nome do recurso CSV muda a cada
publicacao, entao resolvemos a URL atual pela API CKAN do dados.gov.br e
enumeramos o historico pelo indice CDX do Wayback.
"""
from __future__ import annotations

import time
from dataclasses import dataclass
from pathlib import Path
from typing import Iterable

import requests

# Dataset da "Relacao de empresas autorizadas do SCM" no Portal de Dados Abertos.
DEFAULT_DATASET_ID = "empresas-autorizadas-scm"
CKAN_PACKAGE_SHOW = "https://dados.gov.br/api/3/action/package_show"
WAYBACK_CDX = "http://web.archive.org/cdx/search/cdx"

USER_AGENT = "scm-churn/0.1 (+pesquisa de dados publicos)"
_RETRY_BACKOFF = (2, 4, 8, 16)


def _get(url: str, *, params: dict | None = None, stream: bool = False) -> requests.Response:
    """GET com retry/backoff exponencial para falhas de rede transitorias."""
    last_exc: Exception | None = None
    for attempt, wait in enumerate((0, *_RETRY_BACKOFF)):
        if wait:
            time.sleep(wait)
        try:
            resp = requests.get(
                url,
                params=params,
                stream=stream,
                timeout=60,
                headers={"User-Agent": USER_AGENT},
            )
            resp.raise_for_status()
            return resp
        except requests.RequestException as exc:  # noqa: PERF203 - retry loop
            last_exc = exc
    raise RuntimeError(f"Falha ao buscar {url} apos {len(_RETRY_BACKOFF)} tentativas") from last_exc


@dataclass
class Resource:
    name: str
    url: str
    fmt: str


def ckan_csv_resources(dataset_id: str = DEFAULT_DATASET_ID) -> list[Resource]:
    """Resolve as URLs de CSV do dataset pela API CKAN do dados.gov.br."""
    resp = _get(CKAN_PACKAGE_SHOW, params={"id": dataset_id})
    payload = resp.json()
    resources = payload.get("result", {}).get("resources", [])
    out: list[Resource] = []
    for r in resources:
        fmt = (r.get("format") or "").lower()
        url = r.get("url") or ""
        if fmt == "csv" or url.lower().endswith(".csv"):
            out.append(Resource(name=r.get("name") or url, url=url, fmt=fmt or "csv"))
    return out


@dataclass
class Snapshot:
    timestamp: str  # AAAAMMDDhhmmss (UTC) do Wayback
    original: str

    @property
    def date(self) -> str:
        return self.timestamp[:8]

    @property
    def raw_url(self) -> str:
        # sufixo id_ retorna o arquivo original, sem o cabecalho HTML do Wayback.
        return f"https://web.archive.org/web/{self.timestamp}id_/{self.original}"


def wayback_snapshots(url: str) -> list[Snapshot]:
    """Lista todas as capturas (status 200) de uma URL, uma por digest."""
    resp = _get(
        WAYBACK_CDX,
        params={
            "url": url,
            "output": "json",
            "filter": "statuscode:200",
            "collapse": "digest",
        },
    )
    rows = resp.json()
    if not rows:
        return []
    header = rows[0]
    idx_ts = header.index("timestamp")
    idx_orig = header.index("original")
    snaps = [Snapshot(timestamp=row[idx_ts], original=row[idx_orig]) for row in rows[1:]]
    snaps.sort(key=lambda s: s.timestamp)
    return snaps


def download_to(url: str, dest: Path) -> Path:
    dest.parent.mkdir(parents=True, exist_ok=True)
    resp = _get(url, stream=True)
    with dest.open("wb") as fh:
        for chunk in resp.iter_content(chunk_size=1 << 16):
            if chunk:
                fh.write(chunk)
    return dest


def collect_snapshots(dataset_id: str, out_dir: Path) -> list[Path]:
    """Baixa o CSV atual + todas as capturas historicas para `out_dir`.

    Cada arquivo e' nomeado `AAAAMMDD-<n>.csv` para que o diff ordene por data.
    """
    out_dir.mkdir(parents=True, exist_ok=True)
    resources = ckan_csv_resources(dataset_id)
    if not resources:
        raise RuntimeError(
            f"Nenhum recurso CSV encontrado para o dataset '{dataset_id}'. "
            "Verifique o id ou passe as URLs manualmente."
        )

    saved: list[Path] = []
    seen_dates: dict[str, int] = {}

    def _name(date: str) -> Path:
        n = seen_dates.get(date, 0)
        seen_dates[date] = n + 1
        return out_dir / f"{date}-{n}.csv"

    today = time.strftime("%Y%m%d")
    for res in resources:
        # versao atual
        saved.append(download_to(res.url, _name(today)))
        # versoes historicas
        for snap in wayback_snapshots(res.url):
            try:
                saved.append(download_to(snap.raw_url, _name(snap.date)))
            except RuntimeError:
                continue  # captura ocasionalmente indisponivel; segue
    return saved


def _iter_dates(snaps: Iterable[Snapshot]) -> list[str]:
    return sorted({s.date for s in snaps})
