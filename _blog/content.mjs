import { readFileSync, readdirSync } from 'node:fs'
import { marked } from 'marked'

export const read = name => readFileSync(name, 'utf8')
export const escape = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const plain = html => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g,' ').trim()
export const site = 'https://tian0820.github.io'
export const segment = name => {
  if (!/^[\p{L}\p{N}_+（）、-][\p{L}\p{N}_+. （）、-]*$/u.test(name)) throw Error('不支持的路径名称：'+name)
  return name
}
export const tagPath = name => '/tags/'+segment(name).replaceAll('.','-').replaceAll(' ','-')+'/'
export const catPath = name => '/categories/'+segment(name)+'/'

// Keep the heading fragments of the former Hexo site, including duplicate titles.
export function markdown(source) {
  const headings = []
  const ids = new Set()
  const html = marked.parse(source, {breaks:true})
    .replace(/<h([1-6])>(.*?)<\/h\1>/g, (_,level,label) => {
      const base = plain(label).replace(/[^\p{L}\p{N}（），：]+/gu,'-').replace(/^-|-$/g,'') || 'section'
      let id = base
      for(let i=1; ids.has(id); i++) id = base+'-'+i
      ids.add(id)
      headings.push({level:Number(level), id, label:plain(label)})
      return `<h2 id="${id}" class="level-${level}">${label}</h2>`
    })
    .replaceAll('<table>', '<div class="scroll-table" tabindex="0"><table>').replaceAll('</table>', '</table></div>')
  return {html, headings}
}

export function readPost(file) {
  const parts = /^(\d{4})-(\d{2})-(\d{2})-(.+)\.md$/.exec(file)
  if(!parts) throw Error('文件名应为 YYYY-MM-DD-短名.md：'+file)
  const [,year,month,day,slug] = parts
  const date = year+'-'+month+'-'+day
  if(new Date(date).toISOString().slice(0,10)!==date) throw Error('日期错误：'+date)
  const source = read('_blog/posts/'+file).replaceAll('\r\n','\n')
  const fields = /^---\n([\s\S]+?)\n---\n([\s\S]*)$/.exec(source)
  if(!fields || !fields[2].trim()) throw Error('缺少文章信息或正文：'+file)
  const info = {}
  for(const line of fields[1].split('\n')){
    const field = /^(title|category|tags|summary):\s*(.*)$/.exec(line)
    if(!field) throw Error('请检查 '+file+' 的栏目：'+line)
    info[field[1]]=field[2].trim()
  }
  if(!info.title || !info.category) throw Error('缺少标题或分类：'+file)
  const tags = [...new Set((info.tags || '').split(/[,，]/).map(t=>t.trim()).filter(Boolean))]
  const url = `/${year}/${month}/${day}/${segment(slug)}/`
  const {html,headings} = markdown(fields[2])
  const minutes = Math.max(1,Math.ceil(plain(html).length/420))
  return {...info,summary:info.summary || Array.from(plain(html)).slice(0,70).join(''),tags,year,month,date,url,html,headings,minutes}
}
export const posts = readdirSync('_blog/posts').filter(f=>f.endsWith('.md')).sort().reverse().map(readPost)
export const categories = [...new Set(posts.map(p=>p.category))].sort()
export const tags = [...new Set(posts.flatMap(p=>p.tags))].sort()
