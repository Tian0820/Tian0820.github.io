import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { read, site, escape as e, posts, categories, tags, catPath, tagPath, markdown, plain, segment } from './content.mjs'
import { layout, article, archive, home, gallery } from './views.mjs'

const output = new Map()
function page(url,title,body,active,summary) {
  if(output.has(url)) throw Error('路径重复：'+url)
  output.set(url, layout(url,title,body,active,summary))
}

page('/','',home(posts),'/')
page('/archives/','归档',archive('归档',posts),'/archives/')
// Preserve links to the original Hexo pagination.
page('/page/2/','更早的文章',home(posts.slice(10),true),'/')
page('/archives/page/2/','更早的归档',archive('更早的归档',posts.slice(10)),'/archives/')
posts.forEach((p,i)=>page(p.url,p.title,article(p,i),undefined,p.summary))

for(const group of new Set(posts.flatMap(p=>[p.year,p.year+'/'+p.month]))) {
  const list = posts.filter(p=>p.url.startsWith('/'+group+'/'))
  page('/archives/'+group+'/',group+' 归档',archive(group,list),'/archives/')
}
for(const c of categories) page(catPath(c),c,archive(c,posts.filter(p=>p.category===c)),'/archives/')
for(const t of tags) page(tagPath(t),t,archive('# '+t,posts.filter(p=>p.tags.includes(t))),'/archives/')
page('/about/','关于',`<article class="narrow"><h1>关于</h1><div class="prose">${markdown(read('_blog/about.md')).html}</div></article>`,'/about/')
const photos = JSON.parse(read('_blog/photos.json'))
for(const p of photos) segment(p.file)
page('/photo/','相册',gallery(photos),'/photo/')

const xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
const urls = [...output.keys()].filter(url=>!url.includes('/page/'))
output.set('/sitemap.xml',xml+`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url=>`<url><loc>${site+encodeURI(url)}</loc></url>`).join('\n')}
</urlset>\n`)
output.set('/feed.xml',xml+`<rss version="2.0"><channel><title>Tian</title><link>${site}/</link><description>Tian 的博客</description>
${posts.slice(0,30).map(p=>{
  const link=site+encodeURI(p.url)
  return `<item><title>${e(p.title)}</title><link>${link}</link><guid>${link}</guid><pubDate>${new Date(p.date).toUTCString()}</pubDate><description>${e(p.summary)}</description></item>`
}).join('\n')}
</channel></rss>\n`)
output.set('/search.json',JSON.stringify(posts.map(({title,url,tags,category,date,summary,html})=>({title,url,tags,category,date,summary,text:plain(html)})))+'\n')

const filename = url => url.slice(1)+(url.endsWith('/')?'index.html':'')
const manifest='_blog/generated.json'
const managed = existsSync(manifest) ? JSON.parse(read(manifest)) : []
for (const url of managed) {
  if(!output.has(url) && existsSync(filename(url))) throw Error('以下旧页面仍可访问，请检查是否保留或重定向：'+url)
}
for(const [url,html] of output) {
  if(!url.endsWith('/')) continue
  if(!managed.includes(url) && existsSync(filename(url)) && managed.length) throw Error('已有其他页面：'+url)
  for(const [,target] of html.matchAll(/(?:href|src)="(\/[^/"][^"]*|\/)"/g)) {
    const path=decodeURI(target.split(/[?#]/)[0])
    if(!output.has(path) && !existsSync(filename(path))) throw Error(url+' 中的链接失效：'+target)
  }
}
const check=process.argv.includes('--check')
function emit(file,contents) {
  if(existsSync(file) && read(file)===contents) return
  if(check) throw Error('需要重新生成：'+file)
  mkdirSync(dirname(file),{recursive:true})
  writeFileSync(file,contents)
}
for(const [url,data] of output) emit(filename(url),data)
emit(manifest,JSON.stringify([...output.keys()].sort(),null,2)+'\n')
console.log(`${check?'检查通过':'生成完成'}：${posts.length} 篇文章，${photos.length} 张照片，${output.size} 个站点文件。`)
