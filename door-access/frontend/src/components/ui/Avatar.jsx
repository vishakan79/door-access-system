/** Initials in a circle. The colour is derived from the name, so a person always gets the same colour. */
const hue = s => [...s].reduce((a, c) => a + c.charCodeAt(0) * 7, 0) % 360

export function Avatar({ name, size = 36 }) {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .map(w => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || '?'
  const h = hue(name)
  return (
    <span
      className="av"
      aria-hidden
      style={{
        width: size,
        height: size,
        fontSize: size * 0.36,
        background: `hsl(${h} 60% 90%)`,
        color: `hsl(${h} 50% 28%)`,
      }}
    >
      {initials}
    </span>
  )
}
