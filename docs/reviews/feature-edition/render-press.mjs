// Usage from the worktree root:
// TMPDIR=/external/scratch ARTICLE_RENDER_BROWSER=/path/to/headless-shell \
//   node docs/reviews/feature-edition/render-press.mjs /absolute/output/directory
import {bundle} from "@remotion/bundler";
import {getCompositions,openBrowser,renderMedia,renderStill} from "@remotion/renderer";
import {createHash} from "node:crypto";
import {mkdir,mkdtemp,readFile,writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {dirname,isAbsolute,join,resolve} from "node:path";
import {fileURLToPath} from "node:url";
import sharp from "sharp";
import {tsImport} from "tsx/esm/api";

const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,"../../..");
const out=process.argv[2];
if(!out||!isAbsolute(out))throw Error("Supply an absolute review-output directory.");
const scratch=await mkdtemp(join(tmpdir(),"edition-press-"));
await mkdir(out,{recursive:true});
const {routePress}=await tsImport(join(root,"app/data/route-press.ts"),import.meta.url);
const {motionStorySlugs}=await tsImport(join(root,"app/data/article-motion.ts"),import.meta.url);
const keys=[...Object.keys(routePress),...motionStorySlugs],cases=new Set(["automated-security-helper","cloudformation-guard","nix-windows","agent-systems"]);
const canonical=k=>!Object.hasOwn(routePress,k)?`/blog/${k}/`:k==="home"?"/":k==="not-found"?"/404.html":cases.has(k)?`/work/${k}/`:`/${k}/`;
const sha=buf=>createHash("sha256").update(buf).digest("hex");
const slices=(a,b)=>a.reduce((sum,n,i)=>sum+Math.abs(n-b[i]),0)/a.length;
const serveUrl=await bundle({entryPoint:join(here,"site-press.tsx"),outDir:join(scratch,"bundle"),rootDir:root,publicDir:join(root,"public"),enableCaching:false,symlinkPublicDir:true,
  webpackOverride:c=>({...c,resolve:{...c.resolve,alias:{...c.resolve?.alias,"@":root}}})});
const exe=process.env.ARTICLE_RENDER_BROWSER;
const browser=await openBrowser("chrome",{browserExecutable:exe});
const options={serveUrl,puppeteerInstance:browser,browserExecutable:exe,logLevel:"warn"};
const aliases={"/career/":"/about/","/evidence/":"/proof/"},pages=[],sheets=[];
try{
  const comps=await getCompositions(serveUrl,{puppeteerInstance:browser,browserExecutable:exe});
  const first=keys.map(k=>comps.find(c=>c.id==="Press-"+k));
  if(keys.length!==28||first.some(c=>!c||c.fps!==30||c.durationInFrames!==78))throw Error("28 complete individual page compositions required");
  const sheet=comps.find(c=>c.id==="SitePressSheets"),reel=comps.find(c=>c.id==="SitePressFlipbook");
  if(sheet?.durationInFrames!==7||!reel)throw Error("Both the complete sheets and the flipbook are required");
  for(let g=0;g<sheet.durationInFrames;g++){
    const file=`press-sheet-0${g+1}.jpg`;
    const {buffer}=await renderStill({...options,composition:sheet,frame:g,imageFormat:"png"});
    if(!buffer)throw Error("Missing sheet buffer");
    const encoded=await sharp(buffer).jpeg({quality:92,mozjpeg:true}).toBuffer();
    const meta=await sharp(encoded).metadata();if(meta.width!==1440||meta.height!==1190)throw Error("Unexpected sheet size");
    for(let row=0;row<4;row++){
      const key=keys[g*4+row],stats=[];
      for(let col=0;col<3;col++){
        const img=sharp(buffer).extract({top:185+row*232+19,left:384+col*337,width:321,height:185});
        const raw=await img.removeAlpha().toColourspace("srgb").raw().toBuffer();
        stats.push(raw);
      }
      const differences=[slices(stats[0],stats[1]),slices(stats[1],stats[2]),slices(stats[0],stats[2])];
      if(differences.some(v=>v<.12))throw Error("Indistinct art poses: "+key+" "+differences.join("/"));
      pages.push({key,canonical:canonical(key),composition:"Press-"+key,component:Object.hasOwn(routePress,key)?"RoutePressDrawing":"EditionMotif",sheet:file,row:row+1,
        frames:[0,32,73],poseMeanAbsolutePixelDifferences:differences.map(v=>+v.toFixed(3)),poseHashes:stats.map(sha)});
    }
    await writeFile(join(out,file),encoded);
    sheets.push({file,sha256:sha(encoded),bytes:encoded.length});console.log("Checked sheet",g+1,keys.slice(g*4,g*4+4).join(", "));
  }
  const film="site-press-flipbook.mp4";
  await renderMedia({...options,composition:reel,codec:"h264",imageFormat:"jpeg",jpegQuality:90,crf:20,outputLocation:join(out,film),concurrency:2,muted:true,overwrite:true,
    onProgress:({renderedFrames})=>{if(renderedFrames>0&&renderedFrames%135===0)console.log("Flipbook frames:",renderedFrames);}});
  const movie=await readFile(join(out,film));
  const output={kind:"Actual shared site artwork in a Remotion review; not webpage screenshots or a deployment",distinctCanonicalPages:pages.length,poseTotal:pages.length*3,aliases,rendererFps:30,
    reviewFilm:{file:film,bytes:movie.length,sha256:sha(movie),frames:reel.durationInFrames,width:reel.width,height:reel.height},sheets,pages};
  await writeFile(join(out,"site-press-manifest.json"),JSON.stringify(output,null,2)+"\n");
  console.log(`Verified ${pages.length} canonical IDs, ${pages.length*3} distinct ink poses, ${sheets.length} sheets, ${reel.durationInFrames} flipbook frames.`);
}finally{await browser.close({silent:true});}
