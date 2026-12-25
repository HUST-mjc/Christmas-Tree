
const cfg=JSON.parse(document.getElementById('gift').textContent)
const phrase={value:cfg.name},softness={value:cfg.blur},lightness={value:cfg.light},volumeLevel={value:cfg.volume},syncTune={checked:cfg.sync},autoWish={checked:cfg.wish}
function hide(){}
// @include shared/name.js
// @include shared/rotation.js
function size(){W=innerWidth;document.body.style.setProperty("--stage",W+"px");c.style.width=W+"px";c.style.height=innerHeight+"px";H=innerHeight;D=Math.min(devicePixelRatio,1.6);c.width=W*D;c.height=H*D;g.setTransform(D,0,0,D,0,0);U=Math.min(H*.625,W*.98);if(secret)footprint();if(window.giftReady)paintPlate()}
onresize=size;size()
// @include shared/scene.js
onkeydown=e=>{if(e.key==='Escape')focus=-1}
// @include shared/particles.js
if(!setTreeColor(cfg.treeColor))setTreeColor(TREE_DEFAULT)
// @include shared/render.js
let armed=false,duck,voices=[],unmuteTimer,started=0
function restoreLevel(){
 if(duck)duck.gain.setTargetAtTime(1,ac.currentTime,.25)
 started=0
}
function quiet(){
 armed=false;clearTimeout(unmuteTimer)
 for(const s of voices){try{s.node?.stop()}catch{}}
 restoreLevel()
}
async function sayWish(){
 if(!voices.length)return
 quiet();await setupAudio()
 const when=ac.currentTime+.07
 duck.gain.setTargetAtTime(.27,ac.currentTime,.04)
 const bus=ac.createGain();bus.gain.value=1/Math.sqrt(voices.length);bus.connect(vol)
 let duration=0
 for(const s of voices){
 s.node=ac.createBufferSource();s.node.buffer=s.buf;s.node.connect(bus);s.node.start(when)
 duration=Math.max(duration,s.buf.duration)
 }
 started=1;
 unmuteTimer=setTimeout(restoreLevel,duration*1000+100)
}
// @include shared/greeting.js
const theme=cfg.track
audio.src=theme
function setupAudio(){
 if(!ac){
 ac=new AudioContext();out=ac.createMediaStreamDestination()
 const src=ac.createMediaElementSource(audio)
 vol=ac.createGain();vol.gain.value=volumeLevel.value/100
 meter=ac.createAnalyser();meter.fftSize=512;bins=new Uint8Array(meter.frequencyBinCount)
 src.connect(meter);duck=ac.createGain();meter.connect(duck);duck.connect(vol);vol.connect(out);vol.connect(ac.destination)
 }
 return ac.resume()
}
function reportMusic(message){
 const active=!audio.paused&&ac?.state==='running'
 quickMusic.textContent=active?'Ⅱ 暂停音乐':busy?'♫ 加载中':'♫ 播放音乐'
 quickMusic.classList.toggle('on',!!active)
}
audio.ontimeupdate=()=>{if(!busy&&!audio.paused&&ac?.state==='running')reportMusic()}
async function startMusic(){
 const id=++serial
 manualPause=false;busy=true
 reportMusic('正在加载音乐…')
 const timer=setTimeout(()=>{if(id===serial&&busy){busy=false;reportMusic('请点上方音乐按钮重新播放')}},3000)
 try{
 const ready=setupAudio()
 const playing=audio.play()
 await Promise.all([playing,ready])
 if(id!==serial)return
 busy=false;reportMusic()
 }catch(e){
 if(id!==serial)return
 busy=false;audio.pause()
 reportMusic(e.name==='NotAllowedError'?'请点击音乐按钮允许播放':'音频未能播放，请重试或更换音频')
 }finally{clearTimeout(timer)}
}
function autoMusic(){
 if(syncTune.checked&&!manualPause&&!busy&&(audio.paused||ac?.state!=='running'))startMusic()
}
quickMusic.onclick=()=>{
 if(!audio.paused&&ac?.state==='running'){
 serial++;busy=false;manualPause=true;audio.pause();reportMusic()
 }else{
 if(+volumeLevel.value===0){volumeLevel.value=80;if(vol)vol.gain.value=.8}
 startMusic()
 }
}
function accompany(){
 armed=autoWish.checked&&voices.length>0&&!!phrase.value.trim();if(armed)setupAudio()
 autoMusic()
}
window.giftReady=true;
async function openGift(){
 const readPhoto=async data=>{const img=new Image();img.src=data;await img.decode();return img}
 try{
 if(cfg.bg){bgImage=await readPhoto(cfg.bg);paintPlate()}
 for(const url of cfg.photos)cards.push({img:await readPhoto(url),i:cards.length})
 if(cfg.sounds.length){
 const dec=new OfflineAudioContext(1,1,44100)
 for(const data of cfg.sounds){
 const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
 voices.push({buf:await dec.decodeAudioData(bytes.buffer)})
 }
 }
 pick.hidden=!cards.length;reveal.hidden=!cfg.name
 guidance.textContent=cfg.name?'双击换景 · 再双击揭晓祝福':'双击换景 · 拖动旋转'
 }catch{guidance.textContent='部分素材未能打开，请用 Chrome 重试'}
}
openGift()
