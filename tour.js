/* 단계별 사용 가이드(투어) — 화면을 어둡게 하고 설명할 곳만 빛나게 보여 줌
   쓰는 법 (앱 페이지에서):
     <script src="../tour.js"></script>
     AXTour.setup({
       key:'skill',                 // 처음 한 번만 자동으로 보여 줄 때 기억하는 이름
       button:'#tourbtn',           // [사용법 보기] 버튼 (누르면 처음부터 다시)
       steps:[
         {title:'환영해요', text:'…'},                         // el 없으면 화면 가운데 안내
         {el:'#kind', title:'1. 무엇을 만들까요', text:'…'},   // el = 빛나게 할 곳 (CSS 선택자)
       ]});
     AXTour.auto();                 // 처음 온 사람에게만 자동 시작 (화면 준비가 끝난 뒤 부르기)
   키보드: → / Enter 다음, ← 이전, Esc 닫기 */
(function(){
  if(window.AXTour)return;
  const CSS=`
.axt-catch{position:fixed;inset:0;z-index:2147483000;background:transparent}
.axt-ring{position:fixed;z-index:2147483001;pointer-events:none;border-radius:14px;
  box-shadow:0 0 0 9999px rgb(8 12 18/.66);opacity:0;transition:opacity .3s}
.axt-ring.on{opacity:1}
.axt-ring.mv{transition:top .5s cubic-bezier(.3,.9,.3,1),left .5s cubic-bezier(.3,.9,.3,1),width .5s cubic-bezier(.3,.9,.3,1),height .5s cubic-bezier(.3,.9,.3,1),border-radius .5s,opacity .3s}
.axt-ring::before{content:"";position:absolute;inset:-3px;border-radius:inherit;border:3px solid var(--axt-c);
  box-shadow:0 0 18px 4px var(--axt-c),inset 0 0 14px 2px color-mix(in srgb,var(--axt-c) 45%,transparent);animation:axt-glow 1.6s ease-in-out infinite}
.axt-ring::after{content:"";position:absolute;inset:-3px;border-radius:inherit;border:3px solid var(--axt-c);animation:axt-wave 1.6s ease-out infinite}
.axt-ring.none::before,.axt-ring.none::after{display:none}
@keyframes axt-glow{0%,100%{box-shadow:0 0 10px 1px var(--axt-c),inset 0 0 8px 1px color-mix(in srgb,var(--axt-c) 35%,transparent)}50%{box-shadow:0 0 26px 8px var(--axt-c),inset 0 0 18px 3px color-mix(in srgb,var(--axt-c) 55%,transparent)}}
@keyframes axt-wave{0%{opacity:.9;transform:scale(1)}100%{opacity:0;transform:scale(1.06)}}
.axt-card{position:fixed;z-index:2147483002;width:min(380px,calc(100vw - 24px));background:light-dark(#fff,#262b32);color:light-dark(#18202b,#e8ecf1);
  border-radius:16px;padding:18px 18px 14px;box-shadow:0 20px 50px -12px rgb(0 0 0/.55),0 0 0 1px rgb(0 0 0/.06);
  font:15px/1.6 "Schibsted Grotesk","Noto Sans KR",system-ui,sans-serif;word-break:keep-all}
.axt-card.mv{transition:top .5s cubic-bezier(.3,.9,.3,1),left .5s cubic-bezier(.3,.9,.3,1)}
.axt-card .axt-in{animation:axt-in .45s cubic-bezier(.2,.9,.3,1.2)}
@keyframes axt-in{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:none}}
.axt-card .axt-st{font-size:12px;font-weight:700;letter-spacing:.04em;color:var(--axt-c);margin:0 0 2px}
.axt-card h3{margin:0 0 6px;font-size:18px;line-height:1.35}
.axt-card p{margin:0;color:light-dark(#3e4855,#c0c8d2)}
.axt-card p b{color:light-dark(#18202b,#fff)}
.axt-ft{display:flex;align-items:center;gap:8px;margin-top:16px}
.axt-dots{display:flex;gap:5px;flex:1;flex-wrap:wrap}
.axt-dots i{width:7px;height:7px;border-radius:4px;background:light-dark(#cfd5dc,#48505a);transition:width .3s,background .3s}
.axt-dots i.on{width:20px;background:var(--axt-c)}
.axt-card button{font:inherit;cursor:pointer;border-radius:10px;min-height:40px;padding:0 14px;font-weight:700;border:1.5px solid transparent}
.axt-skip{background:none;color:light-dark(#5a6472,#9aa4b1);padding:0 8px!important}
.axt-prev{background:none;border-color:light-dark(#c3cad3,#48505a)!important;color:inherit}
.axt-next{background:var(--axt-c);color:#fff;min-width:88px}
.axt-next:hover{filter:brightness(1.08)}
.axt-card button:focus-visible{outline:2px solid var(--axt-c);outline-offset:2px}
.axt-x{position:absolute;top:8px;right:8px;width:32px;min-height:32px!important;padding:0!important;background:none;color:light-dark(#5a6472,#9aa4b1);font-size:20px!important;line-height:1}
.axt-tip{position:absolute;width:14px;height:14px;background:inherit;transform:rotate(45deg);left:var(--tx,50%);margin-left:-7px}
.axt-card.below .axt-tip{top:-7px}.axt-card.above .axt-tip{bottom:-7px}.axt-card.mid .axt-tip{display:none}
@media (prefers-reduced-motion:reduce){.axt-ring,.axt-ring.mv,.axt-card.mv{transition:none}.axt-card .axt-in,.axt-ring::before,.axt-ring::after{animation:none}}`;
  let O=null,i=0,ring,card,catcher,raf=0,keyH=null,prevFocus=null;
  const $=s=>typeof s==='string'?document.querySelector(s):s;
  const esc=s=>String(s);
  function mount(){
    if(!document.getElementById('axt-css')){const st=document.createElement('style');st.id='axt-css';st.textContent=CSS;document.head.appendChild(st)}
    catcher=document.createElement('div');catcher.className='axt-catch';
    ring=document.createElement('div');ring.className='axt-ring';
    card=document.createElement('div');card.className='axt-card';card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-live','polite');
    const c=O.color||getComputedStyle(document.documentElement).getPropertyValue('--ac').trim()||'#7b3fc4';
    [ring,card].forEach(e=>e.style.setProperty('--axt-c',c));
    document.body.append(catcher,ring,card);
    card.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
      if(b.classList.contains('axt-next'))go(i+1);else if(b.classList.contains('axt-prev'))go(i-1);else close()});
    keyH=e=>{if(e.key==='Escape'){e.preventDefault();close()}else if(e.key==='ArrowRight'||(e.key==='Enter'&&!e.target.closest('.axt-card button'))){e.preventDefault();go(i+1)}else if(e.key==='ArrowLeft'){e.preventDefault();go(i-1)}
      else if(e.key==='Tab'){const bs=[...card.querySelectorAll('button')];const k=bs.indexOf(document.activeElement);e.preventDefault();bs[(k+(e.shiftKey?-1:1)+bs.length)%bs.length].focus()}};
    document.addEventListener('keydown',keyH,true);
    loop();
  }
  function target(){const s=O.steps[i];if(!s.el)return null;const e=$(s.el);if(!e||!e.getClientRects().length)return null;return e}
  function place(){
    const s=O.steps[i],e=target(),vw=innerWidth,vh=innerHeight,pad=s.pad??8;
    let r;
    if(e){const b=e.getBoundingClientRect();r={x:b.left-pad,y:b.top-pad,w:b.width+pad*2,h:b.height+pad*2};ring.classList.remove('none');ring.style.borderRadius=(s.radius??14)+'px'}
    else{r={x:vw/2,y:vh/2,w:0,h:0};ring.classList.add('none');ring.style.borderRadius='50%'}
    Object.assign(ring.style,{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'});
    const cw=card.offsetWidth,ch=card.offsetHeight,gap=16;let x,y,side;
    if(!e){x=(vw-cw)/2;y=(vh-ch)/2;side='mid'}
    else if(r.y+r.h+gap+ch<=vh-8){y=r.y+r.h+gap;side='below'}
    else if(r.y-gap-ch>=8){y=r.y-gap-ch;side='above'}
    else{y=vh-ch-16;side='mid'}
    if(e){x=Math.min(Math.max(12,r.x+r.w/2-cw/2),vw-cw-12);
      card.style.setProperty('--tx',Math.min(Math.max(22,r.x+r.w/2-x),cw-22)+'px')}
    card.classList.remove('below','above','mid');card.classList.add(side);
    card.style.left=x+'px';card.style.top=y+'px';
  }
  function loop(){place();raf=requestAnimationFrame(loop)}
  function go(n){
    if(n<0)return;if(n>=O.steps.length){close(true);return}
    i=n;const s=O.steps[i],last=i===O.steps.length-1,dots=O.steps.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('');
    if(typeof s.before==='function')try{s.before()}catch(e){}
    card.innerHTML=`<span class="axt-tip"></span><button class="axt-x" aria-label="가이드 닫기">×</button><div class="axt-in"><div class="axt-st">${i+1} / ${O.steps.length}</div><h3>${esc(s.title||'')}</h3><p>${esc(s.text||'')}</p>
      <div class="axt-ft"><span class="axt-dots" aria-hidden="true">${dots}</span>${i>0?'<button class="axt-prev">이전</button>':'<button class="axt-skip">건너뛰기</button>'}<button class="axt-next">${last?(O.doneLabel||'시작하기'):'다음'}</button></div></div>`;
    card.setAttribute('aria-label',s.title||'사용법');
    [ring,card].forEach(el=>{el.classList.add('mv');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('mv'),550)});
    ring.classList.add('on');
    const e=target();
    if(e){const b=e.getBoundingClientRect(),ch=card.offsetHeight||200;
      if(b.top<70||b.bottom>innerHeight-ch-40){const top=scrollY+b.top-Math.max(70,(innerHeight-ch-40-b.height)/2);scrollTo({top:Math.max(0,top),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}}
    card.querySelector('.axt-next').focus({preventScroll:true});
  }
  function close(done){
    cancelAnimationFrame(raf);document.removeEventListener('keydown',keyH,true);
    [catcher,ring,card].forEach(e=>e&&e.remove());catcher=ring=card=null;
    try{localStorage.setItem('axt:'+O.key,'1')}catch(e){}
    if(prevFocus&&prevFocus.focus)prevFocus.focus({preventScroll:true});
    if(typeof O.onClose==='function')O.onClose(!!done);
  }
  function start(){if(!O||card)return;prevFocus=document.activeElement;mount();go(0)}
  window.AXTour={
    setup(o){O=o;const b=o.button&&$(o.button);if(b)b.addEventListener('click',start)},
    start,
    auto(){let seen=null;try{seen=localStorage.getItem('axt:'+O.key)}catch(e){}if(!seen)setTimeout(start,400)},
  };
})();
