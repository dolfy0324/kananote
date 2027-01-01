// 오프라인 저장, 업데이트, 파일 백업 (설치형 전용)
{
const BIG='kn-big-1',$=s=>document.querySelector(s),files=[...[1,2,3,4,5].map(n=>`data/strokes-n${n}.json`),'voice/kana.mp3','voice/g5.mp3','voice/sok.mp3',...Array.from({length:40},(_,i)=>`voice/w${i}.mp3`),...Array.from({length:7},(_,i)=>`voice/e${i}.mp3`)];
const alone=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
let have=0,state='idle',waiting=null;
const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent);
async function check(){try{const c=await caches.open(BIG);have=(await Promise.all(files.map(f=>c.match(f)))).filter(Boolean).length}catch{}draw()}
function draw(){
  const e=$('#off');if(!e)return;const p=Math.round(have/files.length*100);
  e.innerHTML=(waiting?'<div class="row"><b>새 버전이 있습니다</b><button class="go" data-do="update">업데이트</button></div>':'')
  +(have===files.length&&navigator.serviceWorker?.controller?'<p><b>오프라인 준비 완료.</b> 비행기 모드에서도 열립니다.</p>'
  :state==='run'?`<p><b>오프라인용으로 저장하는 중 ${p}%</b></p><span class="bar"><i style="width:${p}%"></i></span><p class="mut">끝날 때까지 앱을 열어 두세요.</p>`
  :`<div class="row"><button class="go" data-do="offline">오프라인용으로 저장 (약 50MB)</button></div>${state==='err'?'<p class="red">저장이 중간에 멈췄습니다. 인터넷 연결을 확인하고 다시 누르면 이어서 받습니다.</p>':''}`)
  +(!alone&&ios?'<p class="mut">앱으로 설치하려면 Safari의 공유 버튼을 누르고 홈 화면에 추가를 고르세요. 저장은 설치한 앱에서 해야 합니다.</p>':'');
}
async function save(){
  if(state==='run')return;state='run';draw();
  try{await navigator.storage?.persist?.()}catch{}
  try{
    await navigator.serviceWorker.ready;const c=await caches.open(BIG),left=[];for(const f of files)if(!await c.match(f))left.push(f);
    const work=async()=>{while(left.length){await c.add(left.shift());have++;draw()}};await Promise.all([work(),work(),work()]);state='idle';
  }catch(e){state='err'}
  await check();
}
async function saveFile(name,text){
  const f=new File([text],name,{type:'application/json'});
  if(ios&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]})}catch{}return}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
self.KN={draw,save,saveFile,update(){waiting?.postMessage('skip')}};
if('serviceWorker'in navigator){
  const had=!!navigator.serviceWorker.controller;let re=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!re){re=true;location.reload()}else draw()});
  navigator.serviceWorker.register('sw.js').then(r=>{
    const see=()=>{if(r.waiting&&navigator.serviceWorker.controller){waiting=r.waiting;draw()}};see();
    r.addEventListener('updatefound',()=>r.installing?.addEventListener('statechange',see));
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})});
  }).catch(()=>{});
}
check().then(()=>{if(alone&&have<files.length)save()});
}
