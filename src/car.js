import * as T from 'three'
import {group,mesh,mat,box,cyl,bar,tube,V,PI,shadow,bake,sign,bright,iron,black,rubber,red} from './finish.js'
export function tesla(scene){
 const car=group(scene,0,0,-2.81),g=group(car)
 const paint=new T.MeshPhysicalMaterial({color:0xa9b1bb,metalness:.65,roughness:.225,clearcoat:1,clearcoatRoughness:.11})
 const glass=mat(0x152334,.48,.119),seal=mat(0x090b10,.25,.35),rim=mat(0x393e47,.72,.27)
 const drl=mat(0xe1f5ff,.18,.15,{emissive:0xcbebff,emissiveIntensity:2})
 const tail=mat(0xb10c0c,.26,.23,{emissive:0xff0000,emissiveIntensity:.58})
 for(const m of [paint,glass,seal,black,tail,drl])m.side=T.DoubleSide
 // Longitudinal stations: distance, width, shoulder and centreline elevations.
 const rows=[[-2.36,.767,.831,.929],[-2.21,.864,.867,.971],[-1.93,.914,.9,.991],[-1.6,.925,.921,1.068],[-1.21,.918,.923,1.228],[-.67,.906,.906,1.392],[-.24,.902,.887,1.44],[.16,.904,.86,1.397],[.58,.912,.835,1.226],[1.09,.92,.806,.92],[1.33,.925,.794,.836],[1.69,.923,.761,.752],[2,.891,.69,.664],[2.21,.829,.613,.605],[2.36,.69,.511,.547]]
 function val(z,k){
  let i=0;while(i<rows.length-2&&rows[i+1][0]<z)i++
  const a=rows[i],b=rows[i+1],prev=rows[i-1]||a,next=rows[i+2]||b,h=b[0]-a[0],t=(z-a[0])/h
  return a[k]+(b[k]-a[k])*t*t*(3-2*t)+t*(1-t)*h*((1-t)*(b[k]-prev[k])/(b[0]-prev[0])-t*(next[k]-a[k])/(next[0]-a[0]))
 }
 const wheels=[-1.465,1.41]
 function floor(z){
  const d=Math.min(...wheels.map(v=>Math.abs(z-v)))
  return d<.369?.336+Math.sqrt(.369**2-d*d):.156
 }
 function point(s,z,u){
  const w=val(z,1),a=val(z,2),h=val(z,3),b=floor(z),f=T.MathUtils.smoothstep(h-a,.025,.49)
  const pts=[[0,h],[.43*w,h-.009],[w*(.74-.064*f),h-.031],[w*(.868-.121*f),h-.045-.07*f],[.935*w,a+.035*f],[.985*w,a-.033],[w,a-.106],[w*.986,b+(a-b)*.45],[w*.987,b+.029],[w*.96,b]]
  // Keep the wheel arch clear even near the low front wings.
  for(let j=8;j>=4;j--)pts[j][1]=Math.max(pts[j][1],pts[j+1][1]+.005)
  let i=Math.min(8,Math.floor(u)),t=u-i
  const x=T.MathUtils.lerp(pts[i][0],pts[i+1][0],t),y=T.MathUtils.lerp(pts[i][1],pts[i+1][1],t)
  return [x*s,y,z-Math.sign(z)*.107*(x/w)**3*T.MathUtils.smoothstep(Math.abs(z),1.95,2.36)]
 }
 function patch(m,n,k,fn){
  const ps=[],idx=[],uv=[]
  for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
   ps.push(...fn(i/n,j/k));uv.push(i/n,j/k)
   const p=j*(n+1)+i
   if(i*j)idx.push(p-n-2,p-n-1,p,p-n-2,p,p-1)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(ps,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals()
  mesh(g,geo,m,0,0,0)
 }
 const curve=(m,fn,r,n=24)=>tube(g,m,Array.from({length:n+1},(_,i)=>fn(i/n)),r,n*2)
 for(const s of [-1,1]){
  patch(paint,260,9,(t,u)=>point(s,-2.36+4.72*t,u*9))
  const raised=(z,u,off=.006)=>{let [x,y,q]=point(s,z,u);return [x+s*off*u/4,y+off*(1-u/5),q]}
  patch(glass,96,12,(t,u)=>raised(-1.81+.11*u*u+t*(2.94-.16*u*u),u*2.44))
  for(let z of [-.86,.41])curve(seal,t=>raised(z,t*2.44,.009),.009)
  for(const [l,r] of [[-1.56,-.224],[-.201,1.002]]){
   function windowPoint(t,v){
    const z=l+(r-l)*t
    const f=T.MathUtils.smoothstep(z,-1.56,-.7)*(1-T.MathUtils.smoothstep(z,.32,1.002))
    return raised(z,3.96-(.045+1.24*f)*v,.011)
   }
   patch(glass,56,10,windowPoint)
   for(let v of [0,1])curve(seal,t=>windowPoint(t,v),.012)
   for(let v of [0,1])curve(seal,t=>windowPoint(v,t),.013)
  }
  for(let z of [-1.06,-.215,.942]){
   curve(seal,t=>raised(z+(z< -1?.105:0)*t,4+t*4.83,.004),.003)
  }
  for(let z of [-.916,-.087])curve(seal,t=>raised(z+t*.166,5.42+.11*t,.009),.013)
  curve(black,t=>raised(-1.078+t*2.09,8.94,.008),.023)
  curve(rim,t=>raised(1.12+1.11*t,2.18-.65*t),.0035)
  bar(g,seal,[s*.83,.864,.855],[s*.984,.94,.826],.031)
  const pod=mesh(g,new T.SphereGeometry(1,24,12),paint,s*.962,.956,.822)
  pod.scale.set(.082,.054,.102)
  box(g,seal,s*.968,.948,.755,.139,.065,.038,.018)
  for(let z of wheels){
   const x=.793*s,y=.333
   cyl(g,rubber,x,y,z,.332,.232,'x',64)
   cyl(g,seal,.912*s,y,z,.294,.012,'x',64)
   cyl(g,iron,.921*s,y,z,.25,.014,'x',64)
   cyl(g,seal,.929*s,y,z,.236,.006,'x',64)
   cyl(g,iron,.934*s,y,z,.181,.009,'x',48)
   box(g,red,.94*s,.368,z-.133,.019,.145,.053,.01)
   for(let j=0;j<10;j++){
    const a=j*PI/5
    const spoke=box(g,rim,.956*s,y+.14*Math.cos(a),z+.14*Math.sin(a),.024,.203,.055,.009)
    spoke.rotation.x=a+.18*s
    bar(g,bright,[s*.97,y+.058*Math.cos(a),z+.058*Math.sin(a)],[s*.97,y+.23*Math.cos(a+.18*s),z+.23*Math.sin(a+.18*s)],.006)
   }
   cyl(g,seal,.97*s,y,z,.056,.021)
   for(let j=0;j<5;j++)cyl(g,bright,.982*s,y+.038*Math.cos(2*j*PI/5),z+.038*Math.sin(2*j*PI/5),.006,.01,'x',6)
   curve(black,t=>[s*.904,y+.359*Math.sin(t*PI),z+.359*Math.cos(t*PI)],.013,45)
   shadow(car,x,.009,z,.53,.62,.91)
  }
  // Swept LED housings follow the bonnet and rear quarter.
  const lamp=(t,u)=>raised(2.311-.382*t,1.48+2.47*t+(.85+Math.sin(PI*t)*.77)*u,.013)
  patch(seal,36,6,lamp)
  curve(drl,t=>lamp(t,.18),.012)
  curve(bright,t=>lamp(.1+.46*t,.71),.009)
  curve(tail,t=>raised(-2.35+.416*t,4.72-.58*t,.01),.023)
 }
 for(let s of [-1,1]){
  const face=(t,v)=>{
   const side=t<0?-1:1,u=Math.abs(t)
   let [x,y,z]=point(side,s*2.36,u*5)
   const edge=point(side,s*2.36,5+4*v)
   const top=point(side,s*2.36,5)
   const f=u**3
   return [x+(edge[0]-top[0])*f,y*(1-v)+.156*v+f*(edge[1]-top[1]*(1-v)-.156*v),z+(edge[2]-top[2])*f+s*(1-f)*(.029*Math.sin(PI*v)-.055*v**5)]
  }
  patch(paint,80,24,(t,v)=>face(t*2-1,v))
  patch(seal,52,8,(t,v)=>{
   const q=(t*2-1)*(.36+.064*v)
   const [x,y,z]=face(q,.655+.287*v)
   return [x,y,z+s*.005]
  })
 }
 for(let s of [-1,1]){
  curve(tail,t=>[s*(.315+.391*t),.789+.031*t,-2.391+.107*((.315+.391*t)/.767)**3],.021)
  curve(tail,t=>[s*(.706-.137*t),.82-.103*t,-2.391+.107*((.706-.137*t)/.767)**3],.017)
  curve(bright,t=>[s*t*.051,.545-.009*t*t,2.369],.005)
  bar(g,bright,[0,.544,2.369],[s*.019,.535,2.369],.005)
 }
 bar(g,bright,[0,.544,2.369],[0,.482,2.384],.006)
 box(g,black,0,.366,2.395,.452,.134,.025,.008)
 sign(g,'MODEL  3',0,.366,2.409,.402,.098,'#f8f9fb')
 sign(g,'T  E  S  L  A',0,.785,-2.393,.544,.077,'#22232a').rotation.y=PI
 box(g,black,0,.173,0,1.53,.064,4.39,.023)
 shadow(car,0,.005,0,2.47,5.62,.76,true)
 shadow(car,0,.006,0,2.99,6.39,.28,true)
 bake(g)
 return car
}
