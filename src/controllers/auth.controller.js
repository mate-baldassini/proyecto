import { User } from "../models/user.model.js";
import { generateToken } from "../utils/jwt.js";
import { AppError, catchAsync } from "../utils/errors.js";

export const register = catchAsync(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError("Ya existe una cuenta con ese email.", 409);
  }

  const user = await User.create({ name, email, password, role });

  const token = generateToken({ id: user._id, role: user.role });

  res.status(201).json({
    status: "success",
    message: "Usuario registrado exitosamente",
    data: { user, token },
  });
});

export const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError("Email o contraseña incorrectos.", 401);
  }

  const token = generateToken({ id: user._id, role: user.role });

  user.password = undefined;

  res.status(200).json({
    status: "success",
    message: "Inicio de sesión exitoso",
    data: { user, token },
  });
});

export const getMe = catchAsync(async (req, res) => {
  res.status(200).json({
    status: "success",
    data: { user: req.user },
  });
});
