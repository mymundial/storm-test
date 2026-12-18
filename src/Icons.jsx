import React from "react";

export function IconSymbols() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="symbols" aria-hidden="true"><defs>
<symbol id="calendar" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18M7 14h2m3 0h2m3 0h1M7 17h2m3 0h2"/></symbol>
<symbol id="puck" viewBox="0 0 24 24"><ellipse cx="13" cy="8" rx="8" ry="4"/><path d="M5 8v5c0 2.2 3.6 4 8 4s8-1.8 8-4V8M2 16h3m-4 4h10"/></symbol>
<symbol id="camera" viewBox="0 0 24 24"><path d="M3 6h4l2-3h6l2 3h4a1 1 0 0 1 1 1v13H2V7a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4"/></symbol>
<symbol id="photo-image" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></symbol>
<symbol id="photo-posts" viewBox="0 0 24 24"><rect x="6" y="3" width="15" height="15" rx="2"/><path d="M3 7v12a2 2 0 0 0 2 2h12M6 14l5-5 4 4 2-2 4 4"/><circle cx="16" cy="7" r="1"/></symbol>
<symbol id="photo-check" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></symbol>
<symbol id="trophy" viewBox="0 0 24 24"><path d="M7 3h10v7a5 5 0 0 1-10 0V3Zm0 2H3v3a5 5 0 0 0 5 5m9-8h4v3a5 5 0 0 1-5 5m-4 2v5m-5 1h10"/></symbol>
<symbol id="bag" viewBox="0 0 24 24"><path d="M4 7h16l1 14H3L4 7Z"/><path d="M8 8V5a4 4 0 0 1 8 0v3"/></symbol>
<symbol id="chevron" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></symbol>
<symbol id="facebook" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M24 12a12 12 0 1 0-13.88 11.85v-8.38H7.08V12h3.04V9.36c0-3.01 1.8-4.68 4.54-4.68 1.31 0 2.69.24 2.69.24v2.95h-1.52c-1.49 0-1.95.92-1.95 1.87V12h3.33l-.53 3.47h-2.8v8.38A12 12 0 0 0 24 12Z"/></symbol>
<symbol id="instagram" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></symbol>
<symbol id="x" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M18.9 2H22l-6.8 7.8L23 22h-6.2l-4.9-7.4L5.4 22H2.2l8.2-9.4L1 2h6.4l4.5 6.9L18.9 2ZM17.7 20h1.7L6.4 4H4.6l13.1 16Z"/></symbol>
<symbol id="tiktok" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M15 2h3c.3 2.6 1.7 4.1 4 4.5V10a10 10 0 0 1-4-1.4V16a6.5 6.5 0 1 1-6.5-6.5h.8v3.6l-.8-.1a3 3 0 1 0 3 3V2Z"/></symbol>
<symbol id="youtube" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M23.4 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.3.5A3 3 0 0 0 .6 6.2C.1 8 .1 12 .1 12s0 4 .5 5.8a3 3 0 0 0 2.1 2.1c1.8.5 9.3.5 9.3.5s7.5 0 9.3-.5a3 3 0 0 0 2.1-2.1c.5-1.8.5-5.8.5-5.8s0-4-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z"/></symbol>
</defs></svg>
  );
}

export function Icon({ name, className }) {
  return <svg className={className}><use href={`#${name}`} /></svg>;
}
