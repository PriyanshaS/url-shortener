import express from "express";
import url from "./src/routes/urls.js";
import path from "path";
import { createLimiter } from "./src/middleware/rateLimiter.js";
import logger from "./src/middleware/logger.js";
import { fileURLToPath } from "url";
import cors from "cors";

const app = express();
const port = Number(process.env.PORT) || 8000;
var __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Middleware

if (process.env.TRUST_PROXY)
  app.set("trust proxy", Number(process.env.TRUST_PROXY));
app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(logger);
app.use(express.static(path.join(__dirname, "src", "public")));

app.get("/health", (req, res) => res.status(200).send("ok"));
app.use("/url/private", createLimiter);
app.use("/url", url);

app.listen(port, () => {
  console.log("Server running on port", port);
});
