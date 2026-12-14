import { createServer } from 'node:http'
import { readFileSync,realpathSync } from 'node:fs'
import { extname,sep } from 'node:path'
const root=realpathSync('.')
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.ico':'image/x-icon','.xml':'application/xml'}
createServer((req,res)=>{
  try {
    let path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    if(!/^\/($|20\d\d\/|images\/|archives\/|about\/|photo\/|page\/|tags\/|categories\/|live2dw\/|lib\/|css\/|js\/|favicon\.ico$|feed\.xml$|sitemap\.xml$|search\.json$)/.test(path) || /\/[._]|\\/.test(path)) throw Error()
    if(!extname(path) && !path.endsWith('/')){
      res.writeHead(302,{Location:encodeURI(path+'/')}).end()
      return
    }
    if(path.endsWith('/')) path+='index.html'
    const file=realpathSync('.'+path)
    if(!file.startsWith(root+sep)) throw Error()
    const data=readFileSync(file)
    res.writeHead(200,{'Content-Type':types[extname(path).toLowerCase()]||'application/octet-stream','Cache-Control':'no-store'})
    res.end(data)
  } catch { res.writeHead(404).end('Not found') }
}).listen(Number(process.env.PORT || 4187),'127.0.0.1',function(){
  console.log('http://127.0.0.1:'+this.address().port+'/')
})
