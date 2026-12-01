// D-line only. Fictional, labelled demonstration records, never a user import.
(() => {
 const q=new URLSearchParams(location.search);
 // Deck flows (flow=award, view=fridge) default to the morning-tea sample and accept the deck's short ids.
 // Everything else (badge=october, the studio) keeps the original `tea` record set.
 const deckFlow=q.get('flow')==='award'||q.get('view')==='fridge';
 const ALIAS={tea:'morning-tea',map:'pocket-map',hills:'mountain-city',bbq:'night-bbq',night:'night-bbq',sweet:'sweet-tea'};
 const raw=q.get('sample')||(deckFlow?'morning-tea':'tea');
 const scenario=deckFlow&&ALIAS[raw]?ALIAS[raw]:raw;
 const deck=window.__FD_DECK_SAMPLES__;
 const sample=deck&&deck.samples[scenario];
 if(sample){
  // Deck samples: n = threshold (10 | 20). flow=award without a later `at` leaves the n-th visit to be
  // recorded live on the map; every other entry point opens with all n visits already recorded.
  const n=q.get('n')==='20'?20:10;
  const at=q.get('at')||'';
  const live=q.get('flow')==='award'&&(!at||at==='checkin');
  const picked=[...sample.shops.slice(0,n),...sample.shops.slice(20,22)];
  const points=deck.layout(sample,22);
  const coords=[...points.slice(0,n),...points.slice(20,22)];
  const photos=['B02F391N02-photo-2.jpg','B0FFJGB4CQ-photo-1.jpg'];
  const visited=live?n-1:n;
  const base=Date.parse('2026-09-05T00:00:00+08:00'),gap=n===20?4:8;
  // Night sample: 7 of every 10 visits after 21:00 (the copy says 「七次打卡在晚上九点以后」), the rest early evening.
  const late=[1,1,1,0,1,1,0,1,0,1];
  const hour=i=>sample.night?(late[i%10]?[21.5,22.25,23,23.75,24.5][i%5]:[18.5,19.25,20.25][i%3]):sample.morning?[8.5,9.25,10][i%3]:[12.5,15,18.75][i%3];
  const rows=picked.map(([name,category,dish,district],i)=>({shopId:'deck-'+scenario+'-'+i,shopName:name,source:'user',isCollected:true,isCheckedIn:i<visited,
   shopType:category,shopAddress:sample.city+district+' · 演示店铺',foodFeature:[dish,category],
   collectedAt:new Date(base-86400000*(30-i)).toISOString(),shopImage:'preview-host/merchant-photos/'+photos[i%2],
   location:{lng:+coords[i][0].toFixed(6),lat:+coords[i][1].toFixed(6),coordinateSystem:'GCJ-02'}}));
  const checkIns=rows.slice(0,visited).map((row,i)=>({checkInId:'deck-visit-'+scenario+'-'+i,checkInShopId:row.shopId,
   checkInText:sample.notes[i]||picked[i][2]+'，记下了。',noteOrigin:sample.notes[i]?'personal':'suggested',checkInImages:[],
   checkInTime:new Date(base+i*gap*86400000+hour(i)*3600000).toISOString(),source:'user',recordType:'checkin'}));
  window.__FOOD_ATLAS_PREVIEW_DATA__={collected:{[sample.city]:rows},checkIns,displayContext:{}};
  window.__FD_DECK__={id:scenario,n,live,pending:live?rows[n-1].shopId:null,newest:rows[n-1].shopId,note:sample.notes[n-1]||'',
   center:sample.center,visitIds:rows.slice(0,n).map(r=>r.shopId)};
  return;
 }
 const count=scenario==='threshold'?9:scenario==='silver'?5:scenario==='rose'?0:10;
 const names=scenario==='spice'?['山城椒铺','红油抄手','花椒巷','川江小馆','青花椒厨房','蜀味人家','小院鱼庄','品粤茶楼','街边小馆','竹里食堂','小岛咖啡','山茶甜品']:['云间茶室','春山点心','巷口茶楼','半日闲','竹里蒸坊','拾味轩','南风小馆','海盐厨房','月台面馆','晚风食堂','小岛咖啡','山茶甜品'];
 const start=new Date('2026-11-01T10:00:00+08:00').getTime();
 const rows=names.map((name,i)=>({shopId:'badge-demo-'+i,shopName:name,source:'user',isCollected:true,isCheckedIn:i<count,shopType:scenario==='spice'?(i<7?'川菜':'粤菜'):(i<7?'粤菜':i<10?'面食':'咖啡'),shopAddress:'深圳 · 概念演示店铺',foodFeature:i<7?(scenario==='spice'?['花椒','川味']:['早茶','点心']):['街巷美食'],collectedAt:new Date(start+i*86400000).toISOString(),shopImage:'preview-host/merchant-photos/'+(i%2?'B02F391N02-photo-2.jpg':'B0FFJGB4CQ-photo-1.jpg'),location:{lng:114.035+(i%4)*.012+(Math.floor(i/4)%2)*.003,lat:22.55-Math.floor(i/4)*.012,coordinateSystem:'GCJ-02'}}));
 const order=scenario==='spice'?[2,0,4,1,6,5,3,9,7,8,2,2]:Array.from({length:count},(_,i)=>i);
 const checkIns=order.map((index,i)=>({checkInId:'badge-visit-'+i,checkInShopId:rows[index].shopId,
   checkInText:scenario==='spice'&&i===11?'门口的灯笼亮起来了。':i===0&&scenario!=='spice'?'雨后走进小店，点了一笼早茶。':'演示记录',noteOrigin:i===0||i===11?'personal':'suggested',checkInImages:[],checkInTime:new Date(start+i*86400000).toISOString(),source:'user',recordType:'checkin'}));
 window.__FOOD_ATLAS_PREVIEW_DATA__={collected:{深圳:rows},checkIns,displayContext:{}};
})();
