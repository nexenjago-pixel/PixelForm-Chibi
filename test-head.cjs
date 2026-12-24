(async()=>{const b=await require('playwright-core').chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'});try{
const p=await b.newPage({viewport:{width:1360,height:920}});p.setDefaultTimeout(2700);p.on('pageerror',console.log)
await p.goto(require('url').pathToFileURL(require('path').join(__dirname,'index.html')).href)
const click=name=>p.getByRole('button',{name,exact:true}).first().click(),snap=n=>p.locator('article canvas').screenshot({path:n+'.png'})
await click('Flat');await click('Bentuk kepala');await click('Chibi');await click('Lihat profil');await snap('chibi-side');await click('Bulat simetris');await snap('round-side');await click('Chibi')
await click('Komik');await snap('comic-side');await click('Lihat depan');await snap('chibi-front')
await click('Pixel');await click('Lihat profil');await snap('pixel-side')
await click('Poligonal');await snap('poly-side')
const assert=require('node:assert/strict')
for(const [name,min,max] of [['Ukuran kepala',40,180],['Kedalaman kepala',60,150],['Kedalaman hidung',0,100],['Lengkungan hidung',0,100]]){
 const slider=p.getByRole('slider',{name,exact:true})
 for(const v of [min,max]){await slider.fill(String(v));assert.equal(await slider.inputValue(),String(v))}
 await slider.dblclick()
}
await click('Chibi');await click('Flat')
await p.getByText('Tampilkan penanda mata').click()
await p.locator('.rig').getByText('Kepala',{exact:true}).click()
await p.getByRole('slider',{name:'Menoleh'}).fill('35')
await click('Lihat depan');await snap('head-rotated')
for(const label of ['Simpan PNG','Sprite sheet 5 sudut']){
 const [download]=await Promise.all([p.waitForEvent('download'),p.getByText(label).click()])
 assert.equal(await download.failure(),null)
 console.log(download.suggestedFilename())
}
}finally{await b.close()}})()
