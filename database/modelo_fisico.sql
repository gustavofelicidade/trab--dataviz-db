-- Modelo físico MySQL - Trabalho Final Parte 2
-- Fonte: Leitos_2026.csv (separador ;, codificação Latin-1)

CREATE DATABASE IF NOT EXISTS leitos_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

USE leitos_db;

CREATE TABLE IF NOT EXISTS municipio (
    cod_ibge       CHAR(6)      NOT NULL,
    nome_municipio VARCHAR(80)  NOT NULL,
    uf             CHAR(2)      NOT NULL,
    regiao         VARCHAR(20)  NOT NULL,
    PRIMARY KEY (cod_ibge),
    CONSTRAINT ck_municipio_uf CHECK (CHAR_LENGTH(uf) = 2)
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS tipo_unidade (
    cod_tipo_unidade CHAR(2)      NOT NULL,
    descricao        VARCHAR(40)  NOT NULL,
    PRIMARY KEY (cod_tipo_unidade)
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS natureza_juridica (
    cod_natureza_juridica CHAR(4)      NOT NULL,
    descricao             VARCHAR(30)  NOT NULL,
    PRIMARY KEY (cod_natureza_juridica)
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS competencia (
    ano  SMALLINT UNSIGNED NOT NULL,
    mes  TINYINT UNSIGNED  NOT NULL,
    PRIMARY KEY (ano, mes),
    CONSTRAINT ck_competencia_mes CHECK (mes BETWEEN 1 AND 12)
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS estabelecimento (
    cnes                   CHAR(7)      NOT NULL,
    nome                   VARCHAR(80)  NOT NULL,
    razao_social           VARCHAR(80)  NOT NULL,
    telefone               VARCHAR(25)  NULL,
    email                  VARCHAR(100) NULL,
    cep                    CHAR(8)      NULL,
    bairro                 VARCHAR(40)  NULL,
    logradouro             VARCHAR(80)  NULL,
    numero                 VARCHAR(15)  NULL,
    complemento            VARCHAR(40)  NULL,
    cod_ibge               CHAR(6)      NOT NULL,
    cod_tipo_unidade       CHAR(2)      NOT NULL,
    cod_natureza_juridica  CHAR(4)      NOT NULL,
    PRIMARY KEY (cnes),
    CONSTRAINT fk_estabelecimento_municipio
        FOREIGN KEY (cod_ibge) REFERENCES municipio (cod_ibge),
    CONSTRAINT fk_estabelecimento_tipo
        FOREIGN KEY (cod_tipo_unidade) REFERENCES tipo_unidade (cod_tipo_unidade),
    CONSTRAINT fk_estabelecimento_natureza
        FOREIGN KEY (cod_natureza_juridica)
        REFERENCES natureza_juridica (cod_natureza_juridica)
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS registra_leitos (
    cnes                 CHAR(7)             NOT NULL,
    ano                  SMALLINT UNSIGNED  NOT NULL,
    mes                  TINYINT UNSIGNED   NOT NULL,
    tipo_gestao          CHAR(1)             NOT NULL,
    leitos_exist         SMALLINT UNSIGNED  NOT NULL,
    leitos_sus           SMALLINT UNSIGNED  NOT NULL,
    uti_total_exist      SMALLINT UNSIGNED  NOT NULL,
    uti_total_sus        SMALLINT UNSIGNED  NOT NULL,
    uti_adulto_exist     SMALLINT UNSIGNED  NOT NULL,
    uti_adulto_sus       SMALLINT UNSIGNED  NOT NULL,
    uti_pediatrico_exist SMALLINT UNSIGNED  NOT NULL,
    uti_pediatrico_sus   SMALLINT UNSIGNED  NOT NULL,
    uti_neonatal_exist   SMALLINT UNSIGNED  NOT NULL,
    uti_neonatal_sus     SMALLINT UNSIGNED  NOT NULL,
    uti_queimado_exist   SMALLINT UNSIGNED  NOT NULL,
    uti_queimado_sus     SMALLINT UNSIGNED  NOT NULL,
    uti_coronariana_exist SMALLINT UNSIGNED NOT NULL,
    uti_coronariana_sus   SMALLINT UNSIGNED NOT NULL,
    PRIMARY KEY (cnes, ano, mes),
    CONSTRAINT fk_registra_estabelecimento
        FOREIGN KEY (cnes) REFERENCES estabelecimento (cnes),
    CONSTRAINT fk_registra_competencia
        FOREIGN KEY (ano, mes) REFERENCES competencia (ano, mes),
    CONSTRAINT ck_registra_gestao CHECK (tipo_gestao IN ('M', 'E', 'D')),
    CONSTRAINT ck_registra_leitos_sus CHECK (leitos_sus <= leitos_exist),
    CONSTRAINT ck_registra_uti_total_sus CHECK (uti_total_sus <= uti_total_exist)
) ENGINE = InnoDB;

-- Área de staging: mantém o formato original para uma carga reproduzível.
CREATE TABLE IF NOT EXISTS stg_leitos_2026 (
    comp CHAR(6) NULL,
    regiao VARCHAR(30) NULL,
    uf CHAR(2) NULL,
    co_ibge CHAR(6) NULL,
    municipio VARCHAR(80) NULL,
    motivo_desabilitacao VARCHAR(100) NULL,
    cnes CHAR(7) NULL,
    nome_estabelecimento VARCHAR(80) NULL,
    razao_social VARCHAR(80) NULL,
    tp_gestao CHAR(1) NULL,
    co_tipo_unidade CHAR(2) NULL,
    ds_tipo_unidade VARCHAR(40) NULL,
    natureza_juridica CHAR(4) NULL,
    desc_natureza_juridica VARCHAR(30) NULL,
    no_logradouro VARCHAR(80) NULL,
    nu_endereco VARCHAR(15) NULL,
    no_complemento VARCHAR(40) NULL,
    no_bairro VARCHAR(40) NULL,
    co_cep CHAR(8) NULL,
    nu_telefone VARCHAR(25) NULL,
    no_email VARCHAR(100) NULL,
    leitos_existentes SMALLINT UNSIGNED NULL,
    leitos_sus SMALLINT UNSIGNED NULL,
    uti_total_exist SMALLINT UNSIGNED NULL,
    uti_total_sus SMALLINT UNSIGNED NULL,
    uti_adulto_exist SMALLINT UNSIGNED NULL,
    uti_adulto_sus SMALLINT UNSIGNED NULL,
    uti_pediatrico_exist SMALLINT UNSIGNED NULL,
    uti_pediatrico_sus SMALLINT UNSIGNED NULL,
    uti_neonatal_exist SMALLINT UNSIGNED NULL,
    uti_neonatal_sus SMALLINT UNSIGNED NULL,
    uti_queimado_exist SMALLINT UNSIGNED NULL,
    uti_queimado_sus SMALLINT UNSIGNED NULL,
    uti_coronariana_exist SMALLINT UNSIGNED NULL,
    uti_coronariana_sus SMALLINT UNSIGNED NULL
) ENGINE = InnoDB;

-- Execute a carga com o cliente mysql a partir da pasta do CSV.
-- LOCAL pode exigir a opção --local-infile=1 no cliente e no servidor.
LOAD DATA LOCAL INFILE 'Leitos_2026.csv'
INTO TABLE stg_leitos_2026
CHARACTER SET latin1
FIELDS TERMINATED BY ';'
OPTIONALLY ENCLOSED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 LINES;

INSERT IGNORE INTO municipio (cod_ibge, nome_municipio, uf, regiao)
SELECT DISTINCT co_ibge, municipio, uf, regiao
FROM stg_leitos_2026;

INSERT IGNORE INTO tipo_unidade (cod_tipo_unidade, descricao)
SELECT DISTINCT co_tipo_unidade, ds_tipo_unidade
FROM stg_leitos_2026;

INSERT IGNORE INTO natureza_juridica (cod_natureza_juridica, descricao)
SELECT DISTINCT natureza_juridica, desc_natureza_juridica
FROM stg_leitos_2026;

INSERT IGNORE INTO competencia (ano, mes)
SELECT DISTINCT
       CAST(LEFT(comp, 4) AS UNSIGNED),
       CAST(RIGHT(comp, 2) AS UNSIGNED)
FROM stg_leitos_2026;

INSERT IGNORE INTO estabelecimento (
    cnes, nome, razao_social, telefone, email, cep, bairro, logradouro,
    numero, complemento, cod_ibge, cod_tipo_unidade, cod_natureza_juridica
)
SELECT
    s.cnes, s.nome_estabelecimento, s.razao_social, NULLIF(s.nu_telefone, ''),
    NULLIF(s.no_email, ''), NULLIF(s.co_cep, ''), NULLIF(s.no_bairro, ''),
    NULLIF(s.no_logradouro, ''), NULLIF(s.nu_endereco, ''),
    NULLIF(s.no_complemento, ''), s.co_ibge, s.co_tipo_unidade,
    s.natureza_juridica
FROM stg_leitos_2026 AS s
JOIN (
    SELECT cnes, MAX(comp) AS comp_mais_recente
    FROM stg_leitos_2026
    GROUP BY cnes
) AS ult
  ON ult.cnes = s.cnes AND ult.comp_mais_recente = s.comp;

INSERT IGNORE INTO registra_leitos (
    cnes, ano, mes, tipo_gestao, leitos_exist, leitos_sus,
    uti_total_exist, uti_total_sus, uti_adulto_exist, uti_adulto_sus,
    uti_pediatrico_exist, uti_pediatrico_sus, uti_neonatal_exist,
    uti_neonatal_sus, uti_queimado_exist, uti_queimado_sus,
    uti_coronariana_exist, uti_coronariana_sus
)
SELECT
    cnes,
    CAST(LEFT(comp, 4) AS UNSIGNED),
    CAST(RIGHT(comp, 2) AS UNSIGNED),
    tp_gestao, leitos_existentes, leitos_sus, uti_total_exist,
    uti_total_sus, uti_adulto_exist, uti_adulto_sus, uti_pediatrico_exist,
    uti_pediatrico_sus, uti_neonatal_exist, uti_neonatal_sus,
    uti_queimado_exist, uti_queimado_sus, uti_coronariana_exist,
    uti_coronariana_sus
FROM stg_leitos_2026;

-- Consultas exigidas no enunciado:
SELECT COUNT(*) AS total FROM municipio;
SELECT * FROM municipio LIMIT 10;
SELECT COUNT(*) AS total FROM tipo_unidade;
SELECT * FROM tipo_unidade LIMIT 10;
SELECT COUNT(*) AS total FROM natureza_juridica;
SELECT * FROM natureza_juridica LIMIT 10;
SELECT COUNT(*) AS total FROM competencia;
SELECT * FROM competencia LIMIT 10;
SELECT COUNT(*) AS total FROM estabelecimento;
SELECT * FROM estabelecimento LIMIT 10;
SELECT COUNT(*) AS total FROM registra_leitos;
SELECT * FROM registra_leitos LIMIT 10;
