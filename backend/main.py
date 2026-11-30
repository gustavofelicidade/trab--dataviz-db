"""API de leitura para as consultas do projeto de leitos hospitalares."""
import os
import re
from pathlib import Path

import pymysql
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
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


def run_query(sql):
    try:
        with connect() as connection:
            with connection.cursor() as cursor:
                cursor.execute(sql)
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


@app.get('/api/consultas/{query_id}')
def consulta(query_id: str):
    query_id = query_id.upper()
    if query_id not in QUERIES:
        raise HTTPException(status_code=404, detail='Consulta não encontrada.')
    rows = run_query(QUERIES[query_id])
    return {'consulta': query_id, 'total': len(rows), 'resultados': rows}


@app.get('/api/resumo')
def resumo():
    # A consulta C4 já contém os totais por competência, sem somar meses entre si.
    rows = run_query(QUERIES['C4'])
    return {'competencias': rows, 'mais_recente': rows[-1] if rows else None}
