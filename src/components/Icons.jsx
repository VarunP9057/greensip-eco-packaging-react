const Svg = ({ size = 24, children, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>{children}</svg>
)
export const ArrowIcon = (p) => <Svg {...p}><path d="M5 12h14M13 6l6 6-6 6" /></Svg>
export const CartIcon = (p) => <Svg {...p}><circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /><path d="M2 3h3l2.7 11.4a2 2 0 002 1.6h7.7a2 2 0 002-1.5L21 8H6" /></Svg>
export const UploadIcon = (p) => <Svg {...p}><path d="M12 16V5M7 9l5-5 5 5M4 19h16" /></Svg>
export const CheckIcon = (p) => <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M8 12.5l2.7 2.7L16 9.5" /></Svg>
export const GlobeIcon = (p) => <Svg {...p}><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18M5 7h14M5 17h14" /></Svg>
export const RecycleIcon = (p) => <Svg {...p}><path d="M7 19l-3-5h5M17 19l3-5h-5M12 4l3 5M9 4L6 9h5M8 19h8" /></Svg>
export const FeatherIcon = (p) => <Svg {...p}><path d="M20 4c-8 0-14 5-14 12v4M20 4c0 8-5 14-12 14M8 14l8-8" /></Svg>
export const TreeIcon = (p) => <Svg {...p}><path d="M12 22v-6M12 16c-4 0-6-2.5-6-5 0-2 1.5-3.5 3-3.5 0-2 1.5-4 3-4s3 2 3 4c1.5 0 3 1.5 3 3.5 0 2.5-2 5-6 5z" /></Svg>
export const DiamondIcon = (p) => <Svg {...p}><path d="M6 3h12l4 6-10 12L2 9zM2 9h20" /></Svg>
export const ShieldIcon = (p) => <Svg {...p}><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M8.5 12l2.5 2.5 5-5" /></Svg>
export const DropIcon = (p) => <Svg {...p}><path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z" /></Svg>
export const JuiceIcon = (p) => <Svg {...p}><path d="M6 4h12l-1.5 16h-9zM7 10h10" /></Svg>
export const CoffeeIcon = (p) => <Svg {...p}><path d="M4 8h13v5a5 5 0 01-5 5H9a5 5 0 01-5-5zM17 9h2a2 2 0 010 4h-2M7 3v2M11 3v2" /></Svg>
export const MenuIcon = (p) => <Svg {...p}><path d="M4 6h16M4 12h16M4 18h16" /></Svg>
export const LeafLogo = ({ size = 40, color = '#354B32' }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <path d="M6 42C6 20 20 6 44 4C44 28 30 42 8 42Z" fill={color} />
    <path d="M8 40C18 28 28 18 40 8" stroke="#F3EBDD" strokeOpacity=".8" strokeWidth="2" fill="none" />
  </svg>
)
