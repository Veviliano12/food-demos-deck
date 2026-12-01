/* Offline basemap for the local preview host (deck demo only; the product bundle is untouched).
   public/map-pack/ holds real OpenFreeMap vector tiles for the Shenzhen demo area, the liberty
   style, sprites and latin glyphs (scripts/build-map-pack.py). Tiles outside the pack are fetched
   from the network as before; if that fails too the tile is drawn empty instead of erroring. */
(() => {
  'use strict';
  if (!window.maplibregl || typeof maplibregl.addProtocol !== 'function') return;
  const base = new URL('./map-pack/', document.baseURI).href;
  const misses = window.__FD_MAP_PACK_MISSES__ = [];
  let index = null;
  const loadIndex = () => index ||= fetch(base + 'index.json').then(r => r.ok ? r.json() : null).catch(() => null);
  async function remote(url, type) {
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      return type === 'json' ? await res.json() : await res.arrayBuffer();
    } catch { return null; }
  }
  maplibregl.addProtocol('fdpack', async (params) => {
    const path = decodeURIComponent(params.url.replace(/^fdpack:\/\//, ''));
    const pack = await loadIndex();
    const empty = params.type === 'json' ? {} : new ArrayBuffer(0);
    let local = '', fallback = '';
    if (path.startsWith('tiles/')) {
      const key = path.slice(6);
      if (pack?.tiles.includes(key)) local = 'tiles/' + key + '.pbf';
      else if (pack) { const [z, x, y] = key.split('/'); fallback = pack.remote.replace('{z}', z).replace('{x}', x).replace('{y}', y); }
    } else if (path.startsWith('sprite/')) {
      local = path.replace(/^sprite\/sprite/, 'sprite');
    } else if (path.startsWith('glyphs/')) {
      const key = path.slice(7);
      if (pack?.glyphs.includes(key)) local = 'glyphs/' + key + '.pbf';
      else if (pack) { const [font, range] = key.split('/'); fallback = pack.remoteGlyphs.replace('{fontstack}', encodeURIComponent(font)).replace('{range}', range); }
    }
    if (local) {
      const data = await remote(base + encodeURI(local), params.type);
      if (data) return {data};
    }
    misses.push(path);
    if (fallback) {
      const data = await remote(fallback, params.type);
      if (data) return {data};
    }
    return {data: empty};
  });
  window.__FOOD_ATLAS_PREVIEW_STYLE_URL__ = base + 'style.json';
})();
