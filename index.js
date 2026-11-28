import express from "express";
import url from "./src/routes/urls.js";
import path from "path";
import { createLimiter } from "./src/middleware/rateLimiter.js";
import logger from "./src/middleware/logger.js";
import { fileURLToPath } from "url";
const app = express();
const port = Number(process.env.PORT) || 8000;
var __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Middleware

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(logger);
app.use(express.static(path.join(__dirname, "src", "public")));

app.use("/url/private", createLimiter);
app.use("/url", url);

app.listen(port, () => {
  console.log("Server running on port", port);
});
