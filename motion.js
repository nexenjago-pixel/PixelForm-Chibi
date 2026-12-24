export const motions=[
 'Diam','Jalan','Lari','Idle','Lompat di tempat','Lompat langkah kecil',
 'Guard','Punch','Hurt kepala','Hurt perut','Sprint','Lari panik'
]

export function sample(id,t){
 const a=t*2*Math.PI,s=Math.sin(a),c=Math.cos(a)
 const m={
  step:0,arm:0,knee:()=>0,bend:0,lift:0,sweep:0,elbow:0,open:0,
  torsoPitch:0,torsoRoll:0,torsoYaw:0,headNod:0,headLean:0,headTurn:0
 }
 if(id===1||id===2){
  const run=id===2
  m.step=s*(run?.91:.52)
  m.arm=s*(run?.94:.55)
  m.elbow=run?1.15:.22
  m.sweep=-m.elbow*.5
  m.knee=side=>(run?.28:.06)+(run?1.14:.63)*Math.max(0,side*c)
  m.lift=run?1.4*s*s-.55:-1.35*s*s
 }else if(id===3){
  m.lift=.18*s;m.open=4*s;m.breath=.035*s;m.sweep=.055*c;m.elbow=.08
 }else if(id===4||id===5){
  const small=id===5
  const flight=Math.max(0,Math.sin((t-.2)*Math.PI/.6))
  const squat=Math.max(0,Math.sin(t*5*Math.PI))*(t<.2?1:0)+Math.max(0,Math.sin((t-.8)*5*Math.PI))*(t>.8?1:0)
  m.lift=flight*(small?3:7)-squat*(small?.8:1.6)
  m.bend=.48*squat+.35*flight
  m.knee=()=>.96*squat+.84*flight
  m.open=flight*(small?12:53)
  m.sweep=-.38*squat+.45*flight
  if(small){m.travel=5*(.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,(t-.2)/.6)))-.5);m.step=.59*flight;m.arm=.7*flight}
 }else if(id===6){
  // Guard / Menangkis (ref Mixamo.webm)
  const g=.5-.5*c
  m.spreadOf=()=>17
  m.stepOf=side=>side>0?.22:-.24
  m.knee=()=>.32+.06*g
  m.lift=-.75+.18*g
  m.armOf=side=>(side>0?.65:.52)+.55*g
  m.elbowOf=()=>1.05+.82*g
  m.openOf=()=>12-5*g
  m.torsoPitch=.08+.07*g
  m.torsoYaw=.22
  m.headNod=5*g
  m.headTurn=-10
 }else if(id===7){
  // Punch / Pukulan lurus (ref Mixamo_(3).webm)
  const p=Math.pow(Math.max(0,Math.sin(Math.min(1,t/.55)*Math.PI)),.7)
  m.spreadOf=()=>19
  m.stepOf=side=>side>0?.34:-.36
  m.knee=side=>side>0?.38+.12*p:.24
  m.lift=-.85-.25*p
  m.travel=1.5*p
  m.armOf=side=>side<0?1.05+.52*p:1.12-.18*p
  m.elbowOf=side=>side<0?1.7*(1-p):1.85
  m.openOf=side=>side<0?12*(1-p):6
  m.torsoPitch=.1+.18*p
  m.torsoYaw=.2-.58*p
  m.headTurn=-10+22*p
 }else if(id===8){
  // Hurt kepala / Terhempas samping-belakang (ref Mixamo_(1).webm)
  const hit=Math.pow(Math.max(0,Math.sin(Math.min(1,t/.52)*Math.PI)),.65)
  const rec=Math.max(0,Math.sin(Math.max(0,(t-.45)/.55)*Math.PI))
  m.spreadOf=()=>21
  m.stepOf=side=>side>0?.18:-.22
  m.knee=()=>.34+.18*hit+.12*rec
  m.lift=-.8-.45*hit-.35*rec
  m.travel=-1.7*hit
  m.torsoPitch=-.42*hit+.22*rec
  m.torsoRoll=.34*hit
  m.torsoYaw=-.26*hit
  m.headNod=-24*hit+14*rec
  m.headLean=22*hit
  m.armOf=side=>side<0?.9-.52*hit:1.05-.25*hit
  m.elbowOf=side=>side<0?1.5-1.15*hit:1.75
  m.openOf=side=>side<0?14+60*hit:10+8*hit
 }else if(id===9){
  // Hurt perut / Gut hit (ref Mixamo_(2).webm)
  const h=Math.pow(Math.max(0,Math.sin(Math.min(1,t/.78)*Math.PI)),.75)
  m.spreadOf=()=>21
  m.stepOf=side=>side>0?.14:-.16
  m.knee=()=>.28+.62*h
  m.lift=-.7-1.9*h
  m.torsoPitch=.1+.82*h
  m.headNod=26*h
  m.armOf=()=>1.02-.52*h
  m.elbowOf=()=>1.65-.3*h
  m.openOf=()=>10-6*h
 }else if(id===10){
  // Sprint / Dash condong (ref 2B PNG + Pin_on_아트.mp4 kiri), seimbang untuk proporsi kepala chibi
  m.torsoPitch=.36
  m.headNod=-12
  m.step=s*.98
  m.arm=s*.78
  m.elbow=1.02
  m.sweep=-.46
  m.knee=side=>.18+1.14*Math.max(0,side*c)
  m.lift=1.45*s*s-.85
 }else if(id===11){
  // Lari panik (ref Pin_on_아트.mp4 kanan)
  m.torsoPitch=.16
  m.headNod=-5
  m.step=s*.64
  m.knee=side=>.35+1.15*Math.max(0,side*c)
  m.lift=1.1*s*s-.45
  m.armOf=side=>1.32+.22*Math.sin(a+(side>0?0:Math.PI))
  m.elbowOf=()=>.22+.12*Math.abs(s)
  m.openOf=()=>14
 }
 return m
}
