import * as T from 'three'
import {group,mesh,mat,V,PI,box,bar,tube,connect,cyl,bolt,bake,sign,shadow,stone,steel,bright,iron,dark,black,rubber,paint,red,orange,led,green} from './finish.js'
export function build(world,shells){
 const base=group(world), wall=group(world),frame=group(world),decor=group(world)
 shells.push(wall,decor,frame)
 const concrete=stone(0xf3f7fb,.46,1.7), lintel=stone(0xf3f7fb,1.6,.45)
 const floor=stone(0xc8c8c4,2,2), asphalt=stone(0x797a7c,2,1)
 const edge=mat(0x575856,.26,.7),seam=mat(0x827f78,.1,.75)
 const trim=mat(0x343b3f,.63,.41),aluminium=mat(0x697177,.64,.32)
 const amber=mat(0xf3ac36,.05,.64),bronze=mat(0xd7b891,.66,.29)
 const sides=[-1,1]
 // Stepped slab with sawn joints, threshold channel and powder coated sill.
 box(base,dark,0,-.172,-1.568,4.39,.092,8.166,.035)
 box(base,edge,0,-.09,-1.568,4.54,.127,8.316,.018)
 box(base,floor,0,-.032,-1.568,4.54,.064,8.316,.009)
 for(let x of [-1.1,1.1])box(base,seam,x,.0002,-1.568,.006,.001,8.301)
 for(let z of [-4.24,-2.81,-1.45,.621,1.76])box(base,seam,0,.0003,z,4.52,.001,.006)
 box(base,iron,0,.002,.612,3.45,.009,.123,.003)
 box(base,black,0,.007,.612,3.426,.004,.093)
 for(let i=0;i<116;i++)box(base,aluminium,-1.698+i*.02952,.011,.612,.013,.006,.094)
 for(let s of sides){
  box(base,steel,0,.01,.612+s*.052,3.438,.006,.01)
  for(let z of [-.72,-3.52]){
    box(base,amber,s*1.364,.001,z,.315,.001,.043)
    box(base,amber,s*1.5,.001,z+(z< -2?.146:-.146),.043,.001,.25)
  }
  // Steel uprights and rear transom, leaving the moving fittings exposed.
  let x=1.98*s
  box(frame,trim,x,1.558,-3.367,.149,3.116,.164,.008)
  box(frame,iron,x,.019,-3.367,.31,.036,.322,.006)
  for(let t of sides)for(let u of sides)cyl(frame,bright,x+t*.117,.041,-3.367+u*.119,.018,.021,'y',6)
  box(frame,iron,x,.133,-3.367,.163,.161,.18,.006)
  box(frame,aluminium,x,3.028,-3.367,.169,.192,.182,.007)
  box(frame,trim,x,3.044,-1.6,.116,.147,3.65,.006)
  box(frame,steel,1.851*s,2.98,-3.355,.27,.054,.084)
  bar(frame,iron,[x,2.54,-3.367],[x,3.033,-2.892],.033)
  box(frame,black,x,.067,-2.77,.152,.131,5.43,.008)
  box(frame,aluminium,x,.136,-2.77,.154,.014,5.44,.004)
  box(frame,led,1.902*s,.101,-1.715,.006,.019,3.11)
  box(frame,black,1.941*s,2.952,-1.57,.073,.043,2.976,.005)
  box(frame,led,1.941*s,2.929,-1.57,.052,.008,2.88)
  shadow(world,x,.002,-1.65,.52,4.79,.42,true)
  shadow(world,x,.003,-3.37,.91,.86,.6)
 }
 box(frame,trim,0,3.18,-3.367,4.104,.104,.165,.005)
 for(let s of sides){
  box(frame,steel,s*.168,3.147,-3.59,.041,.045,.608)
  box(frame,iron,s*.168,3.136,-3.83,.041,.076,.058)
 }
 // Flush concrete formwork and recessed, ribbed anodised door reveal.
 for(let s of sides){
  box(wall,concrete,s*1.862,1.25,.303,.535,2.5,.348,.006)
  box(wall,black,s*1.622,1.215,.276,.148,2.43,.425,.004)
  box(wall,trim,s*1.562,1.196,.313,.061,2.391,.371,.005)
  box(wall,iron,s*1.609,1.211,.492,.036,2.422,.012,.003)
  box(wall,black,s*1.86,.055,.311,.555,.11,.358,.005)
  box(wall,trim,s*1.86,.098,.311,.559,.022,.362,.003)
  box(wall,iron,s*1.861,1.25,.476,.532,.008,.005)
  for(let y of [.199,1.144,1.35,2.377]){
   for(let xx of [1.71,2.037]){
    cyl(wall,seam,xx*s,y,.477,.015,.002,'z',16)
    cyl(wall,edge,xx*s,y,.479,.008,.002,'z',12)
   }
  }
  for(let y of [.48,1.89])cyl(wall,seam,s*2.131,y,.267,.016,.003,'x')
  box(frame,iron,s*1.873,1.551,.144,.108,3.102,.067,.004)
  box(frame,black,s*1.649,.158,.033,.075,.109,.118,.012)
  cyl(frame,green,s*1.608,.167,.017,.015,.01)
  shadow(world,1.886*s,.004,.29,1.095,1.15,.63)
  shadow(world,1.56*s,.003,.17,.51,1.16,.34)
 }
 box(wall,black,0,2.48,.23,3.251,.103,.317,.005)
 box(wall,trim,0,2.454,.238,3.13,.054,.27,.004)
 box(wall,led,0,2.425,.338,3.012,.008,.019)
 box(wall,iron,0,2.5,.288,4.244,.018,.35)
 for(let j=-1;j<2;j++){
  box(wall,lintel,1.421*j,2.835,.303,1.416,.663,.348,.005)
  for(let s of sides)for(let y of [2.61,3.061]){
   let x=j*1.421+s*.59
   cyl(wall,seam,x,y,.477,.015,.004,'z')
   cyl(wall,edge,x,y,.479,.008,.003,'z')
  }
 }
 box(wall,trim,0,3.177,.3,4.314,.045,.407,.007)
 box(wall,iron,0,3.202,.3,4.318,.011,.41,.003)
 box(frame,iron,0,3.073,.136,3.79,.125,.053)
 box(frame,steel,0,3.106,-.057,.154,.038,.377,.003)
 // Exterior sconces and access control.
 for(let side of sides){
  let x=side*1.865
  box(decor,black,x,1.894,.489,.089,.493,.041,.012)
  box(decor,dark,x,1.894,.519,.109,.564,.068,.014)
  box(decor,led,x,1.894,.556,.069,.514,.017,.008)
  box(decor,led,x,1.894,.548,.111,.478,.009,.004)
  let lamp=new T.PointLight(0xffc27b,.23,.93,1.8)
  lamp.position.set(x,1.895,.707);decor.add(lamp)
 }
 const keys=[]
 box(decor,trim,1.865,.811,.511,.237,.456,.069,.018)
 box(decor,black,1.865,.811,.544,.205,.421,.018,.011)
 for(const [y,arrow] of [[.902,'▲'],[.717,'▼']]){
  const key=cyl(world,mat(0x48525c,.4,.34,{emissive:0xff701e}),1.865,y,.569,.081,.038,'z',40)
  keys.push(key)
  const glyph=sign(key,arrow,0,.021,0,.104,.105,'#ffffff','',.88);glyph.rotation.x=-PI/2
 }
 const rear=group(world)
 const plaster=stone(0xe3e5e3,1.7,1.3)
 box(rear,plaster,0,1.571,-4.02,4.21,3.142,.118,.006)
 box(rear,trim,0,3.158,-4.02,4.26,.054,.157,.006)
 box(rear,dark,0,.132,-3.944,4.21,.263,.039)
 for(const x of [-1.94,1.94]){
  box(rear,iron,x,1.565,-3.921,.112,3.13,.087)
  box(rear,trim,x,3.053,-2.844,.117,.138,2.25)
  box(rear,dark,x*.58,2.596,-3.913,1.21,.099,.077,.009)
  box(rear,led,x*.58,2.596,-3.866,1.14,.045,.021,.008)
 }
 for(let j=1;j<=5;j++)box(rear,seam,0,j*.526,-3.959,4.2,.008,.006)
 for(let j=-1;j<=1;j++)box(rear,seam,j*1.14,1.566,-3.959,.008,3.13,.006)
 box(rear,iron,0,.272,-3.923,4.2,.039,.048)
 rear.position.z=-1.64;bake(rear)
 sign(decor,'01',1.87,2.813,.483,.398,.316,'#282c2f','',.98)
 box(decor,orange,1.868,2.631,.483,.31,.018,.004)
 shadow(world,0,.002,.051,4.05,.333,.33,true)
 shadow(world,0,-.217,-1.568,5.94,10.5,.47,true)
 shadow(world,0,-.218,-1.568,6.62,11.49,.19,true)
 bake(base);bake(frame);bake(wall);bake(decor);return {keys,rear}
}
