import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const PI=Math.PI, V=(...a)=>new T.Vector3(...a)
export function group(parent,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
export const mat=(color,metalness=0,roughness=.6,p={})=>new T.MeshStandardMaterial({color,metalness,roughness,...p})
export function mesh(g,geo,m,x,y,z){
 const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=!m.transparent;g.add(o);return o
}
export function box(g,m,x,y,z,w,h,d,r=0){
 return mesh(g,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z)
}
export function cyl(g,m,x,y,z,r,len,axis='x',n=24){
 const o=mesh(g,new T.CylinderGeometry(r,r,len,n),m,x,y,z)
 if(axis==='x')o.rotation.z=-PI/2
 if(axis==='z')o.rotation.x=PI/2
 return o
}
export function connect(o,a,b){
 o.position.lerpVectors(a,b,.5);o.scale.y=a.distanceTo(b)
 o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return o
}
export function bar(g,m,a,b,r){
 return connect(cyl(g,m,0,0,0,r,1,'y',12),V(...a),V(...b))
}
export function tube(g,m,ps,r,seg=32,n=8){
 return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(ps.map(p=>V(...p))),seg,r,n),m,0,0,0)
}
// Bake stationary details together, retaining a separate draw call per finish.
export function bake(g){
 let buckets=new Map()
 for(let o of [...g.children]){
   if(!o.isMesh)continue
   o.updateMatrix()
   let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry
   geo.applyMatrix4(o.matrix)
   const list=buckets.get(o.material)||[];list.push(geo);buckets.set(o.material,list);g.remove(o)
 }
 for(let [m,geos] of buckets)mesh(g,mergeGeometries(geos),m,0,0,0)
}
export function canvasTex(w,h,draw){
 let c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 return tex
}
let seed=365
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function noise(ctx,w,h,wood){
 let id=ctx.createImageData(w,h),data=id.data
 const grid=Float32Array.from({length:65536},()=>rand()-.5)
 function n(x,y){
  let i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
  i&=255;j&=255
  let a=j*256,b=((j+1)&255)*256,k=(i+1)&255
  return (grid[a+i]*(1-u)+grid[a+k]*u)*(1-v)+(grid[b+i]*(1-u)+grid[b+k]*u)*v
 }
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++){
  let d
  if(wood){
   let t=y+n(x/300,y/95)*11+n(x/73,y/31)*1.4
   d=31*n(x/375,t/21)+21*n(x/213,t/4)+38*n(x/74,t)+17*n(x/9,t)+13*(rand()-.5)-Math.pow(Math.abs(Math.sin(t*.59+n(x/133,t/26)*5)),18)*12
  }else{
   d=14*n(x/160,y/160)+10*n(x/50,y/50)+8*n(x/11,y/11)+7*n(x/3,y/3)+(rand()-.5)*20
   if(rand()<.008)d-=rand()*60
  }
  data[i++]=(wood?154:203)+d; data[i++]=(wood?100:201)+d*.92
  data[i++]=(wood?64:195)+d*.77;data[i++]=255
 }
 ctx.putImageData(id,0,0)
 if(!wood) for(let i=0;i<2600;i++){
  ctx.fillStyle='rgba(32,23,13,'+rand()*.35+')'
  ctx.beginPath();ctx.arc(rand()*w,rand()*h,rand()*1.3,0,PI*2);ctx.fill()
 }
}
const grain=canvasTex(2048,768,(...args)=>noise(...args,true))
const rock=canvasTex(1024,1024,(...args)=>noise(...args,false))
export function oak(i){
 const map=grain.clone();map.repeat.set(1,.081);map.offset.y=i*.088
 return mat([0xfff5ea,0xfbeee1,0xf1e4dc,0xfffaf3,0xf4efec][i%5],.08,.39,{map,bumpMap:map,bumpScale:.0015})
}
export function stone(color,repeatX=1,repeatY=1){
 let map=rock.clone();map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(repeatX,repeatY)
 return mat(color,0,.82,{map,bumpMap:map,bumpScale:.0028})
}
export function sign(g,txt,x,y,z,w,h,color='#fff',bg='',size=.74){
 const tex=canvasTex(512,Math.floor(512*h/w),(c,W,H)=>{
  if(bg){c.fillStyle=bg;c.fillRect(0,0,W,H)}
  c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
  c.font='bold '+Math.round(H*size)+'px Helvetica,Arial';c.fillText(txt,W/2,H*.555,W*.96)
 })
 return mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true}),x,y,z)
}
export function shadow(g,x,y,z,w,h,opacity=.4,rect=false){
 const map=canvasTex(256,256,(c)=>{
  if(rect){
   c.filter='blur(10px)';c.fillStyle='#211d1c';c.fillRect(26,26,204,204)
  }else{
   let grad=c.createRadialGradient(128,128,0,128,128,128)
   grad.addColorStop(0,'#211d1c');grad.addColorStop(1,'#211d1c00');c.fillStyle=grad;c.fillRect(0,0,256,256)
  }
 })
 let o=mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,opacity,depthWrite:false}),x,y,z)
 o.rotation.x=-PI/2;return o
}
export const steel=mat(0xb4bcc2,.79,.31), bright=mat(0xe2e5e8,.85,.22), iron=mat(0x687582,.68,.34),
 dark=mat(0x384148,.51,.35),black=mat(0x1b2024,.18,.59),rubber=mat(0x141718,0,.87),
 paint=mat(0xe1e2dc,.27,.38),orange=mat(0xe85a17,.43,.33),red=mat(0xb62312,.36,.37),
 led=mat(0xfff2d8,.05,.2,{emissive:0xffdfaa,emissiveIntensity:2.6}),
 green=mat(0x4bffac,.1,.3,{emissive:0x13de7b,emissiveIntensity:2})
export function bolt(g,x,y,z,r=.009,axis='z'){
 cyl(g,iron,x,y,z,r*1.32,.003,axis,16)
 const k=axis==='x'?.005:0
 cyl(g,bright,x+k,y,z+(axis==='z'?(z<0?-.005:.005):0),r,.012,axis,6)
}
