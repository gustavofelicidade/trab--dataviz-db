# Leitos em perspectiva

Protótipo de painel para explorar dados de leitos hospitalares no Brasil, desenvolvido para a Parte 4 do trabalho final de Banco de Dados I. A proposta é apresentar, de forma acessível, os resultados das consultas elaboradas pelo grupo na Parte 3.

## Estado do projeto

A interface visual em React está disponível para navegação. **Ela ainda não está conectada ao banco de dados**: os indicadores aparecem com `—`, e os cartões de consulta levam às respectivas categorias, sem executar SQL. O arquivo `backend/main.py` ainda está vazio.

O projeto prevê um backend com FastAPI e SQLite, mas essa integração ainda precisa ser implementada. O modelo físico e as consultas presentes no repositório foram escritos para MySQL; uma eventual migração para SQLite exige adaptar e validar a carga, o esquema e as consultas.

## Executar a interface

É necessário ter Node.js e npm instalados. Na raiz do projeto, execute:

```bash
cd frontend
npm install
npm run dev
```

Abra no navegador o endereço local exibido pelo Vite no terminal. Para encerrar o servidor, pressione `Ctrl+C`.

Para verificar a compilação de produção:

```bash
cd frontend
npm run build
```

Os arquivos compilados são gerados em `frontend/dist/`. Para pré-visualizar essa compilação, execute `npm run preview` dentro de `frontend`.

## Navegação e consultas

A interface organiza as seis consultas existentes da seguinte forma:

| Página | Consultas previstas |
| --- | --- |
| Visão geral | Apresentação dos indicadores e acesso às categorias |
| Território | C1: leitos por município; C2: estabelecimentos e leitos por região e natureza jurídica |
| Estabelecimentos | C3: estabelecimentos sem UTI por município; C5: UTI adulta acima da média; C6: comparação de UTI neonatal entre janeiro e agosto |
| Evolução mensal | C4: evolução mensal dos totais de leitos e UTIs |
| Configurações | Informações sobre o projeto e a fonte de dados |

As consultas C1, C2, C3 e C5 usam agosto de 2026 no SQL atual; C6 compara janeiro e agosto de 2026. A interpretação dos resultados deve seguir as condições de cada consulta em `backend/database/Consultas.sql`. O botão **Sair** está desativado, pois não há autenticação implementada.

## Estrutura

```text
.
├── backend/
│   ├── main.py                    # Ponto de entrada reservado para o backend
│   └── database/
│       ├── Consultas.sql          # Seis consultas da Parte 3
│       ├── Leitos_2026.csv        # Dados de origem
│       └── modelo_fisico.sql      # Modelo físico e carga para MySQL
├── docs/
│   ├── Trabalho_Final_BDI_2026-2_Parte3.pdf
│   └── Trabalho_Final_BDI_2026-2_Parte4.pdf
└── frontend/
    ├── src/
    │   ├── main.jsx               # Interface e navegação
    │   └── style.css              # Estilos e responsividade
    ├── index.html
    └── package.json
```

## Próximos passos

- Preparar o banco e conferir a carga dos dados.
- Implementar o backend e expor os resultados das seis consultas.
- Conectar a interface às rotas e apresentar os resultados em tabelas ou gráficos.
- Validar os resultados com as consultas da Parte 3 e documentar eventuais alterações no modelo ou no SQL.

Consulte os enunciados em `docs/` para os requisitos de entrega e as diretrizes de uso de IA. A Parte 4 permite apoio de IA na parte gráfica, mas não no desenvolvimento geral da aplicação, especialmente nos módulos de conexão com o banco.
