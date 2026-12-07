// tách mấy hàm tính toán ra file riêng cho dễ viết unit test

// % tiến độ = số bài đã học (bài còn trong khóa) / tổng số bài
const calcProgress = (completedIds = [], materialIds = []) => {
  const valid = new Set(materialIds.map(String));
  if (valid.size === 0) return { completed: 0, total: 0, percent: 0 };
  const completed = new Set(completedIds.map(String).filter((id) => valid.has(id))).size;
  return { completed, total: valid.size, percent: Math.round((completed / valid.size) * 100) };
};

// điểm trung bình quy về thang 10, bài chưa chấm thì bỏ qua
const averageOnTen = (results = []) => {
  const graded = results.filter((r) => r.score !== null && r.score !== undefined && r.maxScore > 0);
  if (graded.length === 0) return null;
  const sum = graded.reduce((total, r) => total + (r.score / r.maxScore) * 10, 0);
  return Math.round((sum / graded.length) * 100) / 100;
};

module.exports = { calcProgress, averageOnTen };
