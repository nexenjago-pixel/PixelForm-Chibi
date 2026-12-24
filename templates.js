import ivory from './templates/8.png'
import a from './templates/1.png'
import b from './templates/2.png'
import c from './templates/3.png'
import d from './templates/4.png'
import e from './templates/5.png'
import f from './templates/6.png'
import g from './templates/7.png'

// Original viewport, and independent rig settings.
export const templates=[
 [a,'Ruby',[120,99,286,454],60,'#fff2f2','#96419f',{height:80,width:90,arms:25,legs:10,reach:95,upper:140,lower:145,hand:140,stance:85,thigh:95,calf:110,foot:85}],
 [b,'Pearl',[109,31,196,380],80,'#fff6f2','#d3a8a5',{height:105,width:85,arms:0,upper:100,lower:110,hand:110,hip:110,thigh:125,calf:135,stance:110,foot:105}],
 [c,'Studio',[63,44,544,786],'Poligonal','#d4d4dc','#757685',{height:140,head:65,arms:50,reach:130,calf:130,foot:125,stance:120,waist:80,ears:125},340],
 [d,'Sepia',[111,44,137,266],'Flat','#f8dfc8','#614535',{height:105,width:95,arms:30,upper:85,lower:85,hand:80,reach:95,hip:105,thigh:110,calf:120,foot:85}],
 [e,'Berry',[13,18,124,174],44,'#ffe0da','#7b4053',{height:85,width:110,arms:25,reach:75,chest:115,waist:120,hip:125,thigh:130,calf:135,length:80,foot:105,upper:125,lower:135,hand:125}],
 [f,'Kiwi',[165,110,400,626],60,'#ffddd1','#ae7772',{height:100,arms:40,reach:100,hip:120,waist:130,chest:115,thigh:125,calf:130,foot:105,upper:135,lower:140,hand:135,ears:125},340],
 [g,'Mono',[32,5,161,311],56,'#d7dae1','#121216',{height:140,head:85,width:110,arms:0,hip:100,chest:110,waist:105,thigh:115,calf:135,foot:105,upper:120,lower:120,hand:125,stance:110}],
 [ivory,'Ivory',[106,216,556,928],'Flat','#eeeae5','#585559',{height:140,head:70,width:100,neck:40,arms:0,chest:95,shoulder:80,waist:130,belly:140,depth:135,back:125,hip:125,seat:120,reach:105,upper:115,lower:155,hand:155,thigh:135,calf:125,foot:145,sole:140,stance:145,length:80},18]
].map(([src,name,crop,mode,skin,edge,body,yaw=0],index)=>{
 const image=new Image()
 image.src=src
 return {src,name,crop,mode,skin,edge,body,yaw,image,index}
})

export function drawSource(canvas,t){
 const [x,y,w,h]=t.crop
 canvas.width=w;canvas.height=h
 canvas.getContext('2d').drawImage(t.image,x,y,w,h,0,0,w,h)
}
