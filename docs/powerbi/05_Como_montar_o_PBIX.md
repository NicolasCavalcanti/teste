# Como montar o `.pbix` em ~10 minutos

> Por que não há um `.pbix` pronto no pacote: o arquivo `.pbix`/`.pbit` é um binário
> proprietário do Power BI (contém o motor Vertipaq e um pacote *DataMashup* do Power
> Query). Ele só pode ser gerado de forma confiável **salvando uma vez no Power BI
> Desktop** — qualquer binário montado fora dele corre risco de abrir como "corrompido".
> Por isso entregamos o **modelo já limpo em Excel** + este guia. O trabalho pesado
> (limpeza, modelagem e medidas) já está feito.

**Você vai precisar de:** Power BI Desktop (gratuito) + o arquivo `Modelo_Captura_Valor_2026.xlsx`.

---

## Passo 1 — Importar os dados (2 min)
1. Abra o Power BI Desktop → **Obter dados** → **Excel** → selecione `Modelo_Captura_Valor_2026.xlsx`.
2. No Navegador, marque as **6 tabelas**: `FatoCaptura`, `DimIndicador`, `DimTempo`,
   `DimCenario`, `OcorrenciasQualidade`, `ETLCarga`.
3. Clique em **Carregar** (não precisa de Power Query — os dados já vêm limpos).

> Em produção, para atualização automática direto do SQLite, use os scripts de
> `02_Power_Query_M.md` no lugar do Excel.

## Passo 2 — Configurar o calendário (1 min)
1. Selecione a tabela `DimTempo` → aba **Ferramentas de tabela** → **Marcar como tabela
   de datas** → coluna `data_referencia`.
2. **Arquivo → Opções → Carregamento de dados** → **desmarque** "Detecção automática
   de data/hora" (Auto Date/Time).

## Passo 3 — Criar os relacionamentos (2 min)
Na **Exibição de Modelo**, arraste para criar (todos **1 → N**, direção **única**):

| De (lado 1) | Para (lado N) | Colunas |
|---|---|---|
| `DimIndicador[indicador_id]` | `FatoCaptura[indicador_id]` | indicador_id |
| `DimTempo[tempo_id]` | `FatoCaptura[tempo_id]` | tempo_id |
| `DimCenario[cenario_id]` | `FatoCaptura[cenario_id]` | cenario_id |
| `DimIndicador[indicador_id]` | `OcorrenciasQualidade[indicador_id]` | indicador_id |

> Não use filtro bidirecional. Não há relação com `ETLCarga` (é só o carimbo de atualização).

## Passo 4 — Colar as medidas DAX (3 min)
1. Clique com o botão direito em `FatoCaptura` → **Nova medida**.
2. Cole cada medida de `01_Medidas_DAX.md` (comece por `Valor Realizado`, `Valor Planejado`,
   depois as de tempo, comparação, status, farol e títulos).
3. Ajuste os nomes de tabela nas medidas se necessário — neste modelo Excel são:
   `FatoCaptura`, `DimCenario`, `DimIndicador`, `DimTempo`, `OcorrenciasQualidade`, `ETLCarga`
   (sem espaços/aspas). Ex.: a base fica

   ```DAX
   Valor Realizado =
   CALCULATE (
       SUM ( FatoCaptura[valor] ),
       DimCenario[codigo] = "REALIZADO",
       DimIndicador[unidade] = "Valor Monetário",
       FatoCaptura[value_status] = "INFORMADO"
   )
   ```

## Passo 5 — Montar as páginas (conforme wireframe)
Siga `03_Wireframe_e_Especificacao_Visual.md` / `wireframe_mockup.html`. Sugestão de início
rápido (Página 1 — Visão Executiva):
- 4 cartões: `Realizado YTD`, `Planejado YTD (mesmo período)`, `Atingimento %`, `Desvio Absoluto`.
- 1 cartão de texto: `Aviso Forecast`.
- Gráfico de linhas: `Realizado Acumulado` × `Planejado Acumulado` por `DimTempo[mes_nome]`.
- Barras: `Valor Realizado` por `DimIndicador[torre]`.
- Título dinâmico: medida `Título Executivo`.

## Passo 6 — Validar (1 min)
Coloque um cartão com `Valor Realizado` sem filtros — deve mostrar **R$ 227,8 mi**.
Confira os demais números com `04_Reconciliacao_SQL.sql` / a tabela de reconciliação do
documento mestre.

## Passo 7 — Salvar
**Arquivo → Salvar como** → `Captura_de_Valor_2026.pbix`. Pronto — agora sim você tem o
`.pbix` nativo, íntegro e atualizável.

---

### Aplicar tema visual (opcional)
**Exibição → Temas → Procurar temas** → selecione `tema_powerbi.json` (incluído no pacote)
para aplicar a paleta institucional automaticamente.
