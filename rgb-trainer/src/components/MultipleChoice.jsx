import { rgbToString } from '../utils/colors.js'

export default function MultipleChoice({ options, onPick, disabled }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {options.map((opt, idx) => (
        <button
          key={`${opt.r}-${opt.g}-${opt.b}-${idx}`}
          onClick={() => onPick(opt)}
          className="rounded-md border border-neutral-200 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50 active:bg-neutral-100 transition-colors"
          disabled={disabled}
        >
          {rgbToString(opt)}
        </button>
      ))}
    </div>
  )
}

