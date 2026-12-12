// unit test cho hàm tính tiến độ và điểm trung bình
const { calcProgress, averageOnTen } = require('../src/utils/progress');

describe('calcProgress', () => {
  test('UT01: Khóa học chưa có bài học thì tiến độ là 0%', () => {
    expect(calcProgress(['a'], [])).toEqual({ completed: 0, total: 0, percent: 0 });
  });

  test('UT02: Hoàn thành 3 trên 4 bài học là 75%', () => {
    expect(calcProgress(['a', 'b', 'c'], ['a', 'b', 'c', 'd']).percent).toBe(75);
  });

  test('UT03: Bỏ qua bài học đã bị xóa và bài bị đánh dấu trùng', () => {
    const result = calcProgress(['a', 'a', 'da-xoa'], ['a', 'b']);
    expect(result).toEqual({ completed: 1, total: 2, percent: 50 });
  });
});

describe('averageOnTen', () => {
  test('UT04: Trả về null khi chưa có bài nào được chấm', () => {
    expect(averageOnTen([{ score: null, maxScore: 10 }])).toBeNull();
  });

  test('UT05: Quy đổi các thang điểm khác nhau về thang 10', () => {
    const results = [
      { score: 8, maxScore: 10 },
      { score: 90, maxScore: 100 },
      { score: null, maxScore: 10 },
    ];
    expect(averageOnTen(results)).toBe(8.5);
  });
});
