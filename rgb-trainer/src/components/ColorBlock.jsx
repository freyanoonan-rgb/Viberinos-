import { rgbToCss } from '../utils/colors.js'

export default function ColorBlock({ rgb, label }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className="h-40 w-40 rounded-xl shadow-sm border border-black/5 transition-all duration-300"
        style={{ backgroundColor: rgbToCss(rgb) }}
        aria-label={label}
      />
      {label ? <div className="text-sm text-neutral-500">{label}</div> : null}
    </div>
  )
}

