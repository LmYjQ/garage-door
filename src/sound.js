// Motor fundamental, gearbox harmonics and filtered bearing noise.
let ctx,output,tones=[],filter,muted=false
export function unlock(){
 if(muted)return
 try{
 if(!ctx){
  ctx=new AudioContext()
  output=ctx.createGain()
  output.gain.value=0
  output.connect(ctx.destination)
  function route(source,level){
   const g=ctx.createGain()
   g.gain.value=level
   source.connect(g).connect(output)
  }
  for(const [ratio,level] of [[1,.19],[2,.095],[3,.04],[6.02,.025],[8,.014],[8.07,.009]]){
   const osc=ctx.createOscillator()
   osc.frequency.value=48*ratio
   route(osc,level);osc.start();tones.push([osc,ratio])
  }
  const buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
  const data=buf.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  const noise=ctx.createBufferSource()
  noise.buffer=buf;noise.loop=true
  filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=1.6
  noise.connect(filter);route(filter,.18);noise.start()
 }
 if(ctx.state!=='running')ctx.resume().catch(()=>{})
 }catch{muted=true}
}
export function motor(v){
 if(!output)return
 const t=ctx.currentTime,s=Math.min(1,Math.abs(v)/.205)
 const hz=46+s*(v>0?59:51)
 for(const [osc,r] of tones)osc.frequency.setTargetAtTime(hz*r,t,.042)
 filter.frequency.setTargetAtTime(320+740*s,t,.045)
 output.gain.setTargetAtTime(muted||!s||document.hidden?0:.16+.31*s,t,s?.032:.045)
}
export function toggleSound(v){
 muted=!muted
 unlock();motor(v);return !muted
}
