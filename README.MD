# Leitos em perspectiva

Painel acadêmico para explorar a capacidade de leitos hospitalares no Brasil, com base no conjunto de dados CNES/DataSUS de 2026 e nas seis consultas elaboradas pelo grupo. A interface usa React e Vite; a API usa FastAPI e PyMySQL para consultar o banco MySQL.

## Requisitos

- Python 3.10 ou superior e Node.js com npm.
- Servidor MySQL em execução com o banco `leitos_db` criado e carregado. O modelo e a carga originais estão em `backend/database/modelo_fisico.sql`; consulte os comentários do arquivo antes de executá-lo. A carga usa `LOAD DATA LOCAL INFILE` e pode depender da configuração do cliente e do servidor MySQL.
- Um usuário MySQL com permissão de leitura nas tabelas do banco.

A API não cria nem modifica o banco. Confira a quantidade de registros e as competências após a carga: uma base incompleta produz resultados diferentes dos apresentados no trabalho.

## Configurar e executar

Na raiz do projeto, crie o ambiente Python e instale as dependências:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
```

No Windows, a ativação pode ser feita com `.venv\\Scripts\\activate`.

Copie `backend/.env.example` para `backend/.env` e ajuste as credenciais MySQL para sua instalação:

```bash
cp backend/.env.example backend/.env
```

Por padrão a API tenta conectar a `127.0.0.1:3306`, banco `leitos_db`, usuário `root` e senha vazia. Ajuste esses valores no arquivo `.env`; ele não deve ser versionado. Se necessário, configure `MYSQL_UNIX_SOCKET` em vez de usar TCP.

Em um terminal, ainda na raiz, inicie a API:

```bash
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

Em outro terminal, inicie a interface:

```bash
cd frontend
npm install
npm run dev
```

Abra o endereço informado pelo Vite. Clique em **Executar consulta** em um dos cartões para ver os resultados paginados. Os indicadores representam a última competência disponível no banco; as consultas continuam usando os períodos definidos no SQL. Para encerrar os servidores, pressione `Ctrl+C` em cada terminal.

O Vite encaminha `/api` para `http://127.0.0.1:8000` em desenvolvimento e na pré-visualização local. Se necessário, `VITE_API_URL` permite definir outra origem para a API. Essa origem precisa permitir o acesso do endereço do frontend via CORS.

## Consultas e API

| Consulta | Conteúdo | Página |
| --- | --- | --- |
| C1 | Leitos por município em agosto de 2026 | Território |
| C2 | Leitos por região e natureza jurídica em agosto de 2026 | Território |
| C3 | Municípios sem registro de leitos de UTI em agosto de 2026 | Estabelecimentos |
| C4 | Evolução mensal de leitos e UTIs | Evolução mensal |
| C5 | Estabelecimentos com UTI adulta acima da média em agosto de 2026 | Estabelecimentos |
| C6 | Estabelecimentos com UTI neonatal em janeiro e sem registro positivo em agosto de 2026 | Estabelecimentos |

C3 utiliza a formulação do relatório atualizado: considera apenas municípios com estabelecimentos que reportaram na competência, e mantém aqueles sem qualquer registro positivo de UTI. C6 inclui estabelecimentos sem registro em agosto, além daqueles cujo registro indica zero; por isso, o resultado não comprova sozinho a perda de leitos. Bases incompletas afetam especialmente essas consultas de ausência.

A API carrega o SQL de `backend/database/Consultas.sql` na inicialização. Reinicie a API após alterar o arquivo. Ela disponibiliza `GET /api/consultas/C1` até `/api/consultas/C6`, `GET /api/resumo`, `GET /api/health` e documentação interativa em `http://127.0.0.1:8000/docs`.

## Estrutura

```text
backend/
  main.py                    API e conexão de leitura com MySQL
  requirements.txt           Dependências Python
  .env.example               Exemplo de configuração local
  database/
    Consultas.sql            Consultas utilizadas pela API
    modelo_fisico.sql        Modelo e carga MySQL
    Leitos_2026.csv          Dados de origem
docs/                        Enunciados das Partes 3 e 4
frontend/
  src/main.jsx               Interface e integração com a API
  src/style.css              Estilos e responsividade
  vite.config.js             Encaminhamento local para a API
```

Para verificar a compilação do frontend, execute `npm run build` dentro de `frontend`; `npm run preview` permite pré-visualizar o resultado. A autenticação não está implementada e o botão **Sair** permanece desativado.

Consulte os enunciados em `docs/` para os requisitos de entrega e as diretrizes de uso de IA.

## Base completa e consultas parametrizadas

A aplicação contém as páginas Visão geral, Mapa por estado, Municípios, Região e natureza, Sem UTI, UTI adulta e UTI neonatal. As consultas aceitam competência e UF; a comparação neonatal recebe duas competências. A interface permite busca, ordenação, paginação, gráficos e exportação de resultados. O mapa por estado é um mosaico por UF, não um mapa geográfico.

Para preparar uma base nova a partir do CSV, crie um schema MySQL vazio e configure `MYSQL_DATABASE`, `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER` e `MYSQL_PASSWORD`. Depois execute `python backend/scripts/carregar_csv.py`. O script exige um schema vazio e não apaga dados existentes. A carga completa validada contém 57.608 registros mensais.

A C3 considera municípios com estabelecimentos que reportaram na competência e exclui municípios com qualquer UTI informada. A C6 inclui estabelecimentos que deixaram de informar a competência final.
