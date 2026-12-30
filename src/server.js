require("dotenv").config();

const express = require("express");

const app = express();

const config = {
  appName: process.env.APP_NAME || "Express Kubernetes Demo",
  appEnv: process.env.APP_ENV || "not-set",
  port: Number(process.env.APP_PORT || 3000),
  logLevel: process.env.LOG_LEVEL || "not-set",
  dbHost: process.env.DB_HOST || "not-set",
  dbPort: process.env.DB_PORT || "not-set",
  dbUser: process.env.DB_USER || "not-set",
  dbPassword: process.env.DB_PASSWORD || "",
  apiToken: process.env.API_TOKEN || ""
};

app.get("/", (req, res) => {
  res.json({
    message: `Hello from ${config.appName}!`,
    environment: config.appEnv,
    note: "Try /config, /health and /secret-check"
  });
});

// Show non-sensitive settings only.
app.get("/config", (req, res) => {
  res.json({
    appName: config.appName,
    appEnv: config.appEnv,
    appPort: config.port,
    logLevel: config.logLevel,
    dbHost: config.dbHost,
    dbPort: config.dbPort,
    dbUser: config.dbUser,
    secretsLoaded: {
      dbPassword: Boolean(config.dbPassword),
      apiToken: Boolean(config.apiToken)
    }
  });
});

// Never return actual secret values from an application endpoint.
app.get("/secret-check", (req, res) => {
  res.json({
    message: "Secret values are not displayed.",
    dbPasswordLoaded: Boolean(config.dbPassword),
    apiTokenLoaded: Boolean(config.apiToken)
  });
});

app.get("/health", (req, res) => {
  res.status(200).json({ status: "healthy" });
});

app.listen(config.port, "0.0.0.0", () => {
  console.log(`${config.appName} listening on port ${config.port}`);
  console.log(`Environment: ${config.appEnv}`);
});
