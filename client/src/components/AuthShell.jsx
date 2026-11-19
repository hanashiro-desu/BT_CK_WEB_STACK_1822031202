import { BookOpenCheck, ClipboardCheck, GraduationCap, LineChart } from 'lucide-react';

const FEATURES = [
  { icon: BookOpenCheck, text: 'Bài học, tài liệu PDF và video trong một nơi' },
  { icon: ClipboardCheck, text: 'Nộp bài trực tuyến, nhận điểm và nhận xét' },
  { icon: LineChart, text: 'Theo dõi tiến độ học tập của từng khóa' },
];

// layout 2 cột dùng chung cho trang đăng nhập và đăng ký
export default function AuthShell({ children }) {
  return (
    <div className="mx-auto max-w-4xl">
      <div className="card grid overflow-hidden shadow-xl shadow-teal-900/5 md:grid-cols-5">
        <aside className="relative hidden overflow-hidden animate-gradient bg-gradient-to-br from-teal-600 via-cyan-600 to-sky-600 bg-[length:200%_200%] p-8 text-white md:col-span-2 md:flex md:flex-col">
          <span className="absolute -top-16 -right-16 h-48 w-48 rounded-full bg-white/10" aria-hidden="true" />
          <span className="absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-white/10" aria-hidden="true" />
          <span className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
            <GraduationCap size={24} aria-hidden="true" />
          </span>
          <h2 className="relative mt-6 text-2xl leading-snug font-bold">Học tập không giới hạn cùng EduClass</h2>
          <p className="relative mt-2 text-sm text-teal-100">Nền tảng lớp học trực tuyến kết nối giảng viên và người học.</p>
          <ul className="relative mt-8 space-y-4 text-sm">
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15">
                  <Icon size={16} aria-hidden="true" />
                </span>
                <span className="text-teal-50">{text}</span>
              </li>
            ))}
          </ul>
        </aside>
        <div className="p-6 sm:p-10 md:col-span-3">{children}</div>
      </div>
    </div>
  );
}
