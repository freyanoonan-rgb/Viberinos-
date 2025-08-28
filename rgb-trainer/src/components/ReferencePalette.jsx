import { rgbToCss, rgbToString } from '../utils/colors.js'

const PALETTE = [
  { name: 'Black', r: 0, g: 0, b: 0 },
  { name: 'White', r: 255, g: 255, b: 255 },
  { name: 'Red', r: 255, g: 0, b: 0 },
  { name: 'Green', r: 0, g: 255, b: 0 },
  { name: 'Blue', r: 0, g: 0, b: 255 },
  { name: 'Yellow', r: 255, g: 255, b: 0 },
  { name: 'Cyan', r: 0, g: 255, b: 255 },
  { name: 'Magenta', r: 255, g: 0, b: 255 },
  { name: 'Gray', r: 128, g: 128, b: 128 },
  { name: 'Pink', r: 255, g: 105, b: 180 },
  { name: 'Orange', r: 255, g: 165, b: 0 },
  { name: 'Purple', r: 128, g: 0, b: 128 },
]

export default function ReferencePalette() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
      {PALETTE.map((c) => (
        <div key={c.name} className="flex flex-col gap-2">
          <div
            className="h-20 w-full rounded-lg border border-black/5"
            style={{ backgroundColor: rgbToCss(c) }}
          />
          <div className="text-xs text-neutral-600">
            <div className="font-medium text-neutral-800">{c.name}</div>
            <div>RGB: {rgbToString(c)}</div>
          </div>
        </div>
      ))}
    </div>
  )
}

