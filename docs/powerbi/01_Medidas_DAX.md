# Biblioteca de Medidas DAX — Captura de Valor 2026

> Convenções do modelo (Opção A — estrela achatada):
> - Fato: `'Fato Captura'` com `[valor]`, `[value_status]`.
> - Dimensões: `'Dim Cenário'[codigo]` (PLANEJADO/REALIZADO/FORECAST),
>   `'Dim Indicador'[unidade]`, `'Dim Indicador'[torre]`, `'Dim Indicador'[status]`,
>   `'Dim Tempo'` (calendário, `[mes_numero]`, `[ano_mes]`, `[data_referencia]`).
> - Toda medida financeira filtra `unidade = "Valor Monetário"` e `value_status = "INFORMADO"`.
> - Criar uma tabela de medidas vazia `_Medidas` para organizar por pastas de exibição.
>
> ⚠️ "Meta" está aproximada pelo **Planejado** enquanto não houver meta numérica na base
> (ponto de validação PV-2).

---

## Grupo _Base (blocos reutilizáveis)

```DAX
-- Base monetária realizada (respeita filtros de contexto)
Valor Realizado =
CALCULATE (
    SUM ( 'Fato Captura'[valor] ),
    'Dim Cenário'[codigo] = "REALIZADO",
    'Dim Indicador'[unidade] = "Valor Monetário",
    'Fato Captura'[value_status] = "INFORMADO"
)

Valor Planejado =
CALCULATE (
    SUM ( 'Fato Captura'[valor] ),
    'Dim Cenário'[codigo] = "PLANEJADO",
    'Dim Indicador'[unidade] = "Valor Monetário",
    'Fato Captura'[value_status] = "INFORMADO"
)

Valor Forecast =
CALCULATE (
    SUM ( 'Fato Captura'[valor] ),
    'Dim Cenário'[codigo] = "FORECAST",
    'Dim Indicador'[unidade] = "Valor Monetário",
    'Fato Captura'[value_status] = "INFORMADO"
)
```

## Grupo _Tempo (último mês fechado, YTD, acumulados)

```DAX
-- Último mês com realizado informado (mês de fechamento dinâmico)
Ultimo Mes Fechado =
CALCULATE (
    MAX ( 'Dim Tempo'[mes_numero] ),
    'Dim Cenário'[codigo] = "REALIZADO",
    'Fato Captura'[value_status] = "INFORMADO",
    'Dim Indicador'[unidade] = "Valor Monetário"
)

-- Realizado acumulado no ano até o último mês fechado
Realizado YTD =
VAR MesFech = [Ultimo Mes Fechado]
RETURN
CALCULATE ( [Valor Realizado], 'Dim Tempo'[mes_numero] <= MesFech )

-- Planejado no MESMO período (para comparação justa)
Planejado YTD (mesmo período) =
VAR MesFech = [Ultimo Mes Fechado]
RETURN
CALCULATE ( [Valor Planejado], 'Dim Tempo'[mes_numero] <= MesFech )

-- Curva acumulada (para gráfico de linha por mês)
Realizado Acumulado =
CALCULATE (
    [Valor Realizado],
    FILTER ( ALLSELECTED ( 'Dim Tempo'[mes_numero] ),
             'Dim Tempo'[mes_numero] <= MAX ( 'Dim Tempo'[mes_numero] ) )
)

Planejado Acumulado =
CALCULATE (
    [Valor Planejado],
    FILTER ( ALLSELECTED ( 'Dim Tempo'[mes_numero] ),
             'Dim Tempo'[mes_numero] <= MAX ( 'Dim Tempo'[mes_numero] ) )
)
```

## Grupo _Comparação (desvios e atingimento)

```DAX
Desvio Absoluto = [Valor Realizado] - [Valor Planejado]

Desvio % =
DIVIDE ( [Valor Realizado] - [Valor Planejado], [Valor Planejado] )

-- Atingimento no período fechado (Realizado YTD vs Planejado no mesmo período)
Atingimento % =
DIVIDE ( [Realizado YTD], [Planejado YTD (mesmo período)] )

-- Mês anterior (variação MoM)
Realizado Mês Anterior =
CALCULATE ( [Valor Realizado], DATEADD ( 'Dim Tempo'[data_referencia], -1, MONTH ) )

Variação MoM % =
DIVIDE ( [Valor Realizado] - [Realizado Mês Anterior], [Realizado Mês Anterior] )
```

## Grupo _Participação e Ranking

```DAX
Participação Realizado % =
DIVIDE (
    [Valor Realizado],
    CALCULATE ( [Valor Realizado], ALLSELECTED ( 'Dim Indicador' ) )
)

Ranking Projeto =
IF (
    NOT ISBLANK ( [Valor Realizado] ),
    RANKX ( ALLSELECTED ( 'Dim Indicador'[projeto] ), [Valor Realizado], , DESC )
)
```

## Grupo _Status / Contagem

```DAX
Qtd Indicadores = DISTINCTCOUNT ( 'Dim Indicador'[indicador_id] )

Qtd Apurados =
CALCULATE ( [Qtd Indicadores], 'Dim Indicador'[status] = "Apurado" )

Qtd Pendentes =
CALCULATE ( [Qtd Indicadores], 'Dim Indicador'[status] = "Pendente Apuração" )

Qtd Sem Resultado =
CALCULATE ( [Qtd Indicadores], 'Dim Indicador'[status] = "Sem resultado" )

% Apuração = DIVIDE ( [Qtd Apurados], [Qtd Indicadores] )
```

## Grupo _Governança

```DAX
-- Requer a tabela 'Ocorrências Qualidade' (de data_quality_issue)
Ocorrências Abertas =
CALCULATE ( COUNTROWS ( 'Ocorrências Qualidade' ), 'Ocorrências Qualidade'[status] = "OPEN" )

Ocorrências Erro =
CALCULATE ( [Ocorrências Abertas], 'Ocorrências Qualidade'[severity] = "ERROR" )

Indicadores com Inconsistência =
CALCULATE ( [Qtd Indicadores],
    'Dim Indicador'[is_duplicate_business_key] = 1 || 'Dim Indicador'[is_incomplete] = 1 )
```

## Grupo _Farol (cor + texto, acessível)

```DAX
-- Faixas [PV-4]: ajustar após validação de negócio
Farol Atingimento (texto) =
VAR a = [Atingimento %]
RETURN
SWITCH (
    TRUE (),
    ISBLANK ( a ), "Sem dado",
    a >= 1.00, "✓ No/acima do plano",
    a >= 0.90, "▲ Atenção",
    "✗ Crítico"
)

Farol Atingimento (cor) =
VAR a = [Atingimento %]
RETURN
SWITCH (
    TRUE (),
    ISBLANK ( a ), "#9E9E9E",
    a >= 1.00, "#2E7D32",   -- verde
    a >= 0.90, "#F9A825",   -- âmbar
    "#C62828"               -- vermelho
)
```

## Grupo _Títulos / UX dinâmicos

```DAX
Título Executivo =
VAR MesFech = [Ultimo Mes Fechado]
VAR NomeMes = CALCULATE ( SELECTEDVALUE ( 'Dim Tempo'[mes_nome] ),
                          'Dim Tempo'[mes_numero] = MesFech )
RETURN "Captura de Valor 2026 — posição de " & NomeMes & "/2026"

Aviso Forecast =
IF (
    ISBLANK ( [Valor Forecast] ),
    "Forecast ainda não preenchido na base (ver PV-3).",
    FORMAT ( [Valor Forecast], "R$ #,0" )
)

Mensagem Sem Dados =
IF ( ISBLANK ( [Valor Realizado] ) && ISBLANK ( [Valor Planejado] ),
     "Sem valores informados para a seleção atual.", BLANK () )

Carimbo Atualização =
"Fonte: " & SELECTEDVALUE ( 'ETL Carga'[source_file] )
    & "  |  Carga: " & SELECTEDVALUE ( 'ETL Carga'[loaded_at_utc] )
```

---

## Formatação recomendada
| Medida | Formato |
|---|---|
| Valores em R$ | `"R$ #.##0"` ou milhões `"R$ #.##0,,\" mi\""` |
| Atingimento %, Desvio %, Participação % | `0.0%` |
| Contagens | número inteiro |

## Boas práticas aplicadas
- `VAR` para legibilidade e evitar recomputo.
- Medidas encadeadas (`Realizado YTD` reusa `Valor Realizado`) — sem repetição de lógica.
- `DIVIDE` (evita erro de divisão por zero).
- Tratamento explícito de **Forecast vazio** e **sem dados**.
- Nenhuma coluna calculada onde uma medida resolve; filtros de unidade centralizados nas medidas base.
