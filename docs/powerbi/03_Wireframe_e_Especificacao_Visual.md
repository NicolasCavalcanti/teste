# Wireframe das páginas e especificação visual

> Base para validação do layout. Cada visual responde a uma pergunta de negócio.
> Um mockup navegável está em `wireframe_mockup.html` (anexo).

---

## Especificação visual

### Paleta
| Uso | Cor | Hex |
|---|---|---|
| Institucional / primária | Azul-petróleo | `#0B4F6C` |
| Apoio | Azul claro | `#2E86AB` |
| Neutro fundo | Cinza-claro | `#F4F6F8` |
| Texto | Grafite | `#1C2833` |
| **Status — bom** | Verde | `#2E7D32` |
| **Status — atenção** | Âmbar | `#F9A825` |
| **Status — crítico** | Vermelho | `#C62828` |
| **Status — sem dado / N/A** | Cinza | `#9E9E9E` |

> Regra de acessibilidade: **status sempre com ícone + rótulo + cor** (nunca só cor).
> Ex.: `✓ No plano` / `▲ Atenção` / `✗ Crítico` / `— Sem dado`.

### Tipografia e espaçamento
- Fonte: **Segoe UI**.
- KPI (número grande): 28–36 pt, seminegrito.
- Títulos de visual: 14–16 pt.
- Rótulos/eixos: 10–12 pt.
- Grade de 12 colunas, margens de 16 px, respiro entre cards de 12 px.

### Padrão de card KPI
```
┌───────────────────────────┐
│ RÓTULO (11pt, cinza)       │
│ R$ 210,3 mi   (32pt)       │
│ ▲ +9,9% vs plano  (verde)  │
│ ▁▂▃▅▆ (mini-tendência)     │
└───────────────────────────┘
```

### Padrões de gráfico
- **Evolução temporal:** linhas (Planejado × Realizado × Meta), sem área saturada.
- **Comparação/ranking:** barras horizontais ordenadas, rótulo de valor + desvio.
- **Composição:** barra 100% empilhada ou treemap (evitar pizza com muitas fatias).
- **Explicação de variação:** waterfall (cascata).
- **Desempenho vs meta:** bullet/gauge discreto por torre.
- **Detalhe:** matriz/tabela apenas nas páginas gerenciais/operacionais, **não** na executiva.

---

## Página 1 — Visão Executiva
*Pergunta: o programa está batendo o plano e onde está o valor?*
```
┌──────────────────────────────────────────────────────────────────────┐
│ [Logo] Captura de Valor 2026 — posição de Maio/2026   [Torre][Mês] ⟲  │  Cabeçalho + filtros
├───────────┬───────────┬───────────┬───────────┬────────────────────────┤
│ Realizado │ Planejado │Atingimento│  Desvio   │  Forecast (aviso PV-3) │  4–5 KPIs
│ R$210,3mi │ R$191,3mi │  109,9%✓  │ +R$19,0mi │  "não preenchido"      │
├───────────┴───────────┴───────────┴───────────┴────────────────────────┤
│  Curva acumulada Planejado × Realizado (linha)   │ Participação p/ torre │
│                                                  │ (barra 100% / treemap)│
├───────────────────────────────┬──────────────────┴───────────────────────┤
│ Top 5 projetos — contribuição │ Top 5 projetos — maior desvio negativo    │
│ (barras)                      │ (barras vermelhas)                        │
├───────────────────────────────┴───────────────────────────────────────────┤
│ Rodapé: fonte, arquivo de origem e data/hora da carga (etl_carga)          │
└────────────────────────────────────────────────────────────────────────────┘
```

## Página 2 — Desempenho & Desvios
*Pergunta: por que desviou? Como evolui no tempo?*
- Colunas agrupadas **Planejado × Realizado por mês**.
- **Waterfall** Planejado → Realizado por projeto/alavanca.
- Linha de **atingimento % mês a mês**.
- Cartões de variação **MoM** e **vs período anterior**.
- Quebra por **alavanca N2** (Receita/OPEX/CAPEX/Qualidade…).

## Página 3 — Torres & Projetos
*Pergunta: qual torre/projeto contribui ou atrasa?*
- Ranking de torres (PDI, PE, TD, PEE) com atingimento (bullet).
- Matriz Projeto × (Planejado, Realizado, Desvio, Atingimento, Participação).
- Drill-down torre → projeto → responsável.
- Botão **drill-through** para o detalhe do indicador.

## Página 4 — Apuração & Status
*Pergunta: o que falta apurar?*
- **Funil** por status: Apurado (289) · Pendente (166) · Sem resultado (155).
- Valor/qtd **pendente por responsável** e **por torre**.
- % de apuração e indicadores com `acompanhamento_2026 = "Necessário revisão"` (474).

## Página 5 — Detalhe do Indicador (drill-through)
*Pergunta: rastreabilidade até o registro.*
- Cabeçalho: indicador_n3, objetivo, torre, projeto, responsável, unidade, cadência, origem.
- Curva mensal Planejado × Realizado do indicador.
- Tabela de valores mensais por cenário.
- Flags de qualidade do registro (duplicado/incompleto).

## Página 6 — Governança & Definições
*Pergunta: interpretação correta e transparência.*
- **Glossário** e definição de cada KPI (fonte: `data_dictionary`).
- **Ocorrências de qualidade** por severidade/tipo (73 abertas: 5 ERROR, 6 WARNING, 62 INFO).
- Regras de negócio e **pontos de validação (PV-1…PV-10)**.
- Carimbo de atualização (arquivo, data/hora, SHA da carga).

---

## Comportamento de filtros e navegação
- Segmentações sincronizadas: **Torre, Projeto, Responsável, Status, Alavanca, Mês**.
- Botão **Limpar filtros**; medida-título mostra a seleção atual.
- Toggle **Valor × Quantidade** e **Mensal × Acumulado** (campos de parâmetro).
- Tooltips personalizados (Planejado/Realizado/Desvio/Atingimento).
