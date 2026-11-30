import { defineRailway, github, project, service } from "railway/iac";

// Administra apenas estes dois serviços; o MySQL é separado.
export const partial = "painel-leitos";

export default defineRailway(() => {
  const backend = service("backend", {
    source: github("gustavofelicidade/trab--dataviz-db", { rootDirectory: "backend" }),
    start: "sh -c 'exec uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}'",
    healthcheck: "/docs",
    healthcheckTimeout: 100,
    env: {
      MYSQL_HOST: "${{MySQL.MYSQLHOST}}",
      MYSQL_PORT: "${{MySQL.MYSQLPORT}}",
      MYSQL_USER: "${{MySQL.MYSQLUSER}}",
      MYSQL_PASSWORD: "${{MySQL.MYSQLPASSWORD}}",
      MYSQL_DATABASE: "${{MySQL.MYSQLDATABASE}}",
      ALLOWED_ORIGINS: "https://${{frontend.RAILWAY_PUBLIC_DOMAIN}}",
    },
  });
  const frontend = service("frontend", {
    source: github("gustavofelicidade/trab--dataviz-db", { rootDirectory: "frontend" }),
    build: "npm run build",
    start: "sh -c 'exec ./node_modules/.bin/serve -s dist -l ${PORT:-3000}'",
    healthcheck: "/",
    healthcheckTimeout: 100,
    env: {
      VITE_API_URL: "https://${{backend.RAILWAY_PUBLIC_DOMAIN}}",
    },
  });
  return project("painel-leitos", { resources: [frontend, backend] });
});
