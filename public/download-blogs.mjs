import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const publicDir=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(publicDir,'..');
const dataDir=path.join(root,'data');
const input=process.argv[2] ? path.resolve(process.argv[2]) : path.join(dataDir,'duroguard-blogs.json');
const data=JSON.parse(await fs.readFile(input,'utf8'));
const dry=process.argv.includes('--dry-run');
const clean=s=>s.replace(/<!--[^]*?-->/g,'');
const text=s=> (s||'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/\s+/g,' ').trim();
const block=(s,cls)=>{const re=new RegExp(`<div\\b[^>]*class=["'][^"']*\\b${cls}\\b[^"']*["'][^>]*>`,'i');const m=re.exec(s);if(!m)return '';const start=m.index+m[0].length;const tags=/<\/?div\b[^>]*>/gi;tags.lastIndex=start;let depth=1,t;while((t=tags.exec(s))){depth+=t[0].startsWith('</')?-1:1;if(!depth)return s.slice(start,t.index);}return '';};
const srcs=s=>[...s.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)].map(m=>m[1].replace(/&amp;/g,'&'));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const errors=[];const blogs=[];
for(const b of data.blogs){
 const html=clean(b.content_html||'');const body=block(html,'single-post__body');const cover=srcs(block(html,'single-post__img'))[0];
 const slug=b.slug.toLowerCase().replace(/[^a-z0-9-]+/g,'-');if(!slug||!body||!cover){errors.push({slug,error:'Missing article or cover'});continue;}
 const footer=block(html,'post-details');const author=text(footer.match(/<span[^>]*class="author"[^>]*>([^]*?)<\/span>/i)?.[1]).replace(/^Post by:\s*/i,'');
 const date=text(footer.replace(/<span[^>]*class="author"[^>]*>[^]*?<\/span>/i,'').match(/<a[^>]*>([^]*?)<\/a>/i)?.[1]);
 const faqs=[...html.matchAll(/class="blog-faq-q-text"[^>]*>([^]*?)<\/span>[^]*?class="blog-faq-answer-inner"[^>]*>([^]*?)<\/div>/gi)].map(m=>({question:text(m[1]),answer:text(m[2])}));
 let content=body.replace(/<script\b[^]*?<\/script>/gi,'').replace(/\s+on\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,'');
 const images=[];let featured_image=null;const urls=[...new Set([cover,...srcs(body)])];
 for(const [i,raw] of urls.entries()){
  const url=new URL(raw,b.url).href;const ext=path.extname(new URL(url).pathname).toLowerCase()||'.jpg';const file=(i===0?'featured':`image-${i}`)+ext;const local=`/blogs/${slug}/${file}`;const dest=path.join(publicDir,local.slice(1));
  try{if(!dry){await fs.mkdir(path.dirname(dest),{recursive:true});let exists=await fs.stat(dest).then(s=>s.size>0).catch(()=>false);if(!exists){for(let attempt=1;attempt<=3;attempt++){try{const res=await fetch(url,{signal:AbortSignal.timeout(45000),headers:{'User-Agent':'Mozilla/5.0','Referer':b.url}});if(!res.ok||!res.headers.get('content-type')?.startsWith('image/'))throw Error(`Invalid image response: ${res.status}`);const bytes=Buffer.from(await res.arrayBuffer());if(!bytes.length)throw Error('Empty image');await fs.writeFile(dest+'.part',bytes);await fs.rename(dest+'.part',dest);break;}catch(e){if(attempt===3)throw e;await sleep(attempt*1000);}}}await sleep(250);}
   images.push(local);if(i===0)featured_image=local;content=content.replaceAll(raw,local).replaceAll(url,local);
  }catch(e){errors.push({slug,url,error:e.message});}
 }
 blogs.push({...b,slug,author:author||b.author,published_date:date||b.published_date,featured_image,images,headings:[...body.matchAll(/<h[1-6]\b[^>]*>([^]*?)<\/h[1-6]>/gi)].map(m=>text(m[1])),content_text:text(body),content_html:content,faqs});
 console.log(`${blogs.length}/${data.blogs.length}: ${b.title}`);
}
if(!dry){await fs.mkdir(dataDir,{recursive:true});await fs.writeFile(path.join(dataDir,'blogs.json'),JSON.stringify({...data,total_blogs:blogs.length,blogs,download_errors:errors},null,2));}
console.log(`Done: ${blogs.length} blogs, ${blogs.reduce((n,b)=>n+b.images.length,0)} images, ${errors.length} errors${dry?' (dry run)':''}`);if(errors.length)console.log(errors);
