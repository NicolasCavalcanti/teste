# Dashboard TMO — Captura de Valor 2026
## Especificação funcional, modelo de dados e projeto visual (Power BI)

> Documento de validação. Antes da construção final do `.pbix`, os requisitos, o
> modelo de dados e o wireframe aqui descritos devem ser aprovados pelo responsável
> de negócio (TMO). Nenhum número, meta ou regra foi inventado: tudo o que consta
> deste documento foi extraído da base oficial `captura_valor_2026_atualizado_v6.sqlite`
> ou do protótipo `TMO_Captura_Valor_Report_4.html`. Onde a base não permite concluir
> uma regra, o item está marcado como **[PV] Ponto de Validação**.

- **Fonte oficial de dados:** `captura_valor_2026_atualizado_v6.sqlite` (carga `load_id=1`, planilha *Acompanhamento Capturas de valor 2026 (6).xlsx* / aba *Mapeamento de Alavancas 2026*, SHA-256 registrado em `etl_carga`).
- **Referência visual:** `TMO_Captura_Valor_Report_4.html` (protótipo em D3.js + Chart.js).
- **Data de referência do relatório:** julho/2026 (último mês fechado de realizado ≈ **maio/2026**; junho parcial).

---

## 1. Resumo executivo

### 1.1 O que é
O **TMO (Escritório de Transformação)** acompanha as **iniciativas de captura de valor 2026**
do grupo Equatorial. A base contém **611 indicadores** distribuídos em **4 torres**
(PE, PDI, TD, PEE) e **19 projetos**, medidos **mês a mês** em **3 cenários**:
**Planejado**, **Realizado** e **Forecast**. O objetivo do dashboard é responder, de
forma executiva e rastreável, **quanto valor foi planejado, quanto foi efetivamente
capturado (realizado/apurado), onde estão os desvios e o que ainda falta apurar.**

### 1.2 Público-alvo e decisões apoiadas
| Público | Decisão que o dashboard apoia |
|---|---|
| **Liderança executiva / CFO / Diretoria** | O programa está batendo a meta de captura? Onde concentrar atenção? |
| **Líder do TMO** | Quais torres/projetos estão abaixo do plano? Qual o forecast de fechamento do ano? |
| **Gestores de torre / donos de projeto** | Meu projeto está no azul ou no vermelho? Qual meu desvio vs. plano? |
| **Analistas / responsáveis de indicador** | Quais indicadores estão pendentes de apuração? Quais têm problema de qualidade de dado? |
| **Governança de dados** | Quais registros têm inconsistência, duplicidade ou campo obrigatório ausente? |

### 1.3 Principais números da base (âncoras de reconciliação — valores monetários)
> ⚠️ Regra crítica: os indicadores têm **18 unidades de medida diferentes** (R$, %, MWh,
> unidades, toneladas…). **Somar `valor` sem filtrar unidade produz número sem sentido.**
> Todos os KPIs financeiros abaixo consideram **apenas `Unidade = "Valor Monetário"`**
> e **apenas linhas `value_status = INFORMADO`**.

| Indicador (monetário) | Valor |
|---|---:|
| Planejado — ano cheio 2026 | **R$ 305,5 mi** |
| Realizado — informado (acumulado até jun/26) | **R$ 227,8 mi** |
| Planejado — YTD até maio (último mês fechado) | **R$ 191,3 mi** |
| Realizado — YTD até maio | **R$ 210,3 mi** |
| **Atingimento YTD-maio** | **109,9%** (acima do plano) |
| Realizado por torre | PDI R$ 195,4 mi · PE R$ 19,6 mi · TD R$ 12,8 mi · **PEE R$ 0** |

### 1.4 Principais melhorias em relação ao HTML
1. **Fonte única e governada:** o HTML lê um arquivo/planilha carregada manualmente ("Conectar à base de dados"); o Power BI passa a consumir o modelo estrela já existente na base, com atualização controlada.
2. **Correção do erro de unidade:** o protótipo trata "R$" de forma implícita; a solução separa explicitamente KPIs monetários dos demais, evitando somar unidades incompatíveis.
3. **Cenário Forecast tornado explícito:** hoje o Forecast está **100% vazio** na base — o dashboard sinaliza isso em vez de exibir zero silenciosamente.
4. **Farol de status com texto + ícone,** não só cor (acessibilidade).
5. **Camada de governança de dados** integrada (73 ocorrências abertas), hoje dispersa no HTML.
6. **Navegação executivo → gerencial → operacional** com drill-through até o indicador de origem.

---

## 2. Diagnóstico do HTML (protótipo)

O protótipo (`TMO_Captura_Valor_Report_4.html`, D3.js + Chart.js) organiza-se em 5 seções:
**Visão executiva**, **Torres e iniciativas**, **Desvios e forecast**, **Governança da
captura** e **Detalhe do indicador/iniciativa**.

### 2.1 Pontos positivos (manter o conceito)
- Estrutura de páginas coerente com a jornada de análise (executivo → detalhe).
- Uso de **curva acumulada planejado × realizado**, **participação por torre/projeto**,
  **waterfall de variação** e **funil de apuração** — todos pertinentes ao negócio.
- Presença de uma aba de **governança** (ocorrências por tipo/severidade).
- Filtro de "mês de fechamento" (conceito de mês corrente).

### 2.2 Problemas encontrados
| # | Problema | Impacto |
|---|---|---|
| P1 | Distinção **"validado × reportado × realizado × meta"** não tem correspondência 1:1 na base (que só tem cenários Planejado/Realizado/Forecast + `status` + `value_status`). | Risco de números divergentes. **[PV]** |
| P2 | Dados carregados manualmente no navegador (sem governança de atualização). | Baixa confiabilidade/rastreabilidade. |
| P3 | Cores como único recurso de status. | Acessibilidade. |
| P4 | Muitos gráficos por página (densidade alta na visão executiva). | Ruído; dificulta leitura executiva. |
| P5 | "Forecast anual por projeto" exibido, mas base de forecast está vazia. | Mostraria zeros enganosos. |
| P6 | Mistura de unidades em agregações de "captura". | Número financeiro incorreto. |

### 2.3 Classificação elemento a elemento
| Elemento do HTML | Decisão | Como fica no Power BI |
|---|---|---|
| Botão "Conectar à base" / troca de base | **Remover** | Conexão governada via Power Query (SQLite/dataflow). |
| Curva acumulada planejado × validado × reportado | **Combinar/Melhorar** | Um gráfico de linhas Planejado × Realizado × Meta acumulados; "validado/reportado" = `status` do realizado. **[PV]** |
| Mês corrente planejado × realizado | **Manter** | Gráfico de colunas agrupadas por mês. |
| Participação por projeto/torre (donut) | **Melhorar** | Barra 100% empilhada ou treemap (evitar pizza com muitas fatias). |
| Top 5 contribuições / Top 5 em risco | **Manter** | Barras ordenadas com rótulo de desvio. |
| Waterfall planejado → validado | **Manter** | Visual waterfall nativo (Cascata). |
| Forecast anual por projeto | **Substituir** | Card de aviso "Forecast não preenchido" enquanto cenário estiver vazio. |
| Funil de apuração | **Manter/Melhorar** | Funil por `status` (Apurado/Pendente/Sem resultado). |
| Valor pendente por responsável/torre | **Manter** | Barras. |
| Ocorrências por tipo/severidade | **Manter** | Página de Governança. |
| Detalhe do indicador (curva mensal, valores mensais) | **Manter** | Página de drill-through. |
| Filtros na fonte (SQL) | **Substituir** | Segmentações nativas do Power BI. |

> **Diretriz:** não replicar erros do HTML. Em especial P1, P5 e P6 são corrigidos por design.

---

## 3. Diagnóstico da base de dados

### 3.1 Estrutura atual (já é um modelo estrela)
A base **já vem modelada dimensionalmente** — vantagem importante. Tabelas relevantes:

| Tabela | Tipo | Linhas | Grão |
|---|---|---:|---|
| `fact_captura_valor_mensal` | **Fato** | 21.996 | indicador × mês × cenário |
| `dim_indicador` | Dimensão (larga) | 611 | 1 linha por indicador |
| `dim_tempo` | Dimensão calendário | 12 | 1 linha por mês de 2026 |
| `dim_cenario` | Dimensão | 3 | Planejado / Realizado / Forecast |
| `dim_torre` | Dimensão | 4 | PE, PDI, TD, PEE |
| `dim_projeto` | Dimensão | 19 | projeto (FK torre) |
| `dim_responsavel` | Dimensão | 31 | responsável (nome/email) |
| `dim_empresa` | Dimensão | 19 | empresa/UF |
| `dim_status` | Dimensão | 3 | Sem resultado / Pendente Apuração / Apurado |
| `dim_classificacao` | Dimensão | 11 | alavanca N1 × N2 |
| `dim_unidade_medida` | Dimensão | 18 | unidade do indicador |
| `dim_origem` | Dimensão | 4 | BC Original / Captura Adicional / Suporte / A Confirmar |
| `data_quality_issue` | Governança | 73 | ocorrências de qualidade |
| `data_dictionary` | Governança | 125 | dicionário de dados |
| `etl_carga` | Governança | 1 | metadados da carga |
| `historico_indicador`, `raw_mapeamento`, `source_column_metadata` | Auditoria/ETL | — | não usar no modelo analítico |

### 3.2 Granularidade da fato
`fact_captura_valor_mensal` = **1 linha por (indicador, mês, cenário)** → 611 × 12 × 3 = 21.996.
Colunas: `valor` (REAL, nula quando não informado), `value_status` (INFORMADO / NAO_INFORMADO),
`source_column`, `cenario_id`, `tempo_id`, `indicador_id`.

### 3.3 Qualidade dos dados — achados objetivos
| Achado | Evidência | Tratamento proposto |
|---|---|---|
| **Fato majoritariamente vazio** | 21.177 de 21.996 linhas com `valor` nulo (`NAO_INFORMADO`); apenas **819 INFORMADO**. | Medidas ignoram nulos; é esperado (calendário completo × cadências diferentes). |
| **Forecast 100% vazio** | Soma de `valor` do cenário Forecast = nulo. | **[PV]** Confirmar se forecast será alimentado; até lá, exibir aviso. |
| **Unidades heterogêneas** | 18 unidades; 248 monetárias, 170 "unidades", 77 "%". | **KPIs financeiros filtram `Valor Monetário`.** |
| **Realizado incompleto a partir de jun/26** | jun tem 9 registros; jul+ praticamente vazio; jan–mai completos. | Cálculo de atingimento usa **último mês fechado**; meses futuros só têm plano. |
| **Torre PEE sem realizado monetário** | R$ 0 realizado em PEE. | **[PV]** Confirmar se é real (sem captura) ou apuração pendente. |
| **Chaves de negócio duplicadas** | `is_duplicate_business_key=1` em 2 indicadores. | Sinalizar na página de governança; **[PV]**. |
| **Registro incompleto** | `is_incomplete=1` em 1 indicador; 1 linha "fantasma" com dimensões nulas. | Excluir a linha nula no Power Query; marcar incompleto. |
| **474 indicadores "Necessário revisão"** | `acompanhamento_2026 = 'Necessário revisão'`. | **[PV]** Priorizar revisão de negócio. |
| **73 ocorrências de qualidade abertas** | 5 ERROR, 6 WARNING, 62 INFO (`data_quality_issue`, todas `OPEN`). | Página de governança com filtro por severidade. |
| **Torres sem nome** | `dim_torre.nome` nulo (só código). | Criar rótulo amigável **[PV: nomes oficiais das torres]**. |
| **Empresa/responsável "A Definir"** | 92 indicadores com empresa "A Definir". | Manter como categoria explícita (não nulo). |

### 3.4 Campos necessários × ausentes
- **Necessários e presentes:** valor, cenário, mês, torre, projeto, responsável, status, unidade, classificação (alavanca), origem, objetivo, cadência.
- **Ausentes / não confiáveis para o dashboard:**
  - **Meta numérica por indicador** — `indicador_meta`/`potencial_anual_superior` vêm **em branco** na amostra. **[PV]** Sem meta explícita, "Meta" é aproximada pelo **Planejado**.
  - **Forecast numérico** — cenário existe mas está vazio (ver acima).
  - **% de conclusão / prazo / marcos de projeto** (pedidos na Etapa 9, pág. Projetos) — **não existem na base**. **[PV]**.
  - **Nomes oficiais das torres** e **datas de início/fim** de parte dos indicadores (2 ausentes cada).

### 3.5 Riscos de atualização/manutenção
- Origem é uma **planilha Excel** carregada por ETL → risco de mudança de layout de colunas (`source_column_metadata` mostra 104 colunas mapeadas por posição). Query folding não se aplica a SQLite/Excel: preferir **importação** e não DirectQuery.
- Ausência de metas e forecast compromete indicadores de "atingimento vs meta" e "gap de forecast".

### 3.6 Recomendações para a fonte
1. Popular o cenário **Forecast** e as **metas numéricas** por indicador.
2. Padronizar **nomes de torre** e resolver as 2 chaves duplicadas + 1 incompleto.
3. Definir empresa/responsável dos 92+ registros "A Definir".
4. Manter o `etl_carga` (SHA-256 + timestamp) como **carimbo de atualização** exibido no dashboard.

---

## 4. Arquitetura de dados proposta (modelo estrela)

Mantém-se o desenho existente, **enxugado** para o modelo analítico. Tabelas de
auditoria/ETL (`raw_mapeamento`, `historico_indicador`, `source_column_metadata`,
`dominio_origem_planilha`, `sqlite_sequence`) **não entram** no modelo.

### 4.1 Tabela fato
**`Fato Captura` (de `fact_captura_valor_mensal`)**
- Finalidade: valor mensal capturado/planejado por indicador e cenário.
- Grão: indicador × mês × cenário.
- Chaves estrangeiras: `indicador_id`, `tempo_id`, `cenario_id`.
- Colunas: `valor`, `value_status`.
- Cardinalidade dos relacionamentos: **N:1** para todas as dimensões; filtro **unidirecional** (dimensão → fato).

### 4.2 Dimensões
| Dimensão | Chave | Campos principais | Relaciona com |
|---|---|---|---|
| `Dim Indicador` | `indicador_id` | indicador_n3, objetivo, cadência, input_eqtl, tipo_registro, origem, acompanhamento_2026, flags de qualidade | Fato (N:1) |
| `Dim Tempo` | `tempo_id` (AAAAMM) | data_referencia, ano, mês nº, mês nome, trimestre, semestre, ano_mes | Fato (N:1) — **tabela calendário oficial** |
| `Dim Cenário` | `cenario_id` | Planejado / Realizado / Forecast | Fato (N:1) |
| `Dim Torre` | `torre_id` | código, nome | Dim Indicador / Dim Projeto |
| `Dim Projeto` | `projeto_id` | nome, escopo_tmo, torre_id | Dim Indicador |
| `Dim Responsável` | `responsavel_id` | nome, email, ativo | Dim Indicador |
| `Dim Empresa` | `empresa_id` | nome (UF) | Dim Indicador |
| `Dim Status` | `status_id` | Apurado / Pendente / Sem resultado | Dim Indicador |
| `Dim Classificação` | `classificacao_id` | alavanca_n1, alavanca_n2 | Dim Indicador |
| `Dim Unidade` | `unidade_id` | código da unidade | Dim Indicador |
| `Dim Origem` | `origem_id` | BC Original / Adicional / Suporte / A Confirmar | Dim Indicador |

### 4.3 Decisão de modelagem (flat vs. floco)
`dim_indicador` já contém as FKs para todas as demais dimensões. Duas opções:

- **Opção A (recomendada): "estrela achatada".** Materializar em `Dim Indicador`, via
  Power Query, as **descrições** de torre/projeto/responsável/empresa/status/classificação/unidade/origem
  (merge). A fato relaciona-se **apenas** com `Dim Indicador`, `Dim Tempo` e `Dim Cenário`.
  Menos relacionamentos, filtros mais simples, melhor performance.
- **Opção B: estrela em floco.** Manter as dimensões separadas relacionadas a `Dim Indicador`.
  Mais fiel ao banco, porém cria caminho de filtro em 2 saltos (snowflake).

> Recomenda-se **Opção A** para a camada de consumo, preservando os IDs para rastreabilidade.
> Todos os relacionamentos **1→N, filtro único**; **sem** bidirecional; **sem** muitos-para-muitos.

### 4.4 Diagrama lógico
```
                 ┌───────────────┐
                 │   Dim Tempo   │ (calendário 2026)
                 └──────┬────────┘
                        │ 1
                        │
                        ▼ N
┌──────────────┐   ┌─────────────────────────┐   ┌───────────────┐
│ Dim Cenário  │ 1 │   Fato Captura           │ N │ Dim Indicador │
│ (Plan/Real/  ├──►│  (indicador×mês×cenário) │◄──┤ + torre/proj/ │
│  Forecast)   │ N │  valor, value_status     │ 1 │  resp/empresa/│
└──────────────┘   └─────────────────────────┘   │  status/aluma │
                                                  │  /unid/origem │
                                                  └───────────────┘
        (Opção A: atributos das demais dimensões materializados em Dim Indicador)
```

---

## 5. Preparação no Power Query (resumo — detalhe em `02_Power_Query_M.md`)

1. **Fonte:** `Sqlite.Database()` (ou conversão prévia para dataflow/Excel governado).
2. **Fato:** carregar `fact_captura_valor_mensal`; tipar `valor` como decimal; manter nulos
   (não substituir por 0 — nulo ≠ zero de captura).
3. **Dim Indicador:** carregar `dim_indicador`; **merge** com dim_torre, dim_projeto,
   dim_responsavel, dim_empresa, dim_status, dim_classificacao, dim_unidade_medida, dim_origem
   para trazer descrições (Opção A). **Remover a linha "fantasma"** com dimensões nulas.
4. **Padronização:** limpar `alavanca_n1` (remover sufixo `_N1`), tratar nulos de `alavanca_n2`
   como "Não classificado", criar rótulo de torre.
5. **Dim Tempo:** usar `dim_tempo`; marcar como **Tabela de Datas** do modelo; **desativar Auto Date/Time**.
6. **Flags:** manter `is_duplicate_business_key`, `is_incomplete`, `acompanhamento_2026` para governança.
7. **Governança:** carregar `data_quality_issue` (para página de qualidade) e `etl_carga` (carimbo de atualização).
8. **Não carregar** tabelas de auditoria/ETL no modelo de consumo.

> Prioriza-se transformação no Power Query (nomes, tipos, merges, limpeza) em vez de DAX.

---

## 6. Catálogo de KPIs

> Convenção: KPIs **financeiros** filtram `Unidade = "Valor Monetário"` e `value_status=INFORMADO`.
> "Realizado" = cenário REALIZADO; "Planejado" = cenário PLANEJADO; "Meta" ≈ Planejado enquanto
> não houver meta numérica própria **[PV]**.

| KPI (exibição) | Fórmula (conceito) | Unidade | Interpretação / alerta |
|---|---|---|---|
| **Valor Realizado (YTD)** | Σ valor · cenário=Realizado · até último mês fechado | R$ | Total capturado no ano |
| **Valor Planejado (YTD)** | Σ valor · cenário=Planejado · mesmo período | R$ | Base de comparação |
| **Atingimento %** | Realizado YTD ÷ Planejado YTD | % | ≥100% verde · 90–100% atenção · <90% crítico **[PV: faixas]** |
| **Desvio absoluto** | Realizado − Planejado | R$ | Positivo = ganho adicional |
| **Desvio %** | (Realizado − Planejado) ÷ Planejado | % | Sinaliza gap |
| **Planejado ano cheio** | Σ valor · cenário=Planejado · 12 meses | R$ | R$ 305,5 mi |
| **Realizado acumulado** | Σ valor · Realizado, acumulado no tempo | R$ | Curva de captura |
| **Participação por torre/projeto** | Realizado do item ÷ Realizado total | % | Concentração |
| **Ranking de projetos** | RANKX por Realizado | nº | Top contribuições / em risco |
| **Indicadores Apurados** | Distinct indicadores · status=Apurado | nº | 289 na base |
| **Indicadores Pendentes** | Distinct · status=Pendente Apuração | nº | 166 |
| **Indicadores Sem resultado** | Distinct · status=Sem resultado | nº | 155 |
| **% Apuração** | Apurados ÷ total de indicadores | % | Maturidade da apuração |
| **Ocorrências de qualidade (abertas)** | Count `data_quality_issue` status=OPEN | nº | 73 (5 ERROR) |
| **Forecast** | Σ valor · cenário=Forecast | R$ | **Vazio hoje → aviso [PV]** |

Detalhamento completo (nome técnico, fórmula DAX, origem, formato) em `01_Medidas_DAX.md`.

---

## 7. Medidas DAX (resumo — biblioteca completa em `01_Medidas_DAX.md`)

Organização em grupos: **_Base**, **_Financeiro**, **_Tempo**, **_Comparação**,
**_Status/Contagem**, **_Governança**, **_Títulos/UX**. Princípios: usar `VAR`, medidas
em vez de colunas calculadas, nomenclatura consistente, tratar cenário vazio (Forecast),
mensagem de "sem dados". Exemplo de base:

```DAX
Valor Realizado =
CALCULATE (
    SUM ( 'Fato Captura'[valor] ),
    'Dim Cenário'[codigo] = "REALIZADO",
    'Dim Indicador'[unidade] = "Valor Monetário",
    'Fato Captura'[value_status] = "INFORMADO"
)
```

---

## 8. Estrutura de páginas do dashboard

| Pág. | Nome | Pergunta de negócio | Público |
|---|---|---|---|
| 1 | **Visão Executiva** | O programa está batendo o plano? Onde está o valor? | Executivo |
| 2 | **Desempenho & Desvios** | Por que o resultado desviou? Realizado × Plano no tempo. | Gestor TMO |
| 3 | **Torres & Projetos** | Qual torre/projeto contribui/atrasa? | Gestor de torre |
| 4 | **Apuração & Status** | O que falta apurar? Funil e pendências por responsável. | Analista |
| 5 | **Detalhe do Indicador** (drill-through) | Rastreabilidade até o registro. | Analista |
| 6 | **Governança & Definições** | Glossário, KPIs, qualidade do dado, última atualização. | Governança |

*(A página "Projetos com prazo/%conclusão/marcos" do HTML fica em stand-by até a base
prover esses campos — **[PV]**.)*

---

## 9. Navegação e interatividade
- Segmentações **sincronizadas** entre páginas: **Torre, Projeto, Responsável, Status, Alavanca, Mês**.
- Botão **Limpar filtros**; indicador de **seleção atual** (medida-título).
- **Drill-through** de qualquer projeto/indicador → página 5.
- **Toggle** Valor × Quantidade e **Mensal × Acumulado** (campos de parâmetro).
- **Tooltips** personalizados com Planejado/Realizado/Desvio.
- Evitar excesso de interações que gerem resultado inesperado.

---

## 10. Wireframe das páginas
Ver `03_Wireframe_e_Especificacao_Visual.md` e o mockup HTML anexo (`wireframe_mockup.html`).

---

## 11. Especificação visual (resumo)
- **Paleta:** azul-petróleo (institucional) + cinzas neutros; semânticas verde/âmbar/vermelho/cinza.
- **Status nunca só por cor:** ícone + rótulo + cor.
- **Tipografia:** Segoe UI; títulos 16–20pt, rótulos 10–12pt, KPIs 28–36pt.
- **Cards** padronizados (título, valor grande, variação, mini-tendência).
- Detalhe em `03_Wireframe_e_Especificacao_Visual.md`.

---

## 12. Requisitos funcionais (amostra — lista completa abaixo)

**RF-001 — Filtro por período**
O usuário deve selecionar o período (mês/trimestre) e ver todos os indicadores atualizados.
*Prioridade:* Alta · *Usuário:* todos · *Aceite:* ao mudar o período, cards, gráficos e tabelas aplicáveis refletem o mesmo intervalo.

**RF-002 — KPIs financeiros por unidade correta**
Os KPIs em R$ consideram **apenas** indicadores de unidade "Valor Monetário".
*Aceite:* o total de Realizado exibido = R$ 227,8 mi (ano) / R$ 210,3 mi (YTD-maio), reconciliável com a base.

**RF-003 — Atingimento vs plano**
Exibir Atingimento% = Realizado ÷ Planejado no mesmo período, com farol.
*Aceite:* YTD-maio = 109,9%; farol conforme faixas validadas.

**RF-004 — Ranking de projetos (contribuição e risco)**
Top contribuições e Top desvios negativos.
*Aceite:* ordenação por Realizado e por Desvio, respeitando filtros.

**RF-005 — Funil de apuração**
Mostrar indicadores por status (Apurado/Pendente/Sem resultado).
*Aceite:* soma = total de indicadores no filtro (289/166/155 sem filtro).

**RF-006 — Governança de qualidade**
Listar ocorrências abertas por severidade/tipo.
*Aceite:* 73 abertas (5 ERROR) sem filtro; drill por severidade.

**RF-007 — Drill-through ao indicador**
De qualquer visual, abrir o detalhe do indicador de origem.
*Aceite:* a página de detalhe mostra o mesmo indicador e sua curva mensal.

**RF-008 — Carimbo de atualização**
Exibir fonte, data/hora e SHA da carga (`etl_carga`).
*Aceite:* rodapé mostra `loaded_at_utc` e nome do arquivo de origem.

**RF-009 — Aviso de Forecast vazio**
Enquanto o cenário Forecast não tiver dados, exibir aviso em vez de zero.
*Aceite:* card de Forecast mostra "Não preenchido" e não R$ 0.

**RF-010 — Alternância valor × quantidade / mensal × acumulado**
*Aceite:* o toggle troca a medida exibida sem quebrar filtros.

## 12.1 Requisitos não funcionais
- **Performance:** modelo estrela importado; página executiva < 3s.
- **Rastreabilidade:** todo número reconciliável à base (Etapa 11).
- **Acessibilidade:** contraste AA; status com ícone+texto.
- **Manutenibilidade:** Auto Date/Time off; calendário próprio; nomes padronizados.
- **Atualização:** processo documentado; carimbo visível; considerar refresh incremental futuro.
- **Segurança:** possibilidade de RLS por torre/responsável **[PV]**.
- **Consistência visual** entre páginas.

---

## 13. Plano de testes e reconciliação

### 13.1 Reconciliação (fonte × Power BI)
| Indicador | Valor na fonte (SQL) | Valor no Power BI | Diferença | Situação |
|---|---:|---:|---:|---|
| Realizado monetário — ano | R$ 227.839.003 | *(a validar)* | 0 esperado | Pendente |
| Planejado monetário — ano | R$ 305.540.704 | *(a validar)* | 0 | Pendente |
| Realizado YTD-maio | R$ 210.318.951 | *(a validar)* | 0 | Pendente |
| Planejado YTD-maio | R$ 191.296.483 | *(a validar)* | 0 | Pendente |
| Atingimento YTD-maio | 109,9% | *(a validar)* | 0 | Pendente |
| Realizado torre PDI | R$ 195.444.085 | *(a validar)* | 0 | Pendente |
| Indicadores Apurados | 289 | *(a validar)* | 0 | Pendente |
| Ocorrências abertas | 73 | *(a validar)* | 0 | Pendente |

*(Consultas SQL de referência em `04_Reconciliacao_SQL.sql`.)*

### 13.2 Casos de teste
- Integridade (contagem de linhas fato = 21.996), fórmulas, filtros cruzados, drill-through,
  tooltips, performance, atualização, responsividade, e reconciliação acima.

---

## 14. Pontos de validação com o negócio (consolidado)
1. **[PV]** Mapeamento "validado × reportado × realizado × meta" do HTML para `status`/cenário da base.
2. **[PV]** "Meta" = Planejado? Ou existe meta numérica a ser fornecida?
3. **[PV]** Forecast será preenchido? Em que cadência?
4. **[PV]** Faixas de farol de atingimento (ex.: ≥100 / 90–100 / <90).
5. **[PV]** Torre PEE sem realizado: real ou apuração pendente?
6. **[PV]** Nomes oficiais das torres (PE, PDI, TD, PEE).
7. **[PV]** Tratamento dos 2 registros com chave duplicada e 1 incompleto.
8. **[PV]** Campos de projeto (prazo, % conclusão, marcos, riscos) — origem?
9. **[PV]** Necessidade de RLS (segurança por torre/responsável).
10. **[PV]** Definição de "mês de fechamento" corrente (maio ou junho?).

---

*Documento gerado a partir da análise da base oficial e do protótipo HTML. Números
extraídos por consulta direta à base; nada foi assumido sem fundamentação.*
