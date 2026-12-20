---
name: guide-making-skill
description: "가이드 만들기 — 사내 웹 앱(HTML 페이지)에 '사용법 보기' 단계별 가이드(화면을 어둡게 하고 설명할 곳만 빛나게, 다음 버튼)를 붙일 때 쓰는 스킬. 사용자가 '가이드 넣어줘', '사용법 투어 만들어줘', '처음 온 사람 안내 붙여줘'라고 하면 사용."
compatibility: opencode
---

# 가이드 만들기

앱에 단계별 "사용법 보기" 가이드(투어)를 붙이는 스킬. (`name: guide-making-skill`는 OpenCode가 영문 소문자·하이픈만 받아서 정한 이름이고, 보이는 이름은 "가이드 만들기")

> 설치할 때: OpenCode는 `SKILL.md`라는 파일 이름만 스킬로 읽음. 이 파일을 `.opencode/skills/guide-making-skill/SKILL.md`(또는 `~/.config/opencode/skills/guide-making-skill/SKILL.md`)로 이름을 바꿔 넣을 것.

화면을 어둡게 하고 설명할 곳 하나만 빛나는 테두리로 강조한 뒤, 옆에 설명 칸과 [이전]/[다음] 버튼을 띄우는 가이드를 앱에 붙인다.
처음 온 사람에게는 자동으로 한 번 뜨고, 그 뒤에는 화면 위 **[사용법 보기]** 버튼으로 다시 볼 수 있다.
필요한 건 아래 `tour.js` 파일 하나뿐이다 (설치·인터넷 필요 없음).

## 꼭 지킬 것

- `tour.js` 내용은 **아래 원본을 한 글자도 바꾸지 말고 그대로** 쓴다. 줄이거나 고쳐 쓰지 않는다.
- 이미 앱 폴더 위쪽(예: `../tour.js`)에 `tour.js`가 있으면 새로 만들지 말고 그 파일을 쓴다.
- 앱의 기존 기능·디자인 코드는 건드리지 않는다. 추가만 한다: ① tour.js 파일 ② [사용법 보기] 버튼 ③ 가이드 내용 `<script>` 하나.
- 가이드 문구는 한국어, 짧고 쉽게. 한 단계에 문장 1~2개. 강조는 `<b>…</b>`만 쓴다.
- 단계 수는 **4~9개**. 앱의 실제 사용 순서대로.

## 순서 (이대로 따라 하기)

### 1단계 — 앱 파일 읽기
1. `read`로 앱의 HTML 파일(보통 `index.html`)을 끝까지 읽는다.
2. 사용자가 실제로 누르거나 고르는 곳을 순서대로 적는다. 예: 파일 올리기 칸 → 옵션 고르기 → 실행 버튼 → 결과 받기 버튼.
3. 각 곳에 `id`가 있는지 본다. 없으면 그 태그에 `id="…"`를 새로 붙인다 (영문 소문자, 예: `id="upload"`). 이미 있는 `id`나 `class`는 바꾸지 않는다.

### 2단계 — tour.js 파일 만들기
`write`로 앱 HTML과 같은 폴더에 `tour.js` 파일을 만들고, 맨 아래 **[tour.js 원본]**을 그대로 넣는다.

### 3단계 — [사용법 보기] 버튼 넣기
앱 화면 맨 위(제목 줄, 보통 `<header>` 안)에 버튼을 넣는다.

```html
<button class="tourbtn" id="tourbtn" type="button"><i aria-hidden="true">?</i>사용법 보기</button>
```

버튼 모양 CSS를 `<style>` 안 맨 끝에 추가한다 (제목 줄 배경이 **어두우면** 이것):

```css
.tourbtn{margin-left:auto;min-height:36px;padding:0 14px 0 10px;border:1.5px solid rgb(255 255 255/.35);border-radius:999px;background:rgb(255 255 255/.08);color:#fff;font-size:14px;font-weight:700;display:inline-flex;align-items:center;gap:6px;cursor:pointer}
.tourbtn:hover{background:rgb(255 255 255/.16)}
.tourbtn i{font-style:normal;width:20px;height:20px;border-radius:50%;background:var(--ac,#7b3fc4);color:#fff;display:grid;place-items:center;font-size:12px}
```

제목 줄 배경이 **밝으면** 위 첫 줄의 `border`·`background`·`color`만 바꾼다: `border:1.5px solid #c9ced6;background:#fff;color:#18202b`.

### 4단계 — 가이드 내용 넣기
`</body>` 바로 위, **앱의 다른 `<script>`들보다 뒤에** 아래를 넣는다. `steps` 안을 1단계에서 적은 순서로 채운다.

```html
<!-- 단계별 사용 가이드: 처음 온 사람에게 자동으로, 이후엔 [사용법 보기] 버튼으로 -->
<script src="tour.js"></script>
<script>
AXTour.setup({key:'앱이름', button:'#tourbtn', doneLabel:'시작하기', steps:[
 {title:'○○에 오신 걸 환영해요 👋', text:'이 화면에서 <b>무엇을</b> 할 수 있는지 한 문장. <b>다음</b>을 눌러 따라와 보세요.'},
 {el:'#upload', title:'1. 파일을 올려요', text:'여기에 파일을 끌어다 놓거나 눌러서 골라요.'},
 {el:'#opts',   title:'2. 옵션을 골라요', text:'잘 모르겠으면 기본값 그대로 두면 돼요.'},
 {el:'#run',    title:'3. 실행해요',     text:'이 버튼을 누르면 바로 시작해요.'},
 {el:'#tourbtn', radius:999, pad:5, title:'준비 끝! 🎉', text:'다시 보고 싶으면 언제든 <b>사용법 보기</b>를 누르면 돼요.'}
]});
AXTour.auto();
</script>
```

채우는 규칙:
- `key`: 앱마다 다른 영문 이름 (예: `'nukki'`, `'pdf2ppt'`). 이 이름으로 "이미 봤음"을 기억한다.
- 첫 단계: `el` 없이 환영 인사 (화면 가운데에 뜸).
- 가운데 단계: `el`에 1단계에서 정한 `#id`. 그 요소는 **화면에 보이는 것**이어야 한다 (숨겨진 칸이면 그 단계는 뺀다).
- 마지막 단계: 항상 `el:'#tourbtn', radius:999, pad:5` 로 [사용법 보기] 버튼을 가리키며 끝낸다.
- 선택 옵션: `pad`(강조 테두리 여백, 기본 8), `radius`(모서리 둥글기, 기본 14), `before`(그 단계를 보여 주기 직전에 실행할 함수 — 탭을 바꿔야 보이는 곳일 때만).

`AXTour.auto()` 위치:
- 화면이 바로 다 그려지는 앱 → 위처럼 setup 바로 아래.
- 데이터를 불러온 뒤에 화면이 그려지는 앱 → 위 줄에서 `AXTour.auto();`를 지우고, 앱 코드에서 **불러오기가 끝나는 곳**에 `window.AXTour&&AXTour.auto();`를 넣는다.

### 5단계 — 확인
- [ ] 앱 폴더에 `tour.js`가 있고, `<script src="tour.js">` 경로가 맞다 (앱이 하위 폴더면 `../tour.js` 등).
- [ ] `steps`의 모든 `el` 값이 HTML 안에 실제로 있는 `id`다 (하나씩 검색해서 확인).
- [ ] 따옴표·쉼표: 각 단계 `{…}` 사이에 쉼표, 마지막 단계 뒤에는 쉼표 없음. 문구 안에 작은따옴표(')를 쓰지 않는다.
- [ ] 브라우저에서 열었을 때 가이드가 자동으로 뜨고, [다음]을 끝까지 누르면 닫히며, [사용법 보기]로 다시 뜬다.
- [ ] 다시 자동으로 띄워 보고 싶으면 브라우저 개발자 도구에서 `localStorage.removeItem('axt:앱이름')`.

사용자에게는 "어느 곳을 몇 단계로 안내하게 넣었는지"를 단계 제목 목록으로 짧게 알려 준다.

## 동작 요약 (참고)
- 키보드: → 또는 Enter 다음, ← 이전, Esc 닫기.
- 강조 색은 페이지 CSS 변수 `--ac`를 따라간다 (없으면 보라색). 바꾸려면 setup에 `color:'#2563eb'`.
- 가이드가 떠 있는 동안 화면 다른 곳은 눌리지 않는다.

## [tour.js 원본]

```js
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
.axt-ring::before{content:"";position:absolute;inset:-3px;border-radius:inherit;border:3px solid var(--axt-c);
  box-shadow:0 0 18px 4px var(--axt-c),inset 0 0 14px 2px color-mix(in srgb,var(--axt-c) 45%,transparent);animation:axt-glow 1.6s ease-in-out infinite}
.axt-ring::after{content:"";position:absolute;inset:-3px;border-radius:inherit;border:3px solid var(--axt-c);animation:axt-wave 1.6s ease-out infinite}
.axt-ring.none::before,.axt-ring.none::after{display:none}
@keyframes axt-glow{0%,100%{box-shadow:0 0 10px 1px var(--axt-c),inset 0 0 8px 1px color-mix(in srgb,var(--axt-c) 35%,transparent)}50%{box-shadow:0 0 26px 8px var(--axt-c),inset 0 0 18px 3px color-mix(in srgb,var(--axt-c) 55%,transparent)}}
@keyframes axt-wave{0%{opacity:.9;transform:scale(1)}100%{opacity:0;transform:scale(1.06)}}
.axt-card{position:fixed;z-index:2147483002;width:min(380px,calc(100vw - 24px));background:light-dark(#fff,#262b32);color:light-dark(#18202b,#e8ecf1);
  border-radius:16px;padding:18px 18px 14px;box-shadow:0 20px 50px -12px rgb(0 0 0/.55),0 0 0 1px rgb(0 0 0/.06);
  font:15px/1.6 "Schibsted Grotesk","Noto Sans KR",system-ui,sans-serif;word-break:keep-all}
.axt-card .axt-in{animation:axt-in .3s cubic-bezier(.2,.9,.3,1.2)}
@keyframes axt-in{from{opacity:0;transform:translateY(6px) scale(.98)}to{opacity:1;transform:none}}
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
@media (prefers-reduced-motion:reduce){.axt-ring{transition:none}.axt-card .axt-in,.axt-ring::before,.axt-ring::after{animation:none}}`;
  let O=null,i=0,ring,card,catcher,raf=0,keyH=null,prevFocus=null;
  /* 강조 테두리는 JS로 이전 위치→새 위치로 움직임(스크롤을 정확히 따라감). 설명 칸은 기다리지 않고 곧바로 새 위치에 붙음 */
  let from=null,drawn=null,t0=0,side='mid';const DUR=380,ease=k=>1-Math.pow(1-k,3);
  const RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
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
  function rectOf(e){const s=O.steps[i],pad=s.pad??8;if(!e)return{x:innerWidth/2,y:innerHeight/2,w:0,h:0};const b=e.getBoundingClientRect();return{x:b.left-pad,y:b.top-pad,w:b.width+pad*2,h:b.height+pad*2}}
  function pickSide(r,ch){const vh=innerHeight,gap=16;if(r.y+r.h+gap+ch<=vh-8)return'below';if(r.y-gap-ch>=8)return'above';return'mid'}
  function place(){
    const e=target(),vw=innerWidth,vh=innerHeight,r=rectOf(e);
    // 테두리: 이전 자리에서 새 자리로 부드럽게 (스크롤 중에도 대상에 딱 붙어서)
    const k=from&&!RM()?ease(Math.min(1,(performance.now()-t0)/DUR)):1;
    const g=from&&k<1?{x:from.x+(r.x-from.x)*k,y:from.y+(r.y-from.y)*k,w:from.w+(r.w-from.w)*k,h:from.h+(r.h-from.h)*k}:r;
    drawn=g;Object.assign(ring.style,{left:g.x+'px',top:g.y+'px',width:g.w+'px',height:g.h+'px'});
    // 설명 칸: 기다리지 않고 바로 새 대상 옆에
    const cw=card.offsetWidth,ch=card.offsetHeight,gap=16;let x,y;
    if(!e){x=(vw-cw)/2;y=(vh-ch)/2}
    else{y=side==='below'?r.y+r.h+gap:side==='above'?r.y-gap-ch:vh-ch-16;
      y=Math.min(Math.max(8,y),vh-ch-8);
      x=Math.min(Math.max(12,r.x+r.w/2-cw/2),vw-cw-12);
      card.style.setProperty('--tx',Math.min(Math.max(22,r.x+r.w/2-x),cw-22)+'px')}
    card.classList.remove('below','above','mid');card.classList.add(e?side:'mid');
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
    ring.classList.add('on');ring.classList.toggle('none',!target());ring.style.borderRadius=target()?(s.radius??14)+'px':'50%';
    from=drawn;t0=performance.now();
    const e=target();side='mid';
    if(e){const b=e.getBoundingClientRect(),ch=card.offsetHeight||200;let dy=0;
      if(b.top<70||b.bottom>innerHeight-ch-40){const top=Math.max(0,Math.min(scrollY+b.top-Math.max(70,(innerHeight-ch-40-b.height)/2),document.documentElement.scrollHeight-innerHeight));dy=top-scrollY;scrollTo({top,behavior:RM()?'auto':'smooth'})}
      // 스크롤이 끝난 뒤의 자리를 미리 계산해 위/아래를 정해 둠 → 스크롤 중에 칸이 위아래로 뒤집히지 않음
      const r=rectOf(e);r.y-=dy;side=pickSide(r,ch)}
    place();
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
```
