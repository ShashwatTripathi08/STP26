import type { ReactElement } from 'react'
import VendorJellyRadio from '../../vendor/JellyRadio'
import type { JellyRadioItem } from '../../vendor/JellyRadio'
import { useTheme } from '../../context/ThemeContext'

export interface JellyRadioProps {
  items: JellyRadioItem[]
  value: string
  onChange: (value: string) => void
  ariaLabel: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function JellyRadio({
  items,
  value,
  onChange,
  ariaLabel,
  size = 'sm',
  className = '',
}: JellyRadioProps): ReactElement {
  const { palette } = useTheme()

  return (
    <div data-cursor="link" className={className}>
      <VendorJellyRadio
        items={items}
        value={value}
        onChange={(next) => onChange(next)}
        ariaLabel={ariaLabel}
        size={size}
        chipColor={palette.paperDeep}
        activeColor={palette.ink}
        textColor={palette.ink}
        activeTextColor={palette.paper}
      />
    </div>
  )
}