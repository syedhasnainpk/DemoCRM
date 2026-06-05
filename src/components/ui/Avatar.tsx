interface AvatarProps {
  name: string | null
  size?: 'sm' | 'md' | 'lg'
}

const sizes = { sm: 'w-6 h-6 text-xs', md: 'w-8 h-8 text-sm', lg: 'w-10 h-10 text-base' }

export function Avatar({ name, size = 'md' }: AvatarProps) {
  const initials = name
    ? name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?'
  return (
    <div className={`${sizes[size]} rounded-full bg-black text-white flex items-center justify-center font-semibold shrink-0`}>
      {initials}
    </div>
  )
}
