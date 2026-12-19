// Oddiy chiziqli SVG ikonkalar
const Svg = ({ children, ...p }) => (
  <svg viewBox="0 0 24 24" {...p}>
    {children}
  </svg>
);

export const Icon = {
  Home: () => <Svg><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></Svg>,
  Cap: () => <Svg><path d="M12 3 1 8l11 5 9-4.1V15h2V8z" /><path d="M5 11.5V16c0 1.7 3.1 3 7 3s7-1.3 7-3v-4.5" /></Svg>,
  User: () => <Svg><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></Svg>,
  Book: () => <Svg><path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z" /><path d="M8 8h8M8 12h6" /></Svg>,
  Card: () => <Svg><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20M6 15h4" /></Svg>,
  Settings: () => <Svg><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" /></Svg>,
  Logout: () => <Svg><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></Svg>,
  Menu: () => <Svg><path d="M3 6h18M3 12h18M3 18h18" /></Svg>,
  Search: () => <Svg><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Svg>,
  Check: () => <Svg><rect x="5" y="3" width="14" height="18" rx="2" /><path d="m9 12 2 2 4-4" /></Svg>,
  Bill: () => <Svg><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20M16 15h2" /></Svg>,
  UserSearch: () => <Svg><circle cx="10" cy="8" r="4" /><path d="M2 21c0-4 3.6-7 8-7" /><circle cx="17" cy="17" r="3" /><path d="m22 22-2.5-2.5" /></Svg>,
  Export: () => <Svg><path d="M12 3v12M7 8l5-5 5 5" /><path d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" /></Svg>,
  Plus: () => <Svg><path d="M12 5v14M5 12h14" /></Svg>,
  Edit: () => <Svg><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></Svg>,
  Trash: () => <Svg><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" /></Svg>,
  Close: () => <Svg><path d="M6 6l12 12M18 6 6 18" /></Svg>,
  UserPlus: () => <Svg><circle cx="9" cy="8" r="4" /><path d="M1 21c0-4 3.6-7 8-7s8 3 8 7M19 8v6M16 11h6" /></Svg>,
  Receipt: () => <Svg><path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z" /><path d="M9 8h6M9 12h6" /></Svg>,
  Mail: () => <Svg><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m2 7 10 6 10-6" /></Svg>,
  Arrow: () => <Svg><path d="M5 12h14M13 6l6 6-6 6" /></Svg>,
  Chart: () => <Svg><path d="M3 21h18M6 17v-5M11 17V7M16 17v-8M21 17V4" /></Svg>,
  Key: () => <Svg><circle cx="7.5" cy="12" r="3.5" /><path d="M11 12h10M18 12v3M21 12v2" /></Svg>,
  Eye: () => <Svg><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></Svg>,
  EyeOff: () => (
    <Svg>
      <path d="m3 3 18 18" />
      <path d="M10.6 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </Svg>
  ),
};
