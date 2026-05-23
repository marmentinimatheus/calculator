"""CLI do pipeline de churn de SCM.

Subcomandos:
  fetch    baixa o CSV atual + snapshots historicos (Anatel via dados.gov.br + Wayback)
  diff     gera o BD de inativos a partir de uma pasta de snapshots
  enrich   preenche datas societarias via dump da Receita (ou API por CNPJ)
  run      fetch + diff (e enrich, se --rfb-dir/--api forem dados)
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path


def _cmd_fetch(args: argparse.Namespace) -> int:
    from .sources import collect_snapshots

    saved = collect_snapshots(args.dataset, Path(args.snapshots_dir))
    print(f"{len(saved)} arquivos salvos em {args.snapshots_dir}")
    return 0


def _cmd_diff(args: argparse.Namespace) -> int:
    from .pipeline import find_inactive, write_csv, write_db

    rows = find_inactive(Path(args.snapshots_dir))
    write_csv(rows, Path(args.out_csv))
    write_db(rows, Path(args.db))
    print(f"{len(rows)} provedores inativos -> {args.out_csv} e {args.db}")
    return 0


def _cmd_enrich(args: argparse.Namespace) -> int:
    db = Path(args.db)
    if args.rfb_dir:
        from .enrich import apply_rfb_to_db

        n = apply_rfb_to_db(db, Path(args.rfb_dir))
        print(f"{n} registros enriquecidos pelo dump da Receita")
    if args.api:
        from .enrich import apply_api_to_db

        n = apply_api_to_db(db, sleep_s=args.api_sleep)
        print(f"{n} registros enriquecidos pela API de CNPJ")
    if not args.rfb_dir and not args.api:
        print("Nada a fazer: passe --rfb-dir e/ou --api", file=sys.stderr)
        return 2
    return 0


def _cmd_run(args: argparse.Namespace) -> int:
    rc = _cmd_fetch(args)
    if rc:
        return rc
    rc = _cmd_diff(args)
    if rc:
        return rc
    if args.rfb_dir or args.api:
        rc = _cmd_enrich(args)
    return rc


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(prog="scm-churn", description=__doc__)
    sub = p.add_subparsers(dest="cmd", required=True)

    def add_common(sp):
        sp.add_argument("--snapshots-dir", default="data/snapshots")
        sp.add_argument("--db", default="out/scm_inativos.sqlite")
        sp.add_argument("--out-csv", default="out/scm_inativos.csv")
        sp.add_argument("--dataset", default="empresas-autorizadas-scm")
        sp.add_argument("--rfb-dir", default=None,
                        help="pasta com Estabelecimentos*.zip da Receita")
        sp.add_argument("--api", action="store_true",
                        help="enriquece via BrasilAPI por CNPJ")
        sp.add_argument("--api-sleep", type=float, default=1.0)

    for name, fn in (("fetch", _cmd_fetch), ("diff", _cmd_diff),
                     ("enrich", _cmd_enrich), ("run", _cmd_run)):
        sp = sub.add_parser(name)
        add_common(sp)
        sp.set_defaults(func=fn)
    return p


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
