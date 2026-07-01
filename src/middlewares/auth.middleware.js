import { verifyToken } from "../utils/jwt.js";
import { User } from "../models/user.model.js";
import { AppError, catchAsync } from "../utils/errors.js";

export const authenticate = catchAsync(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError("Token no proporcionado. Acceso denegado.", 401);
  }

  const token = authHeader.split(" ")[1];

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch {
    throw new AppError("Token inválido o expirado.", 401);
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    throw new AppError("El usuario del token ya no existe.", 401);
  }

  req.user = user;
  next();
});

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          `Acceso denegado. Se requiere rol: ${roles.join(" o ")}.`,
          403
        )
      );
    }
    next();
  };
};
