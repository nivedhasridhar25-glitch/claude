const P = { strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none', stroke: 'currentColor' };

const PATHS = {
  home:      <path {...P} d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9z" />,
  users:     <g {...P}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.7-3.3 3.5-5 6.5-5s5.8 1.7 6.5 5" /><circle cx="17" cy="9" r="2.5" /><path d="M21.5 19c-.4-2.3-2.1-3.7-4.5-3.7" /></g>,
  briefcase: <g {...P}><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M3 12h18" /></g>,
  file:      <g {...P}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5z" /><path d="M14 3v5h5" /></g>,
  check:     <g {...P}><path d="M5 13l4 4L19 7" /></g>,
  clock:     <g {...P}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></g>,
  book:      <g {...P}><path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2V5z" /><path d="M6 19h12" /></g>,
  plus:      <g {...P}><path d="M12 5v14M5 12h14" /></g>,
  rupee:     <g {...P}><path d="M7 5h10M7 9h10M7 9c0 3 2.5 5 6 5H7l8 7" /></g>,
  megaphone: <g {...P}><path d="M3 11v2a2 2 0 0 0 2 2h1l3 4v-4h2l8 4V5l-8 4H5a2 2 0 0 0-2 2z" /></g>,
  shield:    <g {...P}><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" /></g>,
  search:    <g {...P}><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></g>,
  chevron:   <path {...P} d="M9 6l6 6-6 6" />,
  bell:      <g {...P}><path d="M6 8a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6z" /><path d="M10 20a2 2 0 0 0 4 0" /></g>,
  logout:    <g {...P}><path d="M15 12H3" /><path d="M7 8l-4 4 4 4" /><path d="M15 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" /></g>,
  trash:     <g {...P}><path d="M4 7h16M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" /><path d="M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13" /></g>,
  pin:       <g {...P}><path d="M12 3l4 4-2 2 3 3-5 1-1 5-3-3-2 2-4-4" /></g>,
  download:  <g {...P}><path d="M12 3v12m0 0l-4-4m4 4l4-4" /><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" /></g>,
};

export default function Icon({ name, className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {PATHS[name] || null}
    </svg>
  );
}
