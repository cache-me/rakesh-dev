import { cn } from '@/lib/utils'

function splitName(name: string) {
  const parts = name.trim().split(/\s+/)
  if (parts.length < 2) return [name, '']
  return [parts.slice(0, -1).join(' '), parts[parts.length - 1]]
}

export function Logo({
  name,
  color = 'blue',
  size = 'sm',
}: {
  name: string
  color?: 'blue' | 'white'
  size?: 'sm' | 'lg'
}) {
  const stroke = color === 'white' ? '#FEFCF4' : '#2D6DC4'
  const text = color === 'white' ? 'text-[#FEFCF4]' : 'text-[#2D6DC4]'
  const [first, last] = splitName(name)
  const large = size === 'lg'

  return (
    <div className={cn('inline-flex select-none items-center', large ? 'gap-3 sm:gap-4' : 'gap-2')}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 80 100"
        fill="none"
        aria-hidden="true"
        className={cn('shrink-0', large ? 'h-24 w-20 sm:h-32 sm:w-28 md:h-40 md:w-32' : 'h-10 w-8')}
      >
        {/* Royal Crown */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M17 26L10 14.5L23.5 19.5L28 11L34.5 18L40 5.5L45.5 18L52 11L56.5 19.5L70 14.5L63 26H17ZM38 15.5C38 16.6 38.9 17.5 40 17.5C41.1 17.5 42 16.6 42 15.5C42 14.4 41.1 13.5 40 13.5C38.9 13.5 38 14.4 38 15.5Z"
          fill={stroke}
        />
        <rect x="17" y="27.5" width="46" height="3" rx="1.5" fill={stroke} />

        {/* Tall Angular R (left half of crest) */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M11 33H38.5V56.5L32.5 62.5L38.5 69.5V95L26 83V67.5L23 64.5V82L13 73V38.5L11 36V33ZM23 42.5V53.5L28.5 48.5V42.5H23Z"
          fill={stroke}
        />

        {/* Tall Angular S (right half of crest) */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M41.5 33H69V36L67 38.5V53.5H57V42.5H51.5V53.5L67 66.5V73L54 83L41.5 95V72.5L51.5 81V71L41.5 62.5V33Z"
          fill={stroke}
        />
      </svg>
      <div
        style={{ fontWeight: 600 }}
        className={cn(
          'font-writer-book flex flex-col leading-none tracking-[-0.04em]',
          large ? 'text-4xl sm:text-5xl md:text-7xl' : 'text-[15px]',
          text,
        )}
      >
        <span className="leading-none">{first}</span>
        {last && <span className={cn('leading-none', large ? '-mt-2' : '-mt-1')}>{last}</span>}
      </div>
    </div>
  )
}
