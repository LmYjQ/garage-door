import {pose,pitch} from './src/motion.js'
import assert from 'node:assert/strict'
let last=0
for(let i=0;i<=1000;i++){
 const {joints,link,trolleyY,trolleyZ}=pose(i/1000)
 for(let j=1;j<joints.length;j++){
  const a=joints[j-1],b=joints[j]
  assert(Math.abs(Math.hypot(a.y-b.y,a.z-b.z)-pitch)<1e-6)
 }
 assert(Math.abs(Math.hypot(link.y-trolleyY,link.z-trolleyZ)-.86)<1e-6)
 assert(trolleyZ<last);last=trolleyZ
}
console.log('1001 poses passed')
