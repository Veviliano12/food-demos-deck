// An offline illustration around the fictional demo shops. Leaflet still projects
// their coordinates, handles gestures and places pins exactly as in the atlas.
// Nothing here touches the network: the style is inline GeoJSON with no glyphs or sprites.
(() => {
  const features = [];
  function add(kind, type, coordinates) {
    features.push({type:'Feature', properties:{kind}, geometry:{type,coordinates}});
  }
  // Centre the district on the shops it has to carry (deck samples sit in different cities).
  const rows = Object.values(window.__FOOD_ATLAS_PREVIEW_DATA__?.collected || {}).flat()
    .map(r => r.location).filter(l => l && Number.isFinite(l.lng) && Number.isFinite(l.lat));
  const cx = rows.length ? rows.reduce((s, l) => s + l.lng, 0) / rows.length : 114.048;
  const cy = rows.length ? rows.reduce((s, l) => s + l.lat, 0) / rows.length : 22.538;
  function point(x,y) {
    return [cx + x*.0032 + y*.00065, cy + y*.0029 - x*.0004];
  }
  let seed = 11;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for(let i=-22;i<=22;i++){
    add(i%4===0?'avenue':'street','LineString',[point(i,-24),point(i,24)]);
    add(i%5===0?'avenue':'street','LineString',[point(-24,i),point(24,i)]);
    for(let j=-21;j<22;j++){
      if((i*i+j*j)%9===2){
        const ring=[[.07,.07],[.92,.07],[.92,.89],[.07,.89],[.07,.07]];
        add('park','Polygon',[ring.map(([x,y])=>point(i+x,j+y))]);
        continue;
      }
      // Two or three building blocks per city block give the paper some texture.
      const split = rnd() > .5;
      const blocks = split ? [[.12,.12,.47,.86],[.55,.12,.88,.86]] : [[.12,.12,.88,.45],[.12,.53,.88,.86]];
      for (const [x0,y0,x1,y1] of blocks) {
        if (rnd() < .18) continue;
        add('block','Polygon',[[[x0,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0]].map(([x,y])=>point(i+x,j+y))]);
      }
    }
  }
  const river=Array.from({length:80},(_,i)=>{const y=i*.65-25;return point(4+Math.sin(y*.37)*1.7,y);});
  add('river','LineString',river);
  add('avenue','LineString',[point(-24,-18),point(24,14)]);
  function line(id,color,width) {
    return {id,type:'line',source:'district',filter:['==','kind',id],paint:{'line-color':color,'line-width':width}};
  }
  window.__BADGE_DEMO_MAP__={version:8,sources:{district:{type:'geojson',data:{type:'FeatureCollection',features}}},
    layers:[{id:'paper',type:'background',paint:{'background-color':'#e5e6d9'}},
      {id:'blocks',type:'fill',source:'district',filter:['==','kind','block'],paint:{'fill-color':'#dcdccb'}},
      {id:'parks',type:'fill',source:'district',filter:['==','kind','park'],paint:{'fill-color':'#c6d9bd'}},
      line('street','#f7f6eb',2.5),line('river','#a7cecf',11),line('avenue','#fff9e6',5.5)]};
})();
