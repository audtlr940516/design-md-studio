/* 그래프 대시보드 스킬 (디자인 스킬 만들기 앱의 "그래프 대시보드"에서 씀)
   AI는 원본 표를 붙이고 열 이름만 쓰고, 계산은 DATAJS, 그리기는 스튜디오 그래프 스크립트(CHJS)가 함.
   E = 스튜디오 디자인 엔진(window.DMS) */
window.DASHKIT=(function(){
let E=null;
/* ---------- 대시보드에 들어가는 것: 데이터 계산 스크립트, 추가 CSS, 예시 원본 표, 모양 2가지 ---------- */
const DATAJS=String.raw`/* 데이터 칸: 원본 표(<script type="text/csv" id="raw">)에서 그래프·숫자 카드·표를 계산해 채운다. AI는 열 이름만 쓴다.
   data-from="raw" data-x="기준 열" data-y="숫자 열" data-agg="sum|avg|count|max|min" data-by="나눌 열" data-per="month|quarter|year|day" data-where="열=값" data-scale="만|억" data-unit="원" */
(function(){
var SC={'천':1e3,'만':1e4,'십만':1e5,'백만':1e6,'천만':1e7,'억':1e8,'조':1e12};
function tr(s){return String(s==null?'':s).trim()}
function num(v){v=tr(v);if(v==='')return NaN;var neg=/^[-−▼]|^\(.*\)$/.test(v);v=v.replace(/[^0-9.]/g,'');if(v===''||v==='.')return NaN;var n=parseFloat(v);return isFinite(n)?(neg?-n:n):NaN}
function isNum(v){return /^[-−]?[\d,]*\.?\d+%?$/.test(tr(v).replace(/\s/g,''))&&!isNaN(num(v))}
function csv(t){t=String(t||'').replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');var L=t.split('\n').filter(function(l){return tr(l)!==''});if(L.length<1)return null;
  var h0=L[0],d=h0.indexOf('\t')>=0?'\t':(h0.split(';').length>h0.split(',').length?';':',');
  var out=L.map(function(l){var r=[],f='',q=false;for(var i=0;i<l.length;i++){var c=l.charAt(i);
      if(q){if(c==='"'){if(l.charAt(i+1)==='"'){f+='"';i++}else q=false}else f+=c}
      else if(c==='"'&&tr(f)===''){q=true;f=''}else if(c===d){r.push(tr(f));f=''}else f+=c}
    r.push(tr(f));return r});
  return{h:out[0],r:out.slice(1)}}
function k1(s){return tr(s).replace(/\s/g,'').toLowerCase()}
function k2(s){return k1(s).replace(/\(.*?\)|\[.*?\]/g,'')}
function col(D,n){n=tr(n);var h=D.h,i=h.indexOf(n);if(i>=0)return i;for(i=0;i<h.length;i++)if(k1(h[i])===k1(n))return i;for(i=0;i<h.length;i++)if(k2(h[i])===k2(n))return i;
  throw new Error('열 "'+n+'"을 찾지 못함 (원본 열: '+h.join(', ')+')')}
function at(el,a){var v=el.getAttribute('data-'+a);return v==null?'':tr(v)}
function dt(v){v=tr(v);var m=v.match(/^(\d{4})\s*[-./년]?\s*(\d{1,2})(?:\s*[-./월]?\s*(\d{1,2}))?/);if(m&&+m[2]>=1&&+m[2]<=12)return{y:+m[1],m:+m[2],d:+(m[3]||1)};
  var n=+v;if(n>20000&&n<80000){var D=new Date(Date.UTC(1899,11,30)+n*864e5);return{y:D.getUTCFullYear(),m:D.getUTCMonth()+1,d:D.getUTCDate()}}return null}
function pk(v,per){var t=dt(v);if(!t)return{k:v,l:v};var p=function(n){return(n<10?'0':'')+n},yy=String(t.y).slice(2);
  if(per==='year')return{k:''+t.y,l:t.y+'년',y:t.y};
  if(per==='quarter'){var q=Math.ceil(t.m/3);return{k:t.y+'Q'+q,l:q+'분기',yl:yy+'년 '+q+'분기',y:t.y}}
  if(per==='month')return{k:t.y+'-'+p(t.m),l:t.m+'월',yl:yy+'.'+p(t.m),y:t.y};
  return{k:t.y+'-'+p(t.m)+'-'+p(t.d),l:t.m+'/'+t.d,yl:yy+'.'+p(t.m)+'.'+p(t.d),y:t.y}}
function rows(D,el,noWhere){var R=D.r.filter(function(r){return r.some(function(c){return c!==''})}),w=noWhere?'':at(el,'where');if(!w)return R;
  w.split(';').forEach(function(c){if(!tr(c))return;var m=c.match(/^\s*(.+?)\s*(!=|>=|<=|=|>|<)\s*(.*?)\s*$/);if(!m)throw new Error('data-where 형식 오류: '+c);
    var i=col(D,m[1]),op=m[2],vs=m[3].split(',').map(tr),b=num(m[3]);
    R=R.filter(function(r){var v=tr(r[i]);if(op==='='||op==='!='){var hit=vs.indexOf(v)>=0;return op==='='?hit:!hit}var a=num(v);return op==='>'?a>b:op==='<'?a<b:op==='>='?a>=b:a<=b})});
  return R}
function agg(a,f){if(f==='count')return a.length;var v=a.filter(function(x){return!isNaN(x)});if(!v.length)return 0;
  var s=v.reduce(function(p,c){return p+c},0);if(f==='avg')return s/v.length;if(f==='max')return Math.max.apply(null,v);if(f==='min')return Math.min.apply(null,v);
  if(f==='last')return v[v.length-1];if(f==='first')return v[0];return s}
/* 묶기(그래프는 처음 data-x 열 이름을 data-xc에 옮겨 두고, data-x에는 그릴 항목을 씀): data-x 값마다(또는 기간마다) data-y를 data-agg로 계산. data-by나 data-y 여러 개면 계열이 여러 개 */
function grp(D,el,noWhere){var R=rows(D,el,noWhere),xa=at(el,'xc')||at(el,'x'),ya=at(el,'y'),by=at(el,'by'),f=(at(el,'agg')||'sum').toLowerCase(),per=at(el,'per').toLowerCase();
  var xi=xa?col(D,xa):-1,ys=ya?ya.split(',').map(tr).filter(Boolean):[],yi=ys.map(function(y){return col(D,y)}),bi=by?col(D,by):-1;if(!yi.length)f='count';
  var G={},order=[],lab={},yrs={},names=[],tot={};
  R.forEach(function(r){var raw=xi>=0?tr(r[xi]):'전체';if(raw==='')return;var p=per?pk(raw,per):{k:raw,l:raw};
    if(!G.hasOwnProperty(p.k)){G[p.k]={};order.push(p.k);lab[p.k]=p}if(p.y)yrs[p.y]=1;
    var ss=bi>=0?[tr(r[bi])||'(빈칸)']:(yi.length?ys:['건수']);
    ss.forEach(function(s,j){var y=yi.length?num(r[yi[bi>=0?0:j]]):1;(G[p.k][s]=G[p.k][s]||[]).push(y);if(!tot.hasOwnProperty(s)){tot[s]=0;names.push(s)}if(!isNaN(y))tot[s]+=y})});
  if(per)order.sort();var multi=Object.keys(yrs).length>1;
  if(bi>=0&&names.length>6){var srt=names.slice().sort(function(a,b){return tot[b]-tot[a]}),keep=srt.slice(0,5),rest=srt.slice(5);
    order.forEach(function(k){var o=[];rest.forEach(function(s){o=o.concat(G[k][s]||[])});G[k]['기타']=o});names=names.filter(function(s){return keep.indexOf(s)>=0}).concat('기타')}
  var sc=SC[at(el,'scale')]||1;
  return{x:order.map(function(k){var p=lab[k];return multi&&p.yl?p.yl:p.l}),S:names.map(function(s){return{n:s,v:order.map(function(k){var a=G[k][s];return a?agg(a,f)/sc:0})}}),n:R.length,xn:xa,f:f}}
function dec(v){return v.every(function(x){return Math.abs(x-Math.round(x))<1e-9})?0:(Math.max.apply(null,v.map(Math.abs))<10?2:1)}
function show(v,d,u){if(isNaN(v)||!isFinite(v))return'-';return v.toLocaleString('ko-KR',{minimumFractionDigits:d,maximumFractionDigits:d})+(u||'')}
function cl(s){return String(s).replace(/[,|]/g,' ').replace(/:/g,'∶')}
function chart(el,D){var g=grp(D,el);if(!g.x.length)throw new Error('조건에 맞는 행이 없음');var all=[].concat.apply([],g.S.map(function(s){return s.v})),d=dec(all);
  el.setAttribute('data-x',g.x.map(cl).join(','));
  el.setAttribute('data-s',g.S.map(function(s){return(g.S.length>1?cl(s.n)+':':'')+s.v.map(function(v){return v.toFixed(d)}).join(',')}).join('|'))}
function kpi(el,D){var f=at(el,'f').toLowerCase(),u=at(el,'unit'),dd=at(el,'d'),sc=SC[at(el,'scale')]||1,v,d,txt=null;
  var fix=function(x){return dd!==''?+dd:(Math.abs(x-Math.round(x))<1e-9?0:(Math.abs(x)<100?1:0))};
  if(f==='rows'){v=rows(D,el).length/1;d=0}
  else if(f==='distinct'){var i=col(D,at(el,'y')),seen={};rows(D,el).forEach(function(r){var s=tr(r[i]);if(s!=='')seen[s]=1});v=Object.keys(seen).length;d=0}
  else if(f==='share'){var a=grp(D,el),b=grp(D,el,true),sa=a.S.length?a.S[0].v.reduce(function(p,c){return p+c},0):0,sb=b.S.length?b.S[0].v.reduce(function(p,c){return p+c},0):0;v=sb?sa/sb*100:NaN;d=dd!==''?+dd:1;u='%'}
  else if(at(el,'x')){var g=grp(D,el);if(!g.x.length)throw new Error('조건에 맞는 행이 없음');var s=g.S[0].v;
    if(f==='top'||f==='bottom'){var bi=0;s.forEach(function(x,i){if(f==='top'?x>s[bi]:x<s[bi])bi=i});txt=g.x[bi]}
    else if(f==='chg'||f==='growth'){if(s.length<2)throw new Error('기간이 2개 이상 필요');var a0=f==='chg'?s[s.length-2]:s[0],a1=s[s.length-1];
      if(!a0){txt='-'}else{var p=(a1-a0)/Math.abs(a0)*100;txt=(p>0?'▲ ':p<0?'▼ ':'')+show(Math.abs(p),dd!==''?+dd:1,'%');el.classList.add(p>0?'up':p<0?'dn':'eq')}}
    else{v=f==='count'?s.length:agg(s,f||'sum');d=fix(v)}}
  else{var yi=col(D,at(el,'y')),arr=rows(D,el).map(function(r){return num(r[yi])});v=agg(arr,f||'sum')/sc;d=fix(v)}
  if(txt!=null){el.textContent=txt;return}var t=show(v,d,'');if(!u||t==='-'||!el.classList.contains('kv')){el.textContent=t+(t==='-'?'':u);return}
  el.textContent=t;var sm=document.createElement('small');sm.className='u';sm.textContent=u;el.appendChild(sm)}
function table(el,D){var top=parseInt(at(el,'top')||'8',10),so=at(el,'sort'),head,body,n;
  if(at(el,'x')){var g=grp(D,el);head=[D.h[col(D,at(el,'x'))]].concat(g.S.map(function(s){return s.n}));body=g.x.map(function(x,i){return[x].concat(g.S.map(function(s){return s.v[i]}))})}
  else{var cs=at(el,'cols')?at(el,'cols').split(',').map(tr):D.h.slice(),ix=cs.map(function(c){return col(D,c)});head=ix.map(function(i){return D.h[i]});
    body=rows(D,el).map(function(r){return ix.map(function(i){var v=tr(r[i]);return isNum(v)&&v.indexOf('%')<0?num(v):v})})}
  if(so){var si=-1;head.forEach(function(h,i){if(si<0&&(k1(h)===k1(so)||k2(h)===k2(so)))si=i});if(si<0)throw new Error('data-sort 열 "'+so+'"이 표에 없음');var asc=at(el,'order')==='asc';
    body.sort(function(a,b){var x=a[si],y=b[si];if(typeof x==='number'&&typeof y==='number')return asc?x-y:y-x;return asc?String(x).localeCompare(String(y),'ko'):String(y).localeCompare(String(x),'ko')})}
  n=body.length;body=body.slice(0,top);var cd=head.map(function(_,j){var v=body.map(function(r){return r[j]}).filter(function(x){return typeof x==='number'});return v.length?dec(v):0});
  var E=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  el.innerHTML='<thead><tr>'+head.map(function(h,j){return'<th'+(cd[j]!=null&&typeof (body[0]||[])[j]==='number'?' class="n"':'')+'>'+E(h)+'</th>'}).join('')+'</tr></thead><tbody>'+
    body.map(function(r){return'<tr>'+r.map(function(c,j){return typeof c==='number'?'<td class="n">'+show(c,cd[j],'')+'</td>':'<td>'+E(c)+'</td>'}).join('')+'</tr>'}).join('')+'</tbody>';
  var nt=el.nextElementSibling;if(!(nt&&nt.classList.contains('dx-nt'))){nt=document.createElement('p');nt.className='dx-nt';el.parentNode.insertBefore(nt,el.nextSibling)}
  nt.textContent=n>top?'전체 '+n+(at(el,'x')?'개':'행')+' 중 '+top+(at(el,'x')?'개':'행'):'';nt.hidden=n<=top}
function err(el,m){var nt=el.nextElementSibling;if(!(nt&&nt.classList.contains('dx-er'))){nt=document.createElement('p');nt.className='dx-er';el.parentNode.insertBefore(nt,el.nextSibling)}nt.textContent='⚠ '+m;
  if(!el.classList.contains('ch')&&el.tagName!=='TABLE')el.textContent='⚠'}
function run(){var T={};document.querySelectorAll('script[type="text/csv"]').forEach(function(s){T[s.id||'raw']=csv(s.textContent)});
  document.querySelectorAll('.dx-er').forEach(function(e){e.remove()});
  document.querySelectorAll('[data-from]').forEach(function(el){var id=at(el,'from');try{var D=T[id];if(!D||!D.h.length)throw new Error('원본 표 "'+id+'"가 없음');
    if(el.classList.contains('ch')){if(!el.hasAttribute('data-xc'))el.setAttribute('data-xc',at(el,'x'));chart(el,D)}else if(el.tagName==='TABLE')table(el,D);else kpi(el,D)}catch(e){err(el,e.message)}})}
run();
/* 데이터 바꾸기: 대시보드를 연 사람이 엑셀 표를 복사해 붙여 넣거나 CSV 파일을 고르면 다시 계산함 (인쇄 때는 숨김) */
var src=document.querySelector('script[type="text/csv"]');if(!src)return;
var ui=document.createElement('div');ui.id='dx-ui';ui.innerHTML='<button type="button" class="dx-b">데이터 바꾸기</button><div class="dx-p" hidden><b>새 데이터 넣기</b><p>엑셀에서 표를 열 이름 줄부터 복사해 붙여 넣거나, CSV 파일을 고르세요. 열 이름은 지금과 같아야 해요.</p><textarea rows="8" spellcheck="false"></textarea><div class="dx-r"><label class="dx-f">CSV 파일 고르기<input type="file" accept=".csv,.tsv,.txt,text/csv,text/plain" hidden></label><button type="button" class="dx-a">적용</button><button type="button" class="dx-s">이 데이터로 저장</button><button type="button" class="dx-c">닫기</button></div><p class="dx-m" aria-live="polite"></p></div>';
document.body.appendChild(ui);var P=ui.querySelector('.dx-p'),ta=ui.querySelector('textarea'),msg=ui.querySelector('.dx-m');
ui.querySelector('.dx-b').onclick=function(){P.hidden=!P.hidden;if(!P.hidden)ta.value=src.textContent.replace(/^\s*\n/,'')};
ui.querySelector('.dx-c').onclick=function(){P.hidden=true};
ui.querySelector('input').onchange=function(e){var f=e.target.files[0];if(!f)return;f.arrayBuffer().then(function(b){var t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(b)}catch(x){t=new TextDecoder('euc-kr').decode(b)}ta.value=t;msg.textContent=f.name+' 불러옴. [적용]을 누르세요'});e.target.value=''};
ui.querySelector('.dx-a').onclick=function(){var D=csv(ta.value);if(!D||D.r.length<1){msg.textContent='표를 읽지 못했어요. 열 이름 줄과 값 줄이 있어야 해요';return}
  src.textContent='\n'+ta.value.replace(/^\s+|\s+$/g,'')+'\n';run();dispatchEvent(new Event('beforeprint'));
  var n=document.querySelectorAll('.dx-er').length;msg.textContent=D.r.length+'행으로 다시 그렸어요'+(n?' · 맞지 않는 칸 '+n+'개(⚠ 표시)':'')};
ui.querySelector('.dx-s').onclick=function(){var c=document.documentElement.cloneNode(true),x=c.querySelector('#dx-ui');if(x)x.remove();
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['<!DOCTYPE html>\n'+c.outerHTML],{type:'text/html'}));a.download=(document.title||'대시보드')+'.html';document.body.appendChild(a);a.click();a.remove();msg.textContent='저장했어요'};
})();`;
const DCSS=`.tb th.n,.tb td.n{text-align:right}
.dx-nt{margin:.25em 0 0;font-size:.8em;color:var(--mu)}
.dx-er{margin:.25em 0 0;font-size:.85em;color:#c0392b;font-weight:700}
.kv:has(.u){white-space:nowrap}
.kp.big{grid-template-columns:repeat(auto-fit,minmax(190px,1fr))}.kp.big .kv{font-size:2.1em}
.kv .u{font-size:.5em;margin-left:.12em;font-weight:inherit;color:inherit}
.kv.up::first-letter,.kv.dn::first-letter{font-size:.7em}
#dx-ui{position:fixed;right:16px;bottom:16px;z-index:9;font:14px/1.45 system-ui,"Noto Sans KR",sans-serif;color:#18202b}
#dx-ui button,#dx-ui .dx-f{font:inherit;min-height:36px;padding:0 14px;border-radius:9px;border:1px solid #c3cad3;background:#fff;color:#18202b;cursor:pointer;display:inline-flex;align-items:center}
#dx-ui .dx-b{background:#18202b;color:#fff;border-color:#18202b;box-shadow:0 4px 14px rgb(0 0 0/.25)}
#dx-ui .dx-a{background:#0b7a75;color:#fff;border-color:#0b7a75}
.dx-p{position:absolute;right:0;bottom:46px;width:min(460px,calc(100vw - 32px));background:#fff;border:1px solid #c3cad3;border-radius:12px;padding:14px;box-shadow:0 12px 32px rgb(0 0 0/.3);display:grid;gap:8px}
.dx-p[hidden]{display:none}.dx-p p{margin:0;color:#5a6472;font-size:13px}
.dx-p textarea{width:100%;font:12px/1.4 ui-monospace,Consolas,monospace;border:1px solid #c3cad3;border-radius:8px;padding:8px;resize:vertical}
.dx-r{display:flex;flex-wrap:wrap;gap:6px}
@media print{#dx-ui{display:none}}`;
const RAW=`날짜,라인,원인,정비구분,정지시간(분),교체부품(개)
2026-01-03,P1-ETCH,챔버,PM,135,1
2026-01-11,P3-IMP,챔버,BM,552,4
2026-01-17,P1-CVD,챔버,PM,227,1
2026-01-27,P2-ETCH,반송,점검,9,1
2026-01-27,P2-ETCH,진공,점검,67,1
2026-02-04,P1-ETCH,반송,BM,33,3
2026-02-07,P1-ETCH,진공,PM,600,6
2026-02-18,P1-ETCH,센서,BM,14,1
2026-02-18,P2-CVD,챔버,BM,774,3
2026-02-19,P1-CVD,반송,PM,66,6
2026-02-19,P1-CVD,반송,BM,36,4
2026-03-02,P3-CMP,반송,점검,18,1
2026-03-06,P1-CVD,센서,PM,33,3
2026-03-10,P1-CVD,반송,점검,21,1
2026-03-15,P2-ETCH,반송,BM,60,4
2026-03-19,P2-CVD,RF,PM,485,5
2026-03-26,P3-CMP,챔버,BM,840,6
2026-04-07,P1-CVD,센서,BM,33,3
2026-04-11,P1-ETCH,센서,PM,42,3
2026-04-12,P1-CVD,챔버,PM,675,5
2026-04-16,P1-CVD,센서,BM,96,6
2026-04-23,P2-ETCH,RF,BM,594,6
2026-04-23,P1-ETCH,RF,PM,456,6
2026-04-26,P3-PHOTO,진공,BM,94,1
2026-05-01,P1-ETCH,챔버,PM,804,4
2026-05-01,P1-CVD,진공,BM,480,5
2026-05-05,P1-ETCH,센서,BM,60,5
2026-05-05,P1-CVD,챔버,BM,358,2
2026-05-09,P2-ETCH,센서,PM,32,4
2026-05-13,P1-CVD,진공,PM,111,1
2026-05-18,P3-PHOTO,RF,PM,220,2
2026-05-25,P2-ETCH,반송,PM,100,5
2026-06-04,P3-CMP,센서,BM,36,3
2026-06-07,P2-CVD,챔버,BM,296,2
2026-06-07,P1-CVD,반송,BM,76,4
2026-06-11,P1-CVD,반송,BM,12,1
2026-06-13,P3-IMP,챔버,PM,540,4
2026-06-15,P2-ETCH,진공,BM,312,4
2026-06-18,P1-ETCH,챔버,BM,414,3
2026-06-20,P1-CVD,RF,BM,408,4
2026-06-27,P2-CVD,센서,BM,16,2`;
const CSVBLK=`<!-- ===== [원본 표]: 받은 엑셀·CSV를 열 이름 줄부터 그대로 붙여 넣는다. 고치거나 계산하지 않는다 ===== -->
<script type="text/csv" id="raw">
${RAW}
<\/script>`;
const Y='정지시간(분)';
const WEBBODY=`${CSVBLK}
<main class="wrap">
<header class="wh"><div class="lb">설비 정지 현황</div><h1>2026년 상반기 설비 정지 대시보드</h1><p>설비기술팀 · 원본 <span data-from="raw" data-f="rows" data-unit="행"></span></p></header>
<!-- ===== [숫자 카드 줄]: 핵심 숫자 3~5개. 값은 data-f가 계산한다 (직접 계산해서 쓰지 않는다) ===== -->
<div class="kp big">
 <div class="k"><div class="kv" data-from="raw" data-y="${Y}" data-f="sum" data-unit="분"></div><div class="kl">총 정지 시간</div></div>
 <div class="k"><div class="kv" data-from="raw" data-f="rows" data-unit="건"></div><div class="kl">정지 건수</div></div>
 <div class="k"><div class="kv" data-from="raw" data-y="${Y}" data-f="avg" data-unit="분"></div><div class="kl">건당 평균 정지</div></div>
 <div class="k"><div class="kv" data-from="raw" data-y="${Y}" data-where="정비구분=BM" data-f="share"></div><div class="kl">고장(BM) 정지 비중</div></div>
 <div class="k"><div class="kv" data-from="raw" data-x="날짜" data-per="month" data-y="${Y}" data-f="chg"></div><div class="kl">지난달 대비 정지</div></div>
</div>
<!-- ===== [그래프 격자]: 카드 하나 = 질문 하나 (그래프나 표 1개 + 글머리표 1~2개). 꺾은선·누적·표는 wide ===== -->
<section class="wg">
 <!-- 모양 [꺾은선 line]: 시간에 따라 어떻게 변했나 -->
 <div class="card c wide">
  <div class="lb"><i>01</i>월별 정지 시간</div>
  <h3>정지가 가장 길었던 달은 <b data-from="raw" data-x="날짜" data-per="month" data-y="${Y}" data-f="top"></b></h3>
  <div class="ch" data-type="line" data-from="raw" data-x="날짜" data-per="month" data-y="${Y}" data-unit="분"></div>
  <ul class="ul"><li>월평균 정지 <b data-from="raw" data-x="날짜" data-per="month" data-y="${Y}" data-f="avg" data-unit="분"></b></li></ul>
 </div>
 <!-- 모양 [가로 막대 bar]: 누가 큰가 (항목이 많거나 이름이 길 때). data-top으로 상위만 + 기타 -->
 <div class="card c">
  <div class="lb"><i>02</i>라인별 정지 시간</div>
  <h3><b data-from="raw" data-x="라인" data-y="${Y}" data-f="top"></b> 정지가 가장 김</h3>
  <div class="ch" data-type="bar" data-top="5" data-from="raw" data-x="라인" data-y="${Y}" data-unit="분"></div>
  <ul class="ul"><li>정지가 있었던 라인 <b data-from="raw" data-y="라인" data-f="distinct" data-unit="개"></b></li></ul>
 </div>
 <!-- 모양 [도넛 donut]: 전체 중 얼마나 차지하나 (6개 이하) -->
 <div class="card c">
  <div class="lb"><i>03</i>원인별 비중</div>
  <h3><b data-from="raw" data-x="원인" data-y="${Y}" data-f="top"></b> 비중이 가장 큼</h3>
  <div class="ch" data-type="donut" data-top="4" data-from="raw" data-x="원인" data-y="${Y}" data-unit="분"></div>
  <ul class="ul"><li>챔버 비중 <b data-from="raw" data-y="${Y}" data-where="원인=챔버" data-f="share"></b></li></ul>
 </div>
 <!-- 모양 [누적 막대 stack]: 항목마다 구성이 어떻게 다른가 (data-by로 나눔) -->
 <div class="card c wide">
  <div class="lb"><i>04</i>원인별 정비 구분</div>
  <h3>원인마다 PM·BM 중 무엇이 많았나</h3>
  <div class="ch" data-type="stack" data-from="raw" data-x="원인" data-by="정비구분" data-y="${Y}"></div>
  <ul class="ul"><li>전체 정지 중 BM <b data-from="raw" data-y="${Y}" data-where="정비구분=BM" data-f="share"></b></li></ul>
 </div>
 <!-- 모양 [세로 막대 col]: 항목 12개 이하 비교, 계열 2개까지 -->
 <div class="card c">
  <div class="lb"><i>05</i>분기별 정지 시간</div>
  <h3>분기별 정지 시간</h3>
  <div class="ch" data-type="col" data-from="raw" data-x="날짜" data-per="quarter" data-y="${Y}" data-unit="분"></div>
  <ul class="ul"><li>2분기 정지 <b data-from="raw" data-y="${Y}" data-where="날짜>=20260401" data-f="sum" data-unit="분"></b></li></ul>
 </div>
 <!-- 모양 [표 table]: 정확한 값을 찾아볼 때. 8행까지, 넘치면 "전체 n개 중 m개"가 자동으로 붙음 -->
 <div class="card c">
  <div class="lb"><i>06</i>라인별 상세</div>
  <h3>라인별 정지 시간과 교체 부품</h3>
  <table class="tb" data-from="raw" data-x="라인" data-y="${Y},교체부품(개)" data-sort="${Y}" data-top="5"></table>
 </div>
</section>
</main>`;
const TOP=(p,n)=>`<div class="top"><b>2026년 상반기 설비 정지 현황<i>설비기술팀</i></b><span>${p} / ${n}</span></div>`;
const PPTBODY=`${CSVBLK}
<!-- ===== 모양 [대시보드 장]: 위 숫자 카드 4개 + 아래 그래프 칸 3개 ===== -->
<section class="sl r3">
 ${TOP(1,2)}
 <div class="hd2"><div class="lb">정지 대시보드</div><h2>상반기 총 정지 <b data-from="raw" data-y="${Y}" data-f="sum" data-unit="분"></b>, 지난달보다 <b data-from="raw" data-x="날짜" data-per="month" data-y="${Y}" data-f="chg"></b></h2></div>
 <div class="gd">
  <div class="kp">
   <div class="k"><div class="kv" data-from="raw" data-y="${Y}" data-f="sum" data-unit="분"></div><div class="kl">총 정지 시간</div></div>
   <div class="k"><div class="kv" data-from="raw" data-f="rows" data-unit="건"></div><div class="kl">정지 건수</div></div>
   <div class="k"><div class="kv" data-from="raw" data-y="${Y}" data-f="avg" data-unit="분"></div><div class="kl">건당 평균</div></div>
   <div class="k"><div class="kv" data-from="raw" data-y="${Y}" data-where="정비구분=BM" data-f="share"></div><div class="kl">BM 비중</div></div>
  </div>
  <div class="c">
   <div class="lb"><i>01</i>월별 정지 시간</div>
   <h3>정지 최장 달: <b data-from="raw" data-x="날짜" data-per="month" data-y="${Y}" data-f="top"></b></h3>
   <div class="cb">
    <div class="ch" data-type="line" data-from="raw" data-x="날짜" data-per="month" data-y="${Y}" data-unit="분"></div>
    <ul class="ul"><li>월평균 <b data-from="raw" data-x="날짜" data-per="month" data-y="${Y}" data-f="avg" data-unit="분"></b></li></ul>
   </div>
  </div>
  <div class="c">
   <div class="lb"><i>02</i>라인별 정지 시간</div>
   <h3><b data-from="raw" data-x="라인" data-y="${Y}" data-f="top"></b> 정지 1위</h3>
   <div class="cb">
    <div class="ch" data-type="bar" data-top="4" data-from="raw" data-x="라인" data-y="${Y}" data-unit="분"></div>
    <ul class="ul"><li>정지 있었던 라인 <b data-from="raw" data-y="라인" data-f="distinct" data-unit="개"></b></li></ul>
   </div>
  </div>
  <div class="c">
   <div class="lb"><i>03</i>원인별 비중</div>
   <h3><b data-from="raw" data-x="원인" data-y="${Y}" data-f="top"></b> 비중이 가장 큼</h3>
   <div class="cb">
    <div class="ch" data-type="donut" data-top="3" data-from="raw" data-x="원인" data-y="${Y}" data-unit="분"></div>
    <ul class="ul"><li>챔버 <b data-from="raw" data-y="${Y}" data-where="원인=챔버" data-f="share"></b></li></ul>
   </div>
  </div>
 </div>
</section>
<!-- ===== 모양 [2칸 장]: 그래프 두 개, 또는 그래프 + 표를 나란히 ===== -->
<section class="sl r3">
 ${TOP(2,2)}
 <div class="hd2"><div class="lb">세부</div><h2>원인별 정비 구분과 라인별 상세</h2></div>
 <div class="g2">
  <div class="c">
   <div class="lb"><i>04</i>원인별 정비 구분</div>
   <h3>전체 정지 중 BM <b data-from="raw" data-y="${Y}" data-where="정비구분=BM" data-f="share"></b></h3>
   <div class="cb">
    <div class="ch" data-type="stack" data-from="raw" data-x="원인" data-by="정비구분" data-y="${Y}"></div>
    <ul class="ul"><li>막대 하나 = 원인 하나, 색 = 정비 구분</li></ul>
   </div>
  </div>
  <div class="c">
   <div class="lb"><i>05</i>라인별 상세</div>
   <h3>정지 상위 라인</h3>
   <div class="cb">
    <table class="tb" data-from="raw" data-x="라인" data-y="${Y},교체부품(개)" data-sort="${Y}" data-top="6"></table>
    <ul class="ul"><li>정지 시간 순으로 정렬</li></ul>
   </div>
  </div>
 </div>
</section>`;
const MODES={
  dweb:{f:'web',label:'그래프 대시보드',desc:'엑셀·CSV 표를 주면 숫자 카드 + 그래프로. 합계·비율 계산은 대시보드가 해요',ico:'dweb',n:8,h:2300,
    steps:`4. **칸 고르기**: \`<main class="wrap">\` 안을 고친다. 맨 위 \`.wh\`에 제목, \`.kp big\`에 숫자 카드 3~5개, \`.wg\` 격자에 카드(\`.card c\`)를 질문 수만큼 둔다. 템플릿의 각 카드 위 주석(\`<!-- 모양 [이름]: 언제 -->\`)을 보고 맞는 카드를 통째로 복사한 뒤 열 이름과 글만 바꾼다. 쓰지 않는 예시 카드는 지운다.
5. 꺾은선·누적 막대·넓은 표 카드는 \`class="card c wide"\`(한 줄 전체), 나머지는 두 개씩 나란히. 라벨 번호(\`<i>01</i>\`)는 위에서부터 차례로.`},
  dppt:{f:'ppt',label:'그래프 대시보드',desc:'엑셀·CSV 표를 주면 숫자 카드 4개 + 그래프 3개 장으로. 계산은 대시보드가 해요',ico:'dppt',n:6,h:1500,
    steps:`4. **장 고르기**: 템플릿에는 모양 2가지가 한 장씩 있다. [대시보드 장] = 숫자 카드 4개 + 그래프 칸 3개, [2칸 장] = 그래프 2개 또는 그래프 + 표. 첫 장은 [대시보드 장], 질문이 더 있으면 [2칸 장]을 복사해 붙인다. 전체 3장 이하.
5. 장마다 \`.hd2\`의 \`h2\`에 그 장의 결론 한 문장, 칸마다 \`.lb\` 라벨(\`<i>번호</i>\` + 주제어) → \`h3\` 한 줄 → \`.cb\`(그래프나 표 1개 + 글머리표 1개). [대시보드 장]의 숫자 카드는 꼭 4개, 그래프 칸은 꼭 3개. 쪽 번호(\`.top\`의 \`1 / 2\`)를 전체 장 수에 맞춘다. 인쇄(PDF로 저장)하면 한 장이 한 쪽이 된다.`}};
const tplOf=(mode,md)=>E.page(md,{mode:MODES[mode].f,title:'2026년 상반기 설비 정지 대시보드',body:MODES[mode].f==='ppt'?PPTBODY:WEBBODY,css:DCSS,js:[DATAJS]});
const yq=s=>'"'+String(s).replace(/\s+/g,' ').trim().slice(0,1000).replace(/\\/g,'\\\\').replace(/"/g,'\\"')+'"';
function skillOf(mode,d,id){const M=MODES[mode];const slug=('dash-'+String(id).replace(/^my:/,'my-')+'-'+M.f).toLowerCase().replace(/[^a-z0-9-]/g,'-').replace(/-+/g,'-').slice(0,64).replace(/^-|-$/g,'');
  return {slug,text:`---
name: ${slug}
description: ${yq(`엑셀·CSV·표 데이터로 그래프 대시보드(HTML)를 만들 때 사용. ${d.name} 디자인, ${M.f==='ppt'?'보고서 PPT(16:9)':'웹 페이지'}. 그래프를 직접 그리거나 숫자를 계산하지 않고, 완성 템플릿에 원본 표를 붙여 넣고 열 이름만 고른다.`)}
compatibility: opencode
---

# 그래프 대시보드 만들기 · ${d.name} 디자인 · ${M.f==='ppt'?'보고서 PPT(16:9)':'웹 페이지'}

**핵심: 너는 그래프를 그리지 않고, 숫자를 계산하지 않는다.**
- 원본 표를 템플릿에 **그대로** 붙여 넣는다.
- 칸마다 "어느 열로 무엇을 볼지"를 **열 이름**으로 쓴다.
- 합계·평균·비율·증감·정렬·"기타" 묶기·그래프 그리기는 템플릿 안 스크립트가 한다. 디자인(색·글꼴)도 템플릿에 이미 들어 있다.

## 할 일 (순서대로)

1. **자료 살피기**: 표의 첫 줄(열 이름)을 글자 그대로 적고, 열마다 종류를 붙인다.
   - 날짜: 날짜·월·연도 (예: 2026-01-03, 2026.01, 2026년 1월)
   - 항목: 글자로 된 구분 (지역, 제품, 부서, 채널, 거래처)
   - 숫자: 더하거나 평균 낼 값 (매출, 수량, 점수)
   - 사용자가 파일 이름이나 경로를 말하면 read 도구로 직접 연다. CSV는 그대로 읽는다. 엑셀 파일(.xlsx)을 읽지 못하면 사용자에게 "엑셀에서 표 전체를 복사해서 붙여 주세요"라고 한다.
2. **질문 고르기**: 이 데이터로 답할 질문을 4~6개 고른다. 질문마다 아래 "그래프 고르기" 표에서 칸 하나를 고른다.
3. **템플릿 복사**: 아래 "완성 템플릿" 전체를 그대로 복사한다. \`<head>\`, \`<style>\`, 맨 아래 \`<script>\` 두 개는 한 글자도 바꾸지 않는다. \`<title>\`만 바꾼다.
   - **원본 표 붙이기**: \`<script type="text/csv" id="raw">\` 안의 예시 표를 지우고 사용자 표를 열 이름 줄부터 그대로 붙인다. 쉼표(CSV)·탭(엑셀 복사) 구분 모두 된다. 값을 고치거나 반올림하거나 행을 빼지 않는다. 행이 500개를 넘으면 아래 "데이터가 클 때".
${M.steps}
6. **글 쓰기**: 제목·라벨·글머리표를 쓴다. **문장에 숫자를 직접 쓰지 않는다.** 숫자나 1위 항목이 들어갈 자리에는 숫자 칸 \`<b data-from="raw" … data-f="…"></b>\`을 넣는다 (예: \`<b data-from="raw" data-x="지역" data-y="매출" data-f="top"></b> 매출이 가장 많음\`).
7. 결과를 \`.html\` 파일 하나로 저장한다. write 도구로 지금 작업 폴더에 저장하고(예: \`대시보드.html\`), 저장한 파일 경로를 사용자에게 알려 준다. 채팅 창에 HTML 전체를 출력하지 않는다. 끝으로 "끝내기 전 확인"을 하나씩 점검한다.

## 그래프 고르기

| 보여 줄 것 | 쓰는 칸 | 예 |
|---|---|---|
| 핵심 숫자 1~5개 | 숫자 카드 \`.k\` + \`data-f\` | 총매출, 건수, 평균, 비중, 증감 |
| 시간에 따라 어떻게 변했나 | \`data-type="line"\` + \`data-per\` | 월별 매출 |
| 항목끼리 누가 큰가 (항목이 많거나 이름이 김) | \`data-type="bar"\` + \`data-top="5"\` | 지역·제품·거래처 순위 |
| 몇 개 안 되는 항목·기간 비교 (12개 이하) | \`data-type="col"\` | 분기별 매출 |
| 전체 중 얼마나 차지하나 (항목 6개 이하, 모두 양수) | \`data-type="donut"\` + \`data-top="4"\` | 제품별 비중 |
| 항목마다 구성이 어떻게 다른가 | \`data-type="stack"\` + \`data-by\` | 제품별 판매 채널 |
| 정확한 값을 찾아봐야 함 | 표 \`<table class="tb">\` (8행까지) | 지역별 상세 |

- 시간 흐름(날짜·월)은 꼭 \`line\`. 도넛·누적 막대로 시간 흐름을 그리지 않는다.
- 항목 비교에는 \`line\`을 쓰지 않는다. 그래프 하나에 질문 하나.
- SVG·canvas·CSS로 그래프를 직접 그리지 않는다. 외부 차트 라이브러리를 넣지 않는다.

## 칸 쓰는 법 (data- 속성)

모든 칸에 \`data-from="raw"\`를 붙인다. 열 이름은 원본 첫 줄과 **글자 하나까지 똑같이** 쓴다 (괄호 포함, 예: \`매출(만원)\`).

| 속성 | 뜻 | 예 |
|---|---|---|
| \`data-x\` | 기준 열 (가로축·항목) | \`data-x="지역"\` |
| \`data-y\` | 숫자 열. 여러 개면 쉼표 | \`data-y="매출(만원),수량"\` |
| \`data-agg\` | 묶는 법: sum(합계, 기본) · avg(평균) · count(행 수) · max · min | \`data-agg="avg"\` |
| \`data-by\` | 계열을 나눌 열 (색으로 나뉨) | \`data-by="채널"\` |
| \`data-per\` | 날짜 묶기: day · month · quarter · year | \`data-per="month"\` |
| \`data-where\` | 거르기. 여러 조건은 \`;\` | \`data-where="채널=온라인"\` \`data-where="지역!=서울;매출>=100"\` |
| \`data-unit\` | 숫자 뒤 단위 글자 | \`data-unit="만원"\` |
| \`data-scale\` | 큰 숫자 단위 바꾸기: 천 · 만 · 백만 · 억 | \`data-scale="억" data-unit="억원"\` |

**그래프** \`<div class="ch" data-type="…" data-from="raw" …></div>\` — 그래프 전용: \`data-top="5"\`(상위 5개 + 나머지 "기타"), \`data-hl="서울"\`(한 항목만 진하게).

**숫자 칸** \`data-f\` (숫자 카드 \`.kv\`나 문장 속 \`<b>\`):
- \`sum\` \`avg\` \`max\` \`min\`: \`data-y\` 열의 합계·평균·최대·최소
- \`rows\`: 행 수 (건수). \`distinct\`: \`data-y\` 열의 서로 다른 값 개수 (예: 거래처 수)
- \`share\`: \`data-where\`에 맞는 것이 전체에서 차지하는 %. **건수 비중**(재문의율, 서울 접수 비중)은 \`data-y\`를 쓰지 않는다: \`data-where="재문의=Y" data-f="share"\`. **금액 비중**(온라인 매출 비중)만 \`data-y="매출"\`을 붙인다.
- \`data-x\`와 함께 쓰면 \`data-x\`로 먼저 묶는다: \`top\` / \`bottom\` (가장 큰/작은 항목 이름), \`chg\` (마지막 기간이 바로 전 기간보다 몇 % 변했나, ▲▼), \`growth\` (처음 기간 → 마지막 기간 %), \`avg\` (묶음당 평균, 예: 월평균)

**표** \`<table class="tb" data-from="raw" data-x="지역" data-y="매출,수량" data-sort="매출" data-top="8"></table>\` — 안은 비워 둔다. \`data-x\`가 있으면 묶어서, 없으면 \`data-cols="거래처,매출"\`의 원본 행 그대로. 넘친 행은 "전체 n개 중 m개"가 자동으로 붙는다.

## 데이터 줄이기 규칙

- 항목이 7개 이상이면 bar에 \`data-top="5"\`~\`"6"\`, donut은 \`data-top="4"\`. 나머지는 "기타"로 자동 합쳐진다. 원본 행을 직접 고르거나 빼지 않는다.
- 날마다 쌓인 데이터(점 60개 이상)는 \`data-per="month"\`, 2년 이상이면 \`"quarter"\`.
- 계열(\`data-by\`, \`data-y\` 여러 개)은 4개 이하. 더 많으면 \`data-where\`로 거르거나 카드를 나눈다.
- 표는 8행 이하(\`data-top="8"\`).

## 숫자 규칙

- 숫자는 원본 그대로. 계산·반올림·추정 금지. 합계·평균·비율·증감은 모두 \`data-f\`로.
- **건수**(몇 건, 몇 명, 몇 번)를 셀 때는 \`data-y\`를 쓰지 않는다. 그래프·표는 \`data-agg="count"\`, 숫자 칸은 \`data-f="rows"\`. \`data-y\`는 더하거나 평균 낼 숫자 열에만 쓴다.
- 단위는 열 이름 괄호에서 가져온다: \`매출(만원)\` → \`data-unit="만원"\`. 원 단위가 너무 크면 \`data-scale="억" data-unit="억원"\`.
- 표가 아니라 이미 요약된 숫자 몇 개만 받았으면 원본 표를 지어내지 않는다. 숫자를 그대로 쓴다: \`<div class="kv">92%</div>\`, 그래프는 \`data-from\` 없이 \`data-x="1월,2월,3월" data-s="12,15,9"\` (계열이 여러 개면 \`data-s="A:1,2,3|B:4,5,6"\`).
- 원본에 없는 열·값을 만들지 않는다.

## 데이터가 클 때 (500행 넘음)

원본 표의 열 이름 줄 + 처음 100행만 붙여 대시보드를 완성한다. 그리고 사용자에게 이렇게 안내한다: "대시보드를 연 뒤 오른쪽 아래 [데이터 바꾸기]를 눌러 엑셀 표 전체를 복사해 붙여 넣고 [적용] → [이 데이터로 저장]을 누르세요." 문장 속 숫자도 숫자 칸이라 함께 바뀐다.

## 끝내기 전 확인

- \`<script type="text/csv" id="raw">\`의 첫 줄이 원본 열 이름 그대로인가
- 모든 \`data-x\` \`data-y\` \`data-by\` \`data-where\`의 열 이름이 그 첫 줄에 있는가 (틀리면 화면에 ⚠가 뜬다)
- 문장·카드에 숫자를 직접 계산해 쓰지 않았는가 (숫자 칸 \`data-f\` 사용)
- 건수·건수 비중 칸에 \`data-y\`를 붙이지 않았는가
- 그래프를 직접 그리지 않고 \`class="ch"\` 칸만 썼는가
- \`<style>\`과 맨 아래 \`<script>\` 두 개를 그대로 두었는가
- 쓰지 않는 예시 카드·예시 표를 지웠는가, 번호가 차례대로인가

## 완성 템플릿 (이 파일 전체를 복사해서 원본 표·열 이름·글만 바꾼다)

템플릿 속 설비 정지 데이터는 모양을 보여 주는 견본이다. 내용은 쓰지 않는다.

\`\`\`\`html
${tplOf(mode,d.md)}
\`\`\`\`
`}}

return{modes:MODES,
  templates:()=>Object.entries(MODES).map(([k,m])=>({id:k,label:m.label,desc:m.desc,ico:m.ico,n:m.n,h:m.h})),
  template:(eng,mode,md)=>{E=eng;return tplOf(mode,md)},
  skill:(eng,mode,d,id)=>{E=eng;return skillOf(mode,d,id)}};
})();
