function glowSprite(color){
 let el=document.createElement('canvas');el.width=el.height=48;let ctx=el.getContext('2d'),gr=ctx.createRadialGradient(24,24,0,24,24,24)
;['#fff',color,color+'48',color+'00'].forEach((v,i)=>gr.addColorStop([0,.16,.36,1][i],v));ctx.fillStyle=gr;ctx.fillRect(0,0,48,48);return el
}
const glows=['#13aa74','#58ffb2','#ffb535','#fff3ba','#de3924','#a3daff'].map(glowSprite)

const TREE_DEFAULT='#58ffb2'
const TREE_PRESETS=[
 {name:'松绿',color:'#58ffb2',dark:'#13aa74',background:'#07352e'},
 {name:'冰蓝',color:'#66d9ff',dark:'#1684b8',background:'#072336'},
 {name:'香槟',color:'#ffd985',dark:'#bf8b35',background:'#2a200a'},
 {name:'莓粉',color:'#ff91c1',dark:'#bd4278',background:'#30101f'},
 {name:'极光紫',color:'#b69cff',dark:'#6e52bf',background:'#1a1333'},
 {name:'珊瑚橙',color:'#ffa078',dark:'#c9633e',background:'#30170d'}
]
let activeTreeColor=TREE_DEFAULT,treeBackdrop='#07352e'
function normalizeTreeColor(value){
 if(typeof value!=='string')return null
 let raw=value.trim();if(!raw.startsWith('#'))raw='#'+raw
 return /^#[0-9a-f]{6}$/i.test(raw)?raw.toLowerCase():null
}
function treeHsl(hex){
 const [r,g,b]=hex.slice(1).match(/../g).map(part=>parseInt(part,16)/255),max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min
 let h=0,s=0,l=(max+min)/2
 if(d){s=d/(1-Math.abs(2*l-1));h=max===r?((g-b)/d+6)%6:max===g?(b-r)/d+2:(r-g)/d+4;h*=60}
 return [h,s*100,l*100]
}
function treeHex(h,s,l){
 s=Math.min(100,Math.max(0,s))/100;l=Math.min(100,Math.max(0,l))/100
 const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2
 const rgb=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x]
 return '#'+rgb.map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('')
}
function deriveTreeTheme(hex){
 const [h,s,l]=treeHsl(hex),grey=s<8,lift=Math.max(l,56),darkL=Math.min(42,Math.max(20,lift*.56))
 return {
  color:hex,light:l>=56?hex:treeHex(h,s,lift),
  dark:treeHex((h+8)%360,grey?0:Math.min(92,Math.max(45,s*.82)),darkL),
  background:treeHex((h+12)%360,grey?0:Math.min(78,Math.max(30,s*.76)),Math.min(15,Math.max(6.5,darkL*.31)))
 }
}
function setTreeColor(value){
 const hex=normalizeTreeColor(value);if(!hex)return null
 const theme=TREE_PRESETS.find(item=>item.color===hex)||deriveTreeTheme(hex)
 glows[0]=glowSprite(theme.dark);glows[1]=glowSprite(theme.light||theme.color)
 activeTreeColor=hex;treeBackdrop=theme.background
 return theme
}
let dots=Array.from({length:14500},(_,i)=>{
let h=Math.sqrt(R()),band=i<2100,a=band?h*36+R()*.48:R()*T,r=band?.39*h+.009:.45*h*(.54+.46*Math.sqrt(R()))*(.89+.11*S(43*h)),d=Math.sqrt(R())*1.28,b=d*4+i%4*T/4+R()*.44
return [r*C(a),h-.47,r*S(a),d*C(b),d*S(b)*.56+(R()-.5)*.23,d*S(b)*.75,band?2+i%2:R()<.65?0:R()<.54?1:2+i%2,(band?1.2:.55)+R()**5*2.9]})
let flakes=Array.from({length:660},()=>[R(),R(),R()])
function photo(card,x,y,w,angle){
let {img,i,name}=card,h=w*(img?img.height/img.width:1),m=w*.064
g.save();g.translate(x,y);g.rotate(angle);g.fillStyle='#f9f1dd';g.shadowColor='#0009';g.shadowBlur=12;g.fillRect(-w/2-m,-h/2-m*2,w+2*m,h+4*m);g.shadowBlur=0
g.translate(-w/2,-h/2-m)
g.drawImage(img,0,0,w,h)
g.textAlign='center';g.font='italic '+w*.095+'px Georgia';g.fillStyle='#70583a';g.fillText('December  ·  '+String(i+1).padStart(2,'0'),w/2,h+2*m);g.restore()
}
const lamps=['#ffcf55','#ffed99','#ff184b','#149aff','#00b95b','#f6f8ff'].map(color=>{
 return [0,1].map(soft=>{
 const e=document.createElement('canvas');e.width=e.height=64
 const ctx=e.getContext('2d'),gr=ctx.createRadialGradient(32,32,0,32,32,32)
 for(const [pos,col] of soft?[[0,color],[.36,color+'ec'],[.6,color+'b0'],[.81,color+'37'],[1,color+'00']]:[[0,'#fff9dc'],[.17,color],[.45,color+'fa'],[.59,color+'90'],[.74,color+'1e'],[1,color+'00']])gr.addColorStop(pos,col)
 ctx.fillStyle=gr;ctx.fillRect(0,0,64,64);return e
 })
})
for(const p of dots){
 const theta=T*R(),h=2*R()-1,r=1.99*Math.pow(R(),.405),a=r*Math.sqrt(1-h*h),tone=R()
 p[3]=C(theta)*a;p[4]=r*h;p[5]=S(theta)*a
 p[8]=tone<.225?0:tone<.34?1:tone<.505?2:tone<.67?3:tone<.784?4:5
 p[9]=1.9+R()*3.6+R()**8*3
 p[10]=R()
}

let bgImage=null,plate=null,spin=0,veil=0,power=0,meter,bins,fadeIn=0
function paintPlate(){
 if(!bgImage){plate=null;return}
 const img=bgImage,buf=document.createElement('canvas'),scale=Math.min(1,1350/Math.max(W,H))
 buf.width=W*scale;buf.height=H*scale
 const ctx=buf.getContext('2d'),blur=+softness.value*scale,pad=blur*3+4
 const k=Math.max((buf.width+pad*2)/img.width,(buf.height+pad*2)/img.height)
 ctx.filter='blur('+blur+'px) saturate(1.16)'
 ctx.drawImage(img,(buf.width-img.width*k)/2,(buf.height-img.height*k)/2,img.width*k,img.height*k)
 plate=buf
}
