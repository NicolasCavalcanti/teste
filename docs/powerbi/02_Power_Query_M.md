# Preparação de dados — Power Query (M)

> Fonte oficial: `captura_valor_2026_atualizado_v6.sqlite`.
> Estratégia: **Importação** (SQLite não faz query folding no conector nativo; evitar DirectQuery).
> Modelo alvo: **Opção A (estrela achatada)** — atributos das dimensões pequenas
> materializados em `Dim Indicador`.

---

## 0. Parâmetro de caminho (manutenção)
```m
// Parâmetro: pCaminhoBase  (texto)  ->  caminho do arquivo .sqlite
```

## 1. Fonte
```m
let
    Fonte = Sqlite.Database ( File.Contents ( pCaminhoBase ) )
in
    Fonte
```
> Requer o provider ODBC do SQLite instalado, **ou** publicar a base como Excel/dataflow
> governado. Em produção, recomenda-se um **dataflow** lendo o SQLite/planilha de origem.

## 2. Fato Captura
```m
let
    Fonte   = Sqlite.Database ( File.Contents ( pCaminhoBase ) ),
    Fato    = Fonte{[Name="fact_captura_valor_mensal"]}[Data],
    Tipos   = Table.TransformColumnTypes ( Fato, {
                {"captura_id", Int64.Type},
                {"indicador_id", Int64.Type},
                {"tempo_id", Int64.Type},
                {"cenario_id", Int64.Type},
                {"valor", type number},           // manter nulo quando não informado
                {"value_status", type text}
              }),
    // manter apenas colunas úteis ao modelo
    Enxuto  = Table.SelectColumns ( Tipos,
                {"indicador_id","tempo_id","cenario_id","valor","value_status"} )
in
    Enxuto
```
> Não substituir nulos de `valor` por 0 — nulo = "não informado" (≠ captura zero).

## 3. Dim Indicador (com merges — Opção A)
```m
let
    Fonte = Sqlite.Database ( File.Contents ( pCaminhoBase ) ),
    Ind   = Fonte{[Name="dim_indicador"]}[Data],

    // Remover linha "fantasma" (dimensões nulas / registro inválido)
    SemNulo = Table.SelectRows ( Ind, each [torre_id] <> null and [indicador_n3] <> null ),

    // Merges com dimensões pequenas para trazer descrições
    Torre = Table.NestedJoin ( SemNulo, "torre_id",
                Fonte{[Name="dim_torre"]}[Data], "torre_id", "t", JoinKind.LeftOuter ),
    TorreExp = Table.ExpandTableColumn ( Torre, "t", {"codigo"}, {"torre"} ),

    Proj = Table.NestedJoin ( TorreExp, "projeto_id",
                Fonte{[Name="dim_projeto"]}[Data], "projeto_id", "p", JoinKind.LeftOuter ),
    ProjExp = Table.ExpandTableColumn ( Proj, "p", {"nome","escopo_tmo"}, {"projeto","escopo_tmo"} ),

    Resp = Table.NestedJoin ( ProjExp, "responsavel_id",
                Fonte{[Name="dim_responsavel"]}[Data], "responsavel_id", "r", JoinKind.LeftOuter ),
    RespExp = Table.ExpandTableColumn ( Resp, "r", {"nome","email"}, {"responsavel","email_resp"} ),

    Emp = Table.NestedJoin ( RespExp, "empresa_id",
                Fonte{[Name="dim_empresa"]}[Data], "empresa_id", "e", JoinKind.LeftOuter ),
    EmpExp = Table.ExpandTableColumn ( Emp, "e", {"nome"}, {"empresa"} ),

    Sts = Table.NestedJoin ( EmpExp, "status_id",
                Fonte{[Name="dim_status"]}[Data], "status_id", "s", JoinKind.LeftOuter ),
    StsExp = Table.ExpandTableColumn ( Sts, "s", {"codigo"}, {"status"} ),

    Cls = Table.NestedJoin ( StsExp, "classificacao_id",
                Fonte{[Name="dim_classificacao"]}[Data], "classificacao_id", "c", JoinKind.LeftOuter ),
    ClsExp = Table.ExpandTableColumn ( Cls, "c", {"alavanca_n1","alavanca_n2"}, {"alavanca_n1","alavanca_n2"} ),

    Uni = Table.NestedJoin ( ClsExp, "unidade_id",
                Fonte{[Name="dim_unidade_medida"]}[Data], "unidade_id", "u", JoinKind.LeftOuter ),
    UniExp = Table.ExpandTableColumn ( Uni, "u", {"codigo"}, {"unidade"} ),

    Ori = Table.NestedJoin ( UniExp, "origem_id",
                Fonte{[Name="dim_origem"]}[Data], "origem_id", "o", JoinKind.LeftOuter ),
    OriExp = Table.ExpandTableColumn ( Ori, "o", {"codigo"}, {"origem"} ),

    // Padronizações
    Limpa = Table.TransformColumns ( OriExp, {
                {"alavanca_n1", each Text.BeforeDelimiter ( Text.From(_), "_N1" ), type text}
            }),
    N2 = Table.ReplaceValue ( Limpa, null, "Não classificado",
                Replacer.ReplaceValue, {"alavanca_n2"} ),

    Tipos = Table.TransformColumnTypes ( N2, {
                {"indicador_id", Int64.Type},
                {"is_duplicate_business_key", Int64.Type},
                {"is_incomplete", Int64.Type}
            }),
    Final = Table.SelectColumns ( Tipos, {
                "indicador_id","indicador_n3","objetivo","cadencia","input_eqtl",
                "tipo_registro","acompanhamento_2026","torre","projeto","escopo_tmo",
                "responsavel","empresa","status","alavanca_n1","alavanca_n2","unidade",
                "origem","is_duplicate_business_key","is_incomplete","ultima_atualizacao"
            })
in
    Final
```

## 4. Dim Tempo (calendário oficial)
```m
let
    Fonte = Sqlite.Database ( File.Contents ( pCaminhoBase ) ),
    T = Fonte{[Name="dim_tempo"]}[Data],
    Tipos = Table.TransformColumnTypes ( T, {
                {"tempo_id", Int64.Type},
                {"data_referencia", type date},
                {"ano", Int64.Type},
                {"mes_numero", Int64.Type},
                {"mes_nome", type text},
                {"trimestre", Int64.Type},
                {"semestre", Int64.Type},
                {"ano_mes", type text}
            })
in
    Tipos
```
> No modelo: **Marcar como Tabela de Datas** usando `data_referencia`.
> **Desativar Auto Date/Time** (Opções → Carga de Dados).

## 5. Dim Cenário
```m
let
    Fonte = Sqlite.Database ( File.Contents ( pCaminhoBase ) ),
    C = Fonte{[Name="dim_cenario"]}[Data]
in
    Table.TransformColumnTypes ( C, {{"cenario_id", Int64.Type},{"codigo",type text},{"nome",type text}} )
```

## 6. Ocorrências Qualidade (governança)
```m
let
    Fonte = Sqlite.Database ( File.Contents ( pCaminhoBase ) ),
    Q = Fonte{[Name="data_quality_issue"]}[Data],
    Tipos = Table.TransformColumnTypes ( Q, {
                {"indicador_id", Int64.Type},{"severity",type text},
                {"issue_code",type text},{"status",type text},
                {"detected_at_utc", type datetime}
            })
in
    Tipos
```

## 7. ETL Carga (carimbo de atualização)
```m
let
    Fonte = Sqlite.Database ( File.Contents ( pCaminhoBase ) ),
    E = Fonte{[Name="etl_carga"]}[Data]
in
    Table.SelectColumns ( E, {"source_file","source_sheet","loaded_at_utc","records_loaded","facts_loaded"} )
```

---

## Relacionamentos a criar no modelo
| De (N) | Para (1) | Coluna | Direção |
|---|---|---|---|
| Fato Captura | Dim Indicador | indicador_id | única |
| Fato Captura | Dim Tempo | tempo_id | única |
| Fato Captura | Dim Cenário | cenario_id | única |
| Ocorrências Qualidade | Dim Indicador | indicador_id | única (para página de governança) |

## Tabelas que NÃO entram no modelo de consumo
`raw_mapeamento`, `historico_indicador`, `source_column_metadata`, `dominio_origem_planilha`,
`sqlite_sequence`, `data_dictionary` (opcional: usar como fonte do glossário da página 6).

## Checklist de performance/manutenção
- [ ] Auto Date/Time desativado; calendário próprio marcado.
- [ ] Colunas não usadas removidas (fato enxuta com 5 colunas).
- [ ] Tipos corretos (evita cardinalidade textual desnecessária).
- [ ] Parâmetro `pCaminhoBase` para portar a fonte entre ambientes.
- [ ] Sem relacionamentos bidirecionais; sem muitos-para-muitos.
