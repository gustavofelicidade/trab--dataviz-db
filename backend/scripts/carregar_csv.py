"""Carrega o CSV completo em um schema MySQL EXISTENTE e vazio.

Exemplo: MYSQL_HOST=127.0.0.1 MYSQL_USER=root MYSQL_DATABASE=leitos_validacao \
    python backend/scripts/carregar_csv.py

Nunca apaga tabelas existentes. A importação exige schema vazio; crie-o antes.
As credenciais são lidas das variáveis de ambiente, não de argumentos.
"""
import csv
import os
import re
from collections import Counter
from pathlib import Path

import pymysql

ROOT = Path(__file__).resolve().parents[1]
CSV = ROOT / 'database' / 'Leitos_2026.csv'
SCHEMA = ROOT / 'database' / 'modelo_fisico.sql'
TABLES = ('municipio', 'tipo_unidade', 'natureza_juridica', 'competencia', 'estabelecimento', 'registra_leitos')
BED_FIELDS = ('LEITOS_EXISTENTES', 'LEITOS_SUS', 'UTI_TOTAL_EXIST', 'UTI_TOTAL_SUS', 'UTI_ADULTO_EXIST', 'UTI_ADULTO_SUS', 'UTI_PEDIATRICO_EXIST', 'UTI_PEDIATRICO_SUS', 'UTI_NEONATAL_EXIST', 'UTI_NEONATAL_SUS', 'UTI_QUEIMADO_EXIST', 'UTI_QUEIMADO_SUS', 'UTI_CORONARIANA_EXIST', 'UTI_CORONARIANA_SUS')


def main():
    database = os.environ.get('MYSQL_DATABASE')
    if not database:
        raise SystemExit('Defina MYSQL_DATABASE para um schema existente e vazio.')
    connection = pymysql.connect(host=os.getenv('MYSQL_HOST', '127.0.0.1'), port=int(os.getenv('MYSQL_PORT', '3306')), user=os.getenv('MYSQL_USER', 'root'), password=os.getenv('MYSQL_PASSWORD', ''), database=database, charset='utf8mb4', autocommit=False)
    with connection:
        with connection.cursor() as cursor:
            cursor.execute('SHOW TABLES')
            if cursor.fetchone():
                raise SystemExit('O schema de destino não está vazio. A importação foi cancelada sem alterações.')
            schema = SCHEMA.read_text(encoding='utf-8')
            for table in TABLES:
                match = re.search(r'CREATE TABLE IF NOT EXISTS ' + table + r'\s*\(.*?\) ENGINE = InnoDB;', schema, re.DOTALL)
                if not match:
                    raise RuntimeError(f'Definição não encontrada: {table}')
                cursor.execute(match.group(0))
            municipios, tipos, naturezas, competencias, estabelecimentos = {}, {}, {}, set(), {}
            records, seen = [], set()
            with CSV.open(encoding='latin-1', newline='') as source:
                for row in csv.DictReader(source, delimiter=';'):
                    comp = row['COMP']
                    cnes = row['CNES']
                    key = (cnes, comp)
                    if key in seen:
                        raise ValueError(f'Chave duplicada no CSV: {key}')
                    seen.add(key)
                    year, month = int(comp[:4]), int(comp[4:])
                    municipios[row['CO_IBGE']] = (row['CO_IBGE'], row['MUNICIPIO'], row['UF'], row['REGIAO'])
                    tipos[row['CO_TIPO_UNIDADE']] = (row['CO_TIPO_UNIDADE'], row['DS_TIPO_UNIDADE'])
                    naturezas[row['NATUREZA_JURIDICA']] = (row['NATUREZA_JURIDICA'], row['DESC_NATUREZA_JURIDICA'])
                    competencias.add((year, month))
                    if cnes not in estabelecimentos or comp > estabelecimentos[cnes][0]:
                        estabelecimentos[cnes] = (comp, (cnes, row['NOME_ESTABELECIMENTO'], row['RAZAO_SOCIAL'], row['NU_TELEFONE'] or None, row['NO_EMAIL'] or None, row['CO_CEP'] or None, row['NO_BAIRRO'] or None, row['NO_LOGRADOURO'] or None, row['NU_ENDERECO'] or None, row['NO_COMPLEMENTO'] or None, row['CO_IBGE'], row['CO_TIPO_UNIDADE'], row['NATUREZA_JURIDICA']))
                    records.append((cnes, year, month, row['TP_GESTAO'], *(int(row[field] or 0) for field in BED_FIELDS)))
            batches = [
                ('municipio', list(municipios.values()), 4), ('tipo_unidade', list(tipos.values()), 2),
                ('natureza_juridica', list(naturezas.values()), 2), ('competencia', list(competencias), 2),
                ('estabelecimento', [value[1] for value in estabelecimentos.values()], 13), ('registra_leitos', records, 18),
            ]
            for table, values, n in batches:
                sql = f'INSERT INTO `{table}` VALUES (' + ','.join(['%s'] * n) + ')'
                for start in range(0, len(values), 1000):
                    cursor.executemany(sql, values[start:start+1000])
                print(f'{table}: {len(values)}')
            connection.commit()
            print('Registros mensais por competência:', dict(sorted(Counter((r[1],r[2]) for r in records).items())))


if __name__ == '__main__':
    main()
