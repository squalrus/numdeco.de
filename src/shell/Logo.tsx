/** A segment-display 23 with a line under the 3: say it first. "dreiundzwanzig" is three-and-twenty. */
export function Logo() {
  return (
    <svg className="logo-mark" viewBox="0 0 136 130" fill="currentColor" aria-hidden="true">
      <path d="M9 7L16 0L44 0L51 7L44 14L16 14ZM53 9L60 16L60 43L53 50L46 43L46 16ZM9 97L16 90L44 90L51 97L44 104L16 104ZM7 54L14 61L14 88L7 95L0 88L0 61ZM9 52L16 45L44 45L51 52L44 59L16 59Z" />
      <path
        transform="translate(76 0)"
        d="M9 7L16 0L44 0L51 7L44 14L16 14ZM53 9L60 16L60 43L53 50L46 43L46 16ZM53 54L60 61L60 88L53 95L46 88L46 61ZM9 97L16 90L44 90L51 97L44 104L16 104ZM9 52L16 45L44 45L51 52L44 59L16 59Z"
      />
      <path className="logo-line" d="M76 116h60v14h-60z" />
    </svg>
  )
}

export function SiteAddress() {
  return (
    <>
      numdeco<span className="accent">.</span>de
    </>
  )
}
