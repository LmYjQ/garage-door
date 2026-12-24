import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
const app = await build({entryPoints:['src/main.js'],bundle:true,format:'iife',target:'es2020',minify:true,write:false,loader:{'.exr':'base64'}})
const html=readFileSync('src/shell.html','utf8')
writeFileSync('index.html',html.replace('/*APP*/',()=>app.outputFiles[0].text.replaceAll('</script', '<\\/script')))
