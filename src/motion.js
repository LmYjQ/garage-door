// World units in metres. s is arc length along the centre line of a roller.
export const pitch=.48, count=5, straight=2.424, radius=.336, railY=straight+radius
export const bendEnd=straight+Math.PI*radius/2, start=.041, end=bendEnd-.166
export function point(s){
  if(s<straight)return {y:s,z:0}
  const a=Math.min((s-straight)/radius,Math.PI/2)
  return {y:straight+radius*Math.sin(a),z:radius*(Math.cos(a)-1)-Math.max(0,s-bendEnd)}
}
export function pose(progress){
  // Fixed chord lengths keep adjacent hinge axes coincident through the bend.
  let s=start+(end-start)*progress
  const joints=[point(s)], angles=[]
  for(let i=0;i<count;i++){
    const a=joints[i]
    let lo=s+pitch,hi=s+pitch*1.31
    for(let j=0;j<23;j++){
      const m=(lo+hi)/2, b=point(m)
      if(Math.hypot(b.y-a.y,b.z-a.z)<pitch)lo=m
      else hi=m
    }
    s=lo
    const b=point(s)
    angles.push(Math.atan2(b.z-a.z,b.y-a.y))
    joints.push(b)
  }
  const a=joints[count-1], t=angles[count-1]
  const link={y:a.y+.332*Math.cos(t)+.051*Math.sin(t),z:a.z+.332*Math.sin(t)-.051*Math.cos(t)}
  const trolleyY=2.985
  const trolleyZ=link.z-Math.sqrt(.86**2-(trolleyY-link.y)**2)
  return {joints,angles,link,trolleyZ,trolleyY}
}
