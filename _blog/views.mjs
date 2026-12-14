import {site, escape as e, tagPath, catPath, categories, tags, posts} from './content.mjs'

const icons = {
 wave:'<circle cx="14" cy="7" r="4" fill="#ff7238" stroke="none"/><path d="M1 13q3-3 6 0t6 0t6 0q2 2 4 0M1 18q3-3 6 0t6 0t6 0q2 2 4 0"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 moon:'<path d="M21 13A9 9 0 0 1 11 3 9 9 0 1 0 21 13Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
 arrow:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
 rss:'<path d="M4 4a16 16 0 0 1 16 16M4 10a10 10 0 0 1 10 10"/><circle cx="5" cy="19" r="1.5" fill="currentColor"/>',
 github:'<path fill="currentColor" stroke="none" d="M12 1a11 11 0 0 0-3.48 21.44c.55.1.75-.24.75-.53v-2.05c-3.06.66-3.7-1.3-3.7-1.3-.5-1.27-1.22-1.6-1.22-1.6-1-.68.08-.67.08-.67 1.1.08 1.68 1.14 1.68 1.14.98 1.68 2.58 1.2 3.2.92.1-.71.38-1.2.7-1.47-2.45-.28-5.02-1.22-5.02-5.44 0-1.2.43-2.18 1.13-2.95-.11-.28-.49-1.4.11-2.9 0 0 .92-.3 3.03 1.12a10.4 10.4 0 0 1 5.5 0c2.11-1.42 3.03-1.12 3.03-1.12.6 1.5.22 2.62.11 2.9.7.77 1.13 1.75 1.13 2.95 0 4.23-2.58 5.16-5.04 5.43.4.34.75 1.01.75 2.04v3c0 .29.2.64.76.53A11 11 0 0 0 12 1Z"/>'
}
const icon = name => `<svg class="${name}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${icons[name]}</svg>`
const github = '<a href="https://github.com/Tian0820">'+icon('github')+'GitHub</a>'
const rss = '<a href="/feed.xml">'+icon('rss')+'RSS</a>'
const nav = {'/':'首页','/archives/':'归档','/photo/':'相册','/about/':'关于'}
const intro = 'Tian · 前端 / 后端 / 随笔'
export function layout(url,title,body,active='',desc=intro) {
  const name = title ? e(title)+' · Tian' : 'Tian'
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name}</title>
<meta name="description" content="${e(desc)}">
<link rel="canonical" href="${site+url}">
<meta property="og:title" content="${name}">
<meta property="og:description" content="${e(desc)}">
<meta property="og:url" content="${site+url}">
<meta property="og:image" content="${site}/images/sea.jpeg">
<meta property="og:type" content="${active?'website':'article'}">
<link rel="alternate" type="application/rss+xml" title="Tian" href="/feed.xml">
<link rel="icon" href="/favicon.ico">
<script>try{document.documentElement.dataset.theme=localStorage.getItem('tian-theme')||'light'}catch{}</script>
<link rel="stylesheet" href="/css/blog.css">
<script defer src="/js/blog.js"></script>
</head>
<body id="top">
<header class="mast"><div class="wrap bar">
<a class="brand" href="/">${icon('wave')}Tian</a>
<nav>${Object.entries(nav).map(([href,text])=>`<a href="${href}"${active===href?' aria-current="page"':''}>${text}</a>`).join('')}</nav>
<div class="tools"><button id="search" aria-label="搜索文章" title="搜索文章 ( / )">${icon('search')}</button>
<button id="theme" aria-label="切换深浅主题">${icon('moon')}${icon('sun')}</button></div>
</div></header>
<main class="wrap">${body}</main>
<footer class="wrap foot"><span>© 2014–${new Date().getFullYear()} Tian</span>${github}${rss}<a href="#top">回到顶部 ↑</a></footer>
<dialog aria-label="搜索文章"><form method="dialog">${icon('search')}<input type="search" aria-label="搜索关键词" placeholder="搜索文章、分类和标签" autofocus><button aria-label="关闭搜索">×</button></form><div id="results" aria-live="polite"></div></dialog>
</body></html>
`
}

function row(p) {
  return `<a class="row" href="${p.url}"><time datetime="${p.date}">${p.date.replaceAll('-','.')}</time>
  <h2>${e(p.title)}</h2><span class="category">${e(p.category)}</span>${icon('arrow')}</a>`
}
export function home(list,second=false) {
  return `<section class="index"><div class="control"><h1>${second?'更早的文章':'文章'}<sup>${second?list.length:posts.length}</sup></h1>
  <nav aria-label="文章分类"><a href="/" aria-current="page">全部</a>${categories.map(c=>`<a href="${catPath(c)}">${e(c)}</a>`).join('')}</nav></div>
  ${list.map(row).join('\n')}</section>`
}

export function archive(title,list) {
  let last = ''
  return `<section class="narrow"><h1>${e(title)}<sup>${list.length}</sup></h1>
  <nav class="filters"><a href="/archives/">全部</a>${categories.map(c=>`<a href="${catPath(c)}">${e(c)}</a>`).join('')}
  ${tags.map(t=>`<a href="${tagPath(t)}"># ${e(t)}</a>`).join('')}</nav>
  ${list.map(p=>{
    const year = p.year===last?'':`<h2 class="year"><a href="/archives/${p.year}/">${p.year}</a></h2>`
    last=p.year
    return year+`<div class="entry"><a class="date" href="/archives/${p.year}/${p.month}/">${p.date.slice(5)}</a><a href="${p.url}">${e(p.title)}</a></div>`
  }).join('\n')}</section>`
}

export function article(p,i) {
  const level = Math.min(...p.headings.map(h=>h.level))
  const toc = p.headings.length<2 ? '' : `<aside><details open><summary>文章目录</summary><nav>${p.headings.map(h=>`<a class="${h.level>level?'sub':''}" href="#${h.id}">${h.label}</a>`).join('')}</nav></details></aside>`
  const adjacent = (post,label)=>post?`<a href="${post.url}"><small>${label}</small>${e(post.title)}</a>`:'<span></span>'
  return `<div class="progress"></div><div class="reader ${toc?'with-toc':''}"><article>
  <header class="headline"><a class="back" href="/">← 全部文章</a><h1>${e(p.title)}</h1>
  <div class="meta"><time datetime="${p.date}">${p.date}</time> · <a href="${catPath(p.category)}">${e(p.category)}</a> · 约 ${p.minutes} 分钟阅读</div></header>
  <div class="prose">${p.html}</div>
  <nav class="tags">${p.tags.map(t=>`<a href="${tagPath(t)}"># ${e(t)}</a>`).join('')}</nav>
  <nav class="adjacent">${adjacent(posts[i-1],'← 较新一篇')}${adjacent(posts[i+1],'较早一篇 →')}</nav>
  <section id="comments"><button id="load-disqus" data-id="${p.url.slice(1)}">加载 Disqus 评论</button><div id="disqus_thread"></div></section>
  </article>${toc}</div>`
}
export function gallery(photos) {
  return `<section class="album"><h1>相册<sup>${photos.length}</sup></h1><div class="grid">${photos.map(({file,caption})=>`<a href="/images/${file}"><img loading="lazy" src="/images/thumb/${file}" alt="${e(caption)}"><span>${e(caption)}</span></a>`).join('')}</div></section>`
}
