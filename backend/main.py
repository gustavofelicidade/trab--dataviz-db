"""API de leitura para as consultas do projeto de leitos hospitalares."""
import os
import re
from pathlib import Path

import pymysql
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pymysql.cursors import DictCursor

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / '.env')
app = FastAPI(title='Leitos em perspectiva', version='1.0.0')
allowed_origins = ['http://localhost:5173', 'http://127.0.0.1:5173']
allowed_origins.extend(origin.strip() for origin in os.getenv('ALLOWED_ORIGINS', '').split(',') if origin.strip())
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_methods=['GET'],
    allow_headers=['*'],
)


def connect():
    config = {
        'host': os.getenv('MYSQL_HOST', '127.0.0.1'),
        'port': int(os.getenv('MYSQL_PORT', '3306')),
        'user': os.getenv('MYSQL_USER', 'root'),
        'password': os.getenv('MYSQL_PASSWORD', ''),
        'database': os.getenv('MYSQL_DATABASE', 'leitos_db'),
        'charset': 'utf8mb4',
        'cursorclass': DictCursor,
        'connect_timeout': 5,
        'read_timeout': 30,
    }
    if os.getenv('MYSQL_UNIX_SOCKET'):
        config['unix_socket'] = os.environ['MYSQL_UNIX_SOCKET']
    return pymysql.connect(**config)


def run_query(sql, params=None):
    try:
        with connect() as connection:
            with connection.cursor() as cursor:
                cursor.execute(sql, params or ())
                return cursor.fetchall()
    except (pymysql.MySQLError, OSError, ValueError) as exc:
        # Detalhes de conexão não devem expor credenciais na resposta HTTP.
        raise HTTPException(status_code=503, detail='Não foi possível consultar o MySQL. Verifique a conexão, as credenciais e o banco de dados.') from exc


def load_queries():
    text = (BASE_DIR / 'database' / 'Consultas.sql').read_text(encoding='utf-8')
    parts = re.split(r'^-- (C[1-6]):[^\n]*\n', text, flags=re.MULTILINE)
    queries = dict(zip(parts[1::2], (part.strip().rstrip(';') for part in parts[2::2])))
    if set(queries) != {f'C{i}' for i in range(1, 7)}:
        raise RuntimeError('Não foi possível carregar as seis consultas SQL.')
    return queries


QUERIES = load_queries()


@app.get('/api/health')
def health():
    run_query('SELECT 1 AS ok')
    return {'status': 'ok'}


@app.get('/api/opcoes')
def opcoes():
    return {
        'competencias': run_query('SELECT ano AS Ano, mes AS Mes FROM competencia ORDER BY ano, mes'),
        'ufs': [row['UF'] for row in run_query('SELECT DISTINCT uf AS UF FROM municipio ORDER BY uf')],
    }


@app.get('/api/consultas/{query_id}')
def consulta(query_id: str, ano: int = Query(2026, ge=1900, le=2100), mes: int = Query(8, ge=1, le=12),
             ano1: int = Query(2026, ge=1900, le=2100), mes1: int = Query(1, ge=1, le=12),
             ano2: int = Query(2026, ge=1900, le=2100), mes2: int = Query(8, ge=1, le=12),
             uf: str = Query('', max_length=2), busca: str = Query('', max_length=100)):
    key = query_id.upper().removeprefix('C')
    if key not in {'1', '2', '3', '4', '5', '6'}:
        raise HTTPException(status_code=404, detail='Consulta não encontrada.')
    uf = uf.strip().upper()
    # Os filtros são parâmetros, nunca texto SQL fornecido pelo usuário.
    conditions, params = [], []
    if uf:
        conditions.append('m.uf = %s')
        params.append(uf)
    if busca:
        conditions.append('m.nome_municipio LIKE %s')
        params.append('%' + busca.strip() + '%')
    extra = (' AND ' + ' AND '.join(conditions)) if conditions else ''
    if key == '1':
        sql = """SELECT m.uf AS UF, m.nome_municipio AS Nome_Municipio,
        COUNT(DISTINCT e.cnes) AS estabelecimentos, SUM(r.leitos_exist) AS leitos_existentes,
        SUM(r.leitos_sus) AS leitos_sus, SUM(r.uti_total_exist) AS leitos_uti
        FROM municipio m JOIN estabelecimento e ON e.cod_ibge=m.cod_ibge
        JOIN registra_leitos r ON r.cnes=e.cnes
        WHERE r.ano=%s AND r.mes=%s""" + extra + " GROUP BY m.cod_ibge,m.uf,m.nome_municipio ORDER BY leitos_existentes DESC, m.nome_municipio"
        args = [ano, mes, *params]
    elif key == '2':
        sql = """SELECT m.regiao AS Regiao, nj.descricao AS natureza, COUNT(DISTINCT e.cnes) AS estabelecimentos,
        SUM(r.leitos_exist) AS leitos_existentes, SUM(r.leitos_sus) AS leitos_sus,
        ROUND(100.0*SUM(r.leitos_sus)/NULLIF(SUM(r.leitos_exist),0),1) AS pct_sus
        FROM registra_leitos r JOIN estabelecimento e ON e.cnes=r.cnes
        JOIN municipio m ON m.cod_ibge=e.cod_ibge JOIN natureza_juridica nj ON nj.cod_natureza_juridica=e.cod_natureza_juridica
        WHERE r.ano=%s AND r.mes=%s""" + extra + " GROUP BY m.regiao,nj.descricao HAVING SUM(r.leitos_exist)>0 ORDER BY m.regiao,leitos_existentes DESC"
        args = [ano, mes, *params]
    elif key == '3':
        sql = """SELECT m.uf AS UF,m.nome_municipio AS Nome_Municipio, COUNT(DISTINCT e.cnes) AS estabelecimentos_sem_uti,
        COUNT(DISTINCT e.cnes) AS estabelecimentos, SUM(r.leitos_exist) AS leitos_existentes
        FROM municipio m JOIN estabelecimento e ON e.cod_ibge=m.cod_ibge
        JOIN registra_leitos r ON r.cnes=e.cnes AND r.ano=%s AND r.mes=%s
        LEFT JOIN registra_leitos u ON u.cnes=e.cnes AND u.ano=r.ano AND u.mes=r.mes AND u.uti_total_exist>0
        WHERE 1=1""" + extra + " GROUP BY m.cod_ibge,m.uf,m.nome_municipio HAVING COUNT(u.cnes)=0 ORDER BY m.uf,m.nome_municipio"
        args = [ano, mes, *params]
    elif key == '4':
        sql = """SELECT r.ano AS Ano,r.mes AS Mes,COUNT(*) AS estabelecimentos_reportando,COUNT(*) AS estabelecimentos,
        SUM(r.leitos_exist) AS leitos_existentes,SUM(r.leitos_sus) AS leitos_sus,
        SUM(r.uti_total_exist) AS uti_existentes,SUM(r.uti_total_exist) AS leitos_uti,SUM(r.uti_total_sus) AS uti_sus
        FROM registra_leitos r JOIN estabelecimento e ON e.cnes=r.cnes JOIN municipio m ON m.cod_ibge=e.cod_ibge
        WHERE 1=1""" + extra + " GROUP BY r.ano,r.mes ORDER BY r.ano,r.mes"
        args = params
    elif key == '5':
        sql = """SELECT e.cnes AS CNES,e.nome AS Nome,m.nome_municipio AS Nome_Municipio,m.uf AS UF,r.uti_adulto_exist AS UTI_Adulto_Exist
        FROM registra_leitos r JOIN estabelecimento e ON e.cnes=r.cnes JOIN municipio m ON m.cod_ibge=e.cod_ibge
        WHERE r.ano=%s AND r.mes=%s AND r.uti_adulto_exist>(SELECT AVG(r2.uti_adulto_exist) FROM registra_leitos r2
        WHERE r2.ano=%s AND r2.mes=%s AND r2.uti_adulto_exist>0)""" + extra + " ORDER BY r.uti_adulto_exist DESC,e.cnes"
        args = [ano,mes,ano,mes,*params]
    else:
        sql = """SELECT e.cnes AS CNES,e.nome AS Nome,m.nome_municipio AS Nome_Municipio,m.uf AS UF
        FROM estabelecimento e JOIN municipio m ON m.cod_ibge=e.cod_ibge WHERE e.cnes IN
        (SELECT r.cnes FROM registra_leitos r WHERE r.ano=%s AND r.mes=%s AND r.uti_neonatal_exist>0)
        AND e.cnes NOT IN (SELECT r.cnes FROM registra_leitos r WHERE r.ano=%s AND r.mes=%s AND r.uti_neonatal_exist>0)""" + extra + " ORDER BY m.uf,m.nome_municipio,e.cnes"
        args = [ano1,mes1,ano2,mes2,*params]
    rows = run_query(sql, args)
    return {'id': int(key), 'consulta': 'C' + key, 'total': len(rows), 'rows': rows, 'resultados': rows}


@app.get('/api/resumo')
def resumo():
    # A consulta C4 já contém os totais por competência, sem somar meses entre si.
    rows = run_query(QUERIES['C4'])
    return {'competencias': rows, 'mais_recente': rows[-1] if rows else None}
