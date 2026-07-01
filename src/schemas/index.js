import { z } from "zod";


export const registerSchema = z.object({
  name: z
    .string({ required_error: "El nombre es requerido" })
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(50, "El nombre no puede superar los 50 caracteres"),

  email: z
    .string({ required_error: "El email es requerido" })
    .email("Formato de email inválido")
    .toLowerCase(),

  password: z
    .string({ required_error: "La contraseña es requerida" })
    .min(6, "La contraseña debe tener al menos 6 caracteres")
    .max(100, "La contraseña no puede superar los 100 caracteres"),

  role: z.enum(["user", "admin"]).optional().default("user"),
});

export const loginSchema = z.object({
  email: z
    .string({ required_error: "El email es requerido" })
    .email("Formato de email inválido"),

  password: z.string({ required_error: "La contraseña es requerida" }),
});


export const createProductSchema = z.object({
  name: z
    .string({ required_error: "El nombre del producto es requerido" })
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(100, "El nombre no puede superar los 100 caracteres"),

  description: z
    .string({ required_error: "La descripción es requerida" })
    .trim()
    .min(10, "La descripción debe tener al menos 10 caracteres")
    .max(500, "La descripción no puede superar los 500 caracteres"),

  price: z
    .number({ required_error: "El precio es requerido", invalid_type_error: "El precio debe ser un número" })
    .nonnegative("El precio no puede ser negativo"),

  category: z
    .string({ required_error: "La categoría es requerida" })
    .trim()
    .min(2, "La categoría debe tener al menos 2 caracteres")
    .toLowerCase(),

  stock: z
    .number({ invalid_type_error: "El stock debe ser un número" })
    .int("El stock debe ser un número entero")
    .nonnegative("El stock no puede ser negativo")
    .optional()
    .default(0),
});

export const updateProductSchema = createProductSchema.partial();


export const queryParamsSchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val) : 1))
    .pipe(z.number().int().positive("La página debe ser un número positivo")),

  limit: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val) : 10))
    .pipe(z.number().int().positive().max(100, "El límite máximo es 100")),

  sort: z
    .enum(["asc", "desc"], { invalid_type_error: "sort debe ser 'asc' o 'desc'" })
    .optional()
    .default("desc"),

  filter: z
    .string()
    .optional()
    .transform((val) => {
      if (!val) return undefined;
      const [field, value] = val.split(":");
      if (!field || !value) return undefined;
      return { field, value };
    }),
});
