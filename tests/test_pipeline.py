"""Testa o diff de churn e o parser tolerante a schema com dados sinteticos."""
from pathlib import Path

from scm_churn.parse import parse_csv
from scm_churn.pipeline import find_inactive


def _write(path: Path, text: str, encoding="utf-8"):
    path.write_bytes(text.encode(encoding))


def test_parser_semicolon_latin1_accents(tmp_path: Path):
    csv = (
        "Razão Social;CNPJ;Número do Ato;Nº do Processo;Data do Ato;Situação;UF\n"
        "PROVEDOR ALFA LTDA;11.111.111/0001-11;1234;53500.000001/2010;01/03/2010;Ativa;SP\n"
    )
    p = tmp_path / "20100401-0.csv"
    _write(p, csv, encoding="latin-1")
    recs = parse_csv(p)
    assert len(recs) == 1
    r = recs[0]
    assert r.cnpj == "11111111000111"
    assert r.numero_anatel == "1234"
    assert r.data_abertura == "2010-03-01"
    assert r.razao_social.startswith("PROVEDOR ALFA")


def test_churn_detection(tmp_path: Path):
    snaps = tmp_path / "snaps"
    snaps.mkdir()
    header = "Razao Social;CNPJ;Numero do Ato;Processo;Data do Ato\n"
    alfa = "ALFA;11.111.111/0001-11;100;p1;01/01/2010\n"
    beta = "BETA;22.222.222/0001-22;200;p2;01/06/2012\n"
    gama = "GAMA;33.333.333/0001-33;300;p3;01/01/2015\n"

    _write(snaps / "20130101-0.csv", header + alfa + beta)           # alfa, beta
    _write(snaps / "20160101-0.csv", header + alfa + gama)           # beta sumiu
    _write(snaps / "20200101-0.csv", header + alfa)                  # gama sumiu

    inactive = find_inactive(snaps)
    by_cnpj = {r.cnpj: r for r in inactive}

    # alfa esta no snapshot mais recente => ativo, nao entra
    assert "11111111000111" not in by_cnpj
    # beta sumiu entre 2013 e 2016
    assert "22222222000122" in by_cnpj
    b = by_cnpj["22222222000122"]
    assert b.data_abertura == "2012-06-01"
    assert b.numero_anatel == "200"
    assert b.fechamento_apos == "2013-01-01"
    assert b.fechamento_ate == "2016-01-01"
    # gama sumiu entre 2016 e 2020
    assert "33333333000133" in by_cnpj
    g = by_cnpj["33333333000133"]
    assert g.fechamento_apos == "2016-01-01"
    assert g.fechamento_ate == "2020-01-01"
