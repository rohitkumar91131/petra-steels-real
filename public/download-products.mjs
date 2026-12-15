import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const publicDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(publicDir, '..');
const dataDir = path.join(root, 'data');
const input = process.argv[2];
if (!input) throw new Error('Usage: node download-products.mjs "input.json" [--dry-run]');
const dry = process.argv.includes('--dry-run');
const data = JSON.parse(await fs.readFile(input, 'utf8'));
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const decode = s => s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&nbsp;/g,' ');
const clean = s => decode(s.replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim());
const attr = (tag,key) => decode(tag.match(new RegExp('(?:^|\\s)'+key+'=["\']([^"\']*)["\']','i'))?.[1] || '');
const sleep = ms => new Promise(r => setTimeout(r,ms));
const collectionNames = {classic:'Classic Steel Doors',elegant:'Elegant Steel Doors',ivory:'Ivory Steel Doors',royal:'Royal Steel Doors'};
const products = [], errors = [];
async function download(url, dir, index) {
  const ext = path.extname(new URL(url).pathname).toLowerCase();
  const stem = `image-${String(index+1).padStart(2,'0')}`;
  await fs.mkdir(dir,{recursive:true});
  const existing = (await fs.readdir(dir)).find(n => n.startsWith(stem+'.') && !n.endsWith('.part'));
  if (existing && (await fs.stat(path.join(dir,existing))).size > 0) return existing;
  for(let attempt=1;attempt<=3;attempt++) {
    try {
      const res = await fetch(url,{signal:AbortSignal.timeout(30000),headers:{'User-Agent':'Mozilla/5.0','Referer':data.website+'/'}});
      if(!res.ok) throw new Error(`HTTP ${res.status}`);
      const type = res.headers.get('content-type')?.split(';')[0];
      const suffix = {'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp','image/gif':'.gif','image/avif':'.avif','image/svg+xml':'.svg'}[type];
      if(!suffix) throw new Error(`Unexpected content type: ${type}`);
      const bytes = Buffer.from(await res.arrayBuffer());
      if(!bytes.length) throw new Error('Empty image');
      const name = stem+suffix;
      await fs.writeFile(path.join(dir,name+'.part'),bytes);
      await fs.rename(path.join(dir,name+'.part'),path.join(dir,name));
      return name;
    } catch(e) { if(attempt===3) throw e; await sleep(attempt*1000); }
  }
}
for(const [i,p] of data.products.entries()) {
  const html = p.content_html.replace(/<!--[\s\S]*?-->/g,'');
  const specs = {};
  for(const m of html.matchAll(/<li\b[^>]*class=["'][^"']*product-info-list__item[^"']*["'][^>]*>([\s\S]*?)<\/li>/gi)) {
    const spans = [...m[1].matchAll(/<span\b[^>]*>([\s\S]*?)<\/span>/gi)].map(s=>clean(s[1]));
    if(spans.length>=2) specs[spans[0]]=spans[1];
  }
  const sourceSlug = decodeURIComponent(new URL(p.product_url).pathname.split('/').filter(Boolean).at(-1));
  const sourceCollection = sourceSlug.match(/^(royal|ivory|elegant|supreme|classic)(?:-|\s)/i)?.[1].toLowerCase() || 'uncategorized';
  const collection = sourceCollection === 'supreme' ? 'classic' : sourceCollection;
  const id = sourceSlug.match(/-(\d+)$/)?.[1] || String(i+1);
  const name = specs['Product Name'] || p.model;
  const folder = slug(name)+'-'+id;
  const gallery = html.match(/<div\b[^>]*class=["'][^"']*gallery-on-top[^"']*["'][^>]*>([\s\S]*?)<\/div>/gi) || [];
  const urls = [...new Set(gallery.flatMap(g=>[...g.matchAll(/<img\b[^>]*>/gi)].map(m=>attr(m[0],'data-src') || attr(m[0],'src'))).filter(Boolean).map(u=>new URL(u,p.product_url).href))];
  const images=[];
  console.log(`[${i+1}/${data.products.length}] ${collection} / ${name}`);
  if(!urls.length) errors.push({id,error:'No gallery images found'});
  for(const [j,url] of urls.entries()) {
    try {
      const dir = path.join(publicDir,'product',collection,folder);
      const file = dry ? `image-${String(j+1).padStart(2,'0')}${path.extname(new URL(url).pathname)}` : await download(url,dir,j);
      images.push(`/product/${collection}/${folder}/${file}`);
    } catch(e) { errors.push({id,url,error:e.message}); console.error(e.message); }
    if(!dry) await sleep(300);
  }
  const description = [...html.matchAll(/<div\b[^>]*class=["'][^"']*product-info__desc[^"']*["'][^>]*>([\s\S]*?)<\/div>/gi)].map(m=>clean(m[1])).filter(Boolean).join('\n');
  products.push({id,name,model:p.model,collection,collection_name:collectionNames[collection]||'Uncategorized',slug:folder,product_url:p.product_url,page_title:p.page_title,meta_description:p.meta_description,description,specifications:specs,image:images[0]||null,images,source_images:urls});
}
const collections=[...new Set(products.map(p=>p.collection))].sort();
const output={website:data.website,total_products:products.length,collections,products,errors};
if(!dry) {
  await fs.mkdir(dataDir,{recursive:true});
  await fs.writeFile(path.join(dataDir,'product.json.tmp'),JSON.stringify(output,null,2));
  await fs.rename(path.join(dataDir,'product.json.tmp'),path.join(dataDir,'product.json'));
  const thumbnails = {
    classic:'/collection/Classic%20Steel%20Doors.png',
    elegant:'/collection/Elegant%20Steel%20Doors.png',
    ivory:'/collection/Ivory%20Steel%20Doors.png',
    royal:'/collection/royal%20steel%20doors%20.png',
  };
  const collectionData = JSON.parse(await fs.readFile(path.join(dataDir,'collection.json'),'utf8'));
  collectionData.collections = collectionData.collections.map(collection => {
    const items = products.filter(p => p.collection === collection.id);
    return { ...collection, productCount:items.length, coverImage:thumbnails[collection.id], imageWidth:941, imageHeight:collection.id==='royal'?1672:1671, products:items.map(p=>p.id) };
  }).filter(collection => collection.productCount > 0);
  await fs.writeFile(path.join(dataDir,'collection.json'),JSON.stringify(collectionData,null,2)+'\n');
}
console.log('Collections:',Object.fromEntries(collections.map(c=>[c,products.filter(p=>p.collection===c).length])));
console.log(`${products.length} products, ${products.reduce((n,p)=>n+p.images.length,0)} images, ${errors.length} errors. ${dry?'Dry run only.':'Saved data/product.json'}`);
if(errors.length) process.exitCode=1;
