const paths = {
  menu: 'M4 6h16M4 12h16M4 18h16',
  journal: 'M5 3h14v18H5zM8 7h8M8 11h8M8 15h5',
  camera: 'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  garage: 'M14 4a5 5 0 0 0-6 6L3 15v5h5l5-5a5 5 0 0 0 7-6l-4 4-4-4 4-4z',
  winch: 'M5 4h14M12 4v10M12 14a4 4 0 1 1-4 4',
  plank: 'M3 8h18v8H3zM7 8v8M17 8v8',
  horn: 'M3 10h5l9-5v14l-9-5H3zM8 14l2 7M20 9v6',
  emotes: 'M3 4h18v13H9l-6 4zM7 8h10M7 12h7',
  recover: 'M4 10a8 8 0 1 1 1 8M4 4v6h6',
  brake: 'M5 4h14v16H5zM10 16V8h3a2 2 0 0 1 0 4h-3',
  driver: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-3a8 8 0 0 1 16 0v3',
  code: 'M8 3L6 21M18 3l-2 18M3 8h18M2 16h18',
  graphics: 'M3 4h18v13H3zM8 21h8M12 17v4',
  sound: 'M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14',
  paint: 'M4 16l10-10 4 4L8 20H4zM14 6l3-3 4 4-3 3',
  camp: 'M3 20L12 4l9 16zM8 20l4-7 4 7',
  truck: 'M3 7h12v10H3zM15 10h4l3 4v3h-7M9 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0M20 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  invite: 'M3 5h18v14H3zM3 5l9 7 9-7',
  fullscreen: 'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
  moon: 'M19 15A8 8 0 0 1 9 5a8 8 0 1 0 10 10',
  help: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M9 9a3 3 0 1 1 4 3l-1 1v1M12 17h.01',
};

export function icon(name) {
  if (!Object.hasOwn(paths, name)) throw new Error(`Unknown icon: ${name}`);
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
}

export function mountIcons() {
  document.querySelectorAll('[data-icon]').forEach((el) => {
    el.innerHTML = icon(el.dataset.icon);
  });
}
