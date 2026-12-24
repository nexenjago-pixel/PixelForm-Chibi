import {joints,angle} from './rig'
import React,{useState,useRef,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {templates,drawSource} from './templates'
import {render,neckRise} from './render'
import {motions} from './motion'

const views=[['Depan',0,0],['Depan kiri',315,0],['Kiri',270,0],['Belakang kiri',225,0],['Belakang',180,0],['Belakang kanan',135,0],['Kanan',90,0],['Depan kanan',45,0],['Atas',0,90],['Bawah',0,-90],['Iso kiri',315,30],['Iso kanan',45,30]]
const groups={
 Dasar:{height:'Tinggi tubuh',neck:'Panjang leher',headY:'Posisi vertikal kepala',},
 'Bentuk kepala':{head:'Ukuran kepala',width:'Lebar kepala',skullDepth:'Kedalaman kepala',forehead:'Tonjolan dahi',browCurve:'Lengkungan dahi',nose:'Kedalaman hidung',noseCurve:'Lengkungan hidung',noseLevel:'Tinggi hidung',chinCurve:'Lengkungan dagu',ears:'Ukuran telinga'},
 Badan:{shoulder:'Lebar bahu',chest:'Lebar dada',depth:'Dada depan',back:'Tebal punggung',waist:'Lebar pinggang',belly:'Perut depan',hip:'Lebar pinggul',seat:'Bokong belakang'},
 Lengan:{upper:'Lengan atas',lower:'Lengan bawah',hand:'Telapak tangan',reach:'Panjang lengan'},
 Kaki:{thigh:'Besar paha',calf:'Lebar betis',foot:'Lebar telapak kaki',sole:'Panjang telapak kaki',stance:'Jarak kaki',length:'Panjang tungkai'},
 Pose:{arms:'Rentang lengan',legs:'Bukaan kaki'},Rotasi:{y:'Horizontal',p:'Vertikal'}
}
const defaults=Object.fromEntries(Object.values(groups).flatMap(group=>Object.keys(group).map(k=>[k,100])))
const headStyles={
 'Asli':{forehead:0,browCurve:0,shape:0,width:100,skullDepth:100,nose:0,noseCurve:0,noseLevel:25,chinCurve:0},
 'Bulat simetris':{forehead:0,browCurve:0,shape:100,width:100,skullDepth:100,nose:0,noseCurve:0,noseLevel:25,chinCurve:0},
 'Chibi':{forehead:0,browCurve:0,shape:200,width:98,skullDepth:104,nose:58,noseCurve:72,noseLevel:25,chinCurve:72}
}
Object.assign(defaults,{...headStyles.Asli,height:80,headY:0,arms:10,legs:0,foot:80,hip:95,chest:90,waist:90})
const presets={Mini:defaults,Klasik:{...defaults,height:110,head:75,arms:90},Tinggi:{...defaults,height:140,head:60,length:105,arms:90,waist:80}}
const details={autoJoint:true,handShape:"Bulat",thumbSize:100,eyes:false,eyeY:32,eyeGap:36,eyeSize:5,eyeColor:"#272537",crease:40}
const comicDefaults={stroke:4,lineColor:"#08080c",fillColor:"#ffffff",contours:true}
const initial={...comicDefaults,...details,evenArms:false,evenLegs:false,base:defaults,mode:'Poligonal',pixel:128,wire:true,hide:false,smooth:true,body:defaults,border:0,tint:0,left:'#69cfff',right:'#ff987c',shade:35,y:0,p:0,bg:false,pose:false,auto:false,template:null,anim:0,frames:12,frame:0,fps:10,playing:false}
function Tile({item}){
 const ref=useRef()
 useEffect(()=>{item.image.decode().then(()=>{if(ref.current)drawSource(ref.current,item)})},[item])
 return <canvas ref={ref}/>
}
function NumberEdit({label,value,min,max,unit,onValue,onStart}){
 const [editing,edit]=useState(false)
 const cancel=useRef(false)
 function start(){
  cancel.current=false
  onStart?.()
  edit(true)
 }
 if(!editing)return <output title="Klik dua kali untuk mengetik angka" tabIndex={0}
  onClick={e=>e.preventDefault()} onDoubleClick={start}
  onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();start()}}}>{value}{unit}</output>
 return <input type="number" className="manual" aria-label={'Nilai '+label} min={min} max={max}
  autoFocus defaultValue={value} onFocus={e=>e.target.select()}
  onKeyDown={e=>{
   if(e.key==='Escape')cancel.current=true
   if(['Enter','Escape'].includes(e.key)){e.preventDefault();e.currentTarget.blur()}
  }}
  onBlur={e=>{
   const n=e.target.valueAsNumber
   if(!cancel.current&&Number.isFinite(n))onValue(Math.max(min,Math.min(max,Math.round(n))))
   edit(false)
  }}/>
}
function App(){
 const [s,set]=useState(initial),[tab,setTab]=useState('Dasar'),cv=useRef(),drag=useRef()
 const {mode,body,y,p,bg,template,anim,frames,frame,playing,fps}=s
 const size=typeof mode==='number'?mode:512
 const change=patch=>set(old=>({...old,...patch}))
 const model=patch=>{
  const rig={...s.rig}
  for(const side of [1,-1])if(rig[side]){
   rig[side]={...rig[side]}
   for(const k of ['arms','legs'])if(k in patch)delete rig[side][k]
  }
  change({body:{...body,...patch},rig})
 }
 const [part,setPart]=useState('Lengan'),[side,setSide]=useState(1)
 const [links,link]=useState({Lengan:true,Kaki:true})
 const head=part==='Kepala',linked=links[part],target=head?'head':side
 const stopMotion={anim:0,playing:false,frame:0,pose:false,auto:false}
 function updateJoint(values,both=linked){
  const rig={...s.rig}
  for(const key of head?['head']:both?[1,-1]:[side]){
   rig[key]={...rig[key],...values}
  }
  change({...stopMotion,rig})
 }
 function toggleLink(){
  if(!linked)updateJoint(Object.fromEntries(joints[part].map(([k])=>[k,angle(s.rig,target,k,body[k])])),true)
  link({...links,[part]:!linked})
 }
 function resetPart(){
  const rig={...s.rig}
  for(const key of head?['head']:linked?[1,-1]:[side]){
   const values={...rig[key]}
   for(const [k] of joints[part])delete values[k]
   if(Object.keys(values).length)rig[key]=values
   else delete rig[key]
  }
  change({...stopMotion,rig})
 }
 function stance(value){
  change({...stopMotion,rig:{},body:{...body,arms:value,legs:0},y:0,p:0})
 }
 function apply(item){
  change({...initial,...Object.fromEntries(Object.keys(details).map(k=>[k,s[k]])),evenArms:template?.name==="Ivory"?false:s.evenArms,evenLegs:template?.name==="Ivory"?false:s.evenLegs,frames,fps,template:item,base:{...defaults,...item.body},body:{...defaults,...item.body},mode:s.mode==='Komik'?'Komik':item.mode,stroke:s.stroke,lineColor:s.lineColor,fillColor:s.fillColor,contours:s.contours,pixel:typeof item.mode==='number'?item.mode:128,y:item.yaw,wire:item.mode==='Poligonal',hide:item.index===6,bg:item.index===6,shade:item.index===6?60:25,...(item.name==='Ivory'?{hide:true,eyes:false,evenArms:true,evenLegs:true,handShape:'Jempol U',thumbSize:100,p:5,shade:18}: {})})
  setTab('Dasar')
 }
 useEffect(()=>{render(cv.current,s)},[s])
 useEffect(()=>{
  if(!playing)return
  const timer=setInterval(()=>set(old=>({...old,frame:(old.frame+1)%old.frames})),1000/fps)
  return()=>clearInterval(timer)
 },[playing,fps])
 useEffect(()=>{
  if(!s.auto)return
  const id=setInterval(()=>set(old=>({...old,y:(old.y+3)%360})),50)
  return()=>clearInterval(id)
 },[s.auto])
 function save(type){
  const count=type==='motion'?frames:type==='views'?5:1
  let c=cv.current
  {
   c=document.createElement('canvas');c.width=count*size;c.height=size
   const ctx=c.getContext('2d'),tmp=document.createElement('canvas')
   if(bg){ctx.fillStyle='#ff00ff';ctx.fillRect(0,0,c.width,c.height)}
   for(let i=0;i<count;i++){
    render(tmp,type==='motion'?{...s,frame:i}:type==='views'?{...s,y:i*45,p:0}:s)
    ctx.drawImage(tmp,i*size,0)
   }
  }
  const link=document.createElement('a')
  link.download=(template?.name||'manekin')+'-'+(type==='motion'?motions[anim]+'-'+frames+'f-'+fps+'fps':type==='views'?'5':'pose')+'.png'
  link.href=c.toDataURL();link.click()
 }
 function tabs(items,active,choose,cls=''){
  return <div className={'tabs '+cls}>{items.map(v=><button key={v} className={active===v?'on':''} onClick={()=>choose(v)}>{v}</button>)}</div>
 }
 function check(key,label){
  return <label><input type="checkbox" checked={s[key]} onChange={()=>change({[key]:!s[key]})}/> {label}</label>
 }
 function select(k,label,options){
  return <label>{label}<select value={s[k]} onChange={e=>change({[k]:+e.target.value,...(k==='border'&&+e.target.value?{wire:false}:{})})}>{options.map((v,i)=><option key={v} value={i}>{v}</option>)}</select></label>
 }
 function range(label,value,min,max,fn,unit,reset){
  const stop=()=>{if(tab==='Rotasi'&&s.auto)change({auto:false})}
  return <label key={label}>{label}<NumberEdit {...{label,value,min,max,unit}} onValue={fn} onStart={stop}/>
   <input aria-label={label} type="range" title={'Klik dua kali untuk kembali ke '+reset+unit}
    {...{min,max,value}} step="1" onDoubleClick={()=>fn(reset)} onChange={e=>fn(+e.target.value)}/></label>
 }
  return <main className={typeof mode==='string'?'smooth':''}><header><strong><b>◈</b> PixelForm</strong><small>STUDIO CHIBI</small></header>
 <section><div className="stage">
 <nav aria-label="Sudut kamera">{views.map(([name,h,v])=><button key={name} aria-label={name} aria-pressed={y===h&&p===v} title={name} onClick={()=>change({auto:false,y:h,p:v})}>
 <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
 {!v?<g transform={'rotate('+(-h)+' 12 12)'}><path d="M12 4v16m-6-6 6 6 6-6"/><circle cx="12" cy="4" r="1.6" fill="currentColor"/></g>:Math.abs(v)===90?<g transform={v<0?'rotate(180 12 12)':undefined}><path d="M12 3v12M7 8l5-5 5 5M4 17l8 4 8-4-5-2.5M4 17l5-2.5"/></g>:<g transform={h===315?'translate(24 0) scale(-1 1)':undefined}><path d="M12 2 22 7.5v9L12 22 2 16.5v-9ZM2 7.5 12 13l10-5.5M12 13v9"/><path fill="currentColor" d="M12 13 22 7.5v9L12 22Z"/></g>}
 </svg></button>)}</nav>
 <article className={bg?'pink':''}><span>{typeof mode==='string'?mode:'Pixel'} · {size+' × '+size}</span>
 <canvas ref={cv} onPointerDown={e=>{change({auto:false});drag.current=[e.clientX,e.clientY,y,p];e.currentTarget.setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(!drag.current)return;let [x,h,u,v]=drag.current;change({y:(Math.round(u+(e.clientX-x)*.8)%360+360)%360,p:Math.max(-90,Math.min(90,Math.round(v+(e.clientY-h)*.5)))})}} onLostPointerCapture={()=>drag.current=null}/>
 <footer>{'Seret untuk memutar'}</footer></article>
 <div className="motion">
 <small>GERAKAN · MODEL 3D</small>
 {tabs(motions,motions[anim],name=>{const id=motions.indexOf(name);change({anim:id,playing:!!id,frame:0,pose:false,auto:false})},'movement')}
 {!!anim&&<><div className="timeline">
 <button onClick={()=>change({playing:!playing})}>{playing?'Ⅱ Jeda':'▶ Putar'}</button>
 <button aria-label="Frame sebelumnya" onClick={()=>change({playing:false,frame:(frame+frames-1)%frames})}>‹</button>
 <input aria-label="Frame aktif" type="range" title="Klik dua kali untuk kembali ke frame 1" onDoubleClick={()=>change({playing:false,frame:0})} min="1" max={frames} value={frame+1} onChange={e=>change({frame:e.target.value-1,playing:false})}/>
 <button aria-label="Frame berikutnya" onClick={()=>change({playing:false,frame:(frame+1)%frames})}>›</button><NumberEdit label="Frame aktif" value={frame+1} min={1} max={frames} unit={'/'+frames} onStart={()=>change({playing:false})} onValue={v=>change({playing:false,frame:v-1})}/></div>
 <div className="timing">{range('Jumlah frame',frames,8,16,v=>change({frames:v,frame:frame%v}),'',12)}{range('Kecepatan',fps,4,24,v=>change({fps:v}),' fps',10)}</div>
 <button className="primary" onClick={()=>save('motion')}>↓ Sprite sheet gerak · {size*frames} × {size}</button></>}
 </div>
 {tabs(['Poligonal','Flat','Komik','Pixel'],typeof mode==='number'?'Pixel':mode,v=>change({mode:v==='Pixel'?s.pixel:v}),'bar')}
 {typeof mode==='number'&&tabs([...new Set([64,128,256,512,s.pixel,...(typeof template?.mode==='number'?[template.mode]:[])])].sort((a,b)=>a-b),mode,v=>change({mode:v,pixel:v}))}
 {mode==='Komik'&&<div className="comicOptions">
 <div className="timing">{range('Tebal outline',s.stroke,1,9,v=>change({stroke:v}),' px',4)}</div>
 <div className="checks sides">
 <label><input type="color" value={s.lineColor} onChange={e=>change({lineColor:e.target.value})}/>Garis</label>
 <label><input type="color" value={s.fillColor} onChange={e=>change({fillColor:e.target.value,tint:0})}/>Isian</label>
 {check('contours','Kontur dalam')}
 <button onClick={()=>change({...comicDefaults,tint:0,border:0})}>Reset gaya</button></div></div>}
 <div className="mapping">{select('border','Garis pemisah',['Tanpa garis','Bagian tubuh','Sendi utama'])}{select('tint','Warna tubuh',['Normal','Kiri dan kanan','Bagian tubuh','Sendi utama'])}</div>
 {mode!=='Komik'&&<div className="timing">{range('Gelapkan bagian belakang',s.shade,0,80,v=>change({shade:v}),'%',template?(template.index===6?60:25):35)}</div>}
 {s.tint===1&&<div className="checks sides">Sisi model{['left','right'].map(k=><label key={k}><input type="color" value={s[k]} onChange={e=>change({[k]:e.target.value})}/>{k==='left'?'Kiri':'Kanan'}</label>)}</div>}
 <div className="checks">{mode==='Poligonal'&&check('wire','Garis poligon')}{check('bg','Latar magenta')}</div>
 </div>
 <div className="panels"><aside className="rig">
 <h2>Sendi</h2>
 {check('autoJoint','Auto joint')}
 <p className="tip">Satukan lengan dengan bahu, paha dengan pinggul, dan tungkai dengan kaki saat pose atau ukuran berubah.</p>
 <div className="tabs">{Object.keys(joints).map(name=><button key={name} className={part===name?'on':''} onClick={()=>setPart(name)}>{name}</button>)}</div>
 {!head&&<div className="tabs sideswitch">
 <button disabled={linked} className={linked||side===1?'on':''} onClick={()=>setSide(1)}>Kiri</button>
 <button className={linked?'on':''} aria-pressed={linked} title={linked?'Pisahkan sisi kiri dan kanan':'Salin sisi aktif ke sisi lain'} onClick={toggleLink}>{linked?'⛓ Tertaut':'Tautkan'}</button>
 <button disabled={linked} className={linked||side===-1?'on':''} onClick={()=>setSide(-1)}>Kanan</button></div>}
 <p className="tip">{head?'Kepala berputar dari pangkal leher.':linked?'Kedua sisi bergerak bersama. Klik Tertaut untuk memisahkan.':'Sisi mengikuti tubuh manekin. Tautkan menyalin sisi aktif.'}</p>
 {!!anim&&<p className="tip">Mengubah sendi akan menghentikan animasi.</p>}
 {joints[part].map(([key,label,min,max])=>range(label,angle(s.rig,target,key,body[key]),min,max,v=>updateJoint({[key]:v}),'°',body[key]??0))}
 <div className="tabs"><button onClick={resetPart}>Reset bagian</button><button onClick={()=>change({...stopMotion,rig:{}})}>Reset sendi</button></div>
 <hr/><div className="tabs"><button onClick={()=>stance(90)}>Pose T</button><button onClick={()=>stance(0)}>Tegak</button></div>
 <hr/><h2>Detail manekin</h2>
 {mode!=='Komik'&&range('Bayangan lekukan',s.crease,0,100,v=>change({crease:v}),'%',details.crease)}
 {check('eyes','Tampilkan penanda mata')}
 {s.eyes&&<>
 {range('Tinggi mata',s.eyeY,21,60,v=>change({eyeY:v}),'%',details.eyeY)}
 {range('Jarak mata',s.eyeGap,20,60,v=>change({eyeGap:v}),'%',details.eyeGap)}
 {range('Ukuran mata',s.eyeSize,2,9,v=>change({eyeSize:v}),'%',details.eyeSize)}
 <label className="eyepaint">Warna mata<input type="color" value={s.eyeColor} onChange={e=>change({eyeColor:e.target.value})}/></label>
 <button className="reset" onClick={()=>change({...details,autoJoint:s.autoJoint,eyes:true,crease:s.crease,handShape:s.handShape,thumbSize:s.thumbSize})}>Reset mata</button></>}
 </aside>
 <aside><small>PRESET CHIBI <output>{(1+(16.65+14*body.length/100+neckRise(body))*body.height/(30*body.head)).toFixed(2)} kepala</output></small>
 {tabs(Object.keys(presets),Object.keys(presets).find(k=>Object.keys(defaults).every(key=>presets[k][key]===body[key])),k=>change({rig:{},base:presets[k],body:presets[k],template:null,anim:0,playing:false,auto:false,y:0,p:0,pose:false}),'modes')}
 {check('hide','Sembunyikan telinga')}{check('smooth','Haluskan sambungan sendi')}{check('evenArms','Ratakan lengan dan tangan')}{s.evenArms&&<div className="hand-options">
 <small>BENTUK TANGAN</small>
 {tabs(['Bulat','Jempol','Jempol U'],s.handShape,handShape=>change({handShape}),'modes')}
 {s.handShape!=='Bulat'&&range('Ukuran jempol',s.thumbSize,65,140,thumbSize=>change({thumbSize}),'%',100)}
 </div>}{check('evenLegs','Ratakan tungkai dan kaki')}
 <hr/><small>PENGATURAN MODEL</small><p className="tip">Klik dua kali pada slider untuk reset atau pada angka untuk mengetik.</p>
 {tabs(Object.keys(groups),tab,setTab,'group')}
 {tab==='Bentuk kepala'&&<>
 {tabs(Object.keys(headStyles),Object.keys(headStyles).find(k=>headStyles[k].shape===body.shape),k=>model(k==='Asli'?Object.fromEntries(Object.keys(headStyles.Asli).map(key=>[key,s.base[key]])):headStyles[k]),'modes headstyles')}
 <div className="tabs"><button onClick={()=>change({y:270,p:0,auto:false})}>Lihat profil</button><button onClick={()=>change({y:0,p:0,auto:false})}>Lihat depan</button></div>
 <p className="tip">Pilih Lihat profil untuk mengatur dahi. Nilai negatif memundurkan atau meratakan dahi. Nilai 0 mengembalikan bentuk awal.</p></>}
 {tab==='Pose'&&<p className='tip'>Gunakan panel Sendi untuk mengatur kiri dan kanan secara terpisah.</p>}
 {tab!=='Pose'&&Object.entries(groups[tab]).filter(([k])=>k!=='ears'||!s.hide).map(([k,name])=>tab==='Rotasi'?range(name,s[k],k==='p'?-90:0,k==='p'?90:359,v=>change({[k]:v,auto:false}),'°',k==='y'?(template?.yaw||0):0):range(name,body[k],({forehead:-100,browCurve:-100,headY:-100,head:40,neck:0,nose:0,noseLevel:17,noseCurve:0,chinCurve:0,length:75})[k]??60,({forehead:100,browCurve:100,neck:300,headY:100,arms:90,legs:60,length:135,head:180,nose:100,noseLevel:42,noseCurve:100,chinCurve:100,skullDepth:150,reach:145})[k]||165,v=>model({[k]:v}),tab==='Pose'?'°':'%',s.base[k]))}
 {tab==='Rotasi'&&<div><button onClick={()=>change({auto:!s.auto})}>{s.auto?'Jeda rotasi':'Putar otomatis'}</button><button onClick={()=>change({auto:false,y:0,p:0})}>Reset</button></div>}
 {tab==='Pose'&&<label><input type='checkbox' checked={s.pose} onChange={()=>change({...stopMotion,pose:!s.pose,rig:{head:s.rig.head}})}/> Pose melangkah</label>}
 <button className="reset" onClick={()=>change({rig:{},base:defaults,body:defaults,pose:false,template:null,anim:0,playing:false})}>Reset semua proporsi</button>
 <hr/><button className="primary" onClick={()=>save('single')}>↓ Simpan PNG · {size+' px'}</button>
 <button className="reset views" onClick={()=>save('views')}>↓ Sprite sheet 5 sudut · {5*size} × {size}</button>
 </aside></div></section>
 <header><strong>Template model</strong><small>{templates.length} MODEL</small></header>
 <p className="hint">Klik untuk menerapkan proporsi dan warna pada manekin tanpa wajah.</p>
 <div className="gallery">{templates.map(item=><button key={item.name} className={'tile '+(template===item?'on':'')} onClick={()=>apply(item)}><Tile item={item}/>{item.name}</button>)}</div>
 </main>
}
createRoot(document.getElementById('root')).render(<App/>)

