# Dashboard TMO — Captura de Valor 2026 (Power BI)

Pacote de especificação para construção do dashboard no Power BI, a partir da base
oficial `captura_valor_2026_atualizado_v6.sqlite` e do protótipo
`TMO_Captura_Valor_Report_4.html`.

> **Status:** documento de validação. Antes de construir o `.pbix`, aprovar requisitos,
> modelo de dados e wireframe com o responsável de negócio (TMO). Números conferidos
> por consulta direta à base; nada foi inventado. Itens marcados **[PV]** dependem de
> validação de negócio.

## Conteúdo
| Arquivo | Descrição |
|---|---|
| `00_Especificacao_Dashboard_Captura_Valor.md` | Documento mestre: resumo executivo, diagnóstico do HTML e da base, arquitetura, KPIs, requisitos funcionais/não funcionais, plano de testes e pontos de validação. |
| `01_Medidas_DAX.md` | Biblioteca de medidas DAX (base, tempo, comparação, status, governança, farol, títulos). |
| `02_Power_Query_M.md` | Scripts M de preparação dos dados (fato, dimensões, merges, calendário, governança). |
| `03_Wireframe_e_Especificacao_Visual.md` | Wireframe das 6 páginas e especificação visual (paleta, tipografia, cards, gráficos). |
| `04_Reconciliacao_SQL.sql` | Consultas de reconciliação fonte × Power BI (todas verificadas). |
| `wireframe_mockup.html` | Mockup navegável das 6 páginas para validação visual. |

## Números-âncora (verificados na base)
- Realizado monetário (ano): **R$ 227,8 mi** · Planejado (ano): **R$ 305,5 mi**
- YTD-maio: Realizado **R$ 210,3 mi** / Planejado **R$ 191,3 mi** → **Atingimento 109,9%**
- Realizado por torre: PDI **R$ 195,4 mi** · PE **R$ 19,6 mi** · TD **R$ 12,8 mi** · PEE **R$ 0**
- Status: Apurado **289** · Pendente **166** · Sem resultado **155**
- Qualidade: **73** ocorrências abertas (5 ERROR, 6 WARNING, 62 INFO)
- Grão da fato: **21.996** = 611 indicadores × 12 meses × 3 cenários

## Regra crítica
KPIs financeiros consideram **apenas** indicadores de unidade **"Valor Monetário"** e
linhas **`value_status = INFORMADO`** — a base mistura 18 unidades e somar tudo produz
número sem sentido. O cenário **Forecast** está **vazio** na carga atual.
