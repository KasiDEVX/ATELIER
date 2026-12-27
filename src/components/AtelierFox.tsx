interface FoxProps {
  className?: string
  celebrating?: boolean
}

// A folded-paper companion. The surrounding copy carries the status for screen readers.
export function AtelierFox({className, celebrating = false}: FoxProps) {
  return (
    <svg className={className} width="86" height="78" viewBox="0 0 112 102" fill="none" aria-hidden="true">
      <path fill="#C88741" d="M12 52 8 8Q8 3 12 5L44 23 68 23 100 5Q104 3 104 8L100 52Z"/>
      <path fill="#F1C47E" d="M8 7Q8 3 12 5L44 23 28 30ZM104 7Q104 3 100 5L68 23 84 30Z"/>
      <path fill="#86482F" d="M16 16 21 45 37 31ZM96 16 91 45 75 31Z"/>
      <path fill="#E4A454" d="M5 61 20 33 38 20 74 20 92 33 107 61 95 75 66 92Q56 97 46 92L17 75Z"/>
      <path fill="#F3BC70" d="M20 33 38 20 74 20 92 33 74 35 56 63 38 35Z"/>
      <path fill="#FFDA99" d="M38 20H74L56 29Z"/>
      <path fill="#BE7838" d="M5 61 20 33 26 53 35 73ZM107 61 92 33 86 53 77 73Z"/>
      <path fill="#FFE9C6" d="M5 61 24 53Q38 49 49 65L56 69 63 65Q74 49 88 53L107 61 95 75 66 92Q56 97 46 92L17 75Z"/>
      <path fill="#EABE89" d="M5 61 17 75 46 92 28 72ZM107 61 95 75 66 92 84 72Z"/>
      <g stroke="#39261F" strokeWidth="3.3" strokeLinecap="round">
        {celebrating ? <path d="M27 50Q33 39 39 50M73 50Q79 39 85 50"/> : <>
          <path strokeWidth="7" d="M33 45v5M79 45v5" />
          <path stroke="#FFF6DF" strokeWidth="2" d="M32 44h.5M78 44h.5" />
        </>}
        <path strokeWidth="2.5" d="M56 68v3m-8 1q4 5 8-1 4 6 8 1"/>
      </g>
      <path fill="#39261F" d="M50 63Q50 61 56 61T62 63Q62 66 56 69 50 66 50 63"/>
      <path stroke="#E8A276" strokeLinecap="round" strokeWidth="5" d="M23 60h7M82 60h7"/>
      {celebrating && <path fill="#F5C259" stroke="#AD752F" d="M56 1 59 9 67 12 59 15 56 23 53 15 45 12 53 9Z"/>}
    </svg>
  )
}
