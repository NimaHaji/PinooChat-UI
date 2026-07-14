export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="brand">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 48 48">
          <path d="M8 9.5C8 6.5 10.5 4 13.5 4h21C37.5 4 40 6.5 40 9.5v18c0 3-2.5 5.5-5.5 5.5H25l-9.5 8v-8h-2C10.5 33 8 30.5 8 27.5v-18Z" />
          <path className="brand-face" d="M16 18h.1M32 18h.1M17 25c4 3.5 10 3.5 14 0" />
        </svg>
      </span>
      {!compact && (
        <span className="brand-copy">
          <strong>PinooChat</strong>
          <small>گفت‌وگو، ساده‌تر از همیشه</small>
        </span>
      )}
    </div>
  )
}
