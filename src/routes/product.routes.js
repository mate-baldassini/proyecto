import { Router } from "express";
import {
  getMyProducts,
  createProduct,
  updateProduct,
  deleteMyProduct,
  getAllProducts,
  deleteAnyProduct,
  getProductById,
} from "../controllers/product.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import {
  validateBody,
  validateQuery,
} from "../middlewares/validate.middleware.js";
import {
  createProductSchema,
  updateProductSchema,
  queryParamsSchema,
} from "../schemas/index.js";

const router = Router();


router.use(authenticate);

router.get(
  "/all",
  authorize("admin"),
  validateQuery(queryParamsSchema),
  getAllProducts
);


router.get("/", validateQuery(queryParamsSchema), getMyProducts);

router.post("/", validateBody(createProductSchema), createProduct);

router.get("/:id", getProductById);

router.patch("/:id", validateBody(updateProductSchema), updateProduct);


router.delete("/:id", (req, res, next) => {
  if (req.user.role === "admin") {
    return deleteAnyProduct(req, res, next);
  }
  return deleteMyProduct(req, res, next);
});

export default router;
