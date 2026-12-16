require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const swaggerUi = require("swagger-ui-express");
const swaggerDocument = require("../docs/openapi.json");
const errorHandler = require("./middlewares/errorHandler");

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));

app.get("/health", (req, res) => res.json({ status: "ok", service: "SmartCity JC API" }));
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/users", require("./routes/users.routes"));
app.use("/api/categories", require("./routes/categories.routes"));
app.use("/api/posts", require("./routes/posts.routes"));
app.use("/api", require("./routes/interactions.routes"));
app.use("/api/admin", require("./routes/admin.routes"));

app.use((req, res) => res.status(404).json({ error: "Rota não encontrada." }));
app.use(errorHandler);
module.exports = app;
