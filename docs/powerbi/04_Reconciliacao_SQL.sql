-- ============================================================
-- Consultas de reconciliação — Captura de Valor 2026
-- Fonte: captura_valor_2026_atualizado_v6.sqlite
-- Uso: rodar contra a base e comparar com os KPIs do Power BI.
-- Regra: KPIs financeiros = unidade "Valor Monetário" + value_status = 'INFORMADO'.
-- ============================================================

-- 1) Realizado monetário — ANO CHEIO  (esperado: 227.839.003)
SELECT ROUND(SUM(f.valor),0) AS realizado_ano
FROM fact_captura_valor_mensal f
JOIN dim_cenario  c ON c.cenario_id = f.cenario_id AND c.codigo = 'REALIZADO'
JOIN dim_indicador i ON i.indicador_id = f.indicador_id
JOIN dim_unidade_medida u ON u.unidade_id = i.unidade_id AND u.codigo = 'Valor Monetário'
WHERE f.value_status = 'INFORMADO';

-- 2) Planejado monetário — ANO CHEIO  (esperado: 305.540.704)
SELECT ROUND(SUM(f.valor),0) AS planejado_ano
FROM fact_captura_valor_mensal f
JOIN dim_cenario  c ON c.cenario_id = f.cenario_id AND c.codigo = 'PLANEJADO'
JOIN dim_indicador i ON i.indicador_id = f.indicador_id
JOIN dim_unidade_medida u ON u.unidade_id = i.unidade_id AND u.codigo = 'Valor Monetário'
WHERE f.value_status = 'INFORMADO';

-- 3) Realizado YTD até maio (esperado: 210.318.951) e Planejado YTD-maio (191.296.483)
SELECT c.codigo, ROUND(SUM(f.valor),0) AS ytd_maio
FROM fact_captura_valor_mensal f
JOIN dim_cenario  c ON c.cenario_id = f.cenario_id AND c.codigo IN ('REALIZADO','PLANEJADO')
JOIN dim_tempo    t ON t.tempo_id  = f.tempo_id  AND t.mes_numero <= 5
JOIN dim_indicador i ON i.indicador_id = f.indicador_id
JOIN dim_unidade_medida u ON u.unidade_id = i.unidade_id AND u.codigo = 'Valor Monetário'
WHERE f.value_status = 'INFORMADO'
GROUP BY c.codigo;
-- Atingimento YTD-maio = 210.318.951 / 191.296.483 = 109,9%

-- 4) Realizado monetário por torre (esperado: PDI 195.444.085 · PE 19.573.561 · TD 12.821.357 · PEE 0)
SELECT t.codigo AS torre, ROUND(SUM(f.valor),0) AS realizado
FROM fact_captura_valor_mensal f
JOIN dim_cenario  c ON c.cenario_id = f.cenario_id AND c.codigo = 'REALIZADO'
JOIN dim_indicador i ON i.indicador_id = f.indicador_id
JOIN dim_unidade_medida u ON u.unidade_id = i.unidade_id AND u.codigo = 'Valor Monetário'
JOIN dim_torre    t ON t.torre_id = i.torre_id
WHERE f.value_status = 'INFORMADO'
GROUP BY t.codigo
ORDER BY realizado DESC;

-- 5) Contagem de indicadores por status (esperado: Apurado 289 · Pendente 166 · Sem resultado 155)
SELECT s.codigo AS status, COUNT(*) AS qtd
FROM dim_indicador i
JOIN dim_status s ON s.status_id = i.status_id
GROUP BY s.codigo;

-- 6) Ocorrências de qualidade abertas (esperado: 73; ERROR 5 · WARNING 6 · INFO 62)
SELECT severity, COUNT(*) AS qtd
FROM data_quality_issue
WHERE status = 'OPEN'
GROUP BY severity;

-- 7) Integridade do grão da fato (esperado: 21.996 = 611 x 12 x 3)
SELECT COUNT(*) AS linhas_fato,
       (SELECT COUNT(*) FROM dim_indicador) AS indicadores,
       (SELECT COUNT(*) FROM dim_tempo)     AS meses,
       (SELECT COUNT(*) FROM dim_cenario)   AS cenarios
FROM fact_captura_valor_mensal;

-- 8) Cenário Forecast (esperado: soma NULL / nenhuma linha INFORMADO) — valida aviso PV-3
SELECT COUNT(*) AS linhas, SUM(CASE WHEN value_status='INFORMADO' THEN 1 ELSE 0 END) AS informadas
FROM fact_captura_valor_mensal f
JOIN dim_cenario c ON c.cenario_id = f.cenario_id AND c.codigo = 'FORECAST';
