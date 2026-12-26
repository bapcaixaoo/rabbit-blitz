import { EMOTE_FILES, type EmoteId } from '@rabbit-blitz/shared';

interface EmotePickerProps {
  onPick: (emote: EmoteId) => void;
}

const EMOTE_LIST: EmoteId[] = ['happy', 'laugh', 'angry', 'sad', 'exclamation', 'question'];

export function EmotePicker({ onPick }: EmotePickerProps) {
  return (
    <div className="absolute right-0 top-10 z-50 grid grid-cols-3 gap-1.5 rounded-2xl border border-slate-700 bg-slate-900 p-2 shadow-2xl w-[156px]">
      {EMOTE_LIST.map((emote) => (
        <button
          key={emote}
          type="button"
          onClick={() => onPick(emote)}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-800 bg-slate-950 hover:border-amber-400 hover:bg-slate-800 active:scale-90 transition-transform"
        >
          <img src={EMOTE_FILES[emote]} alt={emote} className="h-8 w-8 object-contain" />
        </button>
      ))}
    </div>
  );
}
