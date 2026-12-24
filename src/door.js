import * as T from 'three'
import {group,mesh,mat,V,PI,box,bar,tube,connect,cyl,bolt,bake,oak,sign,steel,bright,iron,dark,black,rubber,paint,red,orange,led,green} from './finish.js'
import {pitch,count,point,bendEnd,railY,pose} from './motion.js'

const sides=[-1,1], trackX=1.708
export function makeDoor(world,shells){
 const fix=group(world),skin=()=>{const g=group(world);shells.push(g);return g}
 const glass=mat(0x537184,.43,.127,{envMapIntensity:1.45,emissive:0x26394a,emissiveIntensity:.43})
 const panels=[],wheels=[],drums=[],springs=[],cables=[]
 // Backing skins, weatherstrip, trim and insulated wood-faced sections.
 for(let i=0;i<count;i++){
  let panel=group(world), face=group(panel), hardware=group(panel)
  panels.push(panel);shells.push(face)
  const hasWindows=i===4
  if(!hasWindows){
   box(face,paint,0,.24,.046,3.24,.475,.047,.006)
   box(face,black,0,.24,.071,3.236,.476,.009,.002)
   for(let j=0;j<2;j++)box(face,oak(2*i+j),0,.121+j*.238,.081,3.232,.230,.019,.003)
  }else{
   const topwood=oak(8)
   for(let y of [.052,.428])box(face,topwood,0,y,.057,3.234,.098,.067,.004)
   for(let j=0;j<=4;j++){
    let x=(j-2)*.788
    box(face,topwood,x,.24,.057,.092,.28,.067,.002)
    if(j===4)break
    x+=.394
    box(face,black,x,.24,.057,.726,.31,.082,.015)
    box(face,iron,x,.24,.059,.69,.276,.083,.009)
    box(face,glass,x,.24,.06,.677,.262,.088,.008)
    box(face,dark,x,.24,.105,.009,.264,.006)
    box(face,glass,x,.24,.009,.677,.262,.01)
   }
  }
  for(const side of sides){
   box(face,dark,side*1.617,.24,.059,.022,.478,.08,.004)
   box(hardware,steel,side*1.565,.24,.019,.108,.472,.008,.002)
   for(let y of [.11,.37])bolt(hardware,side*1.568,y,.011)
  }
  box(face,rubber,0,.479,.054,3.23,.011,.045,.003)
  if(!i){
   box(face,dark,0,.006,.06,3.246,.046,.084,.005)
   box(face,rubber,0,-.028,.055,3.24,.028,.073,.008)
   for(let side of sides)box(face,black,.124*side,.269,.105,.041,.07,.046,.006)
   box(face,dark,0,.277,.135,.291,.035,.034,.007)
   cyl(face,steel,0,.203,.096,.016,.012,'z')
   box(face,black,0,.203,.103,.003,.014,.002)
  }
  if(i===4){
   box(face,dark,0,.469,.058,3.243,.031,.073,.004)
   box(hardware,steel,0,.335,.006,.088,.26,.032,.004)
   for(let y of [.24,.43])bolt(hardware,0,y,-.012)
   for(let s of sides)box(hardware,iron,.025*s,.332,-.025,.009,.075,.074,.006)
  }
  for(let x of [-1.56,-.54,.54,1.56]){
   for(const h of [0,pitch]){
    if(i===4 && h===pitch && Math.abs(x)<1)continue
    const dir=h===0?1:-1
    box(hardware,steel,x,h+dir*.047,.012,.078,.091,.009,.004)
    for(let a of sides)bolt(hardware,x+a*.023,h+dir*.073,.005,.007)
    for(let a of sides)box(hardware,bright,x+a*.025,h+dir*.021,.004,.006,.045,.022)
    cyl(hardware,bright,x+(h?.019:-.019),h,0,.013,.037)
    if(h===0)cyl(hardware,iron,x,h,0,.007,.09)
   }
  }
  if(i!==4){
   box(hardware,steel,0,.418,.007,3.113,.041,.017,.003)
   box(hardware,bright,0,.431,-.009,3.112,.007,.029)
  }
  bake(face);bake(hardware)
 }
 // Shafts, bearings and nylon tyres on both ends of each hinge line.
 for(let i=0;i<=count;i++){
  const axle=group(world);wheels.push(axle)
  for(let side of sides){
   const x=trackX*side
   cyl(axle,bright,1.627*side,0,0,.009,.17)
   cyl(axle,iron,1.59*side,0,0,.016,.085)
   cyl(axle,rubber,x,0,0,.027,.026)
   cyl(axle,steel,x,0,0,.019,.03)
   cyl(axle,bright,x,0,0,.01,.036,'x',6)
   bar(axle,black,[x,.005,0],[x+side*.017,.014,0],.0025)
   if(i===0)cyl(axle,steel,side*1.773,0,0,.014,.126)
  }
  bake(axle)
 }
 for(const side of sides){
  const x=side*trackX
  // Sweep the open C-section along the true roller path, including return lips.
  const path=[0,2.424,...Array.from({length:32},(_,j)=>2.424+(bendEnd-2.424)*(j+1)/32),bendEnd+3.16]
  const profile=[[ -.023,-.019],[-.023,-.034],[.024,-.034],[.024,.034],[-.023,.034],[-.023,.019]]
  for(let j=1;j<profile.length;j++){
   let vertices=[],uv=[],indices=[]
   path.forEach((s,k)=>{
    const p=point(s),a=Math.min(PI/2,Math.max(0,(s-2.424)/.336))
    for(let [u,v] of profile.slice(j-1,j+1)){
     vertices.push(x+side*u,p.y+v*Math.sin(a),p.z+v*Math.cos(a));uv.push(u,s)
    }
    const b=k*2;if(k)indices.push(b-2,b-1,b,b-1,b+1,b)
   })
   const rail=new T.BufferGeometry()
   rail.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   rail.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   rail.setIndex(indices);rail.computeVertexNormals()
   const zinc=steel.clone();zinc.side=T.DoubleSide;mesh(fix,rail,zinc,0,0,0)
  }
  for(let y of [.17,.66,1.19,1.72,2.25]){
   box(fix,iron,x+side*.09,y,.139,.168,.09,.009)
   box(fix,steel,x+side*.031,y,.049,.01,.089,.186)
   for(let dy of [-.024,.024])bolt(fix,x+side*.038,y+dy,.013,.01,'x')
   bolt(fix,x+side*.136,y,.13)
  }
  box(fix,iron,x+side*.056,railY+.042,-1.815,.079,.009,3.64)
  box(fix,steel,x+side*.088,railY+.009,-1.815,.009,.063,3.64)
  for(let j=0;j<37;j++)cyl(fix,black,x+side*.094,railY+.01,-j*.098,.011,.003,'x',10)
  for(let z of [-.17,-3.355]){
   box(fix,iron,x+side*.083,2.926,z,.04,.354,.066,.004)
   for(let j=0;j<5;j++)bolt(fix,x+side*.105,2.81+.058*j,z,.009,'x')
  }
  box(fix,black,x,railY,-3.474,.071,.065,.042,.007)
  // Shaft pillow blocks, cable drums, split stationary and winding cones.
  for(let xx of [.078,1.886]){
   box(fix,steel,side*xx,2.995,.035,.016,.237,.244,.008)
   cyl(fix,iron,side*xx,2.944,-.018,.061,.031)
   cyl(fix,bright,side*xx,2.944,-.018,.038,.042)
  }
  let drum=group(world,side*1.803,2.944,-.018);drums.push(drum)
  const tint=side>0?orange:red
  cyl(drum,iron,0,0,0,.065,.112)
  for(let j=0;j<20;j++)cyl(drum,steel,j*.0054-.051,0,0,.067,.0035)
  for(let s of sides){
   cyl(drum,tint,.057*s,0,0,.091,.009)
   cyl(drum,iron,.064*s,0,0,.073,.007)
   cyl(drum,tint,.071*s,0,0,.034,.027)
   for(let j=0;j<6;j++){
    let a=PI*j/3
    box(drum,tint,.069*s,.053*Math.sin(a),.053*Math.cos(a),.008,.01,.063).rotation.x=-a
   }
  }
  bake(drum)
  const cable=cyl(world,bright,0,0,0,.0035,1,'y',10);cables.push(cable)
  const spring=group(world,side*.13,2.944,-.018);springs.push(spring)
  const coil=[]
  for(let i=0;i<=93*10;i++){
   let a=i*PI/5;coil.push([side*.00094*i,.046*Math.cos(a),.046*Math.sin(a)])
  }
  tube(spring,iron,coil,.00455,93*12,6)
  for(let j=0;j<2;j++){
   cyl(spring,j?tint:steel,side*.878*j,0,0,.052,.056)
   cyl(spring,bright,side*(.878*j+.029),0,0,.04,.009)
   for(let k=0;k<4;k++)cyl(spring,dark,side*.878*j,.05*Math.sin(k*PI/2),.05*Math.cos(k*PI/2),.011,.007,k%2?'y':'z')
  }
  bake(spring)
 }
 const shaft=group(world,0,2.944,-.018)
 cyl(shaft,steel,0,0,0,.019,3.92)
 box(shaft,iron,0,.019,0,3.905,.002,.004);bake(shaft)
 // Overhead toothed belt, carriage and rigid drawbar.
 box(fix,iron,0,3.07,-1.906,.092,.051,3.502,.005)
 for(const s of sides){
  box(fix,bright,s*.044,3.039,-1.92,.009,.039,3.48)
  box(fix,rubber,s*.042,3.108,-1.915,.012,.024,3.49)
 }
 for(let z of [-.177,-3.666]){
  cyl(fix,steel,0,3.107,z,.043,.028,'y')
  cyl(fix,iron,0,3.125,z,.013,.018,'y',6)
 }
 const carriage=group(world)
 box(carriage,dark,0,.056,0,.128,.075,.241,.009)
 box(carriage,orange,0,.016,0,.081,.066,.148,.009)
 cyl(carriage,bright,0,0,0,.016,.103)
 bar(carriage,red,[.047,.024,-.06],[.064,-.46,-.06],.003)
 box(carriage,red,.064,-.47,-.06,.084,.027,.024,.006);bake(carriage)
 const arm=group(world)
 // J-shaped end clears the panel edge when the door is horizontal.
 const knee=V(0,.285,.074)
 connect(box(arm,steel,0,0,0,.024,1,.044,.005),V(),knee)
 connect(box(arm,steel,0,0,0,.024,1,.044,.005),knee,V(0,1,0))
 cyl(arm,steel,0,.285,.074,.022,.024)
 for(let i=1;i<12;i++)cyl(arm,iron,0,i/12,.074*Math.min(i/12/.285,(1-i/12)/.715),.009,.025)
 cyl(arm,bright,0,0,0,.013,.089);bake(arm)
 const cover=skin(), motor=group(world,0,2.978,-3.71)
 cover.position.copy(motor.position)
 box(cover,dark,0,.066,0,.48,.169,.52,.047)
 box(cover,orange,0,-.027,0,.471,.061,.508,.022)
 box(cover,black,0,-.068,0,.411,.037,.431,.014)
 for(let s of sides){
  box(cover,led,s*.135,-.089,0,.078,.013,.324,.006)
  for(let i=0;i<10;i++)box(cover,black,.24*s,.059,-.126+i*.025,.003,.049,.012)
 }
 sign(cover,'DRIVE   /   800',0,.06,.261,.276,.057)
 cyl(motor,iron,.078,.013,0,.074,.31,'z')
 for(let i=0;i<8;i++)cyl(motor,steel,.078,.013,-.14+.019*i,.079,.005,'z')
 const gear=group(motor,0,.032,.044)
 cyl(gear,orange,0,0,0,.084,.028,'y')
 for(let j=0;j<22;j++){
  const a=PI*j/11
  box(gear,bright,.084*Math.sin(a),0,.084*Math.cos(a),.013,.024,.014).rotation.y=a
 }
 cyl(gear,iron,0,.045,0,.018,.135,'y')
 box(motor,iron,-.137,0,-.043,.127,.092,.278,.009)
 bake(gear);bake(motor);bake(cover);bake(fix)
 const closed=pose(0)
 return function update(p){
  const {joints,angles,link,trolleyZ,trolleyY}=pose(p)
  joints.forEach(({y,z},i)=>{
   wheels[i].position.set(0,y,z);wheels[i].rotation.x=-(p*2.75)/.027
   if(i<count){panels[i].position.set(0,y,z);panels[i].rotation.x=angles[i]}
  })
  carriage.position.set(0,trolleyY,trolleyZ)
  connect(arm,V(0,link.y,link.z),carriage.position)
  arm.position.set(0,link.y,link.z)
  gear.rotation.y=(trolleyZ-closed.trolleyZ)/.043
  const lower=joints[0], rise=2.944-lower.y, dz=lower.z+.018
  const angle=(Math.hypot(2.903,.018)-Math.hypot(rise,dz))/.067
  shaft.rotation.x=-angle
  sides.forEach((side,i)=>{
   drums[i].rotation.x=-angle
   springs[i].scale.x=1-.059*angle/38
   const a=Math.atan2(dz,rise)+Math.acos(.067/Math.hypot(rise,dz))
   connect(cables[i],V(side*1.803,lower.y,lower.z),V(side*1.803,2.944-.067*Math.cos(a),-.018+.067*Math.sin(a)))
  })
  return {angle,lower,trolleyZ}
 }
}
