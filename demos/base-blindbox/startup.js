// Mount and rendered-frame signals can arrive in either order.
      (()=>{const body=document.body,root=document.getElementById('root'),card=document.querySelector('body>.boot-card'),animations=[];
        const bootAt=performance.now(),CARD_IN_DELAY_MS=450;
        let mounted=false,painted=false,started=false,failed=false,finished=false;
        const show=(m,d)=>{document.querySelector('[data-boot-message]').textContent=m;document.querySelector('[data-boot-detail]').textContent=d;document.querySelector('[data-boot-retry]').hidden=false;};
        const timer=setTimeout(()=>show('还在准备美食','你可以稍等一下，或重新加载'),15000);
        document.addEventListener('click',e=>{if(e.target.closest('[data-boot-retry]'))location.reload();});
        const finish=()=>{if(failed||finished)return;finished=true;animations.forEach(a=>a.cancel());body.removeAttribute('data-app-boot');body.dataset.appReady='true';root.removeAttribute('inert');root.removeAttribute('aria-hidden');card.remove();document.dispatchEvent(new Event('food-home-ready'));};
        const enter=()=>{if(!mounted||!painted||started||failed)return;started=true;clearTimeout(timer);
          if(matchMedia('(prefers-reduced-motion:reduce)').matches||!card.animate){finish();return;}
          body.dataset.bootEnter='1';
          // A fast boot removed the card before its delayed CSS entrance ever
          // painted; fading it out would flash it. A slow boot fades from the
          // opacity the entrance had actually reached.
          if(performance.now()-bootAt<CARD_IN_DELAY_MS){card.remove();}
          else{const seen=parseFloat(getComputedStyle(card).opacity)||0;animations.push(card.animate([{opacity:seen},{opacity:0}],{duration:Math.max(160,480*seen),fill:'forwards'}));}
          // The container makes its own 3D arrival; its stage only fades in.
          // The copy follows once the container is growing, one block at a time.
          const arrival=+globalThis.__homeEntranceMs||0;
          ['.parcel-stage','.home-world-heading','.taste-summary','.actions','.co-creation'].forEach((q,i)=>{const el=document.querySelector(q);if(!el)return;const frames=[{opacity:0},{opacity:i===4?getComputedStyle(el).opacity:1}];animations.push(el.animate(frames,{duration:i?240:200,delay:i?(arrival?260:120)+(i-1)*60:0,easing:'cubic-bezier(.23,1,.32,1)',fill:'backwards'}));});
          // The idle work released by readiness waits until the arrival has landed.
          if(arrival)animations.push({finished:new Promise(done=>document.addEventListener('food-home-entered',done,{once:true})),cancel(){}});
          if(animations.every(a=>a.finished&&typeof a.finished.then==="function"))Promise.allSettled(animations.map(a=>a.finished)).then(()=>requestAnimationFrame(finish));setTimeout(finish,arrival?Math.max(840,arrival+240):840);
        };
        document.addEventListener('food-app-ready',()=>{mounted=true;enter();},{once:true});
        document.addEventListener('food-home-painted',()=>{painted=true;enter();},{once:true});
        document.addEventListener('food-app-failed',()=>{failed=true;animations.forEach(a=>a.cancel());delete body.dataset.bootEnter;clearTimeout(timer);show('暂时没能打开盲盒','请检查连接后重新加载');});
        window.addEventListener('error',e=>{if(body.hasAttribute('data-app-boot')&&(e.error||e.target?.tagName==='SCRIPT'))document.dispatchEvent(new Event('food-app-failed'));},true);
      })();
