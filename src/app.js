import express from "express";
import cors from "cors";
import morgan from "morgan";

import authRoutes from "./routes/auth.routes.js";
import productRoutes from "./routes/product.routes.js";
import { errorHandler } from "./middlewares/error.middleware.js";
import { AppError } from "./utils/errors.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);

// Ruta de health check
app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "Servidor corriendo correctamente 🚀",
    version: "1.0.0",
  });
});

// Ruta no encontrada
app.use((req, res, next) => {
  next(new AppError(`Ruta no encontrada: ${req.method} ${req.originalUrl}`, 404));
});


app.use(errorHandler);

export default app;
