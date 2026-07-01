import { Product } from "../models/product.model.js";
import { AppError, catchAsync } from "../utils/errors.js";

const buildQuery = (parsedQuery, extraFilter = {}) => {
  const { page, limit, sort, filter } = parsedQuery;

  const queryFilter = { ...extraFilter };

  if (filter?.field && filter?.value) {
    queryFilter[filter.field] = { $regex: filter.value, $options: "i" };
  }

  const skip = (page - 1) * limit;
  const sortOrder = sort === "asc" ? 1 : -1;

  return { queryFilter, skip, limit, sortOrder };
};

export const getMyProducts = catchAsync(async (req, res) => {
  const { queryFilter, skip, limit, sortOrder } = buildQuery(
    req.parsedQuery,
    { owner: req.user._id }
  );

  const [products, total] = await Promise.all([
    Product.find(queryFilter)
      .sort({ createdAt: sortOrder })
      .skip(skip)
      .limit(limit)
      .populate("owner", "name email"),
    Product.countDocuments(queryFilter),
  ]);

  const { page } = req.parsedQuery;

  res.status(200).json({
    status: "success",
    data: {
      products,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      },
    },
  });
});

export const createProduct = catchAsync(async (req, res) => {
  const product = await Product.create({
    ...req.body,
    owner: req.user._id,
  });

  res.status(201).json({
    status: "success",
    message: "Producto creado exitosamente",
    data: { product },
  });
});

export const updateProduct = catchAsync(async (req, res) => {
  const product = await Product.findOne({
    _id: req.params.id,
    owner: req.user._id,
  });

  if (!product) {
    throw new AppError(
      "Producto no encontrado o no tenés permiso para modificarlo.",
      404
    );
  }

  Object.assign(product, req.body);
  await product.save();

  res.status(200).json({
    status: "success",
    message: "Producto actualizado exitosamente",
    data: { product },
  });
});

export const deleteMyProduct = catchAsync(async (req, res) => {
  const product = await Product.findOneAndDelete({
    _id: req.params.id,
    owner: req.user._id,
  });

  if (!product) {
    throw new AppError(
      "Producto no encontrado o no tenés permiso para eliminarlo.",
      404
    );
  }

  res.status(200).json({
    status: "success",
    message: "Producto eliminado exitosamente",
  });
});

export const getAllProducts = catchAsync(async (req, res) => {
  const { queryFilter, skip, limit, sortOrder } = buildQuery(req.parsedQuery);

  const [products, total] = await Promise.all([
    Product.find(queryFilter)
      .sort({ createdAt: sortOrder })
      .skip(skip)
      .limit(limit)
      .populate("owner", "name email role"),
    Product.countDocuments(queryFilter),
  ]);

  const { page } = req.parsedQuery;

  res.status(200).json({
    status: "success",
    data: {
      products,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      },
    },
  });
});

export const deleteAnyProduct = catchAsync(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);

  if (!product) {
    throw new AppError("Producto no encontrado.", 404);
  }

  res.status(200).json({
    status: "success",
    message: "Producto eliminado por administrador",
  });
});

export const getProductById = catchAsync(async (req, res) => {
  const filter =
    req.user.role === "admin"
      ? { _id: req.params.id }
      : { _id: req.params.id, owner: req.user._id };

  const product = await Product.findOne(filter).populate("owner", "name email");

  if (!product) {
    throw new AppError("Producto no encontrado.", 404);
  }

  res.status(200).json({
    status: "success",
    data: { product },
  });
});
