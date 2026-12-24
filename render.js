import {headTransform} from './rig'
import {polygon} from './polygon'
import {sample} from './motion'
const ink=h=>parseInt('ff'+h.slice(5)+h.slice(3,5)+h.slice(1,3),16)
const palette=['','#80d7c4','#80d7c4','#e9dcca','#a998f6','#8bb9ff','#78e3e2','#ee968e','#f3b371','#f5d582']
// Distances in local torso units. Keep a small overlap at the jaw.
export function neckRise(body){
 return Math.max(-1.45,1.55*(body.neck/100-1)+body.headY*.018)
}
export function render(canvas,state){
 const {mode,body,y,p,template:style,shade,tint,border,wire,anim,frame,frames}=state
 const comic=mode==='Komik'
 const poly=mode==='Poligonal',flat=typeof mode==='string',n=flat?1024:mode,scale=n/64
 const target=flat?document.createElement('canvas'):canvas
 target.width=target.height=n
 const g=target.getContext('2d'),image=g.createImageData(n,n),color=new Uint32Array(image.data.buffer)
 const z=new Float32Array(n*n).fill(-1000),parts=new Uint16Array(n*n),regions=new Uint8Array(65536)
 const m=Object.fromEntries(Object.entries(body).map(([k,v])=>[k,v/100]))
 const motion=sample(anim,frame/frames)
 Object.assign(m,{auto:state.autoJoint,rig:anim?{head:state.rig?.head}:state.rig,ivory:style?.name==="Ivory",fork:state.handShape==="Jempol U",thumb:state.handShape!=="Bulat"?state.thumbSize/100:0,evenArms:state.evenArms,evenLegs:state.evenLegs,round:!poly,dense:poly&&style?.index===2,smooth:state.smooth,motion})
 if(state.hide)m.ears=0
 const rad=Math.PI/180,C=Math.cos(y*rad),S=Math.sin(y*rad),P=Math.cos(p*rad),Q=Math.sin(p*rad)
 const arm=Math.min(90,Math.max(0,(anim?Math.min(15,body.arms):body.arms)+motion.open))*rad,spread=anim?0:body.legs*rad
 m.rise=neckRise(body)
 const L=(16.65+14*m.length+m.rise)*m.height,H0=30*m.head
 const room=([0,0,2,.5,7,3][anim])*m.height,chin=(L-H0-room)/2-m.rise*m.height
 const hip=5.3*m.hip,chest=5.1*m.chest*(1+(motion.breath||0)),waist=4.5*m.waist
 const edge=chest*(1+.45*(m.shoulder-1)),socket=m.auto?Math.max(edge*.61,edge-.49*m.upper):edge+(m.smooth?-.22:.16)*m.upper
 const hipSocket=m.auto?Math.max(hip*.48,Math.min(hip*.64,hip-2.32*m.thigh)):m.smooth?Math.min(hip*.68,Math.max(hip*.4,hip-2.45*m.thigh)):Math.min(hip*.58,hip*.38+.55*m.thigh)
 const active=m.rig&&(m.rig[1]||m.rig[-1])
 const reach=Math.max(active?socket+13.6*m.reach+1:0,active?hipSocket+14*m.length+3:0,socket+12*m.reach*Math.sin(anim?Math.PI/2:arm)+2*m.hand,2.65*m.stance+14*m.length*Math.sin(spread)+2.5*m.foot)
 const fit=Math.min(56/(L+H0+room),28/(reach*m.height),27/(H0*.5*m.width+H0*.09*m.ears),28/(H0*(.5*m.skullDepth+.055*m.nose)))
 const profile=[[8.2,1.6,1.5,1.6],[6.2,edge,2.85,3.15*m.back],[4.25,chest,3.55*m.depth,3.35*m.back],[1.25,waist*.52+chest*.48,2.88,2.85],[0,waist,3.05*m.belly,2.58],[-1.9,waist*.6+hip*.4,3.12*m.belly,2.85],[-4.5,hip,3.12,3.95*m.seat],[-6.5,hip*.84,2.42,2.95*m.seat],[-7.2,hip*.33,1.4,1.55]]
 if(m.smooth){
  profile[1][0]=6.65;profile[6][0]=-4;profile[7][0]=-5.9;profile[7][1]=hip*.96
  profile.splice(1,0,[7.42,1.6+.6*(edge-1.6),2.3,2.4*m.back])
 }
 // Keep the shoulder rings fixed and extend the neck up into the head.
 const top=8+m.rise
 profile[0][0]=Math.max(7.65,Math.min(8.2,top+.2))
 if(top>8.25)profile.unshift([top,1.55,1.5,1.55])
 if(m.ivory){
  const base=profile.findIndex(row=>row[1]===1.6)
  profile[base]=[Math.max(7.65,top+.15),m.auto?1.68:2.45,2.1,2.1]
  if(m.smooth)profile[base+1]=[m.auto?7.1:7.25,edge*.93,3.1,3.1]
  for(const row of profile){
   const y=row[0]
   if(y===4.25)row[2]=2.85*m.depth
   if(y===1.25){row[2]=1.43*m.depth+1.53*m.belly;row[3]=3.32*m.back}
   if(y===0)row[3]=3.32*m.back
   if(y===-1.9)row[3]=3.45*m.back
   if(y===-4||y===-4.5)row[2]=3.05*m.belly
   if(y===-5.9||y===-6.5)row[2]=2.75*m.belly
  }
 }
 // Share the pelvis curve with the posterior thigh at the hip crease.
 const pelvis=profile.at(-3),crease=profile.at(-2)
 // Round the transition from the lower back into the pelvis.
 const lower=profile.at(-4),extra=Math.max(0,m.seat-1)
 lower[3]+=1.3*extra
 const upper=pelvis.map((v,i)=>lower[i]+.58*(v-lower[i]))
 upper[3]=lower[3]+.77*(pelvis[3]-lower[3])
 profile.splice(profile.length-3,0,upper)
 m.seatPeak=pelvis[3]
 m.seatY=pelvis[0]
 m.seatSpan=14*m.length*.46+5.35+m.seatY
 const u=(m.seatY-crease[0])/m.seatSpan
 crease[3]=m.seatPeak+(2.1*m.thigh-m.seatPeak)*u*u*(3-2*u)
 polygon({m,pose:+state.pose,arm,spread,profile,socket,hipSocket,hip,waist,chin,H0,fit,C,S,P,Q,n,z,color,parts,regions})
 // Project visible surface samples back onto the head-local axes.
 const rotate=headTransform(m.rig,H0)
 const axes=[[1,0,0],[0,1,0],[0,0,1]]
 for(const axis of axes){axis[1]+=H0*.125;rotate(axis);axis[1]-=H0*.125}
 const eyePaint=ink(state.eyeColor)
 function isEye(k){
  const u=(k%n/scale-32)/fit,v=(32-Math.floor(k/n)/scale)/fit,d=z[k]/fit
  const depth=P*d-Q*v
  const x=(C*u-S*depth)/H0,y=(P*v+Q*d-chin-(motion.lift+m.rise)*m.height)/H0-.125
  const h=(S*u+C*depth-(motion.travel||0)*m.height)/H0
  const dot=a=>x*a[0]+y*a[1]+h*a[2]
  if(dot(axes[2])<.115*m.skullDepth)return false
  const dx=(Math.abs(dot(axes[0])/m.width)-state.eyeGap/200)*100
  const dy=(dot(axes[1])+.125)*100-state.eyeY
  return (dx/.68)**2+dy*dy<=state.eyeSize**2
 }
 // Opposing depth samples cancel plane slopes and reveal concave folds.
 const taps=[]
 for(const radius of [.6,1.35,2.5]){
  const w=Math.max(1,Math.round(scale*radius)),q=Math.max(1,Math.round(w*.707))
  for(const off of [w,w*n,q*(n+1),q*(n-1)])taps.push([off,scale/w])
 }
 function foldShadow(k,head){
  let sum=0
  for(let i=0;i<taps.length;i++){
   const pair=taps[i],o=pair[0]
   if(!parts[k-o]||!parts[k+o])continue
   const curvature=(z[k-o]+z[k+o]-2*z[k])*pair[1]
   sum+=Math.min(1,Math.max(0,curvature-(head?.95:.05)))
  }
  const amount=Math.min(.86,sum/8)
  return flat?amount:Math.round(amount*4)/4
 }
 const group=[],brightness=[],colors=[]
 for(let r=1;r<=26;r++){
  const limb=r>=10,seg=r%10,major=limb?r-seg+(seg<=3?1:4):r===2?1:r
  group[r]=border===2&&limb?r:major
  const side=r<20?1:-1,stride=seg<=3?+state.pose+motion.step:-state.pose*Math.cos(arm)-motion.arm
  const away=limb?Math.max(0,side*P*(S-C*stride)/Math.hypot(1,stride)):0,back=P*(1-C)*.25
  brightness[r]=1-shade/100*(back+(1-back)*away)
  let paint=tint===1?(limb?(r<20?state.left:state.right):null):tint===2?palette[limb?major%10+3:major]:tint===3?palette[limb?seg+3:r]:null
  if(!tint&&style?.index===6)paint=r===3?'#9b9fa6':r>=10&&r<20?'#60636b':'#d7dbe3'
  colors[r]=paint?ink(paint):poly?0:ink(style?.skin||'#d6dae4')
 }
 // Soft directional shading for the ivory figurine.
 const stride=Math.max(1,Math.round(scale*.32))
 function clay(k){
  const sample=o=>parts[k+o]?Math.min(2,Math.max(-2,(z[k+o]-z[k])*scale/stride)):0
  const nx=(sample(-stride)-sample(stride))*.5
  const ny=(sample(n*stride)-sample(-n*stride))*.5
  const dot=(.48-.25*nx+.82*ny)/Math.hypot(nx,ny,1)
  return .72+.37*dot
 }
 // Collect silhouette and occlusion edges before drawing centered round strokes.
 const outer=[],inner=[],fill=comic?ink(state.fillColor):0
 const step=flat?3:Math.max(1,Math.round(scale/4)),offsets=[-step,step,-n*step,n*step],edges=[-1,1,-n,n]
 const outline=ink(style?.edge||'#292b3b'),divider=ink('#737b8a'),seam=ink('#343748')
 for(let k=0;k<parts.length;k++){
  const f=parts[k],r=regions[f]
  if(!r)continue
  if(comic){
   color[k]=state.eyes&&r===3&&isEye(k)?eyePaint:tint?colors[r]:fill
   let boundary=false,line=false
   for(const o of edges){
    const q=k+o,h=parts[q]
    if(!h){boundary=true;break}
    if(border&&group[r]!==group[regions[h]])line=true
    if(state.contours&&((r===3&&regions[h]!==3)||(z[k]-z[q]>.5&&(r!==regions[h]||r!==1))))line=true
   }
   if(boundary)outer.push(k)
   else if(line)inner.push(k)
   continue
  }
  const c=colors[r]||color[k],l=(m.ivory&&flat&&!poly?clay(k):1)*brightness[r]*(state.crease?1-foldShadow(k,r===3)*state.crease/100:1)*(poly&&colors[r]?.32+(color[k]&255)/304:1)
  color[k]=0xff000000|Math.min(255,(c&255)*l)|(Math.min(255,(c>>8&255)*l)<<8)|(Math.min(255,(c>>16&255)*l)<<16)
  if(poly&&wire)for(const o of edges)if(f>parts[k+o]){color[k]=divider;break}
  if(state.eyes&&r===3&&isEye(k))color[k]=eyePaint
  for(const o of offsets){
   const h=parts[k+o]
   if(!h){color[k]=outline;break}
   if(border&&group[r]>group[regions[h]])color[k]=seam
  }
 }
 if(comic){
  const paint=ink(state.lineColor)
  function stroke(list,radius){
   const disk=[]
   for(let y=-radius;y<=radius;y++)for(let x=-radius;x<=radius;x++)
    if(x*x+y*y<=radius*radius)disk.push(y*n+x)
   for(const k of list)for(const offset of disk)color[k+offset]=paint
  }
  stroke(inner,Math.max(1,Math.round(state.stroke*.55)))
  stroke(outer,state.stroke)
 }
 g.putImageData(image,0,0)
 if(flat){
  canvas.width=canvas.height=512
  const ctx=canvas.getContext('2d')
  ctx.imageSmoothingQuality='high';ctx.drawImage(target,0,0,512,512)
 }
}




