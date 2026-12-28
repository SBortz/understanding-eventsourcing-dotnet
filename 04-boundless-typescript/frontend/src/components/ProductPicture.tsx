import type { ReactNode } from 'react'

const ink = '#16203a', soft = '#5a677f', light = '#7dd3fc'

const PICTURES: Record<string, ReactNode> = {
  'webcam-hd': (
    <>
      <rect x="16" y="22" width="52" height="30" rx="15" fill={ink} />
      <circle cx="42" cy="37" r="10" fill="#3c4a6b" /><circle cx="42" cy="37" r="5" fill={light} /><circle cx="59" cy="37" r="2" fill="#9ece6a" />
      <path d="M38 52h8l3 12H35z" fill={soft} /><rect x="26" y="63" width="32" height="5" rx="2.5" fill={ink} />
    </>
  ),
  'wireless-headphones': (
    <>
      <path d="M20 50V42a22 22 0 0 1 44 0v8" fill="none" stroke={ink} strokeWidth="6" strokeLinecap="round" />
      <rect x="14" y="44" width="15" height="24" rx="7" fill={ink} /><rect x="55" y="44" width="15" height="24" rx="7" fill={ink} />
      <rect x="25" y="47" width="5" height="18" rx="2.5" fill={light} /><rect x="54" y="47" width="5" height="18" rx="2.5" fill={light} />
    </>
  ),
  'mechanical-keyboard': (
    <>
      <rect x="10" y="28" width="64" height="30" rx="6" fill={ink} />
      {[0, 1].flatMap(row => [0, 1, 2, 3, 4, 5, 6].map(key => (
        <rect key={`${row}-${key}`} x={15 + key * 8} y={33 + row * 7} width="6" height="5" rx="1.2" fill={row === 0 && key === 0 ? light : '#8b98b4'} />
      )))}
      <rect x="27" y="47.5" width="30" height="5" rx="1.5" fill="#8b98b4" /><rect x="15" y="47.5" width="10" height="5" rx="1.5" fill="#8b98b4" /><rect x="59" y="47.5" width="10" height="5" rx="1.5" fill="#8b98b4" />
    </>
  ),
  'wireless-mouse': (
    <>
      <rect x="27" y="16" width="30" height="52" rx="15" fill={ink} />
      <path d="M42 17v17" stroke="#3c4a6b" strokeWidth="2" /><rect x="39.5" y="23" width="5" height="11" rx="2.5" fill={light} />
    </>
  ),
  'usb-c-hub': (
    <>
      <path d="M42 12v18" stroke={soft} strokeWidth="5" strokeLinecap="round" /><rect x="36" y="10" width="12" height="9" rx="3" fill={ink} />
      <rect x="14" y="30" width="56" height="30" rx="7" fill={ink} />
      <rect x="20" y="41" width="11" height="8" rx="2" fill="#8b98b4" /><rect x="35" y="41" width="11" height="8" rx="2" fill="#8b98b4" /><rect x="50" y="42" width="9" height="6" rx="3" fill="#8b98b4" />
      <circle cx="64" cy="45" r="2" fill={light} />
    </>
  ),
  'monitor-stand': (
    <>
      <rect x="14" y="16" width="56" height="36" rx="5" fill={ink} /><rect x="18" y="20" width="48" height="28" rx="2" fill="#3c4a6b" />
      <path d="M24 42l10-10 7 6 9-11 10 13" fill="none" stroke={light} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M38 52h8v10h-8z" fill={soft} /><rect x="24" y="61" width="36" height="6" rx="3" fill={ink} />
    </>
  ),
}

export default function ProductPicture({ productId }: { productId: string }) {
  return <svg className="picture" viewBox="0 0 84 84" aria-hidden="true">{PICTURES[productId]}</svg>
}
