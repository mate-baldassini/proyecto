import { AppError } from "../utils/errors.js";

export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Error interno del servidor";

  if (err.name === "CastError") {
    statusCode = 400;
    message = `ID inválido: ${err.value}`;
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    statusCode = 409;
    message = `Ya existe un registro con ese ${field}.`;
  }

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  }

  const isDev = process.env.NODE_ENV !== "production";

  return res.status(statusCode).json({
    status: "error",
    message,
    ...(isDev && !err.isOperational && { stack: err.stack }),
  });
};
