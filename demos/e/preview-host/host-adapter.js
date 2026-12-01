/* Local Review host adapter only. The product bundle remains byte-identical.
   Leaflet with MapLibre paints a real OpenFreeMap vector basemap in place of the native map surface.
   The separately supplied snapshot contains public merchant evidence for this local preview; it is not a private collection import. */
(() => {
  'use strict';
  // Deck embeds (?embed=1) open from a clean slate every time: drop only this line's own demo keys.
  try {
    if (new URLSearchParams(location.search).get('embed') === '1') {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith('food-atlas:v3:e-cards:') || key.startsWith('food-atlas:card-studio:')) localStorage.removeItem(key);
      }
    }
  } catch {}
  const ok = executeResult => ({retCode: 0, executeResult});
  const unavailable = message => ({retCode: 1, executeResult: {errCode: 'preview_unavailable', errMsg: message}});
  const clone = value => JSON.parse(JSON.stringify(value));
  let data = window.__FOOD_ATLAS_PREVIEW_DATA__;
  if (!data) {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', new URL('./preview-host/real-data.json', document.baseURI).href, false);
    xhr.send();
    if (xhr.status !== 200) throw new Error('Local Review public merchant data could not be loaded.');
    data = JSON.parse(xhr.responseText);
  }
  const demoDataKey='food-atlas:v3:e-cards:merchant-data';
  const demoPrefsKey='food-atlas:v3:e-cards:preferences';
  try { const saved=JSON.parse(localStorage.getItem(demoDataKey)||'null'); if(saved&&saved.collected&&Array.isArray(saved.checkIns)) data=saved; } catch {}
  data = clone(data);
  let savedPrefs=[];try {savedPrefs=JSON.parse(localStorage.getItem(demoPrefsKey)||'[]');} catch {}
  const preferences = new Map(Array.isArray(savedPrefs)?savedPrefs:[]);
  const maps = new Map();
  const report = window.__FOOD_ATLAS_PREVIEW_HOST__ = {mode: 'local-review-public-merchants', tileLoads: 0, tileErrors: 0, mapInstances: maps, calls: [], data};
  const record = (method, args) => { report.calls.push({method, args: clone(args)}); };
  window.dataBridge = {
    readData: () => JSON.stringify(data),
    writeData: (file, text) => { const next = JSON.parse(text); localStorage.setItem(demoDataKey,JSON.stringify(next)); data = next; report.data = data; return true; },
    listData: () => JSON.stringify(['data.json'])
  };
  window.preferenceBridge = {
    getValue: key => preferences.has(key) ? preferences.get(key) : null,
    putValue: (key, value) => { preferences.set(key, value);localStorage.setItem(demoPrefsKey,JSON.stringify([...preferences])); return true; },
    deleteValue: key => { preferences.delete(key);localStorage.setItem(demoPrefsKey,JSON.stringify([...preferences])); return true; }
  };
  // Standard GCJ-02 correction belongs to this host; all JSB values remain GCJ-02.
  const pi = Math.PI, a = 6378245, ee = 0.006693421622965943;
  const outside = (lng, lat) => lng < 72.004 || lng > 137.8347 || lat < 0.8293 || lat > 55.8271;
  function transformLat(x, y) {
    let r = -100 + 2*x + 3*y + 0.2*y*y + 0.1*x*y + 0.2*Math.sqrt(Math.abs(x));
    r += (20*Math.sin(6*x*pi) + 20*Math.sin(2*x*pi))*2/3;
    r += (20*Math.sin(y*pi) + 40*Math.sin(y/3*pi))*2/3;
    return r + (160*Math.sin(y/12*pi) + 320*Math.sin(y*pi/30))*2/3;
  }
  function transformLng(x, y) {
    let r = 300 + x + 2*y + 0.1*x*x + 0.1*x*y + 0.1*Math.sqrt(Math.abs(x));
    r += (20*Math.sin(6*x*pi) + 20*Math.sin(2*x*pi))*2/3;
    r += (20*Math.sin(x*pi) + 40*Math.sin(x/3*pi))*2/3;
    return r + (150*Math.sin(x/12*pi) + 300*Math.sin(x/30*pi))*2/3;
  }
  function wgsToGcj(lng, lat) {
    if (outside(lng, lat)) return [lng, lat];
    let dy=transformLat(lng-105,lat-35), dx=transformLng(lng-105,lat-35);
    const rad=lat*pi/180, s=Math.sin(rad), magic=1-ee*s*s, root=Math.sqrt(magic);
    dy=dy*180/((a*(1-ee))/(magic*root)*pi);
    dx=dx*180/(a/root*Math.cos(rad)*pi);
    return [lng+dx,lat+dy];
  }
  function gcjToWgs(lng, lat) {
    if (outside(lng, lat)) return [lng,lat];
    let x=lng,y=lat;
    for(let i=0;i<4;i++){const p=wgsToGcj(x,y);x-=p[0]-lng;y-=p[1]-lat;}
    return [x,y];
  }
  const latLng = point => { const p=gcjToWgs(point[0],point[1]); return [p[1],p[0]]; };
  function emit(state, type, extra = {}) {
    if (state.destroyed) return;
    window.dispatchEvent(new CustomEvent('foodatlas:map',{detail:{mapInstanceId:state.id, sequence:++state.sequence, type, ...extra}}));
  }
  function cameraChanged(state, gesture) {
    if (state.destroyed) return;
    const center=state.map.getCenter(), point=wgsToGcj(center.lng,center.lat);
    emit(state,'cameraChange',{center:point,zoom:state.map.getZoom(),gesture, cameraRevision:++state.cameraRevision});
  }
  function setInteractive(state, enabled) {
    state.interactive=enabled;
    for (const key of ['dragging','touchZoom','doubleClickZoom','scrollWheelZoom','boxZoom','keyboard']) {
      if (state.map[key]) state.map[key][enabled ? 'enable' : 'disable']();
    }
  }
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function markerIcon(row, state) {
    const selected = state.markerState.selected===row.shopId;
    const visited = Array.isArray(state.markerState.visited)&&state.markerState.visited.includes(row.shopId);
    const html='<div class="fa-preview-pin'+(selected?' is-selected':'')+(visited?' is-visited':'')+'">'+
      (row.image?'<img alt="" src="'+escapeHtml(row.image)+'">':'<span aria-hidden="true">♧</span>')+
      '<span class="fa-preview-pin-label">'+escapeHtml(row.title)+'</span></div>';
    return L.divIcon({className:'fa-preview-marker',html,iconSize:[48,48],iconAnchor:[24,24]});
  }
  function paintMarkers(state, rows) {
    for(const marker of state.markers.values()) marker.remove();
    state.markers.clear(); state.rows=clone(rows);
    for(const row of rows){
      if(!Number.isFinite(row.lng)||!Number.isFinite(row.lat)) continue;
      const marker=L.marker(latLng([row.lng,row.lat]),{icon:markerIcon(row,state),keyboard:true,title:row.title||row.shopId,zIndexOffset:state.markerState.selected===row.shopId?100:0});
      marker.on('click',()=>{if(state.interactive)emit(state,'markerClick',{markerId:row.shopId});});
      marker.addTo(state.map); state.markers.set(row.shopId,marker);
    }
  }
  function applyCamera(state, camera) {
    if(!camera) return;
    const map=state.map;
    let zoom=Number.isFinite(camera.zoom)?camera.zoom:map.getZoom();
    if(Number.isFinite(camera.zoomDelta))zoom+=camera.zoomDelta;
    if(Number.isFinite(camera.minZoom))zoom=Math.max(zoom,camera.minZoom);
    zoom=Math.max(map.getMinZoom(),Math.min(map.getMaxZoom(),zoom));
    let point=Array.isArray(camera.center)?latLng(camera.center):[map.getCenter().lat,map.getCenter().lng];
    if(Array.isArray(camera.offset)){
      const projected=map.project(point,zoom).subtract(L.point(camera.offset[0],camera.offset[1]));
      point=map.unproject(projected,zoom);
    }
    state.commanding=true;
    map.setView(point,zoom,{animate:Number(camera.duration)>0,duration:Math.min(1.2,Number(camera.duration||0)/1000)});
    clearTimeout(state.commandTimer);
    state.commandTimer=setTimeout(()=>{state.commanding=false;},Number(camera.duration||0)+80);
  }
  function applyBounds(state, bounds) {
    if(!bounds?.points?.length)return;
    const p=bounds.padding||{};
    state.commanding=true;
    state.map.fitBounds(bounds.points.map(latLng),{maxZoom:bounds.maxZoom||18,paddingTopLeft:[p.left||0,p.top||0],paddingBottomRight:[p.right||0,p.bottom||0],animate:Number(bounds.duration)>0,duration:Number(bounds.duration||0)/1000});
    clearTimeout(state.commandTimer);state.commandTimer=setTimeout(()=>{state.commanding=false;},Number(bounds.duration||0)+80);
  }
  function installCss() {
    const css=document.createElement('style');
    css.textContent='embed[type="native/component"][src="view"]{display:none!important}.fa-preview-map-host{position:absolute!important;inset:0;z-index:0;isolation:isolate;background:#e8eee6}.fa-preview-map-host .leaflet-container{background:#e8eee6}.fa-preview-map-host .leaflet-control-attribution{font-size:9px;background:rgba(255,255,255,.88)}.fa-preview-marker{background:none;border:0}.fa-preview-pin{position:relative;box-sizing:border-box;width:48px;height:48px;border:3px solid white;border-radius:50%;background:#f4eee0;box-shadow:0 3px 10px #18353c45;color:#346b70;display:grid;place-items:center;transition:transform .18s,border-color .18s}.fa-preview-map-host .fa-preview-pin img{display:block!important;width:42px!important;height:42px!important;max-width:42px!important;max-height:42px!important;object-fit:cover;border-radius:50%}.fa-preview-pin>span:first-child{font-size:25px}.fa-preview-pin.is-selected{border-color:#397dff;transform:scale(1.12)}.fa-preview-pin.is-visited:after{content:"✓";position:absolute;right:-2px;bottom:-2px;width:16px;height:16px;border-radius:50%;background:#397dff;color:#fff;text-align:center;line-height:16px;font-size:11px}.fa-preview-pin-label{position:absolute;top:51px;left:50%;transform:translateX(-50%);white-space:nowrap;max-width:150px;overflow:hidden;text-overflow:ellipsis;padding:3px 6px;border-radius:5px;background:#ffffffeb;color:#2c3638;font:500 10px/1.2 -apple-system,sans-serif;box-shadow:0 1px 4px #0002}';
    document.head.appendChild(css);
  }
  installCss();
  window.foodBridge = {
    getFoodMapData: async q => {record('getFoodMapData',q);return ok({data:clone(q.data),context:{userId:q.userId},mapContext:{resourceId:'local-review-leaflet-host'}});},
    renderMap: async q => {
      record('renderMap',q);
      const prior=maps.get(q.mapInstanceId);
      if(prior){prior.gl.triggerRepaint();return ok({mapInstanceId:q.mapInstanceId,status:'retrying'});}
      if(!window.L || !window.maplibregl || typeof L.maplibreGL!=='function') return unavailable('本地预览地图组件未加载');
      const embed=document.getElementById(q.containerId);
      if(!embed?.parentElement) return unavailable('本地预览地图容器不存在');
      const host=document.createElement('div');host.className='fa-preview-map-host';host.setAttribute('aria-label','OpenFreeMap 道路地图（本地评审宿主）');
      embed.after(host);embed.style.pointerEvents='none';
      const map=L.map(host,{zoomControl:false,attributionControl:true,minZoom:3,maxZoom:19,zoomSnap:0.1,zoomDelta:0.5,fadeAnimation:false,markerZoomAnimation:false});
      const state={id:q.mapInstanceId,map,host,embed,sequence:0,cameraRevision:0,markers:new Map(),rows:[],markerState:{},interactive:q.interactive!==false,loadedTiles:0,destroyed:false,commanding:true};maps.set(state.id,state);
      map.setView(latLng([q.center.lng,q.center.lat]),q.zoom||11,{animate:false});
      const layer=state.tiles=L.maplibreGL({
        style:window.__FOOD_ATLAS_PREVIEW_STYLE_URL__||'https://tiles.openfreemap.org/styles/liberty',
        interactive:false,
        attribution:'<a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a> &copy; <a href="https://openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
      }).addTo(map);
      const gl=state.gl=layer.getMaplibreMap();
      gl.on('dataloading',()=>{if(!state.basemapPainted)emit(state,'loading');});
      gl.on('sourcedata',e=>{
        // A completed vector-source content event is distinct from HTTP image
        // decode success. Road/land features are additionally checked at idle.
        if(e.dataType==='source' && e.sourceDataType==='content' && (e.source?.type==='vector'||gl.getStyle()?.sources?.[e.sourceId]?.type==='vector')){
          state.loadedTiles++;report.tileLoads++;host.dataset.vectorContentEvents=String(state.loadedTiles);
        }
      });
      gl.on('error',e=>{
        report.tileErrors++;
        report.lastMapError=String(e.error?.message||'MapLibre source error');document.documentElement.dataset.previewMapError=report.lastMapError;
      });
      gl.on('render',()=>{
        if(state.destroyed || state.basemapPainted || state.loadedTiles===0)return;
        host.dataset.camera=JSON.stringify({center:gl.getCenter().toArray(),zoom:gl.getZoom(),loaded:gl.isStyleLoaded(),tiles:gl.areTilesLoaded(),layers:gl.getStyle()?.layers?.length});
        const features=gl.queryRenderedFeatures();
        host.dataset.renderedFeatures=String(features.length);
        if(features.some(f=>f.source && ['line','fill'].includes(f.layer?.type))){
          state.basemapPainted=true;state.renderedFeatureCount=features.length;
          host.dataset.basemapPainted='true';emit(state,'renderComplete');
        }
      });
      gl.on('idle',()=>{
        if(state.destroyed || !gl.isStyleLoaded() || !gl.areTilesLoaded())return;
        host.dataset.camera=JSON.stringify({center:gl.getCenter().toArray(),zoom:gl.getZoom(),loaded:gl.isStyleLoaded(),tiles:gl.areTilesLoaded(),layers:gl.getStyle()?.layers?.length});
        const features=gl.queryRenderedFeatures();
        state.renderedFeatureCount=features.length;host.dataset.renderedFeatures=String(features.length);
        const hasGeography=features.some(f=>f.source && ['line','fill','symbol'].includes(f.layer?.type));
        if(state.loadedTiles>0 && hasGeography){
          state.basemapPainted=true;host.dataset.basemapPainted='true';
          emit(state,'renderComplete');
        }
      });
      state.basemapTimer=setTimeout(()=>{
        if(!state.basemapPainted && !state.destroyed)emit(state,'error',{code:'tiles_unavailable',message:'本地预览道路地图未能加载'});
      },20000);
      setInteractive(state,state.interactive);paintMarkers(state,q.markers||[]);
      map.on('dragstart zoomstart',e=>{if(e.originalEvent||e.type==='dragstart')state.gesture=true;});
      map.on('moveend',()=>{cameraChanged(state,!!state.gesture&&!state.commanding);state.gesture=false;});
      requestAnimationFrame(()=>{if(state.destroyed)return;map.invalidateSize({animate:false});emit(state,'ready');state.commanding=false;});
      return ok({mapInstanceId:q.mapInstanceId,status:'created'});
    },
    updateMap: async q => {
      const state=maps.get(q.mapInstanceId);if(!state)return unavailable('地图实例已关闭');
      if(q.markers)paintMarkers(state,q.markers);
      if(q.markerState){Object.assign(state.markerState,clone(q.markerState));for(const row of state.rows){const marker=state.markers.get(row.shopId);if(marker){marker.setIcon(markerIcon(row,state));marker.setZIndexOffset(state.markerState.selected===row.shopId?100:0);}}}
      if(q.interactive!==undefined)setInteractive(state,!!q.interactive);
      if(q.visible!==undefined)state.host.style.visibility=q.visible?'visible':'hidden';
      if(q.layout){state.host.style.borderRadius=q.layout.borderRadius||'0';state.map.invalidateSize({animate:false,pan:false});}
      if(q.camera)applyCamera(state,q.camera);
      if(q.bounds)applyBounds(state,q.bounds);
      return ok({mapInstanceId:q.mapInstanceId});
    },
    destroyMap: async q => {const state=maps.get(q.mapInstanceId);if(state){state.destroyed=true;clearTimeout(state.commandTimer);clearTimeout(state.basemapTimer);state.map.remove();state.host.remove();maps.delete(state.id);}return ok({mapInstanceId:q.mapInstanceId});},
    jumpToCP: async () => unavailable('本地评审不连接手机导航或外部应用')
  };
  const render=window.foodBridge.renderMap;window.foodBridge.renderMap=async q=>{try{return await render(q);}catch(e){document.documentElement.dataset.previewHostError=String(e?.message||e);throw e;}};
  window.appBridge = {getLocation:async()=>unavailable('本地评审未申请设备定位')};
})();
