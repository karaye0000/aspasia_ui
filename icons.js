const paths = {
 settings:'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="10" cy="18" r="2"/>',
 share:'<path d="M12 15V3m-4 4 4-4 4 4M6 11H4v10h16V11h-2"/>',
 mic:'<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0m-7 7v3"/>',
 send:'<path d="M12 20V4m-6 6 6-6 6 6"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 5H5v11"/>',
 listen:'<path d="M3 9v6h4l5 4V5L7 9H3m13 0a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
 chevron:'<path d="m6 9 6 6 6-6"/>',
 short:'<path d="M4 8h16M4 15h12"/>',
 detailed:'<path d="M4 5h16M4 10h13M4 15h16M4 20h10"/>',
 specialist:'<path d="M3 4h18M3 8h13M3 19h18M3 22h12"/><rect x="7" y="11" width="10" height="5" rx="0.5"/>',
 like:'<path d="M7 10v10H3V10zm0 0 5-7a2 2 0 0 1 2 2v4h5a2 2 0 0 1 2 2l-1 7a2 2 0 0 1-2 2H7"/>',
 dislike:'<path d="M7 14V4H3v10zm0 0 5 7a2 2 0 0 0 2-2v-4h5a2 2 0 0 0 2-2l-1-7a2 2 0 0 0-2-2H7"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>'
};
const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>';
export { icon };
