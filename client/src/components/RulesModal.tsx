import { X } from 'lucide-react';
import { ITEMS } from '@rabbit-blitz/shared';

interface RulesModalProps {
  onClose: () => void;
}

export function RulesModal({ onClose }: RulesModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-3xl border border-slate-700 bg-slate-900 p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-2xl font-extrabold text-amber-300">Luật Chuẩn Rabbit Blitz</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 text-xs sm:text-sm text-slate-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/35 p-2.5">
              <div className="font-extrabold text-emerald-300">Level 1 — Cơ Bản</div>
              <p className="mt-0.5 text-xs text-slate-200">
                <strong>5 món</strong> (phím 1–5) · <strong>2 hình/thẻ</strong> · Rút 40/50 thẻ
              </p>
            </div>
            <div className="rounded-xl border border-purple-500/40 bg-purple-950/35 p-2.5">
              <div className="font-extrabold text-purple-300">Level 2 — Siêu Tốc</div>
              <p className="mt-0.5 text-xs text-slate-200">
                <strong>6 món</strong> (phím 1–6) · <strong>3 hình/thẻ</strong> · Rút 50/60 thẻ
              </p>
            </div>
          </div>

          <div>
            <div className="mb-1.5 font-extrabold text-white">6 món đồ & màu gốc (phím 1–6):</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {ITEMS.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/80 px-2.5 py-1.5"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-display text-sm font-extrabold"
                      style={{
                        backgroundColor: item.hex,
                        color: item.color === 'white' || item.color === 'yellow' ? '#0F172A' : '#FFFFFF',
                        border: item.color === 'white' ? '1px solid #94A3B8' : 'none',
                      }}
                    >
                      {item.key}
                    </span>
                    <span className="truncate font-bold text-white">{item.name}</span>
                  </div>
                  {item.key === 6 && (
                    <span className="shrink-0 rounded bg-purple-500/25 px-1.5 py-0.5 text-[10px] font-bold text-purple-200 border border-purple-400/40">
                      Level 2
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/40 p-3">
            <div className="font-extrabold text-emerald-300">1. Luật Trùng Khớp</div>
            <p className="mt-0.5 text-slate-200">
              Nếu có đúng 1 món mang đúng <strong>màu gốc</strong> của nó → chọn ngay món đó!
            </p>
          </div>

          <div className="rounded-xl border border-sky-500/35 bg-sky-950/40 p-3">
            <div className="font-extrabold text-sky-300">2. Luật Loại Trừ</div>
            <p className="mt-0.5 text-slate-200">
              Nếu không món nào đúng màu gốc → chọn <strong>duy nhất 1 món còn thiếu</strong> không xuất hiện
              hình dáng và không xuất hiện màu gốc trên thẻ (món thứ 5 ở Level 1, món thứ 6 ở Level 2).
            </p>
          </div>

          <div className="rounded-xl border border-amber-500/35 bg-amber-950/30 p-3 text-xs">
            <strong>Tính điểm:</strong> Đúng đầu tiên <strong>+1 điểm</strong> · Chọn sai <strong>-1 điểm</strong> và
            bị khóa vòng đó (đối thủ vẫn được chọn) · Hết <strong>40 thẻ</strong> (Lv1) hoặc <strong>50 thẻ</strong>{' '}
            (Lv2) ai cao điểm nhất thắng!
          </div>
        </div>
      </div>
    </div>
  );
}
