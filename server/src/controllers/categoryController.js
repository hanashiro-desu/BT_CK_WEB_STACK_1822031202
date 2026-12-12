const Category = require('../models/Category.js');
const Course = require('../models/Course.js');
const ApiError = require('../utils/ApiError.js');

// GET /api/categories
const listCategories = async (req, res) => {
  const [categories, counts] = await Promise.all([
    Category.find().sort({ name: 1 }),
    Course.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  res.json({
    categories: categories.map((c) => ({ ...c.toObject(), courseCount: countMap[String(c._id)] || 0 })),
  });
};

// POST /api/categories
const createCategory = async (req, res) => {
  const { name, description } = req.body || {};
  const category = await Category.create({ name, description });
  res.status(201).json({ category });
};

// PUT /api/categories/:id
const updateCategory = async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Không tìm thấy danh mục');

  const { name, description } = req.body || {};
  if (name !== undefined) category.name = name;
  if (description !== undefined) category.description = description;
  await category.save();
  res.json({ category });
};

// DELETE /api/categories/:id
const deleteCategory = async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Không tìm thấy danh mục');

  const inUse = await Course.countDocuments({ category: category._id });
  if (inUse > 0) {
    throw new ApiError(409, `Không thể xóa: đang có ${inUse} khóa học thuộc danh mục này`);
  }
  await category.deleteOne();
  res.json({ message: 'Đã xóa danh mục' });
};

module.exports = {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
