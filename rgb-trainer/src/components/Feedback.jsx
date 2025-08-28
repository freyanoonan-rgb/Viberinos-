import ColorBlock from './ColorBlock.jsx'
import { rgbToString, colorDistance } from '../utils/colors.js'

export default function Feedback({ correct, guess }) {
  if (!guess) return null
  const distance = Math.round(colorDistance(correct, guess))
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
      <div className="flex flex-col items-center gap-2">
        <ColorBlock rgb={correct} label="Correct" />
        <div className="text-sm text-neutral-600">RGB: {rgbToString(correct)}</div>
      </div>
      <div className="flex flex-col items-center gap-2">
        <ColorBlock rgb={guess} label="Your guess" />
        <div className="text-sm text-neutral-600">RGB: {rgbToString(guess)}</div>
      </div>
      <div className="sm:col-span-2 text-center text-neutral-500 text-sm">
        Distance: {distance}
      </div>
    </div>
  )
}

