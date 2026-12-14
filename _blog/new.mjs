import {mkdirSync,writeFileSync} from 'node:fs'
import {segment} from './content.mjs'
const [title,slug=title]=process.argv.slice(2)
if(!title || /[\r\n]/.test(title)) throw Error('用法：npm run new -- "文章标题" "短名"')
const date = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date())
const file='_blog/drafts/'+date+'-'+segment(slug)+'.md'
mkdirSync('_blog/drafts',{recursive:true})
writeFileSync(file,`---
title: ${title}
category: 随笔
tags:
summary:
---

`,{flag:'wx'})
console.log('草稿已创建：'+file+'。写完后移入 _blog/posts/ 再执行 npm run build。')
