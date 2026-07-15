import type { UserStatus } from '../../types'

type AvatarProps = {
  name?: string | null 
  src?: string
  status?: UserStatus
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

const palette = ['avatar-purple', 'avatar-blue', 'avatar-pink', 'avatar-green', 'avatar-orange']

export function Avatar({ name, src, status, size = 'md' }: AvatarProps) {

  const displayName = name || 'کاربر'
  
  const colorIndex = displayName.charCodeAt(0) % palette.length
  const color = palette[colorIndex] || palette[0]
  
  const initials = displayName
      .split(' ')
      .slice(0, 2)
      .map((part) => part[0] || '')
      .join('')
      .toUpperCase() || '?'

  return (
      <span className={`avatar avatar-${size} ${color}`} aria-label={displayName}>
      {src ? (
          <img src={src} alt={displayName} />
      ) : (
          <span>{initials}</span>
      )}
        {status && status !== 'invisible' && (
            <i className={`status-dot status-${status}`} />
        )}
    </span>
  )
}