import * as T from 'three'
import {V,group,mesh,mat,shadow,PI,tube} from './finish.js'
const smooth=x=>T.MathUtils.smoothstep(x,0,1)
const coal=mat(0x19191b,0,.92),ivory=mat(0xeee7d8,0,.88),brown=mat(0x976039,0,.91),umber=mat(0x59382a,0,.9),nose=mat(0x201b1a,0,.45),eye=mat(0x120f0d,0,.13),glint=mat(0xffffff)
let seed=123
function rng(){seed=seed*16807%2147483647;return seed/2147483647}
function form(g,m,x,y,z,w,h,d,f=.012,taper=0){
 const geo=new T.SphereGeometry(1,32,22),p=geo.attributes.position
 const hairs=[],colors=[]
 for(let j=0;j<p.count;j++){
  const k=1+taper*p.getZ(j)
  p.setXYZ(j,p.getX(j)*w*k,p.getY(j)*h*k,p.getZ(j)*d)
 }
 geo.computeVertexNormals()
 const o=mesh(g,geo,m,x,y,z)
 if(f){
  for(let j=0;j<Math.ceil(36000*(w*h+h*d+d*w));j++){
   const a=rng()*PI*2,b=rng()*2-1,r=Math.sqrt(1-b*b),u=r*Math.cos(a),v=r*Math.sin(a),k=1+taper*b
   const q=V(u*w*k,v*h*k,b*d),l=f*(.3+rng())
   hairs.push(...q.toArray(),q.x+l*(u+rng()*.45-.225),q.y+l*(v-.54),q.z+l*(b-.42))
   const c=m.color.clone().multiplyScalar(.51+rng()*.79)
   colors.push(c.r*.53,c.g*.53,c.b*.53,c.r,c.g,c.b)
  }
  const hair=new T.BufferGeometry()
  hair.setAttribute('position',new T.Float32BufferAttribute(hairs,3));hair.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  o.add(new T.LineSegments(hair,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.22,depthWrite:false})))
 }
 return o
}
function animal(scene,cap){
 const root=group(scene),body=group(root),head=group(body,0,.045,.565)
 const coat=cap?brown:ivory,limb=cap?brown:coal
 form(body,coat,0,0,.19,cap?.211:.258,cap?.229:.264,.436,.019,-.14)
 form(body,limb,0,.009,.397,.226,.235,.2,.016)
 if(!cap)form(body,ivory,0,-.045,-.23,.069,.063,.069)
 form(head,coat,0,0,.042,cap?.163:.225,cap?.159:.201,cap?.212:.195,.013,cap?-.1:0)
 form(head,cap?umber:ivory,0,-.052,cap?.219:.183,cap?.132:.109,cap?.117:.083,cap?.134:.088,.007)
 form(head,nose,0,cap?-.032:-.023,cap?.335:.261,cap?.072:.052,cap?.039:.031,.024,0)
 const limbs=[]
 for(const s of [-1,1]){
  const ear=group(head,s*(cap?.113:.166),cap?.137:.156,cap?-.037:0)
  ear.rotation.z=-s*.44
  form(ear,cap?umber:coal,0,0,0,cap?.046:.075,cap?.056:.074,.043,.009)
  form(ear,cap?nose:mat(0x352f2c),0,.005,.028,cap?.032:.05,cap?.037:.05,.017,.004)
  if(!cap)form(head,coal,s*.108,.013,.196,.054,.078,.021,.005).rotation.z=s*.55
  const x=s*(cap?.139:.092),z=cap?.147:.223
  form(head,eye,x,.037,z,.019,.018,.017,0)
  form(head,glint,x+.005,.043,z+.014,.004,.004,.004,0)
  form(head,coal,s*.024,cap?-.025:-.02,cap?.355:.281,.009,.006,.005,0)
  tube(head,nose,[[0,-.05,cap?.348:.263],[0,-.082,cap?.348:.261],[s*.043,-.091,cap?.335:.243],[s*.075,-.087,cap?.312:.213]],.003,12,5)
  if(cap)for(let j=0;j<8;j++)tube(head,umber,[[s*.095,-.06+j*.006,.283],[s*.157,-.065+j*.006,.329],[s*(.177+rng()*.05),-.091+j*.009,.368]],.0007,6,3)
  for(const front of [true,false]){
   const r=(front?.084:.107)*(cap?.8:1)
   const upper=form(root,limb,0,0,0,r,1,r*1.11,0)
   const lower=form(root,cap?umber:coal,0,0,0,r*.79,1,r*.8,0)
   const paw=group(root)
   form(paw,cap?umber:coal,0,0,.018,r*.88,.049,.098,.007)
   for(let j=-1;j<=1;j++)form(paw,nose,j*.029,-.013,.106-Math.abs(j)*.012,.012,.015,.021,0)
   limbs.push({front,s,upper,lower,paw})
  }
 }
 const shade=shadow(root,0,.016,.214,.9,1.42,.69)
 function bone(o,a,b){
  o.position.lerpVectors(a,b,.5);o.scale.y=a.distanceTo(b)*.5+.056
  o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())
 }
 return {root,move(t,dir,time,back){
  const turn=smooth(t/.55),walk=smooth((t-.42)/.91),rise=smooth((t-1.17)/.59),press=smooth((t-1.72)/.33)
  const gait=Math.sin(Math.min(1,t/1.46)*PI*6)*Math.min(1,t*8)
  root.position.set(1.03+.69*walk,0,1.58+.055*Math.sin(walk*PI)-.24*walk)
  root.rotation.y=back?-.44-1.00*turn-1.702*smooth((t-.88)/.53):-.44+1.98*turn+1.602*walk
  body.position.y=(cap?.326:.36)+.035*rise+.018*Math.abs(gait)+.004*Math.sin(time*2.7)
  body.rotation.x=-1.025*rise
  body.rotation.z=.037*gait
  head.rotation.x=.915*rise-.07*turn+.051*Math.sin(time*2.1)
  head.rotation.y=.32*(1-turn)+.12*Math.sin(time*1.5)*(1-press)
  shade.scale.z=1;shade.position.z=.21-.105*rise
  for(const {front,s,upper,lower,paw} of limbs){
   const step=gait*s*(front?1:-1)
   const a=V(s*(cap?.131:.152),-.012,front?.422:.008).applyQuaternion(body.quaternion).add(body.position)
   const foot=V(s*.145,.052+.083*Math.max(0,step),(front?.452:0)+step*.117)
   if(front){
    foot.lerp(V(s*.15,dir>0?.902:.717,.475),rise)
    foot.z+=press*(s===-1?.191:.025)
    if(s>0)foot.y-=rise*.146
   }
   const elbow=a.clone().lerp(foot,.48)
   elbow.z+=(front?-.073:.076)*(1-.55*rise)
   elbow.y-=front?.095*rise:0
   bone(upper,a,elbow);bone(lower,elbow,foot);paw.position.copy(foot)
  }
 }}
}
export function keeper(scene,keys){
 const animals=[animal(scene,false),animal(scene,true)]
 let which=0,t=0,dir=1,pending=0,hold=0,clock=0,back=false,queued=0
 return {
 choose(i){which=i},
 request(d){
  if(back&&t>0){queued=d;return}
  if(t>1.72&&dir!==d)t=1.72
  dir=pending=d;hold=0
 },
 cancel(){pending=hold=queued=0},
 get pending(){return pending||queued},
 tick(dt,activate){
  clock+=dt
  if(pending){
   t=Math.min(2.05,t+dt)
   if(t>=2.05){pending=0;hold=.26;activate(dir)}
  }else if(hold>0)hold-=dt
  else {
   if(t>1.42)back=true
   t=Math.max(0,t-dt*1.17)
   if(!t){back=false;if(queued){dir=pending=queued;queued=0}}
  }
  animals.forEach((a,i)=>{a.root.visible=i===which})
  animals[which].move(t,dir,clock,back)
  keys.forEach((key,i)=>{
   const active=hold>0&&i===(dir===1?0:1)
   key.position.z=active?.554:.569
   key.material.emissiveIntensity=active?2.5:.08
  })
 }
 }
}
