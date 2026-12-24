import {joints,angle} from './rig'
import React,{useState,useRef,useEffect,useLayoutEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {templates,drawSource} from './templates'
import {render,neckRise} from './render'
import {motions} from './motion'
import logoSrc from './logo.png'

const camPerspectives=[
 ['Flat (0°)',0],
 ['Isometrik (30°)',30],
 ['Top-Down 3/4 (45°)',45],
 ['Bird-Eye (60°)',60],
 ['Low-Angle (-20°)',-20],
 ['Atas (90°)',90],
 ['Bawah (-90°)',-90]
]
const camDirs=[
 ['Depan (0°)',0],
 ['Depan kanan (45°)',45],
 ['Kanan (90°)',90],
 ['Belakang kanan (135°)',135],
 ['Belakang (180°)',180],
 ['Belakang kiri (225°)',225],
 ['Kiri (270°)',270],
 ['Depan kiri (315°)',315]
]
const bgOptions=[
 ['dots-dark','Titik gelap (default)',null],
 ['dots-light','Titik putih',null],
 ['check-dark','Checkerboard dark',null],
 ['check-light','Checkerboard light',null],
 ['white','Putih flat','#ffffff'],
 ['magenta','Magenta','#ff00ff'],
 ['green','Hijau (chroma)','#00ff00'],
 ['blue','Biru (chroma)','#0000ff']
]
const skinSwatches=['#d6dae4','#ffe0da','#f8dfc8','#eeeae5','#9ca3af','#3f3f46']
const exportResOptions=[[512,'512 px'],[1024,'1024 px (1K)'],[2048,'2048 px (2K)'],[3840,'3840 px (4K UHD)'],[4096,'4096 px (4K)']]
const pixelScaleOptions=[[1,'1× asli'],[2,'2×'],[4,'4×'],[8,'8×']]
const aspectOptions=[
 ['1:1','Persegi (1:1)',1,1],
 ['3:4','Portrait (3:4)',.75,1],
 ['9:16','Portrait (9:16)',.5625,1],
 ['4:3','Landscape (4:3)',1,.75],
 ['16:9','Landscape (16:9)',1,.5625]
]
const bodyProfiles={
 Netral:{shoulder:100,chest:90,depth:100,back:100,waist:90,belly:100,hip:95,seat:100,upper:100,lower:100,hand:100,thigh:100,calf:100,foot:80},
 Cewe:{shoulder:84,chest:98,depth:152,back:94,waist:72,belly:92,hip:84,seat:152,upper:78,lower:76,hand:80,thigh:108,calf:92,foot:78},
 Cowo:{shoulder:130,chest:120,depth:108,back:118,waist:104,belly:100,hip:96,seat:92,upper:118,lower:112,hand:112,thigh:112,calf:112,foot:106}
}
const allDirAngles=[0,45,90,135,180,225,270,315]

const groups={
 Dasar:{height:'Ukuran badan',head:'Ukuran kepala',neck:'Panjang leher',headY:'Posisi vertikal kepala'},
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
 'Chibi':{forehead:0,browCurve:0,shape:200,width:98,skullDepth:104,nose:68,noseCurve:60,noseLevel:27,chinCurve:75}
}
Object.assign(defaults,{...headStyles.Asli,height:80,headY:0,arms:10,legs:0,foot:80,hip:95,chest:90,waist:90})
const presets={Mini:defaults,Klasik:{...defaults,height:110,head:75,arms:90},Tinggi:{...defaults,height:140,head:60,length:105,arms:90,waist:80}}
const details={autoJoint:true,handShape:'Bulat',thumbSize:100,thumbAngle:0,eyes:false,eyeY:32,eyeGap:36,eyeSize:5,eyeColor:'#272537',crease:40}
const comicDefaults={stroke:4,lineColor:'#08080c',fillColor:'#ffffff',contours:true}
const initial={
 ...comicDefaults,...details,rig:{},evenArms:false,evenLegs:false,base:defaults,mode:'Poligonal',pixel:128,
 wire:true,hide:false,smooth:true,body:defaults,border:0,tint:0,skinColor:'#d6dae4',edgeColor:'#292b3b',
 left:'#69cfff',right:'#ff987c',shade:35,y:0,p:0,zoom:100,bg:'dots-dark',pose:false,auto:false,
 template:null,anim:0,frames:12,frame:0,fps:10,playing:false,exportRes:512,pixelScale:1,exportFmt:'png',
 exportAspect:'1:1',exportPersp:'active',exportSource:'dirs',exportFrames:8,sheetCols:0,sheetRows:0,sheetGap:0,
 exportDirs:[0,45,90,135,180,225,270,315],exportBg:false,exportGrid:false,lockAnchor:true,sheetPreview:false
}

const LS_PRESETS='pixelform_presets_v1'
const LS_LAST='pixelform_last_v1'
const LS_AUTOLOAD='pixelform_autoload_v1'
const LS_LANG='pixelform_lang_v1'

const EN={
 'STUDIO CHIBI':'CHIBI STUDIO','Poligonal':'Polygonal','Komik':'Comic','8 Sudut':'8 Views',
 'Sendi':'Joints','Leher':'Neck','Tertaut':'Linked','Tautkan':'Link','Kiri':'Left','Kanan':'Right',
 'Kepala':'Head','Lengan':'Arms','Kaki':'Legs','Kontrol Sendi':'Joint Controls',
 'Satukan bahu, pinggul, dan pergelangan secara otomatis saat pose berubah.':'Automatically blend shoulders, hips, and ankles as pose changes.',
 'Kepala berputar dari pangkal leher.':'Head rotates from the base of the neck.',
 'Kedua sisi bergerak bersama. Klik Tertaut untuk memisahkan.':'Both sides move together. Click Linked to unlink.',
 'Sisi mengikuti tubuh manekin. Tautkan menyalin sisi aktif.':'Sides follow the mannequin body. Link copies the active side.',
 'Mengubah sendi akan menghentikan animasi.':'Editing joints will stop the active animation.',
 'Menoleh':'Turn','Menunduk':'Nod','Miring':'Tilt','Rentang bahu':'Shoulder spread',
 'Ayunan ke depan':'Forward swing','Putaran bahu':'Shoulder twist','Tekuk siku':'Elbow bend',
 'Tekuk pergelangan':'Wrist bend','Bukaan paha':'Hip spread','Angkat paha ke depan':'Hip flex',
 'Arah paha':'Thigh yaw','Tekuk lutut':'Knee bend','Angkat ujung kaki':'Ankle tilt',
 'Reset bagian':'Reset part','Reset sendi':'Reset joints','Pose Cepat':'Quick Pose',
 'Pose T':'T-Pose','Tegak':'Stand','Detail Manekin':'Mannequin Details',
 'Bayangan lekukan':'Crease shadow','Tampilkan penanda mata':'Show eye markers',
 'Tinggi mata':'Eye height','Jarak mata':'Eye spacing','Ukuran mata':'Eye size',
 'Warna mata':'Eye color','Reset mata':'Reset eyes',
 'Perspektif':'Perspective','Arah (8 Arah)':'Direction (8-Way)','Kustom':'Custom',
 'Isometrik (30°)':'Isometric (30°)','Atas (90°)':'Top (90°)','Bawah (-90°)':'Bottom (-90°)',
 'Depan (0°)':'Front (0°)','Depan kanan (45°)':'Front-Right (45°)','Kanan (90°)':'Right (90°)',
 'Belakang kanan (135°)':'Back-Right (135°)','Belakang (180°)':'Back (180°)',
 'Belakang kiri (225°)':'Back-Left (225°)','Kiri (270°)':'Left (270°)','Depan kiri (315°)':'Front-Left (315°)',
 'Preview Sprite Sheet':'Sprite Sheet Preview',
 'Mode Preview Sprite Sheet · Klik Sheet untuk kembali ke 3D':'Sprite Sheet Preview · Click Sheet to return to 3D',
 'Seret putar · Alt+Scroll zoom':'Drag rotate · Alt+Scroll zoom',
 'RESOLUSI PIXEL':'PIXEL RESOLUTION','Tebal outline':'Outline width','Reset gaya':'Reset style',
 'Garis':'Line','Isian':'Fill','Kontur dalam':'Inner contours','Latar viewport':'Viewport background',
 'Titik gelap (default)':'Dark dots (default)','Titik putih':'Light dots',
 'Checkerboard dark':'Dark checkerboard','Checkerboard light':'Light checkerboard',
 'Putih flat':'Flat white','Hijau (chroma)':'Green (chroma)','Biru (chroma)':'Blue (chroma)',
 'Garis pemisah':'Seam lines','Tanpa garis':'None','Bagian tubuh':'Body parts','Sendi utama':'Major joints',
 'Warna tubuh':'Body coloring','Kiri dan kanan':'Left & right','Warna manekin':'Mannequin color',
 'Garis tepi':'Outline color','Sisi kiri':'Left side','Sisi kanan':'Right side',
 'Gelapkan bagian belakang':'Darken back side','Garis poligon':'Polygon wireframe',
 'Gerakan & Template':'Motion & Templates','Gerakan · Model 3D':'Motion · 3D Model',
 'Diam':'Static','Jalan':'Walk','Lari':'Run','Lompat di tempat':'Jump in place',
 'Lompat langkah kecil':'Hop step','Hurt kepala':'Head hurt','Hurt perut':'Gut hurt','Lari panik':'Panic run',
 'Jeda':'Pause','Putar':'Play','Jumlah frame':'Frame count','Kecepatan':'Speed',
 'Sprite sheet gerak':'Motion sprite sheet','Template Model':'Model Templates',
 'Klik untuk menerapkan proporsi dan warna referensi pada manekin.':'Click to apply reference proportions and colors to the mannequin.',
 'Preset Chibi':'Chibi Presets','Klasik':'Classic','Tinggi':'Tall',
 'PROFIL TUBUH':'BODY PROFILE','Netral':'Neutral','Cewe':'Female','Cowo':'Male',
 'Sembunyikan telinga':'Hide ears','Haluskan sambungan sendi':'Smooth joint seams',
 'Ratakan lengan dan tangan':'Smooth arms & hands','BENTUK TANGAN':'HAND SHAPE',
 'Bulat':'Round','Jempol':'Thumb','Jempol U':'Split thumb','Ukuran jempol':'Thumb size',
 'Arah jempol':'Thumb angle','Dalam':'In','Depan':'Front','Luar':'Out','Belakang':'Back',
 'Ratakan tungkai dan kaki':'Smooth legs & feet','Pengaturan Model':'Model Settings',
 'Klik dua kali slider untuk reset atau angka untuk mengetik nilai.':'Double-click a slider to reset or a number to type a value.',
 'Dasar':'Basic','Bentuk kepala':'Head shape','Badan':'Body','Rotasi':'Rotation',
 'Asli':'Original','Bulat simetris':'Round','Lihat profil':'Side view','Lihat depan':'Front view',
 'Pilih Lihat profil untuk mengatur dahi, hidung, dan dagu. Nilai 0 mengembalikan bentuk awal.':'Use Side view to shape forehead, nose, and chin. Value 0 restores default.',
 'Gunakan panel Sendi di kiri untuk mengatur sisi kiri dan kanan secara terpisah.':'Use the Joints panel on the left to pose left and right sides independently.',
 'Ukuran badan':'Body scale','Ukuran kepala':'Head size','Panjang leher':'Neck length',
 'Posisi vertikal kepala':'Head vertical offset','Lebar kepala':'Head width','Kedalaman kepala':'Head depth',
 'Tonjolan dahi':'Forehead projection','Lengkungan dahi':'Forehead curve','Kedalaman hidung':'Nose depth',
 'Lengkungan hidung':'Nose bridge curve','Tinggi hidung':'Nose height','Lengkungan dagu':'Chin curve',
 'Ukuran telinga':'Ear size','Lebar bahu':'Shoulder width','Lebar dada':'Chest width','Dada depan':'Chest depth',
 'Tebal punggung':'Back thickness','Lebar pinggang':'Waist width','Perut depan':'Belly depth',
 'Lebar pinggul':'Hip width','Bokong belakang':'Seat depth','Lengan atas':'Upper arm','Lengan bawah':'Forearm',
 'Telapak tangan':'Hand size','Panjang lengan':'Arm length','Besar paha':'Thigh size','Lebar betis':'Calf width',
 'Lebar telapak kaki':'Foot width','Panjang telapak kaki':'Foot length','Jarak kaki':'Stance width',
 'Panjang tungkai':'Leg length','Vertikal':'Vertical','Putar otomatis':'Auto rotate','Jeda rotasi':'Pause rotate',
 'Pose melangkah':'Step pose','Reset semua proporsi':'Reset all proportions',
 'Preset Tersimpan':'Saved Presets','Nama preset...':'Preset name...','Simpan':'Save',
 'Otomatis muat saat buka':'Auto-load on startup','Belum ada preset tersimpan.':'No saved presets yet.',
 'Ekspor JSON':'Export JSON','Impor JSON':'Import JSON','Ekspor & Sprite Sheet':'Export & Sprite Sheet',
 'Preview sprite sheet di canvas':'Preview sprite sheet on canvas','Skala Pixel':'Pixel Scale',
 'Resolusi':'Resolution','Orientasi':'Aspect Ratio','Persegi (1:1)':'Square (1:1)',
 'Isi Sprite Sheet':'Sheet Content','Arah dipilih':'Selected views','Animasi aktif':'Active motion',
 'Arah × Animasi':'Views × Motion','Jumlah frame ekspor':'Export frames',
 'Kolom (0 = auto)':'Columns (0 = auto)','Baris (0 = auto)':'Rows (0 = auto)',
 'PILIH ARAH EKSPOR':'SELECT EXPORT VIEWS','8 Arah':'8 Views','5 Arah':'5 Views',
 'Sertakan background':'Include background','Grid pemisah sprite sheet':'Sprite sheet grid lines',
 'Lock anchor (kunci posisi kaki)':'Lock anchor (fix feet position)',
 'Ekspor Sprite Sheet Kustom':'Export Custom Sprite Sheet','Simpan PNG':'Save PNG',
 'Sprite sheet 5 sudut':'5-view sprite sheet','1× asli':'1× native',
 'Perspektif Ekspor':'Export Perspective','Ikuti kamera aktif':'Follow active camera',
 'Jarak antar objek':'Spacing between sprites'
}

function serializeState(s){
 return {
  body:s.body,base:s.base,rig:s.rig,mode:s.mode,pixel:s.pixel,wire:s.wire,hide:s.hide,smooth:s.smooth,
  evenArms:s.evenArms,evenLegs:s.evenLegs,autoJoint:s.autoJoint,handShape:s.handShape,thumbSize:s.thumbSize,
  thumbAngle:s.thumbAngle,eyes:s.eyes,eyeY:s.eyeY,eyeGap:s.eyeGap,eyeSize:s.eyeSize,eyeColor:s.eyeColor,
  crease:s.crease,stroke:s.stroke,lineColor:s.lineColor,fillColor:s.fillColor,contours:s.contours,
  border:s.border,tint:s.tint,skinColor:s.skinColor,edgeColor:s.edgeColor,left:s.left,right:s.right,
  shade:s.shade,y:s.y,p:s.p,zoom:s.zoom,bg:s.bg,pose:s.pose,frames:s.frames,fps:s.fps,
  exportRes:s.exportRes,pixelScale:s.pixelScale,exportFmt:s.exportFmt,
  exportAspect:s.exportAspect,exportPersp:s.exportPersp,exportSource:s.exportSource,exportFrames:s.exportFrames,
  sheetCols:s.sheetCols,sheetRows:s.sheetRows,sheetGap:s.sheetGap,exportDirs:s.exportDirs,
  exportBg:s.exportBg,exportGrid:s.exportGrid,lockAnchor:s.lockAnchor,
  templateIndex:s.template?s.template.index:null
 }
}
function hydrateState(saved){
 if(!saved||typeof saved!=='object')return initial
 const tpl=saved.templateIndex!=null?templates[saved.templateIndex]||null:null
 const bgVal=saved.bg===true?'magenta':saved.bg===false?'dots-dark':(bgOptions.some(o=>o[0]===saved.bg)?saved.bg:'dots-dark')
 return {
  ...initial,...saved,bg:bgVal,template:tpl,
  body:{...defaults,...(saved.body||{})},
  base:{...defaults,...(saved.base||saved.body||{})},
  rig:saved.rig||{},playing:false,auto:false
 }
}
function loadInitial(){
 try{
  if(localStorage.getItem(LS_AUTOLOAD)==='1'){
   const raw=localStorage.getItem(LS_LAST)
   if(raw)return hydrateState(JSON.parse(raw))
  }
 }catch{}
 return initial
}

function Icon({name,size=15}){
 const paths={
  cube:<><path d="M12 2 3 7v10l9 5 9-5V7l-9-5Z"/><path d="M3 7l9 5 9-5M12 12v10"/></>,
  flat:<><rect x="4" y="4" width="16" height="16" rx="4"/></>,
  comic:<><path d="M12 3a9 9 0 1 0 9 9"/><path d="M14.5 3.5 20.5 9.5M12 8v8M8 12h8"/></>,
  pixel:<><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  chevron:<path d="m6 9 6 6 6-6"/>,
  link:<><path d="M10 13a5 5 0 0 0 7.07 0l2.12-2.12a5 5 0 0 0-7.07-7.07L10.7 5.23"/><path d="M14 11a5 5 0 0 0-7.07 0L4.81 13.12a5 5 0 0 0 7.07 7.07l1.41-1.41"/></>,
  unlink:<><path d="m18.84 12.25 1.72-1.71a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="m5.17 11.75-1.71 1.71a5 5 0 0 0 7.07 7.07l1.71-1.71"/><path d="M8 2v3M2 8h3M16 19v3M19 16h3"/></>,
  download:<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/></>,
  upload:<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/></>,
  save:<><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z"/><path d="M17 21v-8H7v8M7 3v5h8"/></>,
  trash:<><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></>,
  play:<polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/>,
  pause:<><rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/></>,
  prev:<path d="m15 18-6-6 6-6"/>,
  next:<path d="m9 18 6-6-6-6"/>,
  reset:<><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></>,
  grid:<><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></>,
  globe:<><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></>
 }
 return <svg className="ico" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function PanelSection({title,badge,defaultOpen=true,children}){
 const [open,setOpen]=useState(defaultOpen)
 return <div className={'psec '+(open?'open':'closed')}>
  <button type="button" className="sec-head" aria-expanded={open} onClick={()=>setOpen(!open)}>
   <Icon name="chevron" size={13}/><span>{title}</span>{badge&&<em className="sec-badge">{badge}</em>}
  </button>
  <div className="sec-wrap" aria-hidden={!open}><div className="sec-inner"><div className="sec-body">{children}</div></div></div>
 </div>
}

function SlidingGroup({activeKey,className,role,ariaLabel,children}){
 const ref=useRef()
 const [pill,setPill]=useState(null)
 useLayoutEffect(()=>{
  const el=ref.current
  if(!el)return
  const sync=()=>{
   const on=el.querySelector('button.on')
   if(!on){setPill(null);return}
   setPill({x:on.offsetLeft,y:on.offsetTop,w:on.offsetWidth,h:on.offsetHeight})
  }
  sync()
  if(typeof ResizeObserver==='undefined')return
  const ro=new ResizeObserver(sync)
  ro.observe(el)
  return()=>ro.disconnect()
 },[activeKey,className])
 return <div ref={ref} role={role} aria-label={ariaLabel} className={'sliding '+className+(pill?' has-pill':'')}>
  {pill&&<span className="seg-pill" aria-hidden="true" style={{transform:`translate3d(${pill.x}px,${pill.y}px,0)`,width:pill.w,height:pill.h}}/>}
  {children}
 </div>
}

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

function ColorRow({label,value,onChange}){
 return <label className="color-row">
  <span className="color-meta"><strong>{label}</strong><code>{value.toUpperCase()}</code></span>
  <span className="swatch-wrap" style={{background:value}}><input type="color" value={value} onChange={e=>onChange(e.target.value)}/></span>
 </label>
}

function paintBackground(ctx,w,h,bg,forceOpaque){
 const bgDef=bgOptions.find(o=>o[0]===bg)
 if(bgDef?.[2]){ctx.fillStyle=bgDef[2];ctx.fillRect(0,0,w,h);return}
 if(bg==='check-dark'||bg==='check-light'){
  const a=bg==='check-dark'?'#16161b':'#e5e7eb',b=bg==='check-dark'?'#22222a':'#ffffff',sq=Math.max(12,Math.round(Math.min(w,h)/24))
  ctx.fillStyle=a;ctx.fillRect(0,0,w,h);ctx.fillStyle=b
  for(let y=0;y<h;y+=sq)for(let x=((y/sq)%2)*sq;x<w;x+=sq*2)ctx.fillRect(x,y,sq,sq)
  return
 }
 if(bg==='dots-dark'||bg==='dots-light'){
  ctx.fillStyle=bg==='dots-dark'?'#111114':'#eef0f4';ctx.fillRect(0,0,w,h)
  ctx.fillStyle=bg==='dots-dark'?'rgba(255,255,255,.12)':'rgba(15,23,42,.2)'
  const step=Math.max(16,Math.round(Math.min(w,h)/28))
  for(let y=step/2;y<h;y+=step)for(let x=step/2;x<w;x+=step)ctx.fillRect(x,y,2,2)
  return
 }
 if(forceOpaque){ctx.fillStyle='#111114';ctx.fillRect(0,0,w,h)}
}

function buildSheetTasks(s,overrideType){
 const dirs=(s.exportDirs?.length?s.exportDirs:[0])
 const fCount=Math.max(1,Math.min(32,s.exportFrames||s.frames||8))
 const pVal=s.exportPersp&&s.exportPersp!=='active'?+s.exportPersp:s.p
 if(overrideType==='single')return [{...s}]
 if(overrideType==='views')return [0,45,90,135,180].map(ang=>({...s,y:ang,p:0}))
 if(overrideType==='views8')return allDirAngles.map(ang=>({...s,y:ang,p:pVal}))
 if(overrideType==='motion')return Array.from({length:s.frames},(_,i)=>({...s,frame:i,p:pVal}))
 if(s.exportSource==='motion'){
  return Array.from({length:fCount},(_,i)=>({...s,frames:fCount,frame:i,p:pVal}))
 }
 if(s.exportSource==='both'){
  const list=[]
  for(const ang of dirs)for(let i=0;i<fCount;i++)list.push({...s,y:ang,p:pVal,frames:fCount,frame:i})
  return list
 }
 return dirs.map(ang=>({...s,y:ang,p:pVal}))
}

function composeSpriteSheet(targetCanvas,s,cellBase,overrideType,forPreview=false){
 const tasks=buildSheetTasks(s,overrideType)
 const count=tasks.length
 const asp=aspectOptions.find(o=>o[0]===s.exportAspect)||aspectOptions[0]
 const cellW=Math.max(16,Math.round(cellBase*asp[2]))
 const cellH=Math.max(16,Math.round(cellBase*asp[3]))
 const maxDim=16384
 let cols=s.sheetCols>0?s.sheetCols:0
 let rows=s.sheetRows>0?s.sheetRows:0
 if(overrideType==='single'){cols=1;rows=1}
 else if(!overrideType&&s.exportSource==='both'&&!cols&&!rows){
  cols=Math.max(1,Math.min(32,s.exportFrames||s.frames||8))
  rows=Math.ceil(count/cols)
 }else if(!cols&&!rows){
  cols=count<=4?count:Math.ceil(Math.sqrt(count))
  if(overrideType==='views'||overrideType==='motion')cols=count
  rows=Math.ceil(count/cols)
 }else if(cols&&!rows){
  rows=Math.ceil(count/cols)
 }else if(!cols&&rows){
  cols=Math.ceil(count/rows)
 }
 const gapPct=overrideType==='single'?0:(s.sheetGap||0)/100
 const gapX=Math.round(cellW*gapPct),gapY=Math.round(cellH*gapPct)
 const stepX=Math.max(8,cellW+gapX),stepY=Math.max(8,cellH+gapY)
 if(cols*stepX>maxDim){cols=Math.max(1,Math.floor(maxDim/stepX));rows=Math.ceil(count/cols)}
 const W=Math.max(cellW,cellW+(cols-1)*stepX),H=Math.max(cellH,cellH+(rows-1)*stepY)
 targetCanvas.width=W;targetCanvas.height=H
 const ctx=targetCanvas.getContext('2d'),tmp=document.createElement('canvas')
 const isPixel=typeof s.mode==='number'
 ctx.imageSmoothingEnabled=!isPixel
 if(!isPixel)ctx.imageSmoothingQuality='high'
 if(s.exportBg||(!forPreview&&s.exportFmt==='jpeg'))paintBackground(ctx,W,H,s.bg,s.exportFmt==='jpeg')
 const drawSize=Math.min(cellW,cellH)
 const ox=Math.round((cellW-drawSize)/2)
 const oy=s.lockAnchor?(cellH-drawSize):Math.round((cellH-drawSize)/2)
 const totalSlots=Math.min(count,cols*rows)
 for(let i=0;i<totalSlots;i++){
  render(tmp,tasks[i],drawSize)
  const cx=(i%cols)*stepX,cy=Math.floor(i/cols)*stepY
  ctx.drawImage(tmp,cx+ox,cy+oy,drawSize,drawSize)
 }
 if(s.exportGrid&&(cols>1||rows>1)){
  ctx.save()
  ctx.strokeStyle=s.bg==='white'||s.bg==='check-light'||s.bg==='dots-light'?'rgba(15,23,42,.35)':'rgba(255,255,255,.32)'
  ctx.lineWidth=Math.max(1,Math.round(Math.min(cellW,cellH)/256))
  for(let c=1;c<cols;c++){const x=c*stepX-gapX/2+.5;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}
  for(let r=1;r<rows;r++){const y=r*stepY-gapY/2+.5;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
  ctx.restore()
 }
 return {cols,rows,W,H,count:totalSlots}
}

function App(){
 const [s,set]=useState(loadInitial),[tab,setTab]=useState('Dasar'),cv=useRef(),vpRef=useRef(),drag=useRef(),importRef=useRef()
 const [lang,setLang]=useState(()=>{try{return localStorage.getItem(LS_LANG)==='en'?'en':'id'}catch{return 'id'}})
 const t=k=>lang==='en'?(EN[k]??k):k
 function toggleLang(){
  const next=lang==='id'?'en':'id'
  setLang(next)
  document.documentElement.lang=next
  try{localStorage.setItem(LS_LANG,next)}catch{}
 }
 const [savedPresets,setSavedPresets]=useState(()=>{try{return JSON.parse(localStorage.getItem(LS_PRESETS)||'[]')}catch{return []}})
 const [autoLoad,setAutoLoad]=useState(()=>{try{return localStorage.getItem(LS_AUTOLOAD)==='1'}catch{return false}})
 const [presetName,setPresetName]=useState('')
 const {mode,body,y,p,zoom,bg,template,anim,frames,frame,playing,fps,exportRes,pixelScale,exportFmt}=s
 const isPixel=typeof mode==='number'
 const size=isPixel?mode:512
 const outSize=isPixel?mode*pixelScale:exportRes
 const activeMode=isPixel?'Pixel':mode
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
  change({
   ...initial,...Object.fromEntries(Object.keys(details).map(k=>[k,s[k]])),
   evenArms:template?.name==='Ivory'?false:s.evenArms,evenLegs:template?.name==='Ivory'?false:s.evenLegs,
   frames,fps,zoom,exportRes,pixelScale,exportFmt,template:item,base:{...defaults,...item.body},body:{...defaults,...item.body},
   mode:s.mode==='Komik'?'Komik':item.mode,stroke:s.stroke,lineColor:s.lineColor,fillColor:s.fillColor,contours:s.contours,
   skinColor:item.skin,edgeColor:item.edge,pixel:typeof item.mode==='number'?item.mode:128,y:item.yaw,
   wire:item.mode==='Poligonal',hide:item.index===6,bg:item.index===6?'magenta':s.bg,shade:item.index===6?60:25,
   ...(item.name==='Ivory'?{hide:true,eyes:false,evenArms:true,evenLegs:true,handShape:'Jempol U',thumbSize:100,p:5,shade:18}:{})
  })
  setTab('Dasar')
 }
 useEffect(()=>{
  if(s.sheetPreview){
   const previewCell=typeof s.mode==='number'?Math.min(128,s.mode):192
   composeSpriteSheet(cv.current,s,previewCell,null,true)
  }else render(cv.current,s)
 },[s])
 useEffect(()=>{
  if(!autoLoad)return
  const timer=setTimeout(()=>{try{localStorage.setItem(LS_LAST,JSON.stringify(serializeState(s)))}catch{}},300)
  return()=>clearTimeout(timer)
 },[s,autoLoad])
 useEffect(()=>{
  const el=vpRef.current
  if(!el)return
  const onWheel=e=>{
   if(!e.altKey)return
   e.preventDefault()
   const step=e.deltaY<0?10:-10
   set(old=>({...old,zoom:Math.max(50,Math.min(250,(old.zoom||100)+step))}))
  }
  el.addEventListener('wheel',onWheel,{passive:false})
  return()=>el.removeEventListener('wheel',onWheel)
 },[])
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

 function savePreset(){
  const name=(presetName.trim()||'Preset '+(savedPresets.length+1))
  const entry={id:Date.now(),name,data:serializeState(s)}
  const next=[entry,...savedPresets.filter(x=>x.name!==name)].slice(0,20)
  setSavedPresets(next)
  setPresetName('')
  try{localStorage.setItem(LS_PRESETS,JSON.stringify(next))}catch{}
 }
 function deletePreset(id){
  const next=savedPresets.filter(x=>x.id!==id)
  setSavedPresets(next)
  try{localStorage.setItem(LS_PRESETS,JSON.stringify(next))}catch{}
 }
 function toggleAutoLoad(){
  const next=!autoLoad
  setAutoLoad(next)
  try{
   localStorage.setItem(LS_AUTOLOAD,next?'1':'0')
   if(next)localStorage.setItem(LS_LAST,JSON.stringify(serializeState(s)))
  }catch{}
 }
 function exportPresetJson(){
  const blob=new Blob([JSON.stringify(serializeState(s),null,2)],{type:'application/json'})
  const a=document.createElement('a')
  a.download=(template?.name||'pixelform')+'-preset.json'
  a.href=URL.createObjectURL(blob);a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 function importPresetJson(e){
  const file=e.target.files?.[0]
  if(!file)return
  const reader=new FileReader()
  reader.onload=()=>{
   try{set(hydrateState(JSON.parse(reader.result)))}catch{}
  }
  reader.readAsText(file)
  e.target.value=''
 }

 function save(type){
  const c=document.createElement('canvas')
  const info=composeSpriteSheet(c,s,outSize,type==='sheet'?null:type,false)
  const ext=exportFmt==='jpeg'?'jpg':exportFmt
  const mime=exportFmt==='webp'?'image/webp':exportFmt==='jpeg'?'image/jpeg':'image/png'
  const linkEl=document.createElement('a')
  const tag=type==='motion'?motions[anim]+'-'+frames+'f-'+fps+'fps':type==='views'?'5':type==='views8'?'8arah':type==='sheet'?'sheet-'+info.cols+'x'+info.rows:'pose'
  linkEl.download=(template?.name||'manekin')+'-'+tag+'.'+ext
  linkEl.href=c.toDataURL(mime,.95);linkEl.click()
 }
 function toggleExportDir(ang){
  const has=s.exportDirs.includes(ang)
  const next=has?s.exportDirs.filter(d=>d!==ang):[...s.exportDirs,ang].sort((a,b)=>a-b)
  if(next.length)change({exportDirs:next})
 }
 const activeProfile=Object.keys(bodyProfiles).find(k=>Object.entries(bodyProfiles[k]).every(([prop,val])=>body[prop]===val))
 function tabs(items,active,choose,cls=''){
  return <SlidingGroup activeKey={String(active??'')} className={'tabs '+cls}>
   {items.map(v=><button type="button" key={v} className={active===v?'on':''} onClick={()=>choose(v)}>{typeof v==='string'?t(v):v}</button>)}
  </SlidingGroup>
 }
 function check(key,label){
  return <label className="toggle-row"><span>{t(label)}</span><input type="checkbox" checked={s[key]} onChange={()=>change({[key]:!s[key]})}/></label>
 }
 function select(k,label,options){
  return <label className="select-field"><span>{t(label)}</span><select value={s[k]} onChange={e=>change({[k]:+e.target.value,...(k==='border'&&+e.target.value?{wire:false}:{})})}>{options.map((v,i)=><option key={v} value={i}>{t(v)}</option>)}</select></label>
 }
 function range(label,value,min,max,fn,unit,reset){
  const stop=()=>{if(tab==='Rotasi'&&s.auto)change({auto:false})}
  const pct=max===min?0:((value-min)/(max-min))*100
  const disp=t(label)
  return <label key={label} className="slider-field">
   <span className="slider-head"><span className="slider-label">{disp}</span><NumberEdit label={disp} {...{value,min,max,unit}} onValue={fn} onStart={stop}/></span>
   <input aria-label={disp} type="range" title={(lang==='en'?'Double-click to reset to ':'Klik dua kali untuk kembali ke ')+reset+unit}
    style={{'--p':pct+'%'}} {...{min,max,value}} step="1" onDoubleClick={()=>fn(reset)} onChange={e=>fn(+e.target.value)}/>
  </label>
 }
 const headRatio=(1+(16.65+14*body.length/100+neckRise(body))*body.height/(30*body.head)).toFixed(2)+' '+(lang==='en'?'heads':'kepala')
 const modeIcons={Poligonal:'cube',Flat:'flat',Komik:'comic',Pixel:'pixel'}
 const matchedPersp=camPerspectives.some(([,v])=>v===p)?String(p):'custom'
 const matchedDir=camDirs.some(([,v])=>v===y)?String(y):'custom'
 const fmtLabel=exportFmt.toUpperCase()

 return <main className={typeof mode==='string'?'smooth':''}>
  <header className="topbar">
   <div className="brand">
    <span className="brand-mark"><img src={logoSrc} alt="PixelForm Chibi"/></span>
    <div><strong>PixelForm</strong><small>{t('STUDIO CHIBI')}</small></div>
   </div>
   <SlidingGroup activeKey={activeMode} className="mode-rail" role="group" ariaLabel="Mode tampilan">
    {['Poligonal','Flat','Komik','Pixel'].map(v=><button type="button" key={v} className={activeMode===v?'on':''} onClick={()=>change({mode:v==='Pixel'?s.pixel:v})}>
     <Icon name={modeIcons[v]} size={14}/><span>{t(v)}</span>
    </button>)}
   </SlidingGroup>
   <div className="top-actions">
    <button type="button" className="btn-ghost lang-btn" onClick={toggleLang} aria-label="Switch language" title={lang==='id'?'Switch to English':'Ganti ke Bahasa Indonesia'}>
     <Icon name="globe" size={14}/><span>{lang==='id'?'ID':'EN'}</span>
    </button>
    <button type="button" className="btn-ghost" onClick={()=>save('views8')} title={lang==='en'?'Export 8 views':'Ekspor 8 sudut kamera aktif'}><Icon name="grid" size={14}/><span>{t('8 Sudut')}</span></button>
    <button type="button" className="btn-accent" onClick={()=>save('single')} title={'Export '+fmtLabel+' ('+outSize+' px)'}><Icon name="download" size={14}/><span>{fmtLabel} · {outSize}</span></button>
   </div>
  </header>

  <section className="workbench">
   {/* KOLOM 1: SENDI & DETAIL */}
   <aside className="panel col-scroll rig">
    <div className="panel-title"><h2>{t('Sendi')}</h2><span className="pill-meta">{head?t('Leher'):linked?t('Tertaut'):side===1?t('Kiri'):t('Kanan')}</span></div>
    <PanelSection title={t('Kontrol Sendi')}>
     {check('autoJoint','Auto joint')}
     <p className="tip">{t('Satukan bahu, pinggul, dan pergelangan secara otomatis saat pose berubah.')}</p>
     <SlidingGroup activeKey={part} className="tabs seg">{Object.keys(joints).map(name=><button type="button" key={name} className={part===name?'on':''} onClick={()=>setPart(name)}>{t(name)}</button>)}</SlidingGroup>
     {!head&&<div className="tabs seg sideswitch">
      <button type="button" disabled={linked} className={linked||side===1?'on':''} onClick={()=>setSide(1)}>{t('Kiri')}</button>
      <button type="button" className={linked?'on':''} aria-pressed={linked} onClick={toggleLink}>
       <Icon name={linked?'link':'unlink'} size={13}/><span>{linked?t('Tertaut'):t('Tautkan')}</span>
      </button>
      <button type="button" disabled={linked} className={linked||side===-1?'on':''} onClick={()=>setSide(-1)}>{t('Kanan')}</button>
     </div>}
     <p className="tip">{head?t('Kepala berputar dari pangkal leher.'):linked?t('Kedua sisi bergerak bersama. Klik Tertaut untuk memisahkan.'):t('Sisi mengikuti tubuh manekin. Tautkan menyalin sisi aktif.')}</p>
     {!!anim&&<p className="tip warn">{t('Mengubah sendi akan menghentikan animasi.')}</p>}
     <div className="slider-stack">{joints[part].map(([key,label,min,max])=>range(label,angle(s.rig,target,key,body[key]),min,max,v=>updateJoint({[key]:v}),'°',body[key]??0))}</div>
     <div className="btn-row">
      <button type="button" className="btn-subtle" onClick={resetPart}><Icon name="reset" size={13}/>{t('Reset bagian')}</button>
      <button type="button" className="btn-subtle" onClick={()=>change({...stopMotion,rig:{}})}>{t('Reset sendi')}</button>
     </div>
    </PanelSection>

    <PanelSection title={t('Pose Cepat')}>
     <div className="btn-row">
      <button type="button" className="btn-subtle" onClick={()=>stance(90)}>{t('Pose T')}</button>
      <button type="button" className="btn-subtle" onClick={()=>stance(0)}>{t('Tegak')}</button>
     </div>
    </PanelSection>

    <PanelSection title={t('Detail Manekin')}>
     {range('Bayangan lekukan',s.crease,0,100,v=>change({crease:v}),'%',details.crease)}
     {check('eyes','Tampilkan penanda mata')}
     {s.eyes&&<div className="sub-card">
      {range('Tinggi mata',s.eyeY,21,60,v=>change({eyeY:v}),'%',details.eyeY)}
      {range('Jarak mata',s.eyeGap,20,60,v=>change({eyeGap:v}),'%',details.eyeGap)}
      {range('Ukuran mata',s.eyeSize,2,9,v=>change({eyeSize:v}),'%',details.eyeSize)}
      <ColorRow label={t('Warna mata')} value={s.eyeColor} onChange={eyeColor=>change({eyeColor})}/>
      <button type="button" className="btn-subtle full" onClick={()=>change({...details,autoJoint:s.autoJoint,eyes:true,crease:s.crease,handShape:s.handShape,thumbSize:s.thumbSize,thumbAngle:s.thumbAngle})}><Icon name="reset" size={13}/>{t('Reset mata')}</button>
     </div>}
    </PanelSection>
   </aside>

   {/* KOLOM 2: VIEWPORT PINNED + KAMERA DROPDOWN + KONTROL TAMPILAN */}
   <div className="stage">
    <div className="panel cam-dock">
     <label className="select-field inline-sel">
      <span>{t('Perspektif')}</span>
      <select aria-label="Perspektif kamera" value={matchedPersp} onChange={e=>{if(e.target.value!=='custom')change({auto:false,p:+e.target.value})}}>
       {matchedPersp==='custom'&&<option value="custom">{t('Kustom')} ({p}°)</option>}
       {camPerspectives.map(([label,val])=><option key={label} value={val}>{t(label)}</option>)}
      </select>
     </label>
     <label className="select-field inline-sel">
      <span>{t('Arah (8 Arah)')}</span>
      <select aria-label="Arah kamera" value={matchedDir} onChange={e=>{if(e.target.value!=='custom')change({auto:false,y:+e.target.value})}}>
       {matchedDir==='custom'&&<option value="custom">{t('Kustom')} ({y}°)</option>}
       {camDirs.map(([label,val])=><option key={label} value={val}>{t(label)}</option>)}
      </select>
     </label>
     <button type="button" className="btn-subtle cam-reset" title="Reset" onClick={()=>change({auto:false,y:0,p:0,zoom:100})}><Icon name="reset" size={13}/></button>
    </div>

    <article ref={vpRef} className={'viewport vp-'+bg+(s.sheetPreview?' sheet-mode':'')}>
     <span className="vp-badge"><i className="dot"/>{s.sheetPreview?t('Preview Sprite Sheet')+' · '+s.exportAspect:t(activeMode)+' · '+size+' × '+size}</span>
     <div className="vp-top-right">
      <button type="button" className={'vp-pill-btn '+(s.sheetPreview?'on':'')} onClick={()=>change({sheetPreview:!s.sheetPreview,playing:false})}>Sheet</button>
      <button type="button" className="vp-zoom" onClick={()=>change({zoom:100})}>{zoom}%</button>
     </div>
     <canvas ref={cv} onPointerDown={e=>{if(s.sheetPreview)return;change({auto:false});drag.current=[e.clientX,e.clientY,y,p];e.currentTarget.setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(!drag.current)return;const [x,h,u,v]=drag.current;change({y:(Math.round(u+(e.clientX-x)*.8)%360+360)%360,p:Math.max(-90,Math.min(90,Math.round(v+(e.clientY-h)*.5)))})}} onLostPointerCapture={()=>drag.current=null}/>
     <footer className="vp-hint">{s.sheetPreview?t('Mode Preview Sprite Sheet · Klik Sheet untuk kembali ke 3D'):t('Seret putar · Alt+Scroll zoom')+' · '+y+'° / '+p+'°'}</footer>
    </article>

    <div className="panel stage-controls">
     {isPixel&&<div className="control-strip">
      <small className="micro-label">{t('RESOLUSI PIXEL')}</small>
      {tabs([...new Set([64,128,256,512,s.pixel,...(typeof template?.mode==='number'?[template.mode]:[])])].sort((a,b)=>a-b),mode,v=>change({mode:v,pixel:v}),'seg')}
     </div>}
     {mode==='Komik'&&<div className="comic-card">
      <div className="comic-top">
       {range('Tebal outline',s.stroke,1,9,v=>change({stroke:v}),' px',4)}
       <button type="button" className="btn-subtle" onClick={()=>change({...comicDefaults,tint:0,border:0})}><Icon name="reset" size={13}/>{t('Reset gaya')}</button>
      </div>
      <div className="comic-grid">
       <ColorRow label={t('Garis')} value={s.lineColor} onChange={lineColor=>change({lineColor})}/>
       <ColorRow label={t('Isian')} value={s.fillColor} onChange={fillColor=>change({fillColor,tint:0})}/>
      </div>
      {check('contours','Kontur dalam')}
     </div>}
     <div className="mapping-grid three">
      <label className="select-field">
       <span>{t('Latar viewport')}</span>
       <select aria-label="Latar viewport" value={bg} onChange={e=>change({bg:e.target.value})}>
        {bgOptions.map(([val,label])=><option key={val} value={val}>{t(label)}</option>)}
       </select>
      </label>
      {select('border','Garis pemisah',['Tanpa garis','Bagian tubuh','Sendi utama'])}
      {select('tint','Warna tubuh',['Normal','Kiri dan kanan','Bagian tubuh','Sendi utama'])}
     </div>
     {mode!=='Komik'&&s.tint===0&&<div className="skin-strip">
      <div className="comic-grid">
       <ColorRow label={t('Warna manekin')} value={s.skinColor} onChange={skinColor=>change({skinColor})}/>
       <ColorRow label={t('Garis tepi')} value={s.edgeColor} onChange={edgeColor=>change({edgeColor})}/>
      </div>
      <div className="swatch-row" aria-label="Preset warna manekin">
       {skinSwatches.map(hex=><button type="button" key={hex} className={'mini-swatch '+(s.skinColor.toLowerCase()===hex?'on':'')} style={{background:hex}} title={hex} onClick={()=>change({skinColor:hex})}/>)}
      </div>
     </div>}
     {s.tint===1&&<div className="comic-grid">
      <ColorRow label={t('Sisi kiri')} value={s.left} onChange={left=>change({left})}/>
      <ColorRow label={t('Sisi kanan')} value={s.right} onChange={right=>change({right})}/>
     </div>}
     <div className="stage-bottom-row">
      {range('Gelapkan bagian belakang',s.shade,0,80,v=>change({shade:v}),'%',template?(template.index===6?60:25):35)}
      {mode==='Poligonal'&&check('wire','Garis poligon')}
     </div>
    </div>
   </div>

   {/* KOLOM 3: GERAKAN (12 MOTION) + TEMPLATE MODEL */}
   <aside className="panel col-scroll col-motion">
    <div className="panel-title"><h2>{t('Gerakan & Template')}</h2><span className="pill-meta">{anim?frames+'f · '+fps+'fps':motions.length+' '+(lang==='en'?'motions':'gerak')}</span></div>
    <PanelSection title={t('Gerakan · Model 3D')}>
     {tabs(motions,motions[anim],name=>{const id=motions.indexOf(name);change({anim:id,playing:!!id,frame:0,pose:false,auto:false})},'box-grid movement')}
     {!!anim&&<div className="motion-body">
      <div className="timeline">
       <button type="button" className="btn-icon primary-sm" onClick={()=>change({playing:!playing})} aria-label={playing?t('Jeda'):t('Putar')}>
        <Icon name={playing?'pause':'play'} size={13}/><span>{playing?t('Jeda'):t('Putar')}</span>
       </button>
       <button type="button" className="btn-icon" aria-label="Frame sebelumnya" onClick={()=>change({playing:false,frame:(frame+frames-1)%frames})}><Icon name="prev" size={14}/></button>
       <input aria-label="Frame aktif" type="range" style={{'--p':(frames>1?(frame/(frames-1))*100:0)+'%'}} onDoubleClick={()=>change({playing:false,frame:0})} min="1" max={frames} value={frame+1} onChange={e=>change({frame:e.target.value-1,playing:false})}/>
       <button type="button" className="btn-icon" aria-label="Frame berikutnya" onClick={()=>change({playing:false,frame:(frame+1)%frames})}><Icon name="next" size={14}/></button>
       <NumberEdit label="Frame aktif" value={frame+1} min={1} max={frames} unit={'/'+frames} onStart={()=>change({playing:false})} onValue={v=>change({playing:false,frame:v-1})}/>
      </div>
      <div className="timing-grid">
       {range('Jumlah frame',frames,8,16,v=>change({frames:v,frame:frame%v}),'',12)}
       {range('Kecepatan',fps,4,24,v=>change({fps:v}),' fps',10)}
      </div>
      <button type="button" className="btn-accent full" onClick={()=>save('motion')}><Icon name="download" size={14}/>{t('Sprite sheet gerak')} · {outSize*frames} × {outSize}</button>
     </div>}
    </PanelSection>

    <PanelSection title={t('Template Model')} badge={templates.length+' '+(lang==='en'?'MODELS':'MODEL')}>
     <p className="tip">{t('Klik untuk menerapkan proporsi dan warna referensi pada manekin.')}</p>
     <div className="gallery">{templates.map(item=><button type="button" key={item.name} className={'tile '+(template===item?'on':'')} onClick={()=>apply(item)}><div className="tile-frame"><Tile item={item}/></div><span>{item.name}</span></button>)}</div>
    </PanelSection>
   </aside>

   {/* KOLOM 4: MODEL, PRESET SIMPAN & EKSPOR 4K */}
   <aside className="panel col-scroll inspector">
    <div className="panel-title"><h2>Model</h2><span className="pill-meta">{headRatio}</span></div>

    <PanelSection title={t('Preset Chibi')} badge={template?template.name:activeProfile?t(activeProfile):null}>
     {tabs(Object.keys(presets),Object.keys(presets).find(k=>Object.keys(defaults).every(key=>presets[k][key]===body[key])),k=>change({rig:{},base:presets[k],body:presets[k],template:null,anim:0,playing:false,auto:false,y:0,p:0,pose:false}),'seg modes')}
     <small className="micro-label">{t('PROFIL TUBUH')}</small>
     {tabs(Object.keys(bodyProfiles),activeProfile,k=>model(bodyProfiles[k]),'seg modes')}
     <div className="toggle-stack">
      {check('hide','Sembunyikan telinga')}
      {check('smooth','Haluskan sambungan sendi')}
      {check('evenArms','Ratakan lengan dan tangan')}
      {s.evenArms&&<div className="sub-card">
       <small className="micro-label">{t('BENTUK TANGAN')}</small>
       {tabs(['Bulat','Jempol','Jempol U'],s.handShape,handShape=>change({handShape}),'seg modes')}
       {s.handShape!=='Bulat'&&<>
        {range('Ukuran jempol',s.thumbSize,65,140,thumbSize=>change({thumbSize}),'%',100)}
        {range('Arah jempol',s.thumbAngle,-180,180,thumbAngle=>change({thumbAngle}),'°',0)}
        <div className="thumb-presets">
         {[['Dalam',0],['Depan',90],['Luar',180],['Belakang',-90]].map(([lbl,ang])=><button type="button" key={lbl} className={'btn-subtle '+(s.thumbAngle===ang?'on':'')} onClick={()=>change({thumbAngle:ang})}>{t(lbl)}</button>)}
        </div>
       </>}
      </div>}
      {check('evenLegs','Ratakan tungkai dan kaki')}
     </div>
    </PanelSection>

    <PanelSection title={t('Pengaturan Model')}>
     <p className="tip">{t('Klik dua kali slider untuk reset atau angka untuk mengetik nilai.')}</p>
     {tabs(Object.keys(groups),tab,setTab,'box-grid group')}
     {tab==='Bentuk kepala'&&<div className="head-tools">
      {tabs(Object.keys(headStyles),Object.keys(headStyles).find(k=>headStyles[k].shape===body.shape),k=>model(k==='Asli'?Object.fromEntries(Object.keys(headStyles.Asli).map(key=>[key,s.base[key]])):headStyles[k]),'seg modes headstyles')}
      <div className="btn-row">
       <button type="button" className="btn-subtle" onClick={()=>change({y:270,p:0,auto:false})}>{t('Lihat profil')}</button>
       <button type="button" className="btn-subtle" onClick={()=>change({y:0,p:0,auto:false})}>{t('Lihat depan')}</button>
      </div>
      <p className="tip">{t('Pilih Lihat profil untuk mengatur dahi, hidung, dan dagu. Nilai 0 mengembalikan bentuk awal.')}</p>
     </div>}
     {tab==='Pose'&&<p className="tip">{t('Gunakan panel Sendi di kiri untuk mengatur sisi kiri dan kanan secara terpisah.')}</p>}
     {tab!=='Pose'&&<div key={tab} className="slider-stack tab-pane">
      {Object.entries(groups[tab]).filter(([k])=>k!=='ears'||!s.hide).map(([k,name])=>tab==='Rotasi'?range(name,s[k],k==='p'?-90:0,k==='p'?90:359,v=>change({[k]:v,auto:false}),'°',k==='y'?(template?.yaw||0):0):range(name,body[k],({height:40,forehead:-100,browCurve:-100,headY:-100,head:40,neck:0,nose:0,noseLevel:17,noseCurve:0,chinCurve:0,length:75})[k]??60,({height:200,forehead:100,browCurve:100,neck:300,headY:100,arms:90,legs:60,length:135,head:180,nose:100,noseLevel:42,noseCurve:100,chinCurve:100,skullDepth:150,reach:145})[k]||165,v=>model({[k]:v}),tab==='Pose'?'°':'%',s.base[k]))}
     </div>}
     {tab==='Rotasi'&&<div className="btn-row">
      <button type="button" className={'btn-subtle '+(s.auto?'on':'')} onClick={()=>change({auto:!s.auto})}>{s.auto?t('Jeda rotasi'):t('Putar otomatis')}</button>
      <button type="button" className="btn-subtle" onClick={()=>change({auto:false,y:0,p:0})}>Reset</button>
     </div>}
     {tab==='Pose'&&<label className="toggle-row"><span>{t('Pose melangkah')}</span><input type="checkbox" checked={s.pose} onChange={()=>change({...stopMotion,pose:!s.pose,rig:s.rig?.head?{head:s.rig.head}:{}})}/></label>}
     <button type="button" className="btn-subtle full" onClick={()=>change({rig:{},base:defaults,body:defaults,pose:false,template:null,anim:0,playing:false})}><Icon name="reset" size={13}/>{t('Reset semua proporsi')}</button>
    </PanelSection>

    <PanelSection title={t('Preset Tersimpan')} badge={savedPresets.length?String(savedPresets.length):null} defaultOpen={false}>
     <div className="preset-input-row">
      <input type="text" className="text-input" placeholder={t('Nama preset...')} value={presetName} onChange={e=>setPresetName(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')savePreset()}}/>
      <button type="button" className="btn-accent" onClick={savePreset}><Icon name="save" size={13}/>{t('Simpan')}</button>
     </div>
     <label className="toggle-row"><span>{t('Otomatis muat saat buka')}</span><input type="checkbox" checked={autoLoad} onChange={toggleAutoLoad}/></label>
     {savedPresets.length>0?<div className="preset-list">
      {savedPresets.map(pItem=><div key={pItem.id} className="preset-item">
       <button type="button" className="btn-subtle preset-load" onClick={()=>set(hydrateState(pItem.data))}>{pItem.name}</button>
       <button type="button" className="btn-icon" aria-label={'Delete '+pItem.name} onClick={()=>deletePreset(pItem.id)}><Icon name="trash" size={13}/></button>
      </div>)}
     </div>:<p className="tip">{t('Belum ada preset tersimpan.')}</p>}
     <div className="btn-row">
      <button type="button" className="btn-subtle" onClick={exportPresetJson}><Icon name="download" size={13}/>{t('Ekspor JSON')}</button>
      <button type="button" className="btn-subtle" onClick={()=>importRef.current?.click()}><Icon name="upload" size={13}/>{t('Impor JSON')}</button>
      <input ref={importRef} type="file" accept=".json" hidden onChange={importPresetJson}/>
     </div>
    </PanelSection>

    <PanelSection title={t('Ekspor & Sprite Sheet')}>
     {check('sheetPreview','Preview sprite sheet di canvas')}
     <div className="mapping-grid">
      {isPixel?<label className="select-field">
       <span>{t('Skala Pixel')}</span>
       <select aria-label="Skala Pixel" value={pixelScale} onChange={e=>change({pixelScale:+e.target.value})}>
        {pixelScaleOptions.map(([v,lbl])=><option key={v} value={v}>{t(lbl)} ({mode*v}px)</option>)}
       </select>
      </label>:<label className="select-field">
       <span>{t('Resolusi')}</span>
       <select aria-label="Resolusi ekspor" value={exportRes} onChange={e=>change({exportRes:+e.target.value})}>
        {exportResOptions.map(([v,lbl])=><option key={v} value={v}>{lbl}</option>)}
       </select>
      </label>}
      <label className="select-field">
       <span>{t('Format')}</span>
       <select aria-label="Format ekspor" value={exportFmt} onChange={e=>change({exportFmt:e.target.value})}>
        <option value="png">PNG</option>
        <option value="webp">WebP</option>
        <option value="jpeg">JPG</option>
       </select>
      </label>
     </div>
     <div className="mapping-grid">
      <label className="select-field">
       <span>{t('Orientasi')}</span>
       <select aria-label="Orientasi ekspor" value={s.exportAspect} onChange={e=>change({exportAspect:e.target.value})}>
        {aspectOptions.map(([v,lbl])=><option key={v} value={v}>{t(lbl)}</option>)}
       </select>
      </label>
      <label className="select-field">
       <span>{t('Perspektif Ekspor')}</span>
       <select aria-label="Perspektif ekspor" value={s.exportPersp} onChange={e=>change({exportPersp:e.target.value})}>
        <option value="active">{t('Ikuti kamera aktif')}</option>
        {camPerspectives.map(([lbl,val])=><option key={lbl} value={String(val)}>{t(lbl)}</option>)}
       </select>
      </label>
     </div>
     <label className="select-field">
      <span>{t('Isi Sprite Sheet')}</span>
      <select aria-label="Isi sprite sheet" value={s.exportSource} onChange={e=>change({exportSource:e.target.value})}>
       <option value="dirs">{t('Arah dipilih')} ({s.exportDirs.length})</option>
       <option value="motion">{t('Animasi aktif')} ({s.exportFrames}f)</option>
       <option value="both">{t('Arah × Animasi')}</option>
      </select>
     </label>
     {s.exportSource!=='dirs'&&range('Jumlah frame ekspor',s.exportFrames,2,24,v=>change({exportFrames:v}),' f',8)}
     {range('Jarak antar objek',s.sheetGap,-20,40,v=>change({sheetGap:v}),'%',0)}
     <div className="mapping-grid">
      <label className="select-field">
       <span>{t('Kolom (0 = auto)')}</span>
       <input type="number" className="text-input" aria-label="Kolom sprite sheet" min="0" max="16" value={s.sheetCols} onChange={e=>change({sheetCols:Math.max(0,Math.min(16,+e.target.value||0))})}/>
      </label>
      <label className="select-field">
       <span>{t('Baris (0 = auto)')}</span>
       <input type="number" className="text-input" aria-label="Baris sprite sheet" min="0" max="16" value={s.sheetRows} onChange={e=>change({sheetRows:Math.max(0,Math.min(16,+e.target.value||0))})}/>
      </label>
     </div>
     {s.exportSource!=='motion'&&<div className="sub-card">
      <div className="dir-head">
       <small className="micro-label">{t('PILIH ARAH EKSPOR')}</small>
       <div className="dir-quick">
        <button type="button" className="mini-btn" onClick={()=>change({exportDirs:[...allDirAngles]})}>{t('8 Arah')}</button>
        <button type="button" className="mini-btn" onClick={()=>change({exportDirs:[0,45,90,135,180]})}>{t('5 Arah')}</button>
        <button type="button" className="mini-btn" onClick={()=>change({exportDirs:[0]})}>{t('Depan')}</button>
       </div>
      </div>
      <div className="dir-chips">
       {allDirAngles.map(ang=><button type="button" key={ang} className={'dir-chip '+(s.exportDirs.includes(ang)?'on':'')} onClick={()=>toggleExportDir(ang)}>{ang}°</button>)}
      </div>
     </div>}
     <div className="toggle-stack">
      {check('exportBg','Sertakan background')}
      {check('exportGrid','Grid pemisah sprite sheet')}
      {check('lockAnchor','Lock anchor (kunci posisi kaki)')}
     </div>
     <div className="export-stack">
      <button type="button" className="btn-accent full" onClick={()=>save('sheet')}><Icon name="grid" size={14}/>{t('Ekspor Sprite Sheet Kustom')}</button>
      <button type="button" className="btn-subtle full" onClick={()=>save('single')}><Icon name="download" size={14}/>{t('Simpan PNG')} · {outSize+' px'}</button>
      <button type="button" className="btn-subtle full" onClick={()=>save('views')}><Icon name="grid" size={14}/>{t('Sprite sheet 5 sudut')} · {5*outSize} × {outSize}</button>
     </div>
    </PanelSection>
   </aside>
  </section>
 </main>
}
createRoot(document.getElementById('root')).render(<App/>)
