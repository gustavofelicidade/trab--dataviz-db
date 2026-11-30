# Infrastructure as Code da Railway

`railway.ts` descreve os serviços `frontend` e `backend` deste repositório. O arquivo é único para o projeto: sua linguagem não precisa corresponder à linguagem de cada aplicação. O partial `painel-leitos` administra apenas esses dois serviços; o MySQL é separado.

## Pré-requisitos

- Node.js 22 ou superior, Railway CLI atualizada, conta autenticada e projeto e ambiente vinculados.
- Repositório GitHub `gustavofelicidade/trab--dataviz-db` acessível à Railway. Se mudar, atualize as referências `github(...)` em `railway.ts`.
- Serviço MySQL separado chamado exatamente `MySQL`, no mesmo projeto e ambiente. Se tiver outro nome, altere as referências `MySQL` no arquivo. Importe o esquema e os dados para o banco indicado por `MYSQLDATABASE`; o banco local não é transferido automaticamente.
- Domínios públicos para `frontend` e `backend`. As variáveis de URL usam esses domínios; `VITE_API_URL` é incorporada ao frontend durante o build. Após gerar ou alterar domínios, faça novo deploy para atualizar as variáveis e o build.

## Planejar e aplicar

Na raiz do repositório:

```bash
npm install --prefix .railway
railway login
railway link
railway config plan
railway config apply
```

Leia o plano antes de aplicar e confira nomes e repositório. O comando `apply` altera a infraestrutura remota; o arquivo não é aplicado automaticamente no deploy. Depois, gere os domínios em **Settings → Networking → Public Networking** de cada serviço e faça os deploys necessários.

Se os serviços já usam `railway.toml`, siga o fluxo `railway config migrate` e cutover da Railway antes de aplicar IaC. Não remova os TOMLs enquanto a Railway ainda os referencia. Em projetos existentes, revise o estado e os recursos do ambiente antes de importar ou aplicar uma configuração; preserve os volumes e dados do MySQL.
