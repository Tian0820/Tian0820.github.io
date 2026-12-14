const find = selector => document.querySelector(selector)
const root = document.documentElement
find('#theme').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  try { localStorage.setItem('tian-theme',root.dataset.theme) } catch {}
}

const dialog = find('dialog')
const input = find('dialog input')
const results = find('#results')
let index
function search() {
  if (!index) return
  const terms = input.value.trim().toLowerCase().split(/\s+/)
  const matches = index.filter(post => {
    const text = [post.title,post.summary,post.category,post.tags,post.text,post.date].join(' ').toLowerCase()
    return terms.every(term => text.includes(term))
  })
  results.replaceChildren()
  for(const p of matches) {
    const a = document.createElement('a')
    a.href = p.url
    a.textContent = p.title
    const meta = document.createElement('small')
    meta.textContent = p.date+' · '+p.category
    a.append(meta)
    results.append(a)
  }
  if(!matches.length) results.textContent = '没有找到相关文章，试试其他关键词。'
}
input.oninput = search
find('#search').onclick = async () => {
  dialog.showModal()
  input.focus()
  results.textContent = '正在加载…'
  try {
    index ??= await (await fetch('/search.json')).json()
    search()
  } catch { results.textContent = '搜索加载失败，请稍后重试。' }
}
dialog.onclick = event => { if(event.target === dialog) dialog.close() }
dialog.querySelector('form').onsubmit = event => {
  if(document.activeElement === input) {
    event.preventDefault()
    results.querySelector('a')?.click()
  }
}
document.addEventListener('keydown', event=>{
  if(event.key==='/' && !dialog.open && !event.metaKey && !event.ctrlKey){
    event.preventDefault()
    find('#search').click()
  }
})
for(const link of document.querySelectorAll('.filters a')){
  if(link.pathname===location.pathname) link.setAttribute('aria-current','page')
}

const progress = find('.progress')
if(progress) {
  const links = [...document.querySelectorAll('aside a')]
  const headings = links.map(link => document.getElementById(decodeURIComponent(link.hash.slice(1))))
  if(links.length && matchMedia('(max-width: 850px)').matches) find('aside details').open=false
  function update() {
    progress.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/Math.max(1,root.scrollHeight-innerHeight)))+')'
    const active = headings.findLastIndex(h=>h.getBoundingClientRect().top<120)
    links.forEach((a,i)=>a.classList.toggle('current',i===active))
  }
  update()
  addEventListener('scroll',update,{passive:true})
  addEventListener('resize',update)
  const comments=find('#load-disqus')
  comments.onclick=()=>{
    window.disqus_config=function(){
      this.page.identifier=comments.dataset.id
      this.page.url=find('link[rel=canonical]').href
    }
    const script=document.createElement('script')
    script.src='https://tian0820.disqus.com/embed.js'
    comments.disabled=true
    comments.textContent='正在加载…'
    script.onload=()=>comments.remove()
    script.onerror=()=>{ comments.disabled=false; comments.textContent='加载失败，重试' }
    document.head.append(script)
  }
}
