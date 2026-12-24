const fs=require('fs')
const js=require('esbuild').buildSync({entryPoints:['app.jsx'],loader:{'.png':'dataurl'},bundle:true,minify:true,write:false}).outputFiles[0].text
fs.writeFileSync('index.html','<!doctype html><html lang=id><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>PixelForm</title><style>'+fs.readFileSync('style.css')+'</style><div id=root></div><script>'+js+'</script></html>')

