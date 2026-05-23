"""Pipeline para descobrir provedores SCM (Anatel) que deixaram de ser ativos.

O sinal de churn é: a empresa apareceu na lista de autorizadas do SCM em algum
momento e NÃO aparece mais na lista atual. As datas e o numero da Anatel saem
dos snapshots da propria lista, e podem ser refinados com a base de CNPJ da
Receita Federal.
"""

__version__ = "0.1.0"
