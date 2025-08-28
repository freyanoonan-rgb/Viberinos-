export default function RGBInputs({ values, onChange, onSubmit, disabled }) {
  const handle = (key) => (e) => {
    onChange({ ...values, [key]: e.target.value.replace(/[^0-9]/g, '').slice(0, 3) })
  }
  return (
    <form
      className="flex items-end gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.();
      }}
    >
      {['r', 'g', 'b'].map((key) => (
        <div key={key} className="flex flex-col gap-1">
          <label className="text-xs uppercase tracking-wide text-neutral-500">{key}</label>
          <input
            inputMode="numeric"
            pattern="[0-9]*"
            value={values[key] ?? ''}
            onChange={handle(key)}
            placeholder="0-255"
            className="h-10 w-24 rounded-md border border-neutral-200 bg-white px-3 text-neutral-800 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-300"
            disabled={disabled}
          />
        </div>
      ))}
      <button
        type="submit"
        className="h-10 rounded-md bg-neutral-900 px-4 text-white hover:bg-neutral-800 active:bg-neutral-700 transition-colors"
        disabled={disabled}
      >
        Guess
      </button>
    </form>
  )
}

