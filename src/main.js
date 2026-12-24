import {tesla} from './car.js'
import {keeper} from './keeper.js'
import {unlock,motor,toggleSound} from './sound.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {EXRLoader} from 'three/addons/loaders/EXRLoader.js'
import env from '../assets/courtyard.exr'
import {V,mat,mesh,PI} from './finish.js'
import {makeDoor} from './door.js'
import {build} from './architecture.js'
import {pose} from './motion.js'

const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)]
const icons={
 sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
 up:'M5 12l7-7 7 7M12 5v15',down:'M5 12l7 7 7-7M12 4v15',stop:'M8.5 5v14m7-14v14',
 play:'M7 4l12 8-12 8z',xray:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 home:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
 front:'M2 20V7l10-4 10 4v13M6 20V9h12v11zM6 13h12M6 16.5h12',
 car:'M4 10l2-5h12l2 5M3 10h18v8H3zM5 18v2m14-2v2M6 14h2m8 0h2',
 back:'M3 20V4h18v16H3zM3 4l5 5h8l5-5M8 9v7h8V9M3 20l5-4m8 0 5 4',
 top:'M3 3h18v18H3zM7 3v18M17 3v18M12 3v10M10 13h4v4h-4z',
 reset:'M4 10a8.3 8.3 0 1 1 2 8M4 4v6h6',
 light:'M20.8 13A9 9 0 0 1 11 3.2a9 9 0 1 0 9.8 9.8z',
 sun:'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 full:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',exit:'M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4.5 2.6Q12 12.3 12 14M12 17h.01',
 close:'M6 6l12 12M6 18L18 6',mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM12 6v4'
}
function icon(name){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[name]+'" '+(name==='stop'?'style="stroke-width:3.6"':'')+'/></svg>'}
for(const b of $$('button:not(.species),#mouse')){
 if(b.id==='return')continue
 b.innerHTML=icon(b.dataset.view|| (b.id==='dismiss'?'close':b.id))+b.innerHTML
 if(!b.ariaLabel)b.ariaLabel=b.textContent||b.dataset.tip
}
window.addEventListener('error',e=>{$('#loading').textContent='无法加载场景。请使用启用了硬件加速的新版浏览器打开。'})
const canvas=$('#scene'), renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05
const scene=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.04,85), orbit=new OrbitControls(cam,canvas)
orbit.maxPolarAngle=PI*.498;orbit.minDistance=1.1;orbit.maxDistance=36;orbit.zoomSpeed=.8
orbit.enableDamping=true;orbit.dampingFactor=.12;orbit.rotateSpeed=.67
const bytes=Uint8Array.from(atob(env),c=>c.charCodeAt(0))
const hdr=new EXRLoader().parse(bytes.buffer)
const tex=new T.DataTexture(hdr.data,hdr.width,hdr.height,hdr.format,hdr.type)
tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.LinearSRGBColorSpace
tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
scene.environment=tex;scene.environmentIntensity=.83
scene.environmentRotation.y=1.7
const hemi=new T.HemisphereLight(0xe7efff,0xe1d2bb,.93),sun=new T.DirectionalLight(0xfff3e6,1.94)
scene.add(sun,hemi,sun.target);sun.position.set(-3.55,7.4,5.7);sun.target.position.set(0,1,-1.4)
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-5.3,right:5.3,bottom:-5.3,top:5.3,near:.5,far:18})
sun.shadow.bias=-.00025;sun.shadow.normalBias=.006;sun.shadow.radius=6
const soft=new T.PointLight(0xffdaac,1.65,4.3,2);soft.position.set(0,2.3,-1.93);scene.add(soft)
const ground=mesh(scene,new T.PlaneGeometry(120,120),new T.ShadowMaterial({opacity:.13}),0,-.221,0)
ground.material.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 vFloor;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFloor=position;')
   shader.fragmentShader='varying vec3 vFloor;\n'+shader.fragmentShader.replace('#include <premultiplied_alpha_fragment>',`
     float dist=length(max(abs(vFloor.xy)-vec2(2.22,2.57),0.));
     gl_FragColor.a*=1.-smoothstep(.0,1.45,dist);
     #include <premultiplied_alpha_fragment>`)
 }
 const headerLights=[]
 for(let x of [-.95,0,.95]){
   const l=new T.PointLight(0xffd19b,.055,2.68,1.55)
   l.position.set(x,2.316,.434);scene.add(l);headerLights.push(l)
 }
 ground.rotation.x=-PI/2;ground.receiveShadow=true
const shells=[]
const {rear,keys}=build(scene,shells)
const vehicle=tesla(scene)
const helper=keeper(scene,keys)
$$('.species').forEach((b,i)=>b.onclick=()=>{
 helper.choose(i)
 $$('.species').forEach(o=>o.setAttribute('aria-pressed',o===b))
 dirty=true
})
const update=makeDoor(scene,shells), ghost=mat(0x8bc5df,.2,.22,{transparent:true,opacity:.125,depthWrite:false,side:T.FrontSide})
let detail=-1,mechanics, p=0,velocity=0,goal=0,previous=1,xray=false,night=false,dirty=true,view='home',transition=null
const views={
 home:[.54,.309,18.12,0,1.12,-1.5],car:[-.205,.173,6.53,0,.707,-1.56],
 front:[0,.018,10.13,0,1.47,.08],
 back:[PI-.255,.19,13.16,0,1.35,-1.59],
 top:[.095,1.365,22.5,0,1.35,-1.56]
}
function preset(name,now=false){
 if(name!=='detail'){detail=-1;$('#card').hidden=true;$('#pins').hidden=!xray}
 view=name
 $$('[data-view]').forEach(b=>b.classList.toggle('selected',b.dataset.view===name))
 let [a,e,d,x,y,z]=views[name],width=innerWidth,h=innerHeight
 let mobile=width<=640
 let dist=d*Math.max(1,(name==='front'?1.18:1.14)/cam.aspect)
 if(h<750)dist*=1.05
 if(h<580)dist*=1.12
 if(mobile)dist*=1.005
 const to=V(x,y,z),from=orbit.target.clone(),offset=cam.position.clone().sub(from)
 const spherical=new T.Spherical().setFromVector3(offset)
 const delta=T.MathUtils.euclideanModulo(a-spherical.theta+PI,2*PI)-PI
 transition={start:performance.now(),from,to,dist,delta,spherical,phi:PI/2-e}
 if(now)animateView(1)
 dirty=true
}
function animateView(t){
 const {from,to,dist,delta,spherical,phi}=transition,k=t*t*(3-2*t)
 orbit.target.lerpVectors(from,to,k)
 cam.position.setFromSphericalCoords(T.MathUtils.lerp(spherical.radius,dist,k),T.MathUtils.lerp(spherical.phi,phi,k),spherical.theta+delta*k).add(orbit.target)
 if(t>=1)transition=null
 orbit.update();dirty=true
}
function resize(){
 const w=innerWidth,h=innerHeight
 renderer.setSize(w,h)
 cam.aspect=w/h
 cam.setViewOffset(w,h,0,Math.min(w<=640?54:40,h*.071),w,h)
 cam.updateProjectionMatrix();preset(view,true)
}
window.addEventListener('resize',resize);resize()
orbit.addEventListener('start',()=>{transition=null;$$('[data-view]').forEach(b=>b.classList.remove('selected'))})
orbit.addEventListener('change',()=>dirty=true)
for(let b of $$('[data-view]'))b.onclick=()=>{if(b.dataset.view==='car'){if(xray)toggle();drive(1)}preset(b.dataset.view)}
$('#reset').onclick=()=>preset('home')
$('#light').onclick=()=>{
 night=!night;document.body.classList.toggle('night',night)
 $('#light').innerHTML=icon(night?'sun':'light')
 sun.intensity=night?.46:1.94;sun.color.set(night?0xb1caff:0xfff3e6)
 hemi.intensity=night?.23:.93;scene.environmentIntensity=night?.22:.83
 soft.intensity=night?4.5:1.65;ground.material.opacity=night?.35:.13
 headerLights.forEach(l=>l.intensity=night?.64:.055)
 dirty=true
}
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.addEventListener('fullscreenchange',()=>{$('#full').innerHTML=icon(document.fullscreenElement?'exit':'full');$('#full').dataset.tip=document.fullscreenElement?'退出全屏':'全屏'})
if(!document.fullscreenEnabled)$('#full').hidden=true
$('dialog').onclick=e=>{if(e.target===$('dialog'))$('dialog').close()}
$('#help').onclick=()=>$('dialog').showModal()
$('#close').onclick=()=>$('dialog').close()
const parts=[
 ['扭簧与主轴',()=>V(-.73,2.944,-.018),'门关闭时扭簧储能。开门时弹簧释放扭矩，通过主轴和两侧卷筒分担门体重量。'],
 ['卷筒与钢索',()=>V(1.8,2.944,-.018),'钢索下端固定在底部支架上。两侧卷筒共用一根主轴，同步收放钢索，帮助门体保持水平。'],
 ['电机与减速机构',()=>V(0,3,-3.71),'电机通过减速机构提高输出扭矩，驱动顶部同步带，带动滑车沿中间的直轨移动。'],
 ['滑车与牵引臂',s=>V(0,2.986,s.trolleyZ),'滑车通过两端可转动的刚性牵引臂推拉顶部门板。红色拉绳表示手动脱扣机构。'],
 ['滚轮与导轨',s=>V(1.71,s.joints[2].y,s.joints[2].z),'门板两端的滚轮沿 C 形钢轨移动。弯曲段将向上的运动逐步转为沿车库顶部的水平运动。'],
 ['门板铰链',s=>V(-.54,s.joints[1].y,s.joints[1].z),'相邻门板共用铰接轴。经过弯轨时，每节门板独立转动，铰接点之间的距离保持不变。']
]
const pins=parts.map(([title,get,info])=>{
 const label=document.createElement('button');label.className='label';label.textContent=title
 $('#pins').append(label)
 label.onclick=()=>{
  detail=parts.findIndex(item=>item[1]===get)
  const loc=get(pose(p))
  const [theta,el,d]=[[3.39,.16,2.95],[3.8,.19,2.25],[-2.45,.44,2.85],[2.13,.27,3.38],[3.78,.12,1.86],[3.63,.03,2.03]][detail]
  views.detail=[theta,el,d,loc.x,loc.y,loc.z]
  $('#pins').hidden=true
  preset('detail')
  $('#card').hidden=false;$('#card h3').textContent=title;$('#card p').textContent=info}
 return {label,get}
})
function markers(){
 const w=innerWidth,h=innerHeight,mobile=w<=640,state=pose(p)
 const pts=pins.map(({label,get},i)=>{
  const q=get(state).project(cam),x=(1+q.x)*w/2,y=(1-q.y)*h/2
  label.hidden=q.z>1||q.z< -1||x<0||x>w||y<0||y>h
  return {label,x,y,i}
 }).filter(t=>!t.label.hidden)
 pts.sort((a,b)=>a.x-b.x)
 let svg=''
 for(let s=0;s<2;s++){
  const side=pts.slice(s*Math.ceil(pts.length/2),s?pts.length:Math.ceil(pts.length/2)).sort((a,b)=>a.y-b.y)
  const minY=mobile?87:109,maxY=h-(mobile?209:161)
  side.forEach(({label,x,y,i},j)=>{
   let n=label.offsetWidth,px=mobile?7:Math.max(18,w*.5-Math.min(w*.405,h*.678))
   let lx=s?w-px-n:px
   if(!mobile && s)lx=Math.min(w-103-n,lx)
   const ty=minY+(maxY-minY)*(.13+.37*j),tx=lx+(s?0:n)
   label.style.left=lx+'px';label.style.top=ty-label.offsetHeight/2+'px'
   svg+='<path d="M'+tx+' '+ty+' L'+(tx+(s?-1:1)*(mobile?9:27))+' '+ty+' L'+x+' '+y+'"/><circle cx="'+x+'" cy="'+y+'" r="4" fill="#ef6128" stroke="white"/>'
  })
 }
 $('#lines').innerHTML=svg
}
function exitPart(){preset('home')}
$('#return').onclick=$('#dismiss').onclick=exitPart
function follow(){
 if(detail<0)return
 let target=parts[detail][1](pose(p))
 const {angle,lower,trolleyZ}=mechanics
 const reads=['主轴转角  '+(angle*180/PI).toFixed(0)+'°','卷筒转数  '+(angle/(2*PI)).toFixed(2)+' 圈','开门进度  '+Math.round(p*100)+'%','滑车行程  '+(pose(0).trolleyZ-trolleyZ).toFixed(2)+' m','滚轮高度  '+target.y.toFixed(2)+' m','铰链高度  '+target.y.toFixed(2)+' m']
 $('#metric').textContent=reads[detail]
 if(transition){transition.to.copy(target);return}
 cam.position.add(target.clone().sub(orbit.target))
 orbit.target.copy(target)
 views.detail.splice(3,3,...target.toArray())
}
function toggle(){
 if(detail!==-1)exitPart()
 xray=!xray
 $('#pins').hidden=!xray;$('#card').hidden=true;$('#xray').classList.toggle('xray',xray)
 $('#xray').setAttribute('aria-pressed',xray)
 for(const group of shells)group.traverse(o=>{
  if(o.isLight){o.visible=!xray;return}
  if(!o.isMesh)return
  if(xray){o.userData.normal=o.material;o.material=ghost;o.castShadow=false}
  else{o.material=o.userData.normal;o.castShadow=!o.material.transparent}
 })
 dirty=true
}
$('#xray').onclick=toggle
const slider=$('input')
function refresh(){
 motor(velocity)
 const active=goal!==0,paused=!active&&p>0&&p<1
 let state=helper.pending?'去按键':active?(goal>0?'开启中':'关闭中'):(paused?'已暂停':p?'已开启':'已关闭')
 if($('#status').textContent!==state)$('#status').textContent=state
 $('#percent').textContent=Math.round(100*p)+'%'
 slider.value=Math.round(p*1000);slider.style.setProperty('--p',p*100+'%')
 slider.setAttribute('aria-valuetext',Math.round(p*100)+'%')
 $('.badge').classList.toggle('busy',active)
 $('#up').classList.toggle('primary',goal>0||(!active&&p<1))
 $('#down').classList.toggle('primary',goal<0||(!active&&p===1))
 if($('#stop').dataset.paused!==String(paused)){
  $('#stop').dataset.paused=paused;$('#stop').innerHTML=icon(paused?'play':'stop')
 }
 mechanics=update(p);dirty=true
}
$('#sound').onclick=()=>{
 const on=toggleSound(velocity),b=$('#sound')
 b.innerHTML=icon(on?'sound':'mute')
 b.ariaLabel=b.dataset.tip=on?'静音':'开启电机声'
 b.setAttribute('aria-pressed',String(on))
}
document.addEventListener('visibilitychange',()=>motor(velocity))
function drive(dir){
 unlock()
 if((p===0&&dir<0)||(p===1&&dir>0)){helper.cancel();refresh();return}
 if(goal===dir||helper.pending===dir)return
 goal=velocity=0;previous=dir;helper.request(dir);refresh()
}
function pause(){
 if(helper.pending){helper.cancel();refresh();return}
 if(!goal){drive(p===1?-1:p===0?1:previous);return}
 goal=velocity=0;refresh()
}
$('#up').onclick=()=>drive(1);$('#down').onclick=()=>drive(-1);$('#stop').onclick=pause
slider.oninput=()=>{helper.cancel();let next=+slider.value/1000;previous=next>=p?1:-1;p=next;goal=velocity=0;refresh()}
window.addEventListener('keydown',e=>{
 if($('dialog').open||e.metaKey||e.altKey||e.ctrlKey)return
 const action={ArrowUp:()=>drive(1),ArrowDown:()=>drive(-1),Space:pause,KeyX:toggle,KeyR:()=>preset('home'),Escape:()=>{if(detail>=0)exitPart()}}[e.code]
 if(action){e.preventDefault();if(!e.repeat)action()}
})
let last=performance.now(),lastDraw=0
function tick(now){
 const dt=Math.min(.09,(now-last)/1000);last=now
 helper.tick(dt,dir=>{goal=dir;refresh()})
 if(helper.pending||goal||now-lastDraw>40)dirty=true
 if(goal){
  const remaining=goal>0?1-p:p
  const speed=goal*Math.min(.205,Math.sqrt(1.08*remaining))
  velocity+=T.MathUtils.clamp(speed-velocity,-.56*dt,.56*dt)
  p=T.MathUtils.clamp(p+velocity*dt,0,1)
  if((goal>0&&p===1)||(goal<0&&p===0))goal=velocity=0
  refresh()
 }
 if(detail>=0&&dirty)follow()
 if(transition)animateView(Math.min(1,Math.max(0,(now-transition.start)/670)))
 else orbit.update()
 if(dirty){
  lastDraw=now;rear.visible=cam.position.z> -5.58&&!xray;vehicle.visible=!xray
  renderer.render(scene,cam)
  if(xray&&detail<0)markers()
  dirty=false
 }
 requestAnimationFrame(tick)
}
refresh();tick(performance.now());$('#loading').hidden=true
