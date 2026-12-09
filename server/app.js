import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import {
    errorHandler,
    notFoundHandler
} from "./middleware/errorHandler.js";

import { authRouter } from "./routes/auth.routes.js";
import { healthRouter } from "./routes/health.routes.js";
import projectRoutes from "./routes/project.routes.js";
import repositoryRouter from "./routes/repository.routes.js";
import scannerRouter from "./routes/scanner.routes.js";
import impactRouter from "./routes/impact.routes.js";
import riskRouter from "./routes/risk.routes.js";
import apiExplorerRouter from "./routes/apiExplorer.routes.js";
import reportRouter from "./routes/report.routes.js";

export const app = express();

app.disable("x-powered-by");

app.use(
    cors({
        origin: env.clientUrl,
        credentials: true
    })
);

app.use(express.json({ limit: "1mb" }));

app.use(
    express.urlencoded({
        extended: true,
        limit: "1mb"
    })
);

// Routes
app.use("/api/v1/health", healthRouter);

app.use("/api/v1/auth", authRouter);

app.use("/api/v1/projects", projectRoutes);

app.use("/api/v1/repositories", repositoryRouter);

app.use("/api/v1/scanner", scannerRouter);

app.use("/api/v1/impact", impactRouter);

app.use("/api/v1/risk", riskRouter);

app.use("/api/v1/api-explorer", apiExplorerRouter);

app.use("/api/v1/reports", reportRouter);

// Error handlers - ALWAYS LAST
app.use(notFoundHandler);

app.use(errorHandler);