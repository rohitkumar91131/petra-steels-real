import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
const root = process.cwd();
const backup = path.join(root, '.background-backup');
const threshold = 235;
let done=0, failed=0, skipped=0;
async function walk(dir){
 for(const e of await fs.readdir(dir,{withFileTypes:true})){
  const p=path.join(dir,e.name);
  if(e.isDirectory()){if(!['.background-backup','node_modules','.git','.next'].includes(e.name)) await walk(p);continue;}
  if(!e.isFile() || !/\.(jpe?g|png|webp)$/i.test(e.name)) continue;
  const rel=path.relative(root,p), saved=path.join(backup,rel);
  const ext=path.extname(p).toLowerCase();
  const out=/^\.jpe?g$/.test(ext)?p.slice(0,-ext.length)+'.png':p;
  const tmp=out+'.bg-temp';
  try{
   if(await fs.stat(saved).then(()=>true,()=>false)){skipped++;continue;}
   if(out!==p && await fs.stat(out).then(()=>true,()=>false)) throw Error('PNG filename already exists');
   const {data,info}=await sharp(p).rotate().ensureAlpha().raw().toBuffer({resolveWithObject:true});
   const {width:w,height:h,channels:c}=info;
   const seen=new Uint8Array(w*h), queue=new Int32Array(w*h);let head=0,tail=0;
   function add(i){if(seen[i])return;seen[i]=1;const k=i*c; if(data[k+3]===0 || (Math.min(data[k],data[k+1],data[k+2])>=threshold && Math.max(data[k],data[k+1],data[k+2])-Math.min(data[k],data[k+1],data[k+2])<=20))queue[tail++]=i;}
   for(let x=0;x<w;x++){add(x);add((h-1)*w+x);}for(let y=0;y<h;y++){add(y*w);add(y*w+w-1);}
   while(head<tail){const i=queue[head++],x=i%w;data[i*c+3]=0;if(x>0)add(i-1);if(x<w-1)add(i+1);if(i>=w)add(i-w);if(i<w*(h-1))add(i+w);}
   if(!tail){skipped++;continue;}
   if(tail===w*h){throw Error('Entire image would become transparent; skipped');}
   let img=sharp(data,{raw:{width:w,height:h,channels:c}});
   await (ext==='.webp'?img.webp({lossless:true}):img.png()).toFile(tmp);
   await fs.mkdir(path.dirname(saved),{recursive:true});await fs.copyFile(p,saved);
   await fs.rename(tmp,out);if(out!==p)await fs.unlink(p);
   // Mark converted JPEG output so subsequent runs skip it too.
   if(out!==p){const marker=path.join(backup,path.relative(root,out));await fs.copyFile(saved,marker).catch(()=>{});}
   console.log('OK',rel,'->',path.relative(root,out));done++;
  }catch(err){await fs.rm(tmp,{force:true}).catch(()=>{});console.error('ERROR',rel,err.message);failed++;}
 }
}
await walk(root);console.log({done,skipped,failed,backup});
