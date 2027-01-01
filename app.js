{
const $=s=>document.querySelector(s),main=$('#main'),dlg=$('#dlg');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ja=(s,c='')=>`<span lang="ja" class="${c}">${esc(s)}</span>`;
const shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const dayOf=(d=new Date())=>Math.floor((d-d.getTimezoneOffset()*6e4)/864e5);
const pad2=n=>String(n).padStart(2,'0');
const ICON={say:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16 9q2 3 0 6M19 6q4 6 0 12"/></svg>',star:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.200l-5.600 3.100 1.200-6.300L3 9.600l6.300-.8z"/></svg>',x:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>'};

/* ---------- 가나 ---------- */
// [행 이름, 히라가나, 로마자, 한글 발음]
const ROWS=[
['아행','あいうえお','a i u e o','아 이 우 에 오'],['카행','かきくけこ','ka ki ku ke ko','카 키 쿠 케 코'],['사행','さしすせそ','sa shi su se so','사 시 스 세 소'],['타행','たちつてと','ta chi tsu te to','타 치 츠 테 토'],['나행','なにぬねの','na ni nu ne no','나 니 누 네 노'],['하행','はひふへほ','ha hi fu he ho','하 히 후 헤 호'],['마행','まみむめも','ma mi mu me mo','마 미 무 메 모'],['야행','や ゆ よ','ya - yu - yo','야 - 유 - 요'],['라행','らりるれろ','ra ri ru re ro','라 리 루 레 로'],['와행','わ   を','wa - - - o','와 - - - 오'],['응','ん','n','응'],
['가행','がぎぐげご','ga gi gu ge go','가 기 구 게 고'],['자행','ざじずぜぞ','za ji zu ze zo','자 지 즈 제 조'],['다행','だぢづでど','da ji zu de do','다 지 즈 데 도'],['바행','ばびぶべぼ','ba bi bu be bo','바 비 부 베 보'],['파행','ぱぴぷぺぽ','pa pi pu pe po','파 피 푸 페 포'],
...[['き','ky','캬 큐 쿄'],['し','sh','샤 슈 쇼'],['ち','ch','챠 츄 쵸'],['に','ny','냐 뉴 뇨'],['ひ','hy','햐 휴 효'],['み','my','먀 뮤 묘'],['り','ry','랴 류 료'],['ぎ','gy','갸 규 교'],['じ','j','쟈 쥬 죠'],['び','by','뱌 뷰 뵤'],['ぴ','py','퍄 퓨 표']].map(([c,r,k])=>[k.split(' ')[0]+'행',[c+'ゃ',c+'ゅ',c+'ょ'],`${r}a ${r}u ${r}o`,k]),
// 촉음은 혼자 소리가 없으므로 앞에 あ를 붙여 익힌다
...[['っか','かきくけこ','kka kki kku kke kko','카 키 쿠 케 코'],['っさ','さしすせそ','ssa sshi ssu sse sso','사 시 스 세 소'],['った','たちつてと','tta cchi ttsu tte tto','타 치 츠 테 토'],['っぱ','ぱぴぷぺぽ','ppa ppi ppu ppe ppo','파 피 푸 페 포']].map(([n,c,r,k])=>[n,[...c].map(x=>'あっ'+x),r.replace(/\w+/g,'a$&'),k.replace(/\S/g,'앗$&')])];
const SOK=27; // 이 번호부터 촉음 행
const kata=s=>s.replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96));
const GROUPS=[['기본',0,11],['탁음·반탁음',11,16],['요음',16,27],['촉음',27,31]];
const KANA={h:[],k:[]},KM={};
ROWS.forEach((r,ri)=>{const ro=r[2].split(' '),ko=r[3].split(' ');[...r[1]].forEach((c,i)=>{if(c===' ')return;for(const s of['h','k']){const ch=s==='h'?c:kata(c),o={c:ch,ro:ro[i],ko:ko[i],row:ri,s};KANA[s].push(o);KM[ch]=o}})});
const ALT={shi:['si'],chi:['ti'],tsu:['tu'],fu:['hu'],ji:['zi','di'],zu:['du'],o:['wo'],n:['nn'],sha:['sya'],shu:['syu'],sho:['syo'],cha:['tya'],chu:['tyu'],cho:['tyo'],ja:['zya','jya'],ju:['zyu','jyu'],jo:['zyo','jyo']};
const LOOK=['シツソンノ','ぬめねわれ','さきちらろ','はほまけ','るろそ','いりこ','あおの','くへし','ウワフクヲ','コユヨロ','アマムヤ','チテナ','スヌフ','セヤサ','ラヲヒ','ルレリ','たなに','クタケ'];

/* ---------- 학습 기록 (기기 저장 + 계정 동기화) ---------- */
// 항목: [상자, 다음 복습일, 맞음, 틀림, 저장 시각, 별표, 처음 배운 날, 안정도, 난이도, 마지막 복습일] (뒤의 셋은 단어·한자만)
const LS='kananote1',GAP=[0,1,3,7,14,30,90,180],NB=32;
let S={items:{},days:{},tests:{},set:{lv:5,goal:20,t:0}};
try{const o=JSON.parse(localStorage.getItem(LS));if(o&&o.items)S={...S,...o}}catch{}
let DEV='d';try{DEV=localStorage.getItem(LS+'dev')||'d'+Math.random().toString(36).slice(2,8);localStorage.setItem(LS+'dev',DEV)}catch{}
let col=null,uid='',dirty=new Set(),tm=0,busy=false,synced=false;
const bucket=k=>{let h=0;for(const c of k)h=(h*31+c.codePointAt(0))>>>0;return'b'+h%NB};
function save(...docs){
  try{localStorage.setItem(LS,JSON.stringify(S))}catch{}
  docs.forEach(d=>dirty.add(d));clearTimeout(tm);if(col)tm=setTimeout(flush,1500);
}
function pack(n){if(n==='meta')return{days:S.days,tests:S.tests,set:S.set};const o={};for(const k in S.items)if(bucket(k)===n)o[k]=S.items[k];return o}
function merge(n,v){ // 더 최근 기록을 남긴다. 기기 쪽이 새로우면 true
  let newer=false;
  if(n==='meta'){
    for(const d in v.days||{}){const a=S.days[d]??={};for(const x in v.days[d])a[x]=Math.max(a[x]||0,v.days[d][x])}
    Object.assign(S.tests,v.tests||{});if((v.set?.t||0)>S.set.t)S.set=v.set;
    return JSON.stringify(pack(n))!==JSON.stringify(v);
  }
  for(const k in v){const a=S.items[k],b=v[k];if(!a||b[4]>a[4])S.items[k]=b;else if(a[4]>b[4])newer=true}
  for(const k in S.items)if(bucket(k)===n&&!v[k])newer=true;
  return newer;
}
const parse=s=>{try{return s.exists?JSON.parse(s.data().v):{}}catch{return{}}};
async function flush(){
  if(busy||!col)return;busy=true;
  try{while(dirty.size){const n=[...dirty][0];const ref=col.doc(n),old=await ref.get();merge(n,parse(old));dirty.delete(n);try{await ref.set({v:JSON.stringify(pack(n))})}catch(e){dirty.add(n);throw e}}}
  catch(e){clearTimeout(tm);tm=setTimeout(flush,20000)}
  busy=false;
}
async function connect(){
  try{
    const db=await self.claude?.use?.('db'),user=await self.claude?.use?.('user');if(!db||!user)return;
    uid=await user.id();if(!uid)return;
    const c=db.collection('data/users/'+uid),snap=await c.get(),seen=new Set();
    snap.docs.forEach(d=>{seen.add(d.id);if(merge(d.id,parse(d)))dirty.add(d.id)});
    for(const k in S.items)if(!seen.has(bucket(k)))dirty.add(bucket(k));
    if(!seen.has('meta')&&Object.keys(S.days).length)dirty.add('meta');
    col=c;synced=true;Object.assign(V,{rep:S.set.rep||V.rep,sel:S.set.sel||V.sel,ks:S.set.ks||V.ks});save();if(!ses&&!dlg.open)render();
  }catch(e){setTimeout(connect,30000)}
}
function put(k,fn){const a=[...(S.items[k]||[0,0,0,0,0,0,0])];fn(a);a[4]=Date.now();S.items[k]=a;save(bucket(k))}
/* FSRS-6 (기본 계수, 목표 기억률 90%). 안정도는 기억률이 90%로 떨어질 때까지의 날수 */
const FW=[.212,1.2931,2.3065,8.2956,6.4133,.8334,3.0194,.001,1.8722,.1666,.796,1.4835,.0614,.2629,1.6483,.6014,1.8729,.5425,.0912,.0658,.1542],FF=Math.pow(.9,-1/FW[20])-1;
const lim=(x,a,b)=>Math.min(b,Math.max(a,x)),recall=(t,s)=>Math.pow(1+FF*Math.max(0,t)/s,-FW[20]);
// 예전 상자 방식 기록은 그때의 간격을 안정도로 보고 이어 간다
function memory(a){if(!a?.[6])return null;if(a[7])return{s:a[7],d:a[8],last:a[9]};const g=GAP[a[0]]||.5;return{s:g,d:lim(5+(a[3]/((a[2]+a[3])||1)-.2)*8,1,10),last:a[1]-Math.round(g)}}
const d0=g=>FW[4]-Math.exp((g-1)*FW[5])+1;
function after(m,g,now){ // g: 1 다시, 2 어려움, 3 좋음, 4 쉬움
  if(!m)return{s:FW[g-1],d:lim(d0(g),1,10)};
  const t=now-m.last,R=recall(t,m.s);let s;
  if(t<=0){const x=Math.pow(m.s,-FW[19])*Math.exp(FW[17]*(g-3+FW[18]));s=m.s*(g>1?Math.max(x,1):x)}
  else if(g===1)s=Math.min(m.s/Math.exp(FW[17]*FW[18]),FW[11]*Math.pow(m.d,-FW[12])*(Math.pow(m.s+1,FW[13])-1)*Math.exp((1-R)*FW[14]));
  else s=m.s*(1+Math.exp(FW[8])*(11-m.d)*Math.pow(m.s,-FW[9])*(Math.exp((1-R)*FW[10])-1)*(g===2?FW[15]:g===4?FW[16]:1));
  const nd=m.d-FW[6]*(g-3)*(10-m.d)/9;
  return{s:lim(s,.001,36500),d:lim(FW[7]*d0(4)+(1-FW[7])*nd,1,10)};
}
const days=s=>lim(Math.round(s),1,36500);
function plan(a,now){ // 네 버튼 각각의 다음 간격(일). 다시는 0 = 이번 학습에서 또 나온다
  const m=memory(a);if(m&&a[7]&&m.last===now&&a[1]>now){const d=a[1]-now;return[0,d,d,d]} // 오늘 이미 통과한 것은 날짜를 그대로 둔다
  const v=[1,2,3,4].map(g=>days(after(m,g,now).s)),h=Math.min(v[1],v[2]),n=Math.max(v[2],m&&m.last===now?h:h+1);return[0,h,n,Math.max(v[3],n+1)];
}
function grade(k,g){
  const now=dayOf();
  put(k,a=>{const iv=plan(a,now)[g-1],m=memory(a),same=m&&a[7]&&m.last===now&&a[1]>now&&g>1;
    if(!a[6])a[6]=now;g===1?a[3]++:a[2]++;if(same)return;
    const x=after(m,g,now);a[7]=+x.s.toFixed(4);a[8]=+x.d.toFixed(4);a[9]=now;a[1]=now+iv;
    a[0]=g===1?0:Math.max(1,GAP.findLastIndex(v=>v<=iv))});
  bump();
}
const ivText=n=>!n?'조금 뒤':n<31?n+'일':n<365?Math.round(n/30.4)+'개월':(n/365).toFixed(1).replace('.0','')+'년';
function bump(){const d=dayOf(),o=S.days[d]??={};o[DEV]=(o[DEV]||0)+1;save('meta')}
const count=d=>Object.values(S.days[d]||{}).reduce((a,b)=>a+b,0);
function setting(o){S.set={...S.set,...o,t:Date.now()};save('meta')}
const star=k=>{put(k,a=>{a[5]=a[5]?0:1});return S.items[k][5]};
const starBtn=k=>`<button class="ic ${S.items[k]?.[5]?'st':''}" data-star="${esc(k)}" aria-pressed="${!!S.items[k]?.[5]}" aria-label="별표" style="background:none;color:inherit">${ICON.star}</button>`;
const sayBtn=t=>`<button class="ic" data-say="${esc(t)}" aria-label="발음 듣기">${ICON.say}</button>`;

const backupText=()=>JSON.stringify({app:'kananote',v:1,items:S.items,days:S.days,tests:S.tests,set:S.set});
function loadBackup(t){
  let o;try{o=JSON.parse(t.trim());if(o.app!=='kananote'||!o.items)throw 0}catch{return toast('카나노트 기록이 아니거나 일부가 잘렸습니다. 다시 복사해 주세요.')}
  const num=x=>typeof x==='number'&&isFinite(x),items={},days={},tests={};let n=0; // 숫자로 된 값만 받아들인다
  for(const k in o.items){const a=o.items[k];if(/^(w|a|k|g|s[1-5]):/.test(k)&&Array.isArray(a)&&(a.length===7||a.length===10&&a[7]>0&&a[8]>=1&&a[8]<=10)&&a.every(num)){items[k]=a;if(!S.items[k]||a[4]>S.items[k][4])n++}}
  for(const d in o.days||{})if(/^\d+$/.test(d)){days[d]={};for(const x in o.days[d])if(/^\w{1,12}$/.test(x)&&num(o.days[d][x]))days[d][x]=o.days[d][x]}
  for(const d in o.tests||{}){const x=o.tests[d];if(/^\d+$/.test(d)&&x&&num(x.lv)&&num(x.ok)&&num(x.n)&&x.n)tests[d]={lv:x.lv,ok:x.ok,n:x.n}}
  merge('all',items);const q=o.set||{},set=num(q.t)&&[1,2,3,4,5].includes(q.lv)&&num(q.goal)?{...S.set,t:q.t,lv:q.lv,goal:q.goal}:null;merge('meta',{days,tests,set});
  save('meta',...new Set(Object.keys(items).map(bucket)));if(dlg.open)dlg.close();render();toast(`기록 ${Object.keys(items).length}개를 확인해 ${n}개를 가져왔습니다.`);
}

/* ---------- 소리 ---------- */
let tts=null;self.claude?.use?.('tts').then(t=>tts=t).catch(()=>{});
const SY=self.speechSynthesis;let voices=[];
const loadV=()=>{voices=(SY?.getVoices()||[]).filter(v=>/^ja/i.test(v.lang))};loadV();SY?.addEventListener?.('voiceschanged',loadV);
// 내장 음성: 묶음 mp3에서 해당 단어 구간만 잘라 재생한다. 인자는 단어 키(w:…), 가나, 또는 문장
let AI=null,KI={},SI={},sayN=0;const packs=new Map(),au=new Audio();
const QUIET='data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';
document.addEventListener('click',()=>{au.src=QUIET;au.play().catch(()=>{})},{once:true,capture:true}); // iPhone은 첫 터치에서 소리를 열어 둬야 한다
const gex=t=>{const[i,n]=t.slice(2).split('|');return GK['g:'+i]?.ex[n]};
const where=t=>!AI?null:t.startsWith('x:')?(gex(t)&&AI.len.g5?['g5',gex(t).n]:null):t.startsWith('e:')?(WK[t.slice(2)]?.n<AI.en?['e'+(WK[t.slice(2)].n/AI.n|0),WK[t.slice(2)].n%AI.n]:null):t.startsWith('w:')?(WK[t]?['w'+(WK[t].n/AI.n|0),WK[t].n%AI.n]:null):KI[t]!=null?['kana',KI[t]]:SI[t]!=null?['sok',SI[t]]:null;
function pack1(n){
  if(!packs.has(n)){packs.set(n,fetch(`voice/${n}.mp3`).then(r=>{if(!r.ok)throw Error(n);return r.arrayBuffer()}).catch(e=>{packs.delete(n);throw e}));if(packs.size>10)packs.delete([...packs.keys()].find(k=>k!=='kana'&&k!==n))}
  return packs.get(n);
}
const warm=keys=>new Set(keys.slice(0,40).map(k=>where(k)?.[0]).filter(Boolean)).forEach(n=>pack1(n).catch(()=>{}));
const plain=t=>t.startsWith('x:')?bare(gex(t).j):t.startsWith('e:')?WK[t.slice(2)].e:t.startsWith('w:')&&WK[t]?((BYHEAD[WK[t].w]||[]).length>1?WK[t].r:WK[t].w):t;
let url='';
async function say(t){
  const me=++sayN,w=where(t);loadV();au.pause();SY?.cancel();
  if(w&&!(S.set.voice==='dev'&&voices.length)){
    try{const buf=await pack1(w[0]);if(me!==sayN)return;const L=AI.len[w[0]],o=L.slice(0,w[1]).reduce((a,b)=>a+b,0);
      URL.revokeObjectURL(url);url=URL.createObjectURL(new Blob([buf.slice(o,o+L[w[1]])],{type:'audio/mpeg'}));au.src=url;await au.play();return}
    catch(e){if(me!==sayN||e.name==='AbortError')return;if(e.name==='NotAllowedError'){toast('소리를 들으려면 스피커 버튼을 눌러 주세요.');return}}
  }
  const x=plain(t);
  if(voices.length){const u=new SpeechSynthesisUtterance(x);u.lang='ja-JP';u.voice=voices[0];u.rate=.85;SY.speak(u);return}
  if(tts){tts.speak(x,{language:'ja',rate:.85}).catch(e=>{if(e?.code==='rate_limited')toast('잠시 후 다시 눌러 주세요.')});return}
  toast(w?'음성을 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.':'예문 음성은 기기에 일본어 음성이 있어야 들을 수 있습니다.');
}
const auto=t=>{if(t&&S.set.auto!==0)say(t)};
let tt=0;function toast(m){$('#toast').textContent=m;clearTimeout(tt);tt=setTimeout(()=>$('#toast').textContent='',3200)}

/* ---------- 자료 ---------- */
let W=[],K=[],G=[],WK={},KK={},GK={},BYHEAD={};const ST={},stLoaded={};
const getJ=async f=>{const r=await fetch(f);if(!r.ok)throw Error(f);return r.json()};
const loadSt=n=>stLoaded[n]??=getJ(`data/strokes-${n}.json`).then(a=>a.forEach(([c,p])=>ST[c]=p)).catch(e=>{delete stLoaded[n];throw e});
const wkey=w=>'w:'+w.w+'|'+w.r,hasK=s=>/[一-龥々]/.test(s);
const wsay=wkey;
const lvW=l=>W.filter(w=>w.l===l);

/* ---------- 문법 표기 ---------- */
// 자료 표기: 漢字[かんじ]는 읽기, <…>는 그 문법이 쓰인 자리
const bare=t=>t.replace(/\[.+?\]|[<>]/g,'');
const rb=(t,blank)=>esc(blank?t.replace(/<.+?>/,'(　　)'):t.replace(/<(.+?)>/,'\u0001$1\u0002')).replace(/([一-龥々]+)\[([ぁ-ん]+)\]/g,S.set.furi===0?'$1':'<ruby>$1<rt>$2</rt></ruby>').replace('\u0001','<b>').replace('\u0002','</b>');
const jb=(t,c='',blank)=>`<span lang="ja" class="${c}">${rb(t,blank)}</span>`;
const koja=t=>esc(t).replace(/([一-龥々]+)\[([ぁ-ん]+)\]/g,S.set.furi===0?'$1':'<ruby>$1<rt>$2</rt></ruby>').replace(/\n/g,'<br>');
const gEx=(g,n=9)=>g.ex.slice(0,n).map((e,i)=>`<div class="ex gx"><div><p lang="ja">${rb(e.j)}</p><p class="mut">${esc(e.ko)}</p></div>${sayBtn(`x:${g.key.slice(2)}|${i}`)}</div>`).join('');
const gPage=(g,n)=>`<div class="stack gp"><div>${jb(g.t,'gt')}<p class="ko">${esc(g.m)}</p></div><p class="con">${koja(g.c)}</p><p>${koja(g.x)}</p><div>${gEx(g,n)}</div></div>`;
const gLearned=u=>u.p.filter(g=>S.items[g.key]?.[6]).length;

/* ---------- 획순 ---------- */
const GRID='<path class="g" d="M54.500 0V109M0 54.500H109"/>';
const sq=(p,anim,attr='')=>`<svg class="sq" viewBox="0 0 109 109" aria-hidden="true" ${attr}>${GRID}${(p||[]).map((d,i)=>`<path class="s ${anim?'a':''}" pathLength="1" ${anim?`style="animation-delay:${(anim===true?0:anim-1)+i*.55}s"`:''} d="${d}"/>`).join('')}</svg>`;
const chSvg=(c,anim)=>ST[c]?sq(ST[c],anim):`<svg class="sq" viewBox="0 0 109 109" aria-hidden="true">${GRID}<text x="54.500" y="88" text-anchor="middle" font-size="92" fill="currentColor" lang="ja">${esc(c)}</text></svg>`;
function sample(path,n=16){const L=path.getTotalLength();return Array.from({length:n},(_,i)=>{const q=path.getPointAtLength(L*i/(n-1));return[q.x,q.y]})}
function resample(p,n=16){const d=[0];for(let i=1;i<p.length;i++)d.push(d[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const L=d.at(-1);if(!L)return Array(n).fill(p[0]);const o=[];let j=0;for(let i=0;i<n;i++){const t=L*i/(n-1);while(j<p.length-2&&d[j+1]<t)j++;const f=(t-d[j])/((d[j+1]-d[j])||1);o.push([p[j][0]+(p[j+1][0]-p[j][0])*f,p[j][1]+(p[j+1][1]-p[j][1])*f])}return o}
const dist=(a,b)=>a.reduce((s,q,i)=>s+Math.hypot(q[0]-b[i][0],q[1]-b[i][1]),0)/a.length;
function pad(box,c,guide,done){ // 한 획씩 위치·방향·순서를 확인한다
  const P=ST[c];let n=0,miss=0,total=0,pts=null;
  box.innerHTML=`<svg class="sq pad" viewBox="0 0 109 109" role="img" aria-label="${esc(c)} 쓰기 칸">${GRID}<g class="gd"></g><g class="in"></g><path class="s lv0" d="" style="opacity:.55"/></svg><p class="msg mut" style="text-align:center;min-height:24px;margin-top:8px"></p>`;
  const svg=box.querySelector('svg'),gd=svg.querySelector('.gd'),ink=svg.querySelector('.in'),live=svg.querySelector('.lv0'),msg=box.querySelector('.msg');
  const draw=()=>{gd.innerHTML=(guide?P.map(d=>`<path class="s f" d="${d}"/>`).join(''):'')+(n<P.length&&(guide||miss>1)?`<path class="s h ${miss>1?'a':''}" pathLength="1" d="${P[n]}"/>`:'');ink.innerHTML=P.slice(0,n).map(d=>`<path class="s" d="${d}"/>`).join('')};
  const info=t=>msg.textContent=t||`${n+1}번째 획 · 모두 ${P.length}획`;draw();info();
  const at=e=>{const r=svg.getBoundingClientRect();return[(e.clientX-r.left)/r.width*109,(e.clientY-r.top)/r.height*109]};
  svg.onpointerdown=e=>{if(n>=P.length)return;e.preventDefault();try{svg.setPointerCapture(e.pointerId)}catch{}pts=[at(e)]};
  svg.onpointermove=e=>{if(!pts)return;pts.push(at(e));live.setAttribute('d','M'+pts.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L'))};
  svg.onpointercancel=()=>{pts=null;live.setAttribute('d','')};
  svg.onpointerup=()=>{if(!pts)return;const u=resample(pts);pts=null;live.setAttribute('d','');
    const el=document.createElementNS('http://www.w3.org/2000/svg','path');el.setAttribute('d',P[n]);const r=sample(el),a=dist(u,r),b=dist([...u].reverse(),r),e0=Math.hypot(u[0][0]-r[0][0],u[0][1]-r[0][1]),e1=Math.hypot(u[15][0]-r[15][0],u[15][1]-r[15][1]);
    if(a<17&&a<=b&&e0<27&&e1<29){n++;miss=0;draw();if(n===P.length){info(total?`완성했습니다. 다시 그은 획 ${total}번`:'완벽합니다.');done?.(total)}else info()}
    else{miss++;total++;draw();info(b<17&&b<a?'방향이 반대입니다. 반대쪽에서 시작해 보세요.':miss>1?'빨간 획을 따라 그어 보세요.':'위치나 모양이 조금 다릅니다. 다시 그어 보세요.')}};
}

/* ---------- 화면 ---------- */
let ses=null;const V={rep:S.set.rep||'loop',ks:'h',sel:[0,1],km:'read',wl:null,wd:0,hide:'',wq:'',only:'',kl:null,kq:'',tl:null};
const view=()=>{const h=location.hash.slice(1);return VIEWS[h]?h:'home'};
function render(){
  document.body.classList.toggle('q',!!ses);
  document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+view()?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  if(ses)return drawSes();VIEWS[view()]();
}
const chips=(name,list,cur)=>list.map(([v,t])=>`<button data-set="${name}" data-v="${v}" aria-pressed="${String(v)===String(cur)}">${t}</button>`).join('');
const LVS=[5,4,3,2,1].map(l=>[l,'N'+l]);
const dueKeys=()=>{const d=dayOf();return Object.keys(S.items).filter(k=>{const a=S.items[k];return a[6]&&a[1]<=d&&(WK[k]||KK[k]||GK[k])})};
const newLeft=()=>{const d=dayOf();let n=0;for(const k in S.items)if(k[0]==='w'&&S.items[k][6]===d)n++;return Math.max(0,S.set.goal-n)};
const streak=()=>{let d=dayOf(),n=0;if(!count(d))d--;while(count(d--))n++;return n};
const freshWords=(l,n)=>lvW(l).filter(w=>!S.items[wkey(w)]?.[6]).slice(0,n);
const VIEWS={
home(){
  const lv=S.set.lv,due=dueKeys().length,nl=Math.min(newLeft(),freshWords(lv,50).length),d=dayOf(),f=freshWords(lv,60).find(w=>[...w.w].length<4)||W[0],c=[...f.w];
  const need=c.some(hasK)?[...new Set(c.filter(x=>KK['k:'+x]).map(x=>'n'+KK['k:'+x].l))]:[];
  const miss=need.filter(n=>!stLoaded[n]);if(miss.length)Promise.all(miss.map(loadSt)).then(()=>{if(!ses&&view()==='home')render()}).catch(()=>{});
  let acc=1;const cells=c.map(x=>{const s=miss.length?chSvg(x):chSvg(x,acc);acc+=(ST[x]?.length||0)*.55;return s}).join('');
  main.innerHTML=`<section class="band hero"><div class="w"><div class="stack">
  <h1>${nl||due?`오늘은 ${[nl&&'새 단어 '+nl+'개',due&&'복습 '+due+'개'].filter(Boolean).join(', ')}`:'오늘 몫을 다 했습니다'}</h1>
  <p>${nl||due?'단어마다 잊어버릴 때쯤을 계산해 다시 보여 줍니다.':'더 하고 싶다면 단어 탭에서 원하는 만큼 이어서 외울 수 있습니다.'}</p>
  <div class="row">${nl||due?'<button class="go" data-do="today">학습 시작</button>':`<button class="go" data-do="more">10개 더 외우기</button>`}</div>
  <div class="row"><label>목표 급수 <select id="lv">${LVS.map(([v,t])=>`<option value="${v}" ${v===lv?'selected':''}>${t}</option>`).join('')}</select></label><label>하루 새 단어 <select id="goal">${[5,10,20,30,50].map(v=>`<option ${v===S.set.goal?'selected':''} value="${v}">${v}개</option>`).join('')}</select></label></div>
  <div class="row"><label>자동 읽기 <select id="auto"><option value="1">켜기</option><option value="0" ${S.set.auto===0?'selected':''}>끄기</option></select></label><label>카드 방향 <select id="dir">${[['mix','섞어서'],['jk','일본어 → 뜻'],['kj','뜻 → 일본어']].map(([v,t])=>`<option value="${v}" ${v===(S.set.dir||'mix')?'selected':''}>${t}</option>`).join('')}</select></label><label>음성 <select id="voice"><option value="in">내장 음성</option><option value="dev" ${S.set.voice==='dev'?'selected':''}>기기 음성</option></select></label></div></div>
  <button class="today" data-say="${esc(wsay(f))}" aria-label="${esc(f.w)} 발음 듣기"><span class="cells">${cells}</span><span class="cap"><span>${ja(f.r)}</span><b>${esc(f.k)}</b></span></button></div></section>
  <section class="band"><div class="w two"><div class="stack"><h2>급수별 진도</h2><div>${LVS.map(([l,t])=>{const a=lvW(l);let m=0,s=0;a.forEach(w=>{const i=S.items[wkey(w)];if(i?.[6])i[0]>=4?m++:s++});return`<button class="lv" data-golv="${l}"><b>${t}</b><span class="bar"><i style="width:${m/a.length*100}%"></i><i style="width:${s/a.length*100}%"></i></span><span>${(m+s).toLocaleString()} / ${a.length.toLocaleString()}</span></button>`}).join('')}</div><p class="mut">빨강은 2주 넘게 기억하는 단어, 노랑은 익히는 중인 단어입니다.</p></div>
  <div class="stack"><h2>${streak()?`${streak()}일째 이어서 공부 중`:'이번 주 학습'}</h2><div class="week">${Array.from({length:7},(_,i)=>{const x=d-6+i,n=count(x);return`<div class="${n?'hit':''}"><em>${n||''}</em>${'일월화수목금토'[(x+4)%7]}</div>`}).join('')}</div><p class="mut">동그라미 속 숫자는 그날 푼 문제 수입니다.</p>${(()=>{const c=Array(7).fill(0);for(const k in S.items){const a=S.items[k];if(a[6]&&(WK[k]||KK[k]||GK[k])){const i=Math.max(0,a[1]-d);if(i<7)c[i]++}}const m=Math.max(...c);return m?`<h2>앞으로 7일 복습</h2><div class="fc">${c.map((n,i)=>`<div><b>${n}</b><i style="height:${Math.round(n/m*64)+2}px"></i><span>${i?'일월화수목금토'[(d+i+4)%7]:'오늘'}</span></div>`).join('')}</div>`:''})()}
  <div class="row"><button data-go="kana">가나부터 익히기</button><button data-go="grammar">N5 문법 배우기</button><button data-do="weak">자주 틀린 단어</button><button data-do="stars">별표 단어</button><button data-do="backup">기록 백업·옮기기</button></div>
  ${self.KN?'<div id="off" class="stack" style="gap:8px"></div>':''}
  <p class="mut">${synced?'기록이 내 계정에 저장되어 다른 기기에서도 이어집니다.':'기록이 이 기기에 저장됩니다.'}</p></div></div></section>
  <footer class="band"><div class="w">단어·한자 자료: <a href="https://github.com/yomitomo/yomitomo-data">요미토모 한국어 사전 데이터</a> (CC BY-SA 4.0), JMdict/KANJIDIC2 © EDRDG, OpenJLPT, Tatoeba. 획순: <a href="https://kanjivg.tagaini.net">KanjiVG</a> © Ulrich Apel (CC BY-SA 3.0). 음성: <a href="https://voicevox.hiroshiba.jp/">VOICEVOX:四国めたん</a>. 섞고 형식을 바꾼 자료이며 같은 조건으로 쓸 수 있습니다. JLPT는 공식 단어 목록을 공개하지 않으므로 급수는 참고용입니다.</div></footer>`;
  self.KN?.draw();
  $('#dir').onchange=e=>setting({dir:e.target.value});$('#auto').onchange=e=>setting({auto:+e.target.value});$('#voice').onchange=e=>{setting({voice:e.target.value});loadV();if(e.target.value==='dev'&&!voices.length)toast('이 기기에 일본어 음성이 없어 내장 음성으로 읽습니다.');else say(wsay(f))};
  $('#lv').onchange=e=>{setting({lv:+e.target.value});render()};$('#goal').onchange=e=>{setting({goal:+e.target.value});render()};
},
kana(){
  const s=V.ks,all=KANA[s],bad=c=>{const a=S.items['a:'+c];return a&&a[3]&&a[0]<3},nb=all.filter(o=>bad(o.c)).length,pool=all.filter(o=>V.sel.includes(o.row)),ws=kanaWords();
  main.innerHTML=`<section class="band"><div class="w stack"><div class="row sp"><h1>가나</h1><div class="row">${chips('ks',[['h','히라가나'],['k','가타카나']],s)}</div></div>
  <div class="stack" style="background:var(--y);color:var(--yi);padding:16px;border-radius:6px"><b>연습할 행 고르기</b><div class="row">${GROUPS.map((g,i)=>{const r=Array.from({length:g[2]-g[1]},(_,j)=>g[1]+j),on=r.every(x=>V.sel.includes(x));return`<button style="${on?'':'background:transparent;color:inherit;'}border-color:var(--yi)" data-grp="${i}" aria-pressed="${on}">${g[0]} 전체</button>`}).join('')}</div>
  <div class="row" style="gap:6px">${ROWS.map((r,i)=>{const on=V.sel.includes(i);return`<button style="padding:6px 11px;border-color:var(--yi);${on?'background:var(--yi);color:var(--y)':'background:transparent;color:inherit'}" data-row="${i}" aria-pressed="${on}">${r[0]}</button>`}).join('')}</div>
  <button class="go" data-course="1" style="background:var(--yi);color:var(--y);border-color:var(--yi);min-height:60px;font-size:20px">기본 학습 시작</button></div>
  <div><h2>기본 학습</h2><p>고른 행을 1단계부터 5단계까지 이어서 풀고, 끝내기를 누를 때까지 다시 1단계부터 반복합니다. 단계를 누르면 그 단계부터 시작합니다.</p></div>
  <div class="stgs">${ORDER.map(n=>stageBtn(n,pool,ws)).join('')}</div>
  <div><h2>골라서 연습</h2><p>하고 싶은 것만 따로 할 수 있습니다.</p></div>
  <div class="row rep">${chips('rep',[['loop','계속 반복'],['once','한 바퀴']],V.rep)}</div>
  <div class="row">${[['read','읽기 퀴즈'],['find','글자 찾기'],['hear','듣고 고르기'],['type','직접 입력'],['word','단어 읽기'],['wmean','단어 뜻'],['write','따라 쓰기'],['memo','안 보고 쓰기']].map(([m,t])=>`<button data-kana="${m}">${t}</button>`).join('')}${nb?`<button data-kana="weak">틀린 글자 ${nb}개만 복습</button>`:''}</div>
  ${ws.length?`<div class="row"><button data-do="kwlist">이 행으로 만든 단어 ${ws.length}개 보기</button></div>`:''}
  ${GROUPS.map((g,gi)=>`<h2>${g[0]}</h2>${gi===3?`<p>작은 ${s==='h'?'っ':'ッ'}는 소리 없이 <b>한 박자 멈추라는 표시</b>입니다. 뒤 글자의 자음이 겹쳐 들립니다. 글자를 누르면 ${ja(s==='h'?'あか':'アカ')}와 ${ja(s==='h'?'あっか':'アッカ')}처럼 비교해서 들을 수 있습니다.</p>`:''}<div class="kt ${['','','y','z'][gi]}">${ROWS.slice(g[1],g[2]).map(r=>{const cs=[...r[1]];if(r[1]==='ん')cs.push(' ',' ',' ',' ');return cs.map(c=>{if(c===' ')return'<span></span>';const o=KM[s==='h'?c:kata(c)];return`<button class="${bad(o.c)?'bad':''}" data-char="${o.c}">${ja(o.c)}<small>${o.ro} · ${o.ko}</small></button>`}).join('')}).join('')}</div>`).join('')}
  <p class="mut">글자를 누르면 소리와 획순이 나옵니다. 한글 발음은 가장 가까운 소리로 적은 것입니다.</p></div></section>`;
},
words(){
  const l=V.wl??=S.set.lv,q=V.wq.trim(),all=lvW(l),N=20,days=Math.ceil(all.length/N);V.wd=Math.min(V.wd,days-1);
  let list,head;
  if(q){const ql=q.toLowerCase();const hit=W.filter(w=>w.w.includes(q)||w.r.includes(q)||w.k.toLowerCase().includes(ql)||kata(w.r).includes(q));const rank=w=>w.w===q||w.r===q?0:w.k.split(/[,;] ?/).includes(q)?1:w.w.startsWith(q)||w.r.startsWith(q)?2:3;hit.sort((a,b)=>rank(a)-rank(b));list=hit.slice(0,80);head=`검색 결과 ${hit.length}개${hit.length>80?' 중 80개':''}`}
  else if(V.only==='star'){const h=all.filter(w=>S.items[wkey(w)]?.[5]);list=h.slice(0,200);head=`N${l} 별표 ${h.length}개`}
  else if(V.only==='bad'){const h=all.filter(w=>S.items[wkey(w)]?.[3]>0).sort((a,b)=>S.items[wkey(b)][3]-S.items[wkey(a)][3]);list=h.slice(0,200);head=`N${l} 틀린 적 있는 단어 ${h.length}개`}
  else{list=all.slice(V.wd*N,V.wd*N+N);head=`${V.wd+1}일차 단어 ${list.length}개`}
  V.list=list.map(wkey);warm(V.list);
  const dn=i=>{const a=all.slice(i*N,i*N+N);return a.every(w=>S.items[wkey(w)]?.[6])};
  main.innerHTML=`<section class="band"><div class="w stack"><div class="row sp"><h1>단어</h1><div class="row">${chips('wl',LVS,l)}</div></div>
  <input type="search" id="wq" placeholder="일본어, 읽기, 뜻으로 전체 검색" aria-label="단어 검색" value="${esc(V.wq)}" autocomplete="off">
  ${q?'':`<div class="row">${chips('only',[['','일차별'],['star','별표'],['bad','틀린 단어']],V.only)}</div>${V.only?'':`<div class="row"><button data-step="-1" ${V.wd?'':'disabled'}>이전</button><select id="wd" aria-label="일차" style="flex:1;max-width:240px">${Array.from({length:days},(_,i)=>`<option value="${i}" ${i===V.wd?'selected':''}>${i+1}일차${dn(i)?' · 학습함':''}</option>`).join('')}</select><button data-step="1" ${V.wd<days-1?'':'disabled'}>다음</button></div>`}`}
  <div class="row sp"><h2>${head}</h2><div class="row">${chips('hide',[['','모두 보기'],['ko','뜻 가리기'],['ja','읽기 가리기']],V.hide)}</div></div>
  ${list.length?`<div class="row rep">${chips('rep',[['loop','계속 반복'],['once','한 바퀴']],V.rep)}<span class="mut">${V.rep==='loop'?'틀린 단어를 더 자주 섞어 끝낼 때까지 나옵니다.':'한 번씩 나오고, 틀린 단어는 두 번 맞힐 때까지 다시 나옵니다.'}</span></div><div class="row"><button class="go" data-do="cards">카드로 외우기</button><button data-do="qmean">뜻 퀴즈</button><button data-do="qread">읽기 퀴즈</button><button data-do="qja">일본어 고르기</button><button data-do="qhear">듣기 퀴즈</button></div>
  <ul class="words">${list.map(w=>{const k=wkey(w);return`<li><button data-word="${esc(k)}">${ja(w.w)}${w.w!==w.r?`<small class="${V.hide==='ja'?'veil':''}" lang="ja">${esc(w.r)}</small>`:''}</button><button data-word="${esc(k)}" class="${V.hide==='ko'?'veil':''}">${esc(w.k)}</button><span class="row" style="flex-wrap:nowrap;gap:0">${sayBtn(wsay(w))}${starBtn(k)}</span></li>`}).join('')}</ul>`:`<p class="mut">${q?'찾는 단어가 없습니다. 다른 표기나 뜻으로 검색해 보세요.':V.only==='star'?'별표를 누른 단어가 여기에 모입니다.':'카드나 퀴즈에서 틀린 단어가 여기에 모입니다.'}</p>`}</div></section>`;
  const i=$('#wq');i.oninput=e=>{if(e.isComposing)return;V.wq=i.value;clearTimeout(V.qt);V.qt=setTimeout(()=>{render();const n=$('#wq');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}},280)};i.addEventListener('compositionend',()=>i.oninput({}));
  const s=$('#wd');if(s)s.onchange=()=>{V.wd=+s.value;render()};
},
kanji(){
  const l=V.kl??=S.set.lv,all=K.filter(k=>k.l===l),q=V.kq.trim(),hit=q?K.filter(k=>k.c===q||k.h.includes(q)||k.on.includes(q)||k.kun.includes(q)).slice(0,120):all;
  const n=all.filter(k=>S.items['k:'+k.c]?.[6]).length;
  main.innerHTML=`<section class="band"><div class="w stack"><div class="row sp"><h1>한자</h1><div class="row">${chips('kl',LVS,l)}</div></div>
  <input type="search" id="kq" placeholder="한자, 훈음, 읽기로 검색 (예: 물 수, すい)" aria-label="한자 검색" value="${esc(V.kq)}" autocomplete="off">
  <div class="row rep">${chips('rep',[['loop','계속 반복'],['once','한 바퀴']],V.rep)}</div><div class="row"><button class="go" data-kj="cards">10자 외우기</button><button data-kj="quiz">훈음 퀴즈</button><button data-kj="write">안 보고 쓰기</button></div>
  <h2>${q?`검색 결과 ${hit.length}자`:`N${l} 한자 ${all.length}자 중 ${n}자 학습`}</h2><div class="kg">${hit.map(k=>`<button lang="ja" class="${S.items['k:'+k.c]?.[6]?'l':''}" data-kanji="${k.c}" aria-label="${k.c} ${esc(k.h)}">${k.c}</button>`).join('')}</div></div></section>`;
  const i=$('#kq');i.oninput=e=>{if(e.isComposing)return;V.kq=i.value;clearTimeout(V.qt);V.qt=setTimeout(()=>{render();const n=$('#kq');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}},280)};i.addEventListener('compositionend',()=>i.oninput({}));
},
grammar(){
  const all=G.flatMap(u=>u.p),n=all.filter(g=>S.items[g.key]?.[6]).length,due=dueKeys().filter(k=>GK[k]).length,cur=G.findIndex(u=>gLearned(u)<u.p.length);V.gu??=Math.max(0,cur);
  const q=(V.gq||'').trim(),hit=q?all.filter(g=>bare(g.t).includes(q)||g.m.includes(q)||g.key==='g:'+q):[];
  const li=g=>{const a=S.items[g.key];return`<li><button data-gram="${g.key}">${jb(g.t)}<span>${esc(g.m)}</span></button><em class="${a?.[6]?a[0]>=4?'d2':'d1':''}">${a?.[6]?a[0]>=4?'외움':'익히는 중':''}</em></li>`};
  main.innerHTML=`<section class="band"><div class="w stack"><div class="row sp"><h1>문법 N5</h1><button data-do="furi" aria-pressed="${S.set.furi!==0}">한자 읽기 표시</button></div>
  <p>단원마다 설명을 세 개씩 읽고 바로 빈칸 문제로 확인합니다. 맞힌 문법은 잊을 때쯤 "오늘" 복습에 나옵니다.</p>
  <span class="bar" role="img" aria-label="${all.length}개 중 ${n}개 학습"><i style="width:${n/all.length*100}%"></i></span>
  <div class="row"><button class="go" data-glearn="${cur<0?0:cur}">${cur<0?'처음부터 다시 보기':`${cur+1}단원 ${gLearned(G[cur])?'이어서':''} 배우기`}</button>${n?'<button data-do="gquiz">배운 문법 문제 풀기</button>':''}${due?`<button data-do="gdue">문법 복습 ${due}개</button>`:''}</div>
  <input type="search" id="gq" placeholder="문형이나 뜻으로 검색 (예: てから, 하고 싶)" aria-label="문법 검색" value="${esc(V.gq||'')}" autocomplete="off">
  ${q?`<h2>검색 결과 ${hit.length}개</h2>${hit.length?`<ul class="gl">${hit.map(li).join('')}</ul>`:'<p class="mut">찾는 문법이 없습니다. 〜를 빼고 일부만 입력해 보세요.</p>'}`
  :`<div class="gus">${G.map((u,i)=>{const d=gLearned(u),o=V.gu===i;return`<section class="gu"><button class="guh" data-gu="${i}" aria-expanded="${o}"><b>${i+1}</b><strong>${esc(u.t)}</strong><em>${d===u.p.length?'모두 학습':`${d} / ${u.p.length}`}</em></button>${o?`<ul class="gl">${u.p.map(li).join('')}</ul><div class="row"><button class="go" data-glearn="${i}">${d===u.p.length?'다시 배우기':'배우기'}</button><button data-gtest="${i}">이 단원 문제 풀기</button></div>`:''}</section>`}).join('')}</div>`}
  <p class="mut">JLPT는 공식 문법 목록을 공개하지 않으므로, N5에 자주 나오는 문법 ${all.length}개를 골라 정리했습니다.</p></div></section>`;
  const i=$('#gq');i.oninput=e=>{if(e.isComposing)return;V.gq=i.value;clearTimeout(V.qt);V.qt=setTimeout(()=>{render();const n=$('#gq');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}},280)};i.addEventListener('compositionend',()=>i.oninput({}));
},
test(){
  const l=V.tl??=S.set.lv,T=Object.entries(S.tests).sort((a,b)=>b[0]-a[0]).slice(0,10);
  main.innerHTML=`<section class="band"><div class="w stack"><h1>실전 연습</h1><p>JLPT 문자·어휘 영역과 비슷한 형식입니다. 20문제를 10분 안에 풀고, 끝나면 한꺼번에 채점합니다.</p>
  <div class="row">${chips('tl',LVS,l)}</div><div class="row"><button class="go" data-test="all">N${l} 모의 테스트 시작</button></div>
  <h2>유형별 10문제</h2><div class="row">${[['read','한자 읽기'],['write','표기'],['blank','문맥 빈칸'],['mean','뜻 고르기'],...(l===5?[['gram','문법 빈칸']]:[])].map(([m,t])=>`<button data-test="${m}">${t}</button>`).join('')}</div>
  <h2>최근 점수</h2>${T.length?`<ul class="words">${T.map(([t,x])=>{const d=new Date(+t);return`<li><span>${d.getMonth()+1}월 ${d.getDate()}일 ${pad2(d.getHours())}:${pad2(d.getMinutes())} · N${+x.lv}</span><span class="bar"><i style="width:${x.ok/x.n*100}%"></i></span><b>${+x.ok} / ${+x.n}</b></li>`}).join('')}</ul>`:'<p class="mut">아직 본 시험이 없습니다. 모의 테스트를 마치면 점수가 쌓입니다.</p>'}
  <p class="mut">문법 문제는 N5만 있고, 독해·청해 문제는 아직 없습니다.</p></div></section>`;
}};

/* ---------- 가나 4단계 ---------- */
const STAGE={1:['read','글자 보고 소리 맞추기','か → ka · 카'],2:['find','소리 보고 글자 맞추기','ka · 카 → か'],3:['type','글자 보고 직접 쓰기','か → 주관식 입력'],4:['word','고른 행으로 만든 단어','かさ → kasa, 우산'],5:['draw','소리 보고 손으로 쓰기','ka · 카 → か 획순까지']};
const ORDER=[1,2,3,5,4]; // 화면에 나오는 단계 순서. 숫자는 기록에 쓰는 번호라 바꾸지 않는다(4=단어, 5=손글씨)
const skey=(n,k)=>'s'+n+':'+k,passed=(n,k)=>S.items[skey(n,k)]?.[0]>=2; // 그 단계에서 두 번 연속 맞히면 익힌 것으로 센다
const TENSE={카:'까',키:'끼',쿠:'꾸',케:'께',코:'꼬',사:'싸',시:'씨',스:'쓰',세:'쎄',소:'쏘',타:'따',치:'찌',츠:'쯔',테:'떼',토:'또',파:'빠',피:'삐',푸:'뿌',페:'뻬',포:'뽀'};
const sokAlt=ko=>['앗','악','앋','압','았'].flatMap(a=>[a+ko[1],a+TENSE[ko[1]]]);
const KOALT={츠:['쯔','쓰'],스:['쓰'],응:['은','음','ㄴ','엔','ㅇ'],챠:['차'],츄:['추'],쵸:['초'],쟈:['자'],쥬:['주'],죠:['조'],즈:['쯔'],치:['찌']};
const canon=v=>v.toLowerCase().replace(/[\s'’\-]/g,'').replace(/sy/g,'sh').replace(/ty|cy/g,'ch').replace(/zy|jy|dy/g,'j').replace(/si/g,'shi').replace(/ti/g,'chi').replace(/tu/g,'tsu').replace(/(^|[^sc])hu/g,'$1fu').replace(/zi|di/g,'ji').replace(/du/g,'zu').replace(/wo/g,'o').replace(/tch/g,'cch');
const toks=t=>t.match(/[ぁ-んァ-ヴー][ゃゅょャュョ]?/g)||[];
function romaji(t,long,n){let o='',dbl=false;for(const k of toks(t)){if('っッ'.includes(k)){dbl=true;continue}if(k==='ー'){o+=long?o.at(-1):'';continue}let x='んン'.includes(k)?n:KM[k].ro;if(dbl){x=x[0]+x;dbl=false}o+=x}return o}
const face=w=>V.ks==='h'?w.r:w.w;
function kanaWords(){ // 고른 행의 글자로만 이루어진 단어. っ은 촉음 행을 고른 때만, ー는 항상 허용. 촉음 행만 골랐으면 っ이 든 단어를 모두 쓴다
  const s=V.ks,ok=new Set(KANA[s].filter(o=>V.sel.includes(o.row)).map(o=>o.c));const tsu=s==='h'?'っ':'ッ',so=V.sel.filter(i=>i>=SOK);if(so.length)ok.add(tsu);const only=so.length&&so.length===V.sel.length,af=only?[...ok].filter(c=>c.length===3).map(c=>c.slice(1)):0;if(s==='k')ok.add('ー');
  const seen=new Set();return W.filter(w=>{if(s==='h'?/[ァ-ヶ]/.test(w.w):!/^[ァ-ヶー]+$/.test(w.w))return false;const t=face(w);if(seen.has(t)||t.length<2||toks(t).join('')!==t||!(only?af.some(x=>t.includes(x)):toks(t).every(x=>ok.has(x))))return false;seen.add(t);return true});
}
const stageMark=(n,id,ok)=>put(skey(n,id),a=>{if(ok){a[0]=Math.min(7,a[0]+1);a[2]++}else{a[0]=0;a[3]++}});
function stageBtn(n,pool,ws){const l=n===4?ws.map(wkey):pool.map(o=>o.c),d=l.filter(k=>passed(n,k)).length;
  return`<button class="stg" data-course="${ORDER.indexOf(n)+1}" ${l.length?'':'disabled'}><b>${ORDER.indexOf(n)+1}단계</b><span><strong>${STAGE[n][1]}</strong><small lang="ja">${STAGE[n][2]}</small><span class="bar"><i style="width:${l.length?d/l.length*100:0}%"></i></span></span><em>${l.length&&d===l.length?'모두 익힘':`${d} / ${l.length}`}</em></button>`}

/* ---------- 문제 만들기 ---------- */
const pick=(pool,n,ok)=>{const o=[],s=new Set();for(let t=0;t<800&&o.length<n;t++){const x=pool[Math.random()*pool.length|0];if(!s.has(x)&&ok(x,o)){s.add(x);o.push(x)}}return o};
const mk=(key,ask,q,opts,ans,x={})=>{const o=shuf([ans,...opts]);return{key,ask,q,opts:o,a:o.indexOf(ans),...x}};
const first=s=>s.split(/[,;(] ?/)[0].trim();
const kind=w=>(w.k.split(/[,;(]/)[0].trim().endsWith('다')?'v'+w.w.at(-1):'n')+(/^[ァ-ヶー]+$/.test(w.w)?'k':'');
function variants(r){const D={か:'が',き:'ぎ',く:'ぐ',け:'げ',こ:'ご',さ:'ざ',し:'じ',す:'ず',せ:'ぜ',そ:'ぞ',た:'だ',て:'で',と:'ど',は:'ば',ひ:'び',ふ:'ぶ',へ:'べ',ほ:'ぼ'},U=Object.fromEntries(Object.entries(D).map(([a,b])=>[b,a])),o=new Set(),O='おこそとのほもよろごぞどぼょうくすつぬむゆるぐずぶゅ';
  [...r].forEach((c,i)=>{const a=r.slice(0,i),b=r.slice(i+1);if(D[c])o.add(a+D[c]+b);if(U[c])o.add(a+U[c]+b);if(c==='う'&&i&&O.includes(r[i-1]))o.add(a+b);if(c==='っ')o.add(a+b);if('ょゅ'.includes(c)&&b[0]!=='う')o.add(a+c+'う'+b);if(c==='ょ')o.add(a+'ゅ'+b);if(c==='ゅ')o.add(a+'ょ'+b)});o.delete(r);return[...o]}
const Q={
gram(g,i=Math.random()*g.ex.length|0){const e=g.ex[i],a=e.j.match(/<(.+?)>/)[1];return mk(g.key,'(　)에 들어갈 말을 고르세요','',e.d,a,{oja:1,g:i,long:1,sub:e.ko})},
mean(w){const pool=W.filter(x=>x.l===w.l),f=w.k;return mk(wkey(w),'뜻을 고르세요',w.w,pick(pool.filter(x=>kind(x)[0]===kind(w)[0]),3,(x,o)=>x!==w&&first(x.k)!==first(f)&&!o.some(y=>first(y.k)===first(x.k))).map(x=>x.k),f,{ja:1,sub:w.w!==w.r?w.r:''})},
hear(w){return{...Q.mean(w),ask:'듣고 뜻을 고르세요',q:'',sub:'',hear:wkey(w)}},
ja(w){const pool=W.filter(x=>x.l===w.l&&x.w!==w.w&&kind(x)[0]===kind(w)[0]&&first(x.k)!==first(w.k));return mk(wkey(w),'알맞은 일본어를 고르세요',w.k,pick(pool,3,(x,o)=>!o.some(y=>y.w===x.w)).map(x=>x.w),w.w,{oja:1})},
read(w){if(!hasK(w.w))return null;const good=new Set(BYHEAD[w.w].map(x=>x.r)),v=shuf(variants(w.r)).filter(x=>!good.has(x)).slice(0,3),rest=W.filter(x=>x.l===w.l&&hasK(x.w)&&x.w.replace(/[一-龥々]/g,'漢')===w.w.replace(/[一-龥々]/g,'漢')&&Math.abs(x.r.length-w.r.length)<2&&x.r.at(-1)===(hasK(w.w.at(-1))?x.r.at(-1):w.r.at(-1)));
  const add=pick(rest.length>12?rest:W.filter(x=>x.l===w.l&&hasK(x.w)),3-v.length,(x,o)=>!good.has(x.r)&&!v.includes(x.r)&&!o.some(y=>y.r===x.r)).map(x=>x.r);return mk(wkey(w),'읽는 법을 고르세요',w.w,[...v,...add],w.r,{ja:1,oja:1})},
write(w){if(!hasK(w.w))return null;const ks=[...w.w].filter(hasK),pool=W.filter(x=>x.w!==w.w&&x.r!==w.r&&hasK(x.w)&&x.w.length===w.w.length&&(hasK(w.w.at(-1))?hasK(x.w.at(-1)):x.w.at(-1)===w.w.at(-1))),near=shuf(pool.filter(x=>[...x.w].some(c=>ks.includes(c)))).filter((x,i,a)=>a.findIndex(y=>y.w===x.w)===i).slice(0,3),add=pick(pool.length>8?pool:W.filter(x=>hasK(x.w)&&x.r!==w.r),3-near.length,(x,o)=>!near.some(y=>y.w===x.w)&&!o.some(y=>y.w===x.w));return mk(wkey(w),'알맞은 표기를 고르세요',w.r,[...near,...add].map(x=>x.w),w.w,{ja:1,oja:1,sub:w.k})},
blank(w){const i=w.e?w.e.indexOf(w.w):-1;if(i<0||[...w.w].length<2)return null;const pre=w.e[i-1]||'',po=w.e[i+w.w.length]||'';if(hasK(w.w[0])&&hasK(pre)||hasK(w.w.at(-1))&&hasK(po)||/^[ァ-ヶー]/.test(w.w)&&/[ァ-ヶー]/.test(pre+po)||/^[ぁ-ん]+$/.test(w.w)&&w.w.length<3)return null;
  const pool=W.filter(x=>x.l===w.l&&x.w!==w.w&&kind(x)===kind(w)&&first(x.k)!==first(w.k));if(pool.length<6)return null;return mk(wkey(w),'(　)에 들어갈 말을 고르세요',w.e.slice(0,i)+'(　　)'+w.e.slice(i+w.w.length),pick(pool,3,(x,o)=>!o.some(y=>y.w===x.w)).map(x=>x.w),w.w,{ja:1,oja:1,long:1,sub:w.x})},
word(w){const t=face(w);return{key:wkey(w),ask:'이 단어를 로마자로 쓰세요',q:t,ja:1,type:1,acc:[...new Set([1,0].flatMap(l=>['n','nn'].map(n=>canon(romaji(t,l,n)))))],hint:'예: kasa',show:romaji(t,1,'n'),stg:4}},
wmean(w){return{...Q.mean(w),q:face(w),sub:'',stg:4}},
kj(k){return mk('k:'+k.c,'훈음을 고르세요',k.c,pick(K.filter(x=>x.l===k.l),3,(x,o)=>x.h!==k.h&&!o.some(y=>y.h===x.h)).map(x=>x.h),k.h,{ja:1,huge:1})},
kana(o,m,pool){const key='a:'+o.c,so=o.row>=SOK,sm=KANA[o.s].filter(x=>x.ro!==o.ro&&x.row>=SOK===so),look=sm.filter(x=>LOOK.some(g=>g.includes(o.c)&&g.includes(x.c))),big=o.s==='h'?'つ':'ツ',one=KM[o.c[2]],cand=[...(so?[{c:o.c[0]+o.c[2],ro:'a'+one.ro,ko:'아'+one.ko},{c:o.c[0]+big+o.c[2],ro:'atsu'+one.ro,ko:'아츠'+one.ko}]:shuf(look).slice(0,2)),...shuf(pool.filter(x=>x.ro!==o.ro&&x.row>=SOK===so)),...shuf(sm)].filter((x,i,a)=>a.findIndex(y=>y.ro===x.ro)===i).slice(0,3);
  const lab=x=>`${x.ro} · ${x.ko}`;
  if(m==='draw')return{key,ask:'들리는 글자를 손으로 쓰세요',q:lab(o),draw:[...o.c]};
  if(m==='type')return{key,ask:'어떻게 읽는지 쓰세요',q:o.c,ja:1,huge:!so,type:1,acc:[o.ro,...(ALT[o.ro]||[]),o.ko,...(KOALT[o.ko]||[]),...(o.row>=SOK?sokAlt(o.ko):[])],hint:o.row>=SOK?'예: akka 또는 앗카':'예: ka 또는 카',show:lab(o)};
  if(m==='read')return mk(key,'어떻게 읽을까요?',o.c,cand.map(lab),lab(o),{ja:1,huge:!so});
  return mk(key,m==='hear'?'들리는 글자를 고르세요':'알맞은 글자를 고르세요',m==='hear'?'':lab(o),cand.map(x=>x.c),o.c,{oja:1,hear:m==='hear'?kata(o.c):undefined})}
};
/* ---------- 학습 진행 ---------- */
const keep=()=>{try{self.claude?.hot?.snapshot?.(()=>({ses,V:{...V,qt:0}}))}catch{}};
function start(o){if(!o.list.length){toast('지금은 나올 문제가 없습니다.');return}ses={i:0,ok:0,n:0,bad:[],open:false,pick:null,st:{},...o};keep();if(dlg.open)dlg.close();render();scrollTo(0,0);warm((ses.pool||ses.list).map(keyOf).map(k=>GK[k]?`x:${k.slice(2)}|0`:k));hear()}
const keyOf=x=>typeof x==='string'?x:x.key;
const errRate=k=>{const a=S.items[k];return a?a[3]/((a[2]+a[3])||1):0};
const again=x=>{if(typeof x==='string')return x;const q={...x,p:undefined};if(q.opts){const v=q.opts[q.a];q.opts=shuf(q.opts);q.a=q.opts.indexOf(v)}return q};
// 계속 반복: 이번에 틀린 것 > 평소 자주 틀린 것 > 아직 안 나온 것 > 맞힌 것 순으로 자주 뽑는다
function draw1(pool,st,recent){
  const c=pool.filter(x=>!recent.includes(keyOf(x))),l=c.length?c:pool;
  const wt=l.map(x=>{const k=keyOf(x),t=st[k];return(t?1/(1+t.run):1.5)+(t?4*t.miss:0)+3*errRate(k)});
  let v=Math.random()*wt.reduce((a,b)=>a+b,0);for(let i=0;i<l.length;i++)if((v-=wt[i])<0)return again(l[i]);return again(l.at(-1));
}
const rec=()=>ses.list.slice(-Math.min(3,ses.pool.length-1)||ses.list.length).map(keyOf);
// 답한 뒤 다음에 언제 다시 나올지 정한다. 틀리면 4문제 뒤, 맞히면 8문제 뒤 한 번 더
function requeue(x,ok){
  if(ses.exam)return;const k=keyOf(x),t=ses.st[k]??={run:0,miss:0,need:0};
  if(ok){t.run++;t.miss=Math.max(0,t.miss-1);if(t.need)t.need--}else{t.run=0;t.miss=Math.min(3,t.miss+2);t.f=(t.f||0)+1;t.need=ses.course&&t.f>2?0:2} // 기본 학습은 세 번 틀리면 넘기고 다음 회차에 더 낸다
  if(ses.pool)ses.list.push(draw1(ses.pool,ses.st,rec()));
  else if(t.need){
    const seen=shuf(ses.list.slice(0,ses.i).filter(y=>!y.study&&keyOf(y)!==k&&!ses.list.slice(ses.i+1).some(z=>keyOf(z)===keyOf(y))).filter((y,i,l)=>l.findIndex(z=>keyOf(z)===keyOf(y))===i));
    while(ses.list.length-ses.i-1<2&&seen.length)ses.list.push(again(seen.pop())); // 끝에서 연달아 나오지 않게 사이를 띄운다
    ses.list.splice(Math.min(ses.list.length,ses.i+(ok?8:4)),0,again(x));}
}
function begin(t,list,title,x){list=list.filter(Boolean);start(x.loop&&list.length>1?{t,title,pool:list,list:[draw1(list,{},[])],...x}:{t,title,list,...x})}
const cards=(keys,title,x={})=>begin('card',keys,title,x);
const quiz=(qs,title,x={})=>begin('quiz',qs,title,x);
const LOOP=()=>({loop:V.rep==='loop'});
const hear=()=>{const q=ses?.t==='quiz'&&ses.list[ses.i];if(q?.hear)say(q.hear);else if(q?.stg===2||q?.draw)auto(kata(q.key.slice(2)))};
function bar(){if(ses.course)return`<div class="row" style="flex-wrap:nowrap"><button class="ic" data-do="quit" aria-label="그만하기">${ICON.x}</button><span class="steps" aria-label="${ses.round}회차 ${ses.course}단계">${ORDER.map((_,i)=>i+1).map(n=>`<i class="${n===ses.course?'cur':n<ses.course?'did':''}"><b style="width:${n<ses.course?100:n===ses.course?ses.i/ses.list.length*100:0}%"></b></i>`).join('')}</span><button class="ic" data-do="auto" aria-pressed="${S.set.auto!==0}" aria-label="자동으로 읽어 주기" style="background:none;color:inherit;${S.set.auto===0?'opacity:.35':''}">${ICON.say}</button><button data-do="fin">끝내기</button></div><p class="mut" style="text-align:center">${ses.round}회차 · ${ses.course}단계 ${STAGE[ORDER[ses.course-1]][1]} · ${Math.min(ses.i+1,ses.list.length)} / ${ses.list.length}</p>`;
  return`<div class="row" style="flex-wrap:nowrap"><button class="ic" data-do="quit" aria-label="그만하기">${ICON.x}</button>${ses.pool?`<span style="flex:1">계속 반복${ses.n?` · 정답률 ${Math.round(ses.ok/ses.n*100)}%`:''}</span>`:`<span class="prog"><i style="width:${ses.i/ses.list.length*100}%"></i></span>`}<span class="mut" style="white-space:nowrap">${ses.end?'<b id="clk"></b> · ':''}${ses.pool?`${ses.n}문제`:`${Math.min(ses.i+1,ses.list.length)} / ${ses.list.length}`}</span>${ses.t!=='write'&&!ses.exam?`<button class="ic" data-do="auto" aria-pressed="${S.set.auto!==0}" aria-label="자동으로 읽어 주기" style="background:none;color:inherit;${S.set.auto===0?'opacity:.35':''}">${ICON.say}</button>`:''}${ses.pool?'<button data-do="fin">끝내기</button>':''}</div>`}
const exHtml=w=>{if(!w.e)return'';const i=w.e.indexOf(w.w);return`<div class="ex"><p lang="ja">${i<0?esc(w.e):esc(w.e.slice(0,i))+'<b>'+esc(w.w)+'</b>'+esc(w.e.slice(i+w.w.length))}</p><p class="mut">${esc(w.x)}</p></div>`};
const kRead=s=>s?esc(s).replace(/ \/ /g,'<br>'):'없음';
// 뜻 → 일본어로 물을 차례인지. 처음 보는 단어와 방금 틀린 단어는 일본어부터 보여 준다
const reversed=k=>{const a=S.items[k],m=S.set.dir||'mix';return !!WK[k]&&!!a?.[6]&&a[0]>0&&(m==='kj'||m==='mix'&&a[0]>1&&(a[2]+a[3])%2===0)};
function drawSes(){
  if(ses.i>=ses.list.length)return result();
  const it=ses.list[ses.i];let h='';
  if(ses.t==='card'){
    const w=WK[it],k=KK[it],g=GK[it],o=ses.open,rv=!o&&reversed(it);
    h=`<div class="face ${g&&o?'gf':''}" data-do="flip" role="button" tabindex="0" aria-label="${o?'카드':'눌러서 답 보기'}">${g?o?gPage(g,2):`${jb(g.t,'gt')}<p class="mut">뜻과 쓰는 법을 떠올린 뒤 눌러서 확인하세요</p>`:rv?`<p class="ko" style="font-size:26px">${esc(w.k)}</p><p class="mut">일본어로 뭐였는지 떠올려 보세요 (${[...w.w].length}글자)</p>`:w?`${ja(w.w,'big')}${o?`${w.w!==w.r?ja(w.r,'rd'):''}<p class="ko">${esc(w.k)}</p>${exHtml(w)}${w.e?`<button data-say="${esc('e:'+it)}">예문 듣기</button>`:''}`:'<p class="mut">뜻을 떠올린 뒤 눌러서 확인하세요</p>'}`:`${ja(k.c,'huge')}${o?`<p class="ko">${esc(k.h)}</p><dl style="text-align:left;width:100%"><dt>음독</dt><dd>${kRead(k.on)}</dd><dt>훈독</dt><dd>${kRead(k.kun)}</dd></dl>`:'<p class="mut">훈음과 읽기를 떠올린 뒤 눌러서 확인하세요</p>'}`}</div>
    <div class="row sp"><button data-do="undo" ${ses.prev?'':'disabled'}>이전 카드</button><span>${w&&!rv?sayBtn(wsay(w)):''}${g?'':starBtn(it)}</span></div>
    ${o?`<div class="four">${plan(S.items[it],dayOf()).map((n,i)=>`<button data-g="${i+1}" class="${['ng','','ok','ok'][i]}">${['다시','어려움','좋음','쉬움'][i]}<small>${ivText(n)}</small></button>`).join('')}</div><p class="mut" style="text-align:center">기억이 안 났으면 다시, 잘 떠올랐으면 좋음을 누르세요.</p>`:`<button class="go" data-do="flip" style="min-height:60px">${rv?'답 보기':'뜻 보기'}</button>`}`;
  }else if(ses.t==='quiz'){
    const q=it,p=ses.pick,done=p!==null&&!ses.exam,w=WK[q.key];
    if(q.study)h=`<p class="mut" style="text-align:center;font-size:16px">새 문법</p><div class="face gf" style="cursor:default">${gPage(GK[q.key])}</div><button class="go" data-do="next" style="min-height:56px">다음</button>`;
    else if(q.draw)h=`<div class="row" style="justify-content:center"><span class="ko">${esc(q.q)}</span>${sayBtn(kata(q.key.slice(2)))}</div>${done?`<div class="drawn">${q.draw.map(c=>chSvg(c)).join('')}</div><p class="ko ${ses.last?'':'red'}" style="text-align:center">${ses.last?'정답입니다':'이 글자를 한 번 더 연습합니다'}</p><button class="go" data-do="next" style="min-height:56px">다음</button>`:'<div id="pd"></div><div class="row" style="justify-content:center"><button data-do="hint">모르겠어요, 보여 주세요</button></div>'}`;
    else h=`<p class="mut" style="text-align:center;font-size:16px">${q.ask}</p><div class="face" style="cursor:default;min-height:190px">${q.hear?`<button data-say="${esc(q.hear)}" class="go" style="font-size:20px;min-height:64px">다시 듣기</button>`:`<span ${q.ja||q.g!=null?'lang="ja"':''} class="${q.huge?'huge':q.long?'rd':q.ja?'big':'ko'}" ${q.long?'style="color:inherit;line-height:1.6"':''}>${q.g!=null?rb(GK[q.key].ex[q.g].j,!done):esc(q.q)}</span>`}${q.sub&&(!ses.exam||q.long||done)?`<span class="mut" ${/[ぁ-ん]/.test(q.sub)?'lang="ja"':''}>${q.ask.startsWith('뜻')&&!done?'':esc(q.sub)}</span>`:''}</div>
    ${q.type?`<form id="tf" class="row"><input type="text" id="ti" aria-label="읽는 법" placeholder="${q.hint}" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" style="flex:1" ${done?'disabled':''} value="${done?esc(p):''}"><button class="go" ${done?'disabled':''}>확인</button></form>${done?`<p class="ko ${ses.last?'':'red'}" style="text-align:center">${ses.last?'정답입니다':'정답은 '+q.show}</p>`:''}`
    :`<div class="opts ${q.g!=null?'og':''}">${q.opts.map((o,i)=>`<button data-o="${i}" ${q.oja?'lang="ja"':''} ${done?'disabled':''} class="${done?(i===q.a?'ok':i===p?'ng':''):''}">${q.g!=null?rb(o):esc(o)}</button>`).join('')}</div>`}
    ${done?`${w&&(!ses.last||q.hear||q.stg)?`<div style="text-align:center">${ja(w.w)} ${ja(w.r)} · ${esc(w.k)}</div>`:''}${q.g!=null?`<div class="ans"><div>${jb(GK[q.key].t)}<br>${esc(GK[q.key].m)}</div>${ses.last?'':`<p class="mut">${koja(GK[q.key].c)}</p><button data-gram="${q.key}">설명 보기</button>`}</div>`:''}<button class="go" data-do="next" style="min-height:56px">다음</button>`:''}`;
  }else h=`<div class="row" style="justify-content:center"><span class="ko">${esc(it.lab)}</span>${it.say?sayBtn(it.say):''}</div><div id="pd"></div><div class="row" style="justify-content:center"><button data-do="rew">다시 쓰기</button><button class="go" data-do="nextw">다음 글자</button></div>`;
  main.innerHTML=`<section class="ses"><div>${bar()}</div><div class="card">${h}</div></section>`;
  if(ses.t==='write')pad($('#pd'),it.c,ses.guide,m=>{if(it.done)return;it.done=1;ses.n++;const ok=m<=Math.max(1,ses.guide?2:ST[it.c].length/4);if(ok)ses.ok++;else ses.bad.push(it.key);mark(it.key,ok);if(it.key[0]==='a'&&!ses.guide)stageMark(5,it.c,ok)});
  if(ses.t==='quiz'&&ses.pick===null&&ses.list[ses.i].draw)drawPad(ses.list[ses.i]);
  const f=$('#tf');if(f){f.onsubmit=e=>{e.preventDefault();const v=$('#ti').value.trim().toLowerCase();if(v)answer(v)};if(ses.pick===null)$('#ti').focus()}
  clock();
}
function drawPad(q,guide=false){ // 안 보고 쓰기. 요음은 두 글자를 차례로 쓴다. 본보기를 보면 오답으로 센다
  let i=0,miss=0;const limit=Math.max(1,q.draw.reduce((a,c)=>a+ST[c].length,0)/4);
  const step=()=>pad($('#pd'),q.draw[i],guide,m=>{miss+=m;const s=ses,n=s.i;setTimeout(()=>{if(ses!==s||s.i!==n||s.pick!==null)return;if(++i<q.draw.length)step();else answer(!guide&&miss<=limit)},i<q.draw.length-1?350:150)});step();
}
function mark(k,ok){if(k[0]==='a'){put(k,a=>{a[6]||=dayOf();if(ok){a[0]=Math.min(7,a[0]+1);a[2]++}else{a[0]=0;a[3]++}});bump()}
  else if(ok){const a=S.items[k];if(a?.[6]?a[1]<=dayOf():k[0]==='g')grade(k,3);else{put(k,a=>a[2]++);bump()}}else grade(k,1)}
function answer(v){
  const q=ses.list[ses.i];if(!q||q.study||ses.pick!==null)return;const ok=q.draw?v===true:q.type?q.acc.includes(v)||q.acc.includes(canon(v)):v===q.a;ses.pick=v;ses.last=ok;ses.n++;if(ok)ses.ok++;else ses.bad.push(q.key);
  if(ses.exam){q.p=v;ses.pick=null;ses.i++;render();return}
  if(q.stg!==4)mark(q.key,ok);else bump(); // 단어 읽기 연습은 단어 복습 일정에 영향을 주지 않는다
  if(q.stg)stageMark(q.stg,q.stg===4?q.key:q.key.slice(2),ok);
  requeue(q,ok);render();if(!q.hear&&q.stg!==2&&!q.draw)auto(q.key[0]==='a'?kata(q.key.slice(2)):q.key[0]==='w'?q.key:q.g!=null?`x:${q.key.slice(2)}|${q.g}`:'');
  if(ok){const s=ses,i=s.i;setTimeout(()=>{if(ses===s&&s.i===i)next()},q.stg===4?2000:q.g!=null?2600:q.hear?1400:S.set.auto!==0&&q.key[0]!=='k'?1200:750)}
}
function next(){ses.i++;ses.pick=null;if(ses.course&&ses.i>=ses.list.length)courseNext();render();hear()}
function rate(g){const k=ses.list[ses.i];ses.prev={k,it:S.items[k]?[...S.items[k]]:null,ok:ses.ok,n:ses.n,s:JSON.stringify([ses.list,ses.bad,ses.st])};grade(k,g);ses.n++;if(g>1)ses.ok++;else ses.bad.push(k);if(g!==2||ses.pool)requeue(k,g>1);ses.i++;ses.open=false;render()}
function undo(){const p=ses.prev;if(!p)return;ses.i--;[ses.list,ses.bad,ses.st]=JSON.parse(p.s);ses.ok=p.ok;ses.n=p.n;S.items[p.k]=p.it||[0,0,0,0,0,0,0];S.items[p.k][4]=Date.now();save(bucket(p.k));ses.prev=null;ses.open=true;render()}
function result(){
  if(ses.exam&&!ses.saved){ses.saved=1;ses.list.forEach(q=>{if(q.p!=null)mark(q.key,q.p===q.a)});S.tests[Date.now()]={lv:ses.lv,ok:ses.ok,n:ses.list.length};save('meta')}
  const n=ses.exam?ses.list.length:ses.n,bad=[...new Set(ses.bad)],lab=k=>GK[k]?jb(GK[k].t):WK[k]?`${ja(WK[k].w)}`:ja(k.slice(2));
  main.innerHTML=`<section class="ses"><div></div><div class="card"><div class="ring"><span>${ses.ok}</span><small>${n}${ses.t==='write'?'자':ses.t==='card'?'장':'문제'} 중</small></div>
  <h1 style="text-align:center;font-size:30px">${ses.title} 끝</h1>
  <div class="row" style="justify-content:center">${bad.length?'<button class="go" data-do="redo">틀린 것만 다시</button>':''}<button class="${bad.length?'':'go'}" data-do="quit">마치기</button></div>
  ${ses.exam?`<ul class="words">${ses.list.map(q=>{const w=WK[q.key],ok=q.p===q.a;return`<li><button data-word="${esc(q.key)}">${ja(w.w)}<small lang="ja">${esc(w.r)}</small></button><span>${esc(w.k)}${ok?'':`<br><span class="mut">${q.p==null?'풀지 않음':'고른 답: '+esc(q.opts[q.p])}</span>`}</span><b class="${ok?'':'red'}">${ok?'정답':'오답'}</b></li>`}).join('')}</ul>`
  :bad.length?`<ul class="words">${bad.slice(0,60).map(k=>{const w=WK[k],c=KK[k],a=KM[k.slice(2)];return`<li><span>${lab(k)}${w&&w.w!==w.r?`<small>${esc(w.r)}</small>`:''}</span><span>${esc(GK[k]?GK[k].m:w?w.k:c?c.h:a?a.ro+' · '+a.ko:'')}</span>${GK[k]?`<button data-gram="${k}">설명</button>`:sayBtn(w?wsay(w):k.slice(2))}</li>`}).join('')}</ul>`:''}</div></section>`;
}
let ck=0;function clock(){clearInterval(ck);if(!ses?.end)return;const f=()=>{const e=$('#clk');if(!ses?.end||!e)return clearInterval(ck);const s=Math.max(0,Math.ceil((ses.end-Date.now())/1e3));e.textContent=(s/60|0)+':'+pad2(s%60);if(!s){clearInterval(ck);ses.i=ses.list.length;toast('시간이 다 되었습니다.');render()}};ck=setInterval(f,500);f()}
async function writeSes(items,guide,title){try{await Promise.all([...new Set(items.map(x=>x.f))].map(loadSt))}catch{return toast('획순 자료를 불러오지 못했습니다. 다시 시도해 주세요.')}start({t:'write',title,guide,list:items})}
const kanaW=o=>({key:'a:'+o.c,c:o.c,f:'kana',lab:`${o.ro} · ${o.ko}`,say:kata(o.c)}),kjW=k=>({key:'k:'+k.c,c:k.c,f:'n'+k.l,lab:k.h});
function kanaGo(m){
  const weak=m==='weak',all=KANA[V.ks],pool=weak?all.filter(o=>{const a=S.items['a:'+o.c];return a&&a[3]&&a[0]<3}):all.filter(o=>V.sel.includes(o.row));
  if(!pool.length)return toast('연습할 행을 하나 이상 골라 주세요.');if(weak)m='read';
  if(m==='write'||m==='memo'){const p=pool.filter(o=>o.c.length===1);if(!p.length)return toast('쓰기는 기본과 탁음 행에서 할 수 있습니다.');return writeSes(shuf(p).map(kanaW),m==='write',m==='write'?'따라 쓰기':'안 보고 쓰기')}
  const n={read:1,find:2,type:3}[m];
  if(m==='word'||m==='wmean'){const all=kanaWords();if(!all.length)return toast('고른 행으로 만들 수 있는 단어가 없습니다. 행을 더 골라 주세요.');return quiz(shuf(all.slice(0,200)).slice(0,30).map(Q[m]),m==='word'?'단어 읽기':'단어 뜻',LOOP())}
  quiz(shuf(pool).map(o=>({...Q.kana(o,m,pool),stg:weak?undefined:n})),{read:'읽기 퀴즈',find:'글자 찾기',hear:'듣기 퀴즈',type:'직접 입력'}[m],LOOP())}
// 기본 학습: 1→5단계를 이어서 돌고 다시 1단계로. 지난 회차에 틀린 글자는 한 번 더 나온다
function courseList(n,bad){
  const pool=KANA[V.ks].filter(o=>V.sel.includes(o.row));
  if(n!==4){const more=pool.filter(o=>bad.includes('a:'+o.c)),a=shuf(pool),b=shuf(more);return[...a,...b].map(o=>({...Q.kana(o,STAGE[n][0],pool),stg:n}))}
  const all=kanaWords(),miss=all.filter(w=>bad.includes(wkey(w))),left=all.filter(w=>!passed(4,wkey(w))&&!miss.includes(w));
  return shuf([...new Set([...miss.slice(0,5),...left.slice(0,10),...shuf(all)])].slice(0,10)).map(Q.word);
}
function courseGo(n){if(!KANA[V.ks].some(o=>V.sel.includes(o.row)))return toast('연습할 행을 하나 이상 골라 주세요.');quiz(courseList(ORDER[n-1],[]),'기본 학습',{course:n,round:1,rb:0})}
function courseNext(){
  let n=ses.course+1;if(ORDER[n-1]===4&&!kanaWords().length)n++;
  if(n>ORDER.length){n=1;ses.round++;ses.prevBad=ses.bad.slice(ses.rb);ses.rb=ses.bad.length}
  Object.assign(ses,{course:n,i:0,st:{},list:courseList(ORDER[n-1],ses.prevBad||[])});
}
function testGo(m){
  const l=V.tl,ws=shuf(lvW(l)),used=new Set(),take=(t,n)=>{const o=[];for(const w of ws){if(o.length>=n)break;if(used.has(w))continue;const q=Q[t](w);if(q){used.add(w);o.push(q)}}return o};
  if(m==='gram')return quiz(shuf(G.flatMap(u=>u.p)).slice(0,10).map(g=>Q.gram(g)),'문법 빈칸');
  if(m==='all')quiz([...take('read',6),...take('write',5),...take('blank',5),...take('mean',4)],`N${l} 모의 테스트`,{exam:1,lv:l,end:Date.now()+6e5});
  else quiz(take(m,10),{read:'한자 읽기',write:'표기',blank:'문맥 빈칸',mean:'뜻 고르기'}[m])}

/* ---------- 상세 창 ---------- */
const close='<button class="ic" data-do="close" aria-label="닫기">'+ICON.x+'</button>';
function show(h){dlg.innerHTML=h;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
async function charDlg(c,kj){
  const k=KK['k:'+c],o=KM[c],f=kj?'n'+k.l:'kana';try{await loadSt(f)}catch{toast('획순 자료를 불러오지 못했습니다.')}
  const ws=kj?W.filter(w=>w.w.includes(c)).slice(0,8):W.filter(w=>(o.s==='h'?w.r:w.w).includes(o.row>=SOK?c.slice(1):c)).slice(0,o.row>=SOK?8:4),one=ST[c];
  show(`<div class="stack"><div class="row sp"><h2>${kj?esc(k.h):`${o.ro} · ${o.ko}`}</h2><span class="row" style="gap:0">${kj?starBtn('k:'+c):sayBtn(kata(c))}${close}</span></div>
  <div id="dp" style="width:min(100%,300px);margin:auto"></div><div class="row" style="justify-content:center">${one?`<button data-pad="show" data-c="${c}">획순 보기</button><button data-pad="trace" data-c="${c}">따라 쓰기</button><button data-pad="memo" data-c="${c}">안 보고 쓰기</button>`:''}</div>
  ${!kj&&o.row>=SOK?`<div class="row" style="justify-content:center">${[c[0]+c[2],c].map(x=>`<button data-say="${esc(kata(x))}">${ja(x)} 듣기</button>`).join('')}</div><p>작은 글자에서 한 박자 멈췄다가 다음 소리를 냅니다. 로마자로 쓸 때는 뒤 자음을 두 번 씁니다.</p>`:''}${kj?`<dl><dt>음독</dt><dd>${kRead(k.on)}</dd><dt>훈독</dt><dd>${kRead(k.kun)}</dd></dl>`:''}
  ${ws.length?`<div><b>들어 있는 단어</b><ul class="words">${ws.map(w=>`<li><button data-word="${esc(wkey(w))}">${ja(w.w)}<small>${esc(w.r)}</small></button><span>${esc(w.k)}</span>${sayBtn(wsay(w))}</li>`).join('')}</ul></div>`:''}</div>`);
  padMode('show',c);if(!kj)say(kata(c));
}
function padMode(m,c){const b=$('#dp');if(!b)return;if(m==='show'){let d=1;b.innerHTML=`<div style="display:flex;background:#fff;color:#1d1a12;border:3px solid var(--ink)">${[...c].map(x=>{const s=chSvg(x,d);d+=(ST[x]?.length||0)*.55;return s}).join('')}</div>`}else pad(b,c,m==='trace')}
function wordDlg(k){const w=WK[k];if(!w)return;auto(k);const a=S.items[k],ks=[...new Set([...w.w])].filter(c=>KK['k:'+c]);
  show(`<div class="stack"><div class="row sp"><span class="mut">N${w.l}${a?.[6]?` · 맞음 ${a[2]}, 틀림 ${a[3]}`:''}</span><span class="row" style="gap:0">${sayBtn(wsay(w))}${starBtn(k)}${close}</span></div>
  <div>${ja(w.w,'big')}<br>${w.w!==w.r?ja(w.r,'rd'):''}</div><p class="ko">${esc(w.k)}</p>${w.e?exHtml(w)+`<div><button data-say="${esc('e:'+k)}">예문 듣기</button></div>`:''}
  ${ks.length?`<div class="row">${ks.map(c=>`<button data-kanji="${c}">${ja(c)} ${esc(KK['k:'+c].h)}</button>`).join('')}</div>`:''}</div>`)}

function gramDlg(k){const g=GK[k],a=S.items[k];show(`<div class="stack"><div class="row sp"><span class="mut">N5 · ${g.u+1}단원 ${esc(G[g.u].t)}${a?.[6]?` · 맞음 ${a[2]}, 틀림 ${a[3]}`:''}</span>${close}</div>${gPage(g)}${ses?'':`<div class="row"><button class="go" data-gone="${k}">이 문법 문제 풀기</button></div>`}</div>`)}
// 세 개씩 설명을 읽고 바로 문제를 푼 뒤, 단원 끝에서 다른 예문으로 한 번 더 확인한다
function learn(ui){
  const u=G[ui],left=u.p.filter(g=>!S.items[g.key]?.[6]),p=left.length?left:u.p,l=[];
  for(let i=0;i<p.length;i+=3){const c=p.slice(i,i+3);c.forEach(g=>l.push({key:g.key,study:1}));shuf(c).forEach(g=>l.push(Q.gram(g,0)))}
  V.gu=ui;quiz([...l,...shuf(p).map(g=>Q.gram(g,g.ex.length-1))],`${ui+1}단원 ${u.t}`);
}
const gAll=p=>shuf(p.flatMap(g=>g.ex.map((_,i)=>Q.gram(g,i))));

/* ---------- 입력 ---------- */
const DO={
today(){const now=dayOf(),rec=k=>{const m=memory(S.items[k]);return recall(now-m.last,m.s)},due=shuf(dueKeys()).sort((a,b)=>rec(a)-rec(b)),nw=freshWords(S.set.lv,newLeft()).map(wkey);cards([...due.slice(0,100),...nw],'오늘 학습')},
more(){cards(freshWords(S.set.lv,10).map(wkey),'추가 학습')},
weak(){const k=Object.keys(S.items).filter(k=>WK[k]&&S.items[k][3]>0).sort((a,b)=>S.items[b][3]-S.items[a][3]).slice(0,30);k.length?cards(k,'자주 틀린 단어',{loop:true}):toast('아직 틀린 단어가 없습니다.')},
stars(){const k=Object.keys(S.items).filter(k=>WK[k]&&S.items[k][5]);k.length?cards(shuf(k).slice(0,50),'별표 단어'):toast('별표를 누른 단어가 아직 없습니다.')},
cards(){cards(shuf(V.list).slice(0,50),'단어 카드',LOOP())},
qmean(){quiz(shuf(V.list).slice(0,50).map(k=>Q.mean(WK[k])),'뜻 퀴즈',LOOP())},
qread(){const q=shuf(V.list).slice(0,50).map(k=>Q.read(WK[k])).filter(Boolean);q.length?quiz(q,'읽기 퀴즈',LOOP()):toast('이 목록에는 한자 단어가 없습니다.')},
qhear(){quiz(shuf(V.list).slice(0,50).map(k=>Q.hear(WK[k])),'듣기 퀴즈',LOOP())},
qja(){quiz(shuf(V.list).slice(0,50).map(k=>Q.ja(WK[k])),'일본어 고르기',LOOP())},
kwlist(){const ws=kanaWords();show(`<div class="stack"><div class="row sp"><h2>고른 행으로 만든 단어 ${ws.length}개</h2>${close}</div>${ws.length>100?'<p class="mut">쉬운 급수부터 100개를 보여 줍니다.</p>':''}<ul class="words">${ws.slice(0,100).map(w=>`<li><button data-word="${esc(wkey(w))}">${ja(face(w))}<small>${esc(face(w)===w.w?'':w.w)}</small></button><span>${esc(w.k)}</span>${sayBtn(wsay(w))}</li>`).join('')}</ul></div>`)},
backup(){show(`<div class="stack"><div class="row sp"><h2>기록 백업·옮기기</h2>${close}</div>
  <p>학습 기록을 복사해 메모장에 보관하거나, 다른 기기의 카나노트에 붙여 넣을 수 있습니다.</p>
  <div class="row"><button class="go" data-do="bcopy">기록 복사하기</button>${self.KN?'<button data-do="bfile">파일로 저장</button>':''}</div>
  <label class="stack" style="gap:6px"><b>기록 가져오기</b><textarea id="bt" rows="4" placeholder="복사한 기록을 여기에 붙여 넣으세요"></textarea></label>
  <div class="row"><button data-do="bload">붙여 넣은 기록 가져오기</button><label class="filebtn">파일에서 가져오기<input type="file" id="bf" accept=".json,.txt,application/json,text/plain"></label></div>
  <p class="mut">가져와도 지금 기록은 지워지지 않습니다. 같은 단어는 더 최근에 공부한 기록이 남습니다.</p></div>`);
  $('#bf').onchange=async e=>{const f=e.target.files[0];if(f)loadBackup(await f.text())}},
async bcopy(){const t=backupText();try{await navigator.clipboard.writeText(t);toast('기록을 복사했습니다. 옮길 곳에 붙여 넣으세요.')}catch{const b=$('#bt');b.value=t;b.select();toast('아래 칸의 내용을 직접 복사해 주세요.')}},
bfile(){self.KN.saveFile('kananote-'+new Date().toLocaleDateString('sv')+'.json',backupText())},
bload(){loadBackup($('#bt').value)},
offline(){self.KN.save()},update(){self.KN.update()},
furi(){setting({furi:S.set.furi===0?1:0});render()},
gquiz(){quiz(gAll(G.flatMap(u=>u.p).filter(g=>S.items[g.key]?.[6])).slice(0,20),'배운 문법')},
gdue(){quiz(shuf(dueKeys().filter(k=>GK[k])).slice(0,30).map(k=>Q.gram(GK[k])),'문법 복습')},
auto(){const on=S.set.auto===0?1:0;setting({auto:on});render();toast(on?'카드를 뒤집거나 답을 고르면 읽어 줍니다.':'자동으로 읽지 않습니다.')},
hint(){const q=ses?.list[ses.i];if(q?.draw)drawPad(q,true)},
quit(){ses=null;render()},fin(){if(!ses.n)return DO.quit();ses.list.length=ses.i+(ses.t==='quiz'&&ses.pick!==null?1:0);ses.i=ses.list.length;render()},flip(){if(ses&&!ses.open){ses.open=true;render();const k=ses.list[ses.i];if(WK[k])auto(k)}},undo,next,
nextw(){ses.i++;render()},rew(){drawSes()},close(){dlg.close()},
redo(){const b=[...new Set(ses.bad)],s=ses;if(s.course){const ks=b.filter(k=>k[0]==='a').map(k=>KM[k.slice(2)]),pl=ks.length>3?ks:KANA[V.ks];return quiz(shuf([...ks.map(o=>({...Q.kana(o,'read',pl),stg:1})),...b.filter(k=>WK[k]).map(k=>Q.word(WK[k]))]),'틀린 문제')}if(s.t==='card')cards(b,s.title,{loop:!!s.pool});else if(s.t==='quiz')quiz(b.map(k=>{const q=s.list.find(x=>x.key===k&&!x.study);return again(q)}),'틀린 문제',{loop:!!s.pool});else start({t:'write',title:s.title,guide:s.guide,list:b.map(k=>({...s.list.find(x=>x.key===k),done:0}))})}
};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-do],[data-say],[data-star],[data-set],[data-row],[data-grp],[data-kana],[data-course],[data-char],[data-word],[data-kanji],[data-kj],[data-test],[data-pad],[data-o],[data-g],[data-step],[data-go],[data-golv],[data-gram],[data-gu],[data-glearn],[data-gtest],[data-gone]');
  if(!b){if(e.target===dlg)dlg.close();return}if(b.disabled)return;const d=b.dataset;
  if(d.say!=null)say(d.say);
  else if(d.star){const on=star(d.star);b.classList.toggle('st',!!on);b.setAttribute('aria-pressed',!!on)}
  else if(d.do)DO[d.do]();
  else if(d.set){V[d.set]=/l$/.test(d.set)?+d.v:d.v;if(d.set==='wl')V.wd=0;if(d.set==='rep')setting({rep:d.v});if(d.set==='ks')setting({ks:d.v});render()}
  else if(d.row){const i=+d.row;V.sel=V.sel.includes(i)?V.sel.filter(x=>x!==i):[...V.sel,i];setting({sel:V.sel});render()}
  else if(d.grp){const g=GROUPS[d.grp],r=Array.from({length:g[2]-g[1]},(_,j)=>g[1]+j);V.sel=r.every(x=>V.sel.includes(x))?V.sel.filter(x=>!r.includes(x)):[...new Set([...V.sel,...r])];setting({sel:V.sel});render()}
  else if(d.kana)kanaGo(d.kana);
  else if(d.course)courseGo(+d.course);
  else if(d.char)charDlg(d.char);
  else if(d.word){const v=b.closest('li')?.querySelectorAll('.veil');if(v?.length)v.forEach(x=>x.classList.remove('veil'));else wordDlg(d.word)}
  else if(d.kanji)charDlg(d.kanji,true);
  else if(d.kj){const all=K.filter(k=>k.l===V.kl),nw=all.filter(k=>!S.items['k:'+k.c]?.[6]),ln=all.filter(k=>S.items['k:'+k.c]?.[6]);
    if(d.kj==='cards')cards((nw.length?nw:shuf(all)).slice(0,10).map(k=>'k:'+k.c),'한자 카드',LOOP());
    else{const p=shuf(ln.length>9?ln:all.slice(0,20));d.kj==='quiz'?quiz(p.slice(0,20).map(Q.kj),'훈음 퀴즈',LOOP()):writeSes(p.slice(0,10).map(kjW),false,'한자 쓰기')}}
  else if(d.test)testGo(d.test);
  else if(d.gram)gramDlg(d.gram);
  else if(d.gu){V.gu=V.gu===+d.gu?-1:+d.gu;render()}
  else if(d.glearn)learn(+d.glearn);
  else if(d.gtest)quiz(gAll(G[+d.gtest].p),`${+d.gtest+1}단원 문제`);
  else if(d.gone)quiz(gAll([GK[d.gone]]),'문법 문제');
  else if(d.pad)padMode(d.pad,d.c);
  else if(d.o)answer(+d.o);
  else if(d.g)rate(+d.g);
  else if(d.step){V.wd+=+d.step;render()}
  else if(d.golv){V.wl=+d.golv;V.wd=0;V.only='';V.wq='';location.hash='words'}
  else if(d.go)location.hash=d.go;
});
document.addEventListener('keydown',e=>{
  if(!ses||dlg.open||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;const inp=e.target.matches('input,select'),n=+e.key,en=e.key==='Enter'||e.key===' ';
  if(inp&&!e.target.disabled)return;if(e.target.closest('button')&&en)return;
  if(ses.i>=ses.list.length)return;
  if(ses.t==='card'){if(en){e.preventDefault();DO.flip()}else if(ses.open&&n>=1&&n<=4)rate(n)}
  else if(ses.t==='quiz'){if(ses.pick!==null||ses.list[ses.i].study){if(en){e.preventDefault();next()}}else if(n>=1&&n<=4&&ses.list[ses.i].opts?.length>=n)answer(n-1)}
});
addEventListener('hashchange',()=>{ses=null;if(dlg.open)dlg.close();render();scrollTo(0,0)});
addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
async function boot(hot){
  try{
    const [w,k,,g]=await Promise.all([getJ('data/words.json'),getJ('data/kanji.json'),loadSt('kana'),getJ('data/grammar-n5.json')]);
    let gn=0;G=g.map((u,ui)=>({t:u.t,p:u.p.map(([id,t,m,c,x,ex])=>GK['g:'+id]={key:'g:'+id,l:5,u:ui,t,m,c,x,ex:ex.map(([j,ko,d])=>({j,ko,d,n:gn++}))})}));
    W=w.map(([w,r,l,k,e,x],n)=>({w,r,l,k,e,x,n}));K=k.map(([c,h,l,on,kun])=>({c,h,l,on,kun}));
    W.forEach(x=>{WK[wkey(x)]=x;(BYHEAD[x.w]??=[]).push(x)});K.forEach(x=>KK['k:'+x.c]=x);
  }catch{main.innerHTML='<p class="load">학습 자료를 불러오지 못했습니다. 인터넷 연결을 확인하고 새로고침해 주세요.</p>';return}
  Object.assign(V,{rep:S.set.rep||'loop',sel:S.set.sel||V.sel,ks:S.set.ks||V.ks});if(hot?.V)Object.assign(V,hot.V);
  getJ('voice/index.json').then(a=>{AI=a;a.kana.forEach((c,i)=>KI[c]=i);a.sok?.forEach((c,i)=>SI[c]=i);pack1('kana').catch(()=>{})}).catch(()=>{});
  if(hot?.ses){ses=hot.ses;if(ses.t==='write')await Promise.all([...new Set(ses.list.map(x=>x.f))].map(loadSt)).catch(()=>{ses=null})}
  render();connect();
}
const hot=self.claude?.hot;if(hot?.ready)hot.ready(boot);else boot(hot?.data);
}
