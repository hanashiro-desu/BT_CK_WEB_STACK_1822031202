const Material = require('../models/Material.js');
const Enrollment = require('../models/Enrollment.js');
const ApiError = require('../utils/ApiError.js');
const { requireManage, requireView, fileInfo } = require('../utils/access.js');
const { removeUploadedFile } = require('../middleware/upload.js');

// GET /api/courses/:id/materials
const listMaterials = async (req, res) => {
  const { course, isEnrolled } = await requireView(req.params.id, req.user);
  const materials = await Material.find({ course: course._id }).sort({ createdAt: 1 });

  let completedMaterials = [];
  if (isEnrolled) {
    const enrollment = await Enrollment.findOne({ course: course._id, student: req.user._id });
    completedMaterials = enrollment?.completedMaterials || [];
  }
  res.json({ materials, completedMaterials });
};

// POST /api/courses/:id/materials - thêm tài liệu (loại pdf thì gửi kèm file)
const createMaterial = async (req, res) => {
  try {
    const { course } = await requireManage(req.params.id, req.user);
    const { title, type, url, content } = req.body || {};

    if (type === 'pdf') {
      if (!req.file) throw new ApiError(400, 'Vui lòng chọn file PDF');
      if (!req.file.originalname.toLowerCase().endsWith('.pdf')) {
        throw new ApiError(400, 'Tài liệu loại PDF chỉ chấp nhận file .pdf');
      }
    }
    if (type === 'video') {
      if (typeof url !== 'string' || !/^https?:\/\/\S+$/i.test(url.trim())) {
        throw new ApiError(400, 'Link video phải bắt đầu bằng http:// hoặc https://');
      }
    }
    if (type === 'reading' && !(typeof content === 'string' && content.trim())) {
      throw new ApiError(400, 'Vui lòng nhập nội dung bài đọc');
    }

    const material = await Material.create({
      course: course._id,
      title,
      type,
      url: type === 'video' ? url.trim() : '',
      content: type === 'reading' ? content : '',
      ...(type === 'pdf' ? fileInfo(req.file) : {}),
    });
    if (type !== 'pdf' && req.file) removeUploadedFile(`/uploads/${req.file.filename}`);

    res.status(201).json({ material });
  } catch (err) {
    // lỗi thì xóa luôn file vừa upload cho khỏi rác thư mục uploads
    if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
    throw err;
  }
};

// DELETE /api/materials/:id
const deleteMaterial = async (req, res) => {
  const material = await Material.findById(req.params.id);
  if (!material) throw new ApiError(404, 'Không tìm thấy tài liệu');
  await requireManage(material.course, req.user);

  removeUploadedFile(material.fileUrl);
  await Enrollment.updateMany({ course: material.course }, { $pull: { completedMaterials: material._id } });
  await material.deleteOne();
  res.json({ message: 'Đã xóa tài liệu' });
};

module.exports = {
  listMaterials,
  createMaterial,
  deleteMaterial,
};
