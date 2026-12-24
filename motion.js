export const motions=['Diam','Jalan','Lari','Idle','Lompat di tempat','Lompat langkah kecil']
export function sample(id,t){
 const a=t*2*Math.PI,s=Math.sin(a),c=Math.cos(a)
 const m={step:0,arm:0,knee:()=>0,bend:0,lift:0,sweep:0,elbow:0,open:0}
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
 }else if(id>=4){
  const small=id===5
  const flight=Math.max(0,Math.sin((t-.2)*Math.PI/.6))
  const squat=Math.max(0,Math.sin(t*5*Math.PI))*(t<.2?1:0)+Math.max(0,Math.sin((t-.8)*5*Math.PI))*(t>.8?1:0)
  m.lift=flight*(small?3:7)-squat*(small?.8:1.6)
  m.bend=.48*squat+.35*flight
  m.knee=()=>.96*squat+.84*flight
  m.open=flight*(small?12:53)
  m.sweep=-.38*squat+.45*flight
  if(small){m.travel=5*(.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,(t-.2)/.6)))-.5);m.step=.59*flight;m.arm=.7*flight}
 }
 return m
}
