import {headTransform,limbTransform} from './rig'
export function polygon({m,pose,arm,spread,profile,socket,hipSocket,hip,waist,chin,H0,fit,C,S,P,Q,n,z,color,parts,regions}){
 const motion=m.motion
 const combinedRig={
  ...m.rig,
  head:{
   turn:(m.rig?.head?.turn||0)+(motion.headTurn||0),
   nod:(m.rig?.head?.nod||0)+(motion.headNod||0),
   lean:(m.rig?.head?.lean||0)+(motion.headLean||0)
  }
 }
 const headPose=headTransform(combinedRig,H0)
 const baseArm=arm,baseSpread=spread
 const rad=Math.PI/180
 let bridge=null, transform=null,progress=()=>0
 let face=0, region=()=>3
 const tPitch=motion.torsoPitch||0,tRoll=motion.torsoRoll||0,tYaw=motion.torsoYaw||0
 const hasTorsoRot=!!(tPitch||tRoll||tYaw)
 function applyTorsoRot(pt,isHead){
  if(!hasTorsoRot)return
  // Rotate upper body (torso, arms, head) around pelvis pivot (0, -4, 0) in body units.
  const px=isHead?pt[0]/m.height:pt[0]
  const py=isHead?(pt[1]/m.height+8+m.rise):pt[1]
  const pz=isHead?pt[2]/m.height:pt[2]
  let x=px,y=py+4,z0=pz
  if(tYaw){const cy=Math.cos(tYaw),sy=Math.sin(tYaw),nx=x*cy+z0*sy;z0=-x*sy+z0*cy;x=nx}
  if(tPitch){const cp=Math.cos(tPitch),sp=Math.sin(tPitch),ny=y*cp-z0*sp;z0=y*sp+z0*cp;y=ny}
  if(tRoll){const cr=Math.cos(tRoll),sr=Math.sin(tRoll),nx=x*cr-y*sr;y=x*sr+y*cr;x=nx}
  y-=4
  if(isHead){pt[0]=x*m.height;pt[1]=(y-8-m.rise)*m.height;pt[2]=z0*m.height}
  else{pt[0]=x;pt[1]=y;pt[2]=z0}
 }
 function project(x,y,h,head){
  if(!head){x*=m.height;y=(y-8)*m.height;h*=m.height}
  y+=chin+(motion.lift+(head?m.rise:0))*m.height
  h+=(motion.travel||0)*m.height
  const d=C*h-S*x,k=n*fit/64
  return [n/2+k*(C*x+S*h),n/2-k*(P*y-Q*d),Q*y+P*d]
 }
 function triangle([x,y,d],[u,v,e],[a,b,h],paint){
  u-=x;v-=y;a-=x;b-=y
  const det=u*b-v*a
  if(Math.abs(det)<1e-6)return
  const left=Math.max(0,Math.ceil(x+Math.min(0,u,a))),right=Math.min(n-1,x+Math.max(0,u,a))
  const bottom=Math.min(n-1,y+Math.max(0,v,b))
  for(let j=Math.max(0,Math.ceil(y+Math.min(0,v,b)));j<=bottom;j++)
  for(let i=left;i<=right;i++){
   const r=((i-x)*b-(j-y)*a)/det,s=((j-y)*u-(i-x)*v)/det
   if(r< -1e-7||s< -1e-7||r+s>1.0000001)continue
   const k=j*n+i,t=d+r*(e-d)+s*(h-d)
   if(t>z[k]+1e-5){z[k]=t;color[k]=paint;parts[k]=face}
  }
 }
 let skull=false,upperBody=false
 let torsoPass=false,armPass=0
 const socketRows=[]
 const bottom=profile.findIndex(r=>r[0]===4.25)+2
 function stitch(last,ring,row,divisions){
  const count=last.length
  for(let i=0;i<count;i++){
    if(torsoPass&&row>(bottom-2)*divisions&&row<=bottom*divisions){
     const sector=i% (count/2)
     if(sector>=count/8&&sector<3*count/8)continue
    }
    const j=(i+1)%count,A=last[i],B=ring[i],D=ring[i],E=ring[j]
    const B2=last[j]
    const [u,v,w]=E.map((q,k)=>q-A[k]),[r,s,t]=D.map((q,k)=>q-B2[k])
    const k=n*fit/64,X=(v*t-w*s)*k,Y=(w*r-u*t)*k,Z=u*s-v*r
    const l=Math.round(183+66*Math.sign(Z)*(.58*X-.66*Y+.46*Z)/(Math.hypot(X,Y,Z)||1))
    const paint=0xff000000|l|((l+3)<<8)|(Math.min(255,l+12)<<16)
    regions[++face]=region(Math.ceil(row/divisions))
    triangle(A,B2,E,paint);triangle(A,E,D,paint)
   }
 }
 // Each row describes a cross section along a local axis.
 function mesh(rows,count=10,angle=0,head=false,tilt=()=>0,basis=null){
  const divisions=m.round?5:m.dense?2:1
  if(divisions>1){
   count*=m.round?4:2
   const points=rows.map(([x,y,h,w,f=w,b=f])=>[x,y,h,w,f,b])
   rows=[points[0]]
   for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],p=points[i-2]||a,q=points[i+1]||b
    for(let j=1;j<=divisions;j++){
     const t=j/divisions
     rows.push(a.map((v,k)=>v+(b[k]-v)*t*t*(3-2*t)+.5*t*(1-t)*((1-t)*(b[k]-p[k])-t*(q[k]-v))))
    }
   }
  }
  const ca=Math.cos(angle),sa=Math.sin(angle)
  let last,row=0
  for(const [x,y,h,w,f=w,rear=f] of rows){
   const phase=progress(x,y)
   const ring=Array.from({length:count},(_,i)=>{
    const t=i*2*Math.PI/count,l=w*Math.sin(t),c=Math.cos(t)
    const a=tilt(row/divisions),depth=c*(c>0?f:rear)
    const point=[x+l*ca,y+l*sa+depth*Math.sin(a),h+depth*Math.cos(a)]
    if(basis){
     const mix=Math.min(1,Math.max(0,(row/divisions-basis.start)/2))
     for(let j=0;j<3;j++){
      const target=[x,y,h][j]+l*basis.right[j]+depth*basis.forward[j]
      point[j]+=mix*(target-point[j])
     }
    }
    if(basis?.sculpt && row>=6*divisions)basis.sculpt(point,t)
    if(skull){
     const level=point[1]/H0
     const forward=Math.max(0,c)
     const nx=point[0]/(H0*m.width)
     const a=(level-m.noseLevel)
     const low=Math.max(.365,m.noseLevel+.075)
     const u=Math.max(0,Math.min(1,(level-low)/(1-low)))
     const dome=16*u*u*(1-u)*(1-u)
     const rise=Math.min(1,u/.32),fall=Math.min(1,(1-u)/.57)
     const plateau=rise*rise*(3-2*rise)*fall*fall*(3-2*fall)
     const forehead=.086*m.forehead*plateau+.048*m.browCurve*dome
     if(chibi){
      // Unified anime chibi profile ("Good" ref): gentle brow dip -> crisp tiny nose -> seamless slope directly into chin -> clean jawline.
      const faceMask=Math.min(1,level*16,(1-level)*16)*forward**2
      const bridge=Math.exp(-((nx/.34)**2)-((a-.13)/.115)**2)
      const tip=Math.exp(-((nx/.14)**2)-(a/(a<0?.095:.055))**2)
      // Continuous wedge from nose tip down to crisp chin corner (level ~0.075) with zero dip/notch in between.
      const chinY=.075
      const span=Math.max(.08,m.noseLevel-chinY)
      const s0=Math.max(0,Math.min(1,(level-chinY)/span))
      const inLower=level>=chinY&&level<=m.noseLevel?1:level<chinY?Math.exp(-(((chinY-level)/.028)**2)):Math.exp(-(((level-m.noseLevel)/.04)**2))
      const lowerSlope=inLower*(.72+.28*s0)*Math.exp(-((nx/.38)**2))
      const chinCorner=Math.exp(-((nx/.34)**2)-(((level-chinY)/.052)**2))
      point[2]=point[2]*m.skullDepth+H0*forward**2*forehead+H0*faceMask*(.062*m.nose*tip+.078*m.chinCurve*lowerSlope+.042*m.chinCurve*chinCorner-.045*m.noseCurve*bridge)
     }else{
      const tip=Math.exp(-((nx/.085)**2)-(a/(a<0?.049:.072))**2)
      const bridge=Math.exp(-((nx/.19)**2)-((a-.105)/.112)**2)
      const jaw=Math.exp(-(((level-.115)/.124)**2))
      point[2]=point[2]*m.skullDepth+H0*forward**2*forehead+H0*Math.min(1,level*16,(1-level)*16)*forward**2*(.092*m.nose*tip-.083*m.noseCurve*bridge+.069*m.chinCurve*jaw)
     }
    }
    if(head){headPose(point);applyTorsoRot(point,true)}
    else{
     if(transform)transform(point,phase)
     if(upperBody)applyTorsoRot(point,false)
    }
    if(basis?.rim && row===(rows.length-1))basis.rim[i]=point
    return project(...point,head)
   })
   if(row===1&&bridge)bridge(last,divisions,ring)
   if(torsoPass&&row>=(bottom-2)*divisions&&row<=bottom*divisions)socketRows.push(ring)
   if(armPass&&row===3*divisions)joinShoulder(armPass,ring,divisions)
   if(last&&(!armPass||row>3*divisions))stitch(last,ring,row,divisions)
   last=ring;row++
  }
  return last
 }
 const round=m.shape===1||(!m.shape&&m.ivory)
 const chibi=m.shape===2
 // For Chibi ("Good" ref): spherical full back cranium curving smoothly into neck, sleek unified front face tapering cleanly to chin.
 const sections=round?Array.from({length:21},(_,i)=>[.5+.5*Math.cos(i*Math.PI/20),.5*Math.sin(i*Math.PI/20)]):
  chibi?[[1,0],[.988,.115],[.955,.22],[.89,.33],[.79,.425],[.67,.482],[.54,.502],[.43,.492],[.33,.466],[.25,.435],[.18,.405],[.12,.372],[.075,.335],[.036,.24],[.012,.12],[0,0]]:
  [[1,0],[.96,.25],[.88,.38],[.75,.465],[.56,.5],[.43,.479],[.3,.45],[.19,.414],[.09,.34],[.035,.23],[0,0]]
 const sculpt=m.nose||m.noseCurve||m.chinCurve||chibi
 const rings=sections.map(([y,r])=>{
  if(chibi){
   // Spherical back occiput (generous round back cranium) vs slightly tucked lower-front face before unified nose-chin slope.
   const backR=Math.sqrt(Math.max(0,y*(1-y)))
   const rear=Math.max(r*.92,backR*(y<.22?.88:1.02))*H0
   const front=r*(y<.34?.88:.94)*H0
   return [0,y*H0,0,r*H0*m.width,front,rear]
  }
  return [0,y*H0,!round&&y<.4?.035*H0:0,r*H0*m.width,r*H0*(round?1:.94)]
 })
 if(sculpt){
  // Extra horizontal loops resolve the nose and unified chibi chin even in polygon mode.
  for(let i=rings.length-1;i>0;i--){
   const a=rings[i-1],b=rings[i]
   if(a[1]<.04*H0||b[1]>.62*H0)continue
   const steps=Math.ceil((a[1]-b[1])/(.022*H0))
   rings.splice(i,0,...Array.from({length:steps-1},(_,j)=>a.map((v,k)=>v+(b[k]-v)*(j+1)/steps)))
  }
 }
 skull=true
 mesh(rings,sculpt?32:round?24:16,0,true)
 skull=false
 region=()=>1
 const torso=m.auto?profile.slice(0,-2):[...profile,[-7.6,0,0,0]]
 torsoPass=m.auto
 upperBody=true
 const rim=mesh([[Math.max(9,9+m.rise),0,0,0],[Math.max(8.6,8.6+m.rise),1.65,1.6,1.6],...torso].map(([y,w,f,b])=>[0,y,0,w,f,b]),m.auto?16:12)
 upperBody=false
 torsoPass=false
 // Match each armpit opening to its moving arm using both rings' edge parameters.
 function joinShoulder(side,armRing,divisions){
  const n=socketRows[0].length,h=socketRows.length-1,w=n/4
  const edge=[]
  const vertex=(i,j)=>socketRows[j][(n+side*(n/8+i))%n]
  for(let j=h/2;j>0;j--)edge.push(vertex(0,j))
  for(let i=0;i<w;i++)edge.push(vertex(i,0))
  for(let j=0;j<h;j++)edge.push(vertex(w,j))
  for(let i=w;i>0;i--)edge.push(vertex(i,h))
  for(let j=h;j>h/2;j--)edge.push(vertex(0,j))
  const knots=new Set()
  for(const ring of [edge,armRing])for(let i=0;i<ring.length;i++)knots.add(i/ring.length)
  const params=[...knots].sort((a,b)=>a-b)
  function at(ring,t){
   const u=t*ring.length,i=Math.floor(u)
   return ring[i].map((v,k)=>v+(u-i)*(ring[(i+1)%ring.length][k]-v))
  }
  const start=params.map(t=>at(edge,t))
  const end=params.map(t=>at(armRing,side>0?t:(1-t)%1))
  const raised=Math.sin(((m.rig?.[side]?.arms??(baseArm*180/Math.PI))*Math.PI)/180)
  const control=params.map(t=>{
   const angle=t*2*Math.PI,up=Math.sin(angle),front=Math.cos(angle)
   const width=1.65*m.upper
   const x=socket+width*(.66+.73*up)
   const pt=[side*x,5.94+up*width+.57*raised*Math.max(0,up),front*width*1.24]
   applyTorsoRot(pt,false)
   return project(...pt,false)
  })
  let last=start
  const steps=3*divisions
  for(let j=1;j<=steps;j++){
   const t=j/steps
   const ring=start.map((p,i)=>p.map((v,k)=>v*(1-t)**2+2*t*(1-t)*control[i][k]+t*t*end[i][k]))
   const saved=region
   if(t<.36)region=()=>1
   stitch(last,ring,1,1)
   region=saved;last=ring
  }
  armPass=0
 }
 // Each leg takes half the pelvic rim and shares the inner seam with the other leg.
 function joinHip(side,legRing,divisions,next){
  const count=legRing.length,half=rim.length/2
  const seam=Array.from({length:count},(_,i)=>{
   const j=(count+side*i+count/12)%count
   if(j<=half)return rim[(rim.length+side*j)%rim.length]
   const a=Math.PI*(j-half)/(count-half),v=(1-Math.cos(a))*.5
   const [y,,front,rear]=torso.at(-1)
   const pt=[0,y-(7.12+y)*Math.sin(a),front*v-rear*(1-v)]
   applyTorsoRot(pt,false)
   return project(...pt,false)
  })
  let last=seam
  const steps=divisions*3
  for(let row=1;row<=steps;row++){
   const t=row/steps,s=t*t*(3-2*t)
   const ring=legRing.map((end,i)=>{
    const start=seam[i]
    return start.map((v,k)=>{
     const vertical=k===1?P*n*fit/64:k===2?-Q:0
     const j=(count+side*i+count/12)%count
     const inner=j>half?Math.sin(Math.PI*(j-half)/(count-half)):0
     const slope=(1-inner)*3.5*m.height*vertical
     const tail=(next[i][k]-end[k])*divisions*(m.evenLegs?1.7:1.9)
     const tangent=Math.max(-Math.abs(end[k]-v)*2.2,Math.min(Math.abs(end[k]-v)*2.2,tail))
     return v+(end[k]-v)*s+t*(1-t)*((1-t)*slope-t*tangent)
    })
   })
   const saved=region
   if(t<.57)region=()=>1
   stitch(last,ring,1,1)
   region=saved;last=ring
  }
 }
 for(const side of [-1,1]){
  const joint=m.rig?.[side]
  const sideOpen=motion.openOf?motion.openOf(side):null
  const arm=joint?.arms==null?(sideOpen!=null?Math.min(90,Math.max(0,sideOpen))*rad:baseArm):joint.arms*rad
  const sideSpread=motion.spreadOf?motion.spreadOf(side):null
  const spread=joint?.legs==null?(sideSpread!=null?sideSpread*rad:baseSpread):joint.legs*rad
  const base=side===1?10:20
  region=()=>3
  const ear=m.ears*H0
  // Ear sits right at/just behind vertical centerline ("Good" ref).
  const earZ=chibi?-.02*H0:0
  if(ear)mesh([[.11,0],[.08,.067],[.02,.085],[-.065,.06],[-.1,0]].map(([y,r])=>[side*.453*H0*m.width,.255*H0+y*ear,earZ,r*ear,r*ear*.65]),8,0,true)
  const leg=14*m.length,ankle=2.65*m.stance
  const legs=[[0,0],[.025,2.25],[.16,2.5],[.33,2.32],[.48,1.92],[.54,1.86],[.68,2.09],[.84,1.86],[1,1.45],[1.06,0]]
  if(m.smooth){
   legs[0]=[-.12,0]
   legs[1]=[-.045,2.42]
   legs.splice(5,0,[.51,1.89])
  }
  const swing=motion.stepOf?motion.stepOf(side):motion.step*side
  const knee=motion.knee(side)
  const thigh=swing+motion.bend, shin=thigh-knee
  // Foot follows shin angle smoothly (clamped so ankle stays natural).
  const footPitch=Math.max(-.85,Math.min(.42,shin<0?shin*.55:shin*.35))
  const blendTilt=(i,a,b,lo,hi)=>{const u=Math.max(0,Math.min(1,(i-lo)/(hi-lo)));return a+(b-a)*u}
  const dy=f=>Math.min(.5,f)*(1-Math.cos(thigh))+Math.max(0,f-.5)*(1-Math.cos(shin))
  const dz=f=>Math.min(.5,f)*Math.sin(thigh)+Math.max(0,f-.5)*Math.sin(shin)
  const shoulder=motion.armOf?motion.armOf(side):(-side*motion.arm+motion.sweep)
  const elbowBend=motion.elbowOf?motion.elbowOf(side):motion.elbow
  const elbow=shoulder+elbowBend
  const armY=f=>Math.min(.5,f)*Math.cos(shoulder)+Math.max(0,f-.5)*Math.cos(elbow)
  const armZ=f=>Math.min(.5,f)*Math.sin(shoulder)+Math.max(0,f-.5)*Math.sin(elbow)
  const legAt=f=>[side*(hipSocket*(1-f)+ankle*f+leg*f*Math.sin(spread)),-5.35-(leg+.65)*f*Math.cos(spread),0]
  transform=limbTransform(m.rig,side,false,legAt(0),legAt(.5),legAt(1),spread)
  progress=(x,y)=>(-5.35-y)/((leg+.65)*Math.cos(spread))
  // Shape only the back of each ring, before joint rotation.
  function rearThigh(f,w){
   if(!w||f>=.46)return w
   const t=Math.max(0,Math.min(1,(5.35+(leg+.65)*f+m.seatY)/m.seatSpan))
   const weight=1-t*t*(3-2*t)
   return w+(m.seatPeak-w)*weight
  }
  // Rotate foot drop perpendicular to the tilted ring plane: (-cos(a), +sin(a)) · (+sin(a), +cos(a)) = 0.
  const cf=Math.cos(footPitch),sf=Math.sin(footPitch)
  const footDrop=(ax,ay,az,drop)=>[ax,ay-drop*cf,az+drop*sf]
  bridge=m.auto?((ring,d,next)=>joinHip(side,ring,d,next)):null
  if(m.evenLegs){
   // A single continuous tube from the hip through the ankle to the sole.
   region=()=>base+1
   const rows=[[-.13,0],[-.045,.86],[.07,1],[.25,1],[.49,1],[.53,1],[.75,1],[.92,1],[1,1]].map(([f,cap])=>{
    const t=Math.min(1,Math.max(0,f))
    const w=cap*(2.42*m.thigh*(1-t)**2+4.45*m.calf*t*(1-t)+2.24*m.foot*t*t)
    return [side*(hipSocket*(1-f)+ankle*f+leg*f*Math.sin(spread)),-5.35-(leg+.65)*(f-dy(f))*Math.cos(spread),side*pose*f*5+leg*dz(f),w,w*(1+.22*t*t*m.sole),rearThigh(f,w)]
   })
   const [ax,ay,az]=rows.at(-1)
   for(const [drop,r,d] of (m.ivory?[[.5,2.47,4.12],[1.45,2.54,4.5],[2.4,2.5,4.48],[2.63,2.28,4.1],[2.65,0,0]]:[[1,2.25,3.72],[2,2.17,4],[2.55,1.65,3.2],[2.65,0,0]]))
    rows.push([...footDrop(ax,ay,az,drop),r*m.foot,d*m.sole,r*m.sole])
   if(m.auto)rows.splice(0,3)
   mesh(rows,12,side*spread,false,i=>{const k=i+(m.auto?3:0);return k<4.5?blendTilt(k,thigh,shin,3.2,4.8):k<8?blendTilt(k,shin,footPitch,6.8,8.2):footPitch})
  }else{
  if(m.auto){legs.splice(0,2);legs.pop()}
  region=i=>base+(i>=legs.length?3:legs[i][0]<=.51?1:2)
  const legRows=legs.map(([f,r])=>{
   const w=r*(m.smooth?m.thigh+(m.calf-m.thigh)*Math.min(1,Math.max(0,(f-.33)/.35)):f<.5?m.thigh:m.calf)
   return [side*(hipSocket*(1-f)+ankle*f+leg*f*Math.sin(spread)),-5.35-(leg+.65)*(f-dy(f))*Math.cos(spread),side*pose*f*5+leg*dz(f),w,w,rearThigh(f,w)]
  })
  const ax=side*(ankle+leg*Math.sin(spread)),ay=-6-leg*(1-dy(1))*Math.cos(spread),az=side*pose*5+leg*dz(1)
  const footRows=[[1.6,0,0],[.65,1.55,1.7],[-.55,2.16,3.4],[-1.5,2.38,4.3],[-2.45,2.36,4.25],[-2.65,0,0]].map(([y,r,d])=>[...footDrop(ax,ay,az,-y),r*m.foot,d*m.sole,r*m.sole])
  if(m.auto){
   const last=legRows.at(-1)
   last[3]=1.3*m.calf+.35*m.foot
   last[4]=last[5]=last[3]
   mesh([...legRows,...footRows.slice(2)],12,side*spread,false,i=>i<3?blendTilt(i,thigh,shin,1.5,3):i<legs.length?blendTilt(i,shin,footPitch,legs.length-1.5,legs.length):footPitch)
  }else{
   mesh(legRows,12,side*spread,false,i=>blendTilt(i,thigh,shin,3.2,4.8))
   progress=()=>1.1
   region=()=>base+3
   mesh(footRows,10,side*spread,false,()=>footPitch)
  }
  }
  bridge=null
  upperBody=true
  const end=m.ivory?hip+1.87*m.hand:Math.max(hip,waist,ankle+2.4*m.thigh)+2.3*m.hand+.5
  const armAt=f=>[side*(socket+12*m.reach*f*Math.sin(arm)+Math.max(0,end-socket)*f*(1-Math.sin(arm))),5.85-12*m.reach*f*Math.cos(arm),0]
  transform=limbTransform(m.rig,side,true,armAt(0),armAt(.5),armAt(.86),arm)
  const armSpan=armAt(1)[0]-armAt(0)[0]
  progress=(x,y)=>arm>1?(x-side*socket)/armSpan:(5.85-y)/(12*m.reach*Math.cos(arm))
  function armRadius(f,r){
   if(!m.evenArms)return r*(m.smooth?m.upper+(m.lower-m.upper)*Math.min(1,Math.max(0,(f-.25)/.38))+(m.hand-m.lower)*Math.min(1,Math.max(0,(f-.74)/.24)):f<.5?m.upper:f<.9?m.lower:m.hand)
   const t=Math.max(0,Math.min(1,f))
   const cap=f<0?r/1.67:f>1?r/1.67:1
   return cap*(1.67*m.upper*(1-t)**2+3.24*m.lower*t*(1-t)+1.62*m.hand*t*t)
  }
  region=m.evenArms?()=>base+4:i=>base+(i<=5?4:i<=7?5:6)
  const rows=[[-.13,0],[-.08,1.29],[0,1.67],[.21,1.65],[.44,1.42],[.52,1.4],[.63,1.52],[.83,1.17]]
  if(!m.evenArms)rows.push([.94,1.67],[1.04,1.48],[1.13,0])
  const armRows=rows.map(([f,r])=>[
   armAt(Math.max(0,f))[0]+(m.ivory&&f>0?side*.88*Math.sin(f*Math.PI)*Math.cos(arm):0)+side*12*m.reach*Math.min(0,f)*Math.sin(arm),
   5.85-12*m.reach*armY(f)*Math.cos(arm),(12*m.reach*armZ(f)-side*pose*f*5+(m.ivory?3.65*f:0))*Math.cos(arm),armRadius(f,r)
  ])
  if(m.auto){
   armPass=side
   // Give the inner arm enough clearance when the chest widens.
   const clearance=profile[bottom-2][1]+1.07*m.upper
   const shift=Math.max(0,clearance-side*armRows[3][0])*Math.cos(arm)
   for(let i=3;i<=7;i++){
    const t=(rows[i][0]-.21)/.62
    armRows[i][0]+=side*shift*(1-t)**2
   }
  }
  if(m.evenArms){
   // Orient the rounded cap and thumb along the moving forearm, rotated by thumbAngle.
   const R=(m.ivory?1.82:1.62)*m.hand
   const origin=[armAt(1)[0],5.85-12*m.reach*armY(1)*Math.cos(arm),(12*m.reach*armZ(1)-side*pose*5+(m.ivory?3.65:0))*Math.cos(arm)]
   const delta=origin.map((v,i)=>v-armRows.at(-1)[i])
   const axis=delta.map(v=>v/Math.hypot(...delta))
   const angle=Math.atan2(axis[0],-axis[1])
   const baseInward=[-side*Math.cos(angle),-side*Math.sin(angle),0]
   const rawFwd=[-axis[0]*axis[2],-axis[1]*axis[2],1-axis[2]**2]
   const fLen=Math.hypot(...rawFwd)||1
   const baseFwd=rawFwd.map(v=>v/fLen)
   const ta=(m.thumbAngle||0)*rad
   const cta=Math.cos(ta),sta=Math.sin(ta)
   const inward=baseInward.map((v,i)=>v*cta+baseFwd[i]*sta)
   const fwdUnit=baseFwd.map((v,i)=>v*cta-baseInward[i]*sta)
   const basis={right:inward.map(v=>-side*v),forward:fwdUnit,start:6}
   const point=(along,inside,front,r)=>[...origin.map((v,i)=>v+R*(along*axis[i]+inside*inward[i]+front*fwdUnit[i])),r*R]
   for(const a of [0,Math.PI/6,Math.PI/3,Math.PI/2])
    armRows.push(point(Math.sin(a),0,0,Math.cos(a)))
   const phase=progress
   progress=(x,y)=>phase(x,y)>.93?1:phase(x,y)
   if(m.fork){
    // Split one wrist ring at the web, then round off both branches.
    armRows.length=8
    basis.start=5
    basis.rim=[]
    const wrist=mesh(armRows,24,side*arm,false,i=>i<5?shoulder:elbow,basis)
    const N=wrist.length/2, size=m.thumb, web=.24, thick=.42*size
    const local=(a,x,z)=>{
     const v=point(a,x,z,0)
     if(transform)transform(v,1)
     applyTorsoRot(v,false)
     return v.slice(0,3)
    }
    const projectLocal=v=>project(...v,false)
    const roots=[]
    for(let b=0;b<2;b++){
     const isThumb=b===0?side<0:side>0
     const radius=isThumb?thick:.68
     const center=web+(isThumb?radius:-radius)
     const ring=Array.from({length:N},(_,i)=>{
      const t=2*Math.PI*i/N
      return local(-.25,center+(isThumb?-1:1)*radius*Math.cos(t),(b?-1:1)*radius*Math.sin(t))
     })
     roots.push(ring)
    }
    const split=roots.flat()
    let prev=wrist
    const steps=m.round?8:3
    for(let j=1;j<=steps;j++){
     const q=j/steps
     const ring=split.map((v,i)=>{
      const t=2*Math.PI*i/(2*N)
      const start=basis.rim[i]
      const target=v.map((x,k)=>start[k]+q*(x-start[k]))
      const middle=local(-.25,-side*Math.sin(t),Math.cos(t))
      for(let k=0;k<3;k++)target[k]+=q*(1-q)*(middle[k]-v[k])*1.24
      return projectLocal(target)
     })
     stitch(prev,ring,1,1);prev=ring
    }
    for(let b=0;b<2;b++){
     const thumb=b===0?side<0:side>0
     let last=roots[b].map(projectLocal)
     const path=thumb?[[.14,.18,.98],[.32,.29,.9],[.5,.33,.76],[.6,.34,.5],[.66,.34,0]]:[[.2,-.09,1],[.51,-.1,.98],[.79,-.08,.86],[.99,-.04,.58],[1.09,0,0]]
     const r=thumb?thick:.68
     const levels=[[0,0,1],...path]
     const steps=m.round?4:1
     for(let i=1;i<levels.length;i++)for(let sub=1;sub<=steps;sub++){
      const q=sub/steps,u=levels[i-1],v=levels[i],before=levels[i-2]||u,after=levels[i+1]||v
      const [a,x,w]=u.map((value,j)=>value+(v[j]-value)*q*q*(3-2*q)+.5*q*(1-q)*((1-q)*(v[j]-before[j])-q*(after[j]-value)))
      const ring=last.map((_,i)=>{
       const t=2*Math.PI*i/N
       return projectLocal(local(-.25+a*(thumb?size:1),web+(thumb?r:-r)+x*(thumb?size:1)+(thumb?-1:1)*r*w*Math.cos(t),(b?-1:1)*r*w*Math.sin(t)))
      })
      stitch(last,ring,1,1);last=ring
     }
    }
    upperBody=false
    continue
   }
   if(m.thumb){
    // Stretch a continuous patch of palm vertices along the thumb axis.
    const size=m.thumb, width=.44+.24*size
    const direction=axis.map((v,j)=>R*size*(.43*v+.55*inward[j]+.29*basis.forward[j]))
    basis.sculpt=(p,t)=>{
     const h=((p[0]-origin[0])*axis[0]+(p[1]-origin[1])*axis[1]+(p[2]-origin[2])*axis[2])/R
     const arc=Math.acos(Math.min(1,Math.max(-1,Math.cos(t+side*Math.PI/3))))
     const d=Math.hypot(arc/width,(h+.29)/(width*1.15))
     if(d>=1)return
     const weight=(1-d**3.4)**2
     for(let j=0;j<3;j++)p[j]+=direction[j]*weight
    }
    // Intermediate rings keep the thumb root rounded on short and long arms.
    const start=armRows[7],stop=armRows[8]
    armRows.splice(8,0,...[.25,.5,.75].map(t=>start.map((v,j)=>v+(stop[j]-v)*t)))
    basis.start=5
   }
   mesh(armRows,m.thumb?24:12,side*arm,false,i=>blendTilt(i,shoulder,elbow,4,5.6),basis)
  }else mesh(armRows,8,side*arm,false,i=>blendTilt(i,shoulder,elbow,4,5.6))
  upperBody=false
 }
}
