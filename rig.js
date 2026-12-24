export const joints={
 Kepala:[
  ['turn','Menoleh',-75,75],
  ['nod','Menunduk',-25,35],
  ['lean','Miring',-25,25]
 ],
 Lengan:[
  ['arms','Rentang bahu',0,90],
  ['lift','Ayunan ke depan',-35,130],
  ['twist','Putaran bahu',-60,60],
  ['elbow','Tekuk siku',0,140],
  ['wrist','Tekuk pergelangan',-55,65]
 ],
 Kaki:[
  ['legs','Bukaan paha',0,60],
  ['hipFlex','Angkat paha ke depan',0,110],
  ['yaw','Arah paha',-25,45],
  ['knee','Tekuk lutut',0,135],
  ['ankle','Angkat ujung kaki',-40,25]
 ]
}
const rad=Math.PI/180
export function angle(rig,side,key,base=0){
 const spec=Object.values(joints).flat().find(j=>j[0]===key)
 return Math.min(spec[3],Math.max(spec[2],rig?.[side]?.[key]??base))
}
function rot(p,i,j,degrees,origin=[0,0,0]){
 if(!degrees)return
 const a=degrees*rad,c=Math.cos(a),s=Math.sin(a),x=p[i]-origin[i],y=p[j]-origin[j]
 p[i]=origin[i]+x*c-y*s;p[j]=origin[j]+x*s+y*c
}
export function headTransform(rig,h){
 const {turn,nod,lean}=rig?.head||{},pivot=[0,h*.125,0]
 return p=>{
  rot(p,2,0,turn)
  rot(p,1,2,nod,pivot)
  rot(p,0,1,-lean,pivot)
 }
}
// Distal joints move in the local coordinate space of their parent.
export function limbTransform(rig,side,arm,root,mid,tip,spread){
 const a=rig?.[side]||{}
 const bend=arm?-a.elbow:a.knee,end=arm?-a.wrist:a.ankle
 const raise=arm?-a.lift:-a.hipFlex,turn=side*(arm?a.twist:a.yaw)
 if(!bend&&!end&&!raise&&!turn)return null
 const open=side*spread/rad
 const unroll=p=>rot(p,0,1,-open,root)
 unroll(mid);unroll(tip)
 return (p,t)=>{
  unroll(p)
  const weight=(center,width)=>Math.max(0,Math.min(1,.5+(t-center)/width))
  rot(p,1,2,end*weight(arm?.86:1,.12),tip)
  rot(p,1,2,bend*weight(.5,.16),mid)
  rot(p,2,0,turn,root)
  rot(p,1,2,raise,root)
  rot(p,0,1,open,root)
 }
}

