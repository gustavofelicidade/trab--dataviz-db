-- C1: totais de leitos por municipio na competencia 2026/08
SELECT
    m.UF,
    m.Nome_Municipio,
    SUM(r.Leitos_Exist) AS leitos_existentes,
    SUM(r.Leitos_SUS) AS leitos_sus
FROM municipio AS m
JOIN estabelecimento AS e
    ON e.Cod_IBGE = m.Cod_IBGE
JOIN registra_leitos AS r
    ON r.CNES = e.CNES
WHERE r.Ano = 2026
  AND r.Mes = 8
GROUP BY m.Cod_IBGE, m.UF, m.Nome_Municipio
ORDER BY leitos_existentes DESC;

-- C2: estabelecimentos e leitos por regiao e natureza juridica
SELECT
    m.Regiao,
    nj.Descricao AS natureza,
    COUNT(DISTINCT e.CNES) AS estabelecimentos,
    SUM(r.Leitos_Exist) AS leitos_existentes,
    SUM(r.Leitos_SUS) AS leitos_sus,
    ROUND(
        100.0 * SUM(r.Leitos_SUS) / NULLIF(SUM(r.Leitos_Exist), 0),
        1
    ) AS pct_sus
FROM registra_leitos AS r
JOIN estabelecimento AS e
    ON e.CNES = r.CNES
JOIN municipio AS m
    ON m.Cod_IBGE = e.Cod_IBGE
JOIN natureza_juridica AS nj
    ON nj.Cod_Natureza_Juridica = e.Cod_Natureza_Juridica
WHERE r.Ano = 2026
  AND r.Mes = 8
GROUP BY m.Regiao, nj.Descricao
HAVING SUM(r.Leitos_Exist) > 0
ORDER BY m.Regiao, leitos_existentes DESC;

-- C3: municipios sem nenhum leito de UTI (juncao externa)
SELECT
    m.UF,
    m.Nome_Municipio,
    COUNT(DISTINCT e.CNES) AS estabelecimentos_sem_uti
FROM municipio AS m
JOIN estabelecimento AS e
    ON e.Cod_IBGE = m.Cod_IBGE
JOIN registra_leitos AS r
    ON r.CNES = e.CNES
   AND r.Ano = 2026
   AND r.Mes = 8
LEFT JOIN registra_leitos AS u
    ON u.CNES = e.CNES
   AND u.Ano = r.Ano
   AND u.Mes = r.Mes
   AND u.UTI_Total_Exist > 0
GROUP BY m.Cod_IBGE, m.UF, m.Nome_Municipio
HAVING COUNT(u.CNES) = 0
ORDER BY m.UF, m.Nome_Municipio;

-- C4: evolucao mensal dos totais de leitos e UTIs
SELECT
    r.Ano,
    r.Mes,
    COUNT(*) AS estabelecimentos_reportando,
    SUM(r.Leitos_Exist) AS leitos_existentes,
    SUM(r.Leitos_SUS) AS leitos_sus,
    SUM(r.UTI_Total_Exist) AS uti_existentes,
    SUM(r.UTI_Total_SUS) AS uti_sus
FROM registra_leitos AS r
GROUP BY r.Ano, r.Mes
ORDER BY r.Ano, r.Mes;

-- C5: estabelecimentos com UTI adulta acima da media da competencia
SELECT
    e.CNES,
    e.Nome,
    m.Nome_Municipio,
    m.UF,
    r.UTI_Adulto_Exist
FROM registra_leitos AS r
JOIN estabelecimento AS e
    ON e.CNES = r.CNES
JOIN municipio AS m
    ON m.Cod_IBGE = e.Cod_IBGE
WHERE r.Ano = 2026
  AND r.Mes = 8
  AND r.UTI_Adulto_Exist > (
      SELECT AVG(r2.UTI_Adulto_Exist)
      FROM registra_leitos AS r2
      WHERE r2.Ano = 2026
        AND r2.Mes = 8
        AND r2.UTI_Adulto_Exist > 0
  )
ORDER BY r.UTI_Adulto_Exist DESC;

-- C6: estabelecimentos que deixaram de informar UTI neonatal
SELECT
    e.CNES,
    e.Nome,
    m.Nome_Municipio,
    m.UF
FROM estabelecimento AS e
JOIN municipio AS m
    ON m.Cod_IBGE = e.Cod_IBGE
WHERE e.CNES IN (
    SELECT r.CNES
    FROM registra_leitos AS r
    WHERE r.Ano = 2026
      AND r.Mes = 1
      AND r.UTI_Neonatal_Exist > 0
)
AND e.CNES NOT IN (
    SELECT r.CNES
    FROM registra_leitos AS r
    WHERE r.Ano = 2026
      AND r.Mes = 8
      AND r.UTI_Neonatal_Exist > 0
)
ORDER BY m.UF, m.Nome_Municipio;
