'use strict';
// Browser-local resume parsing fallback for the static preview. No file leaves the device.
let clientBackendPromise=null;
async function clientHasBackend(){
 if(clientBackendPromise)return clientBackendPromise;
 clientBackendPromise=(async()=>{
  try{
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),2500);
   const response=await fetch('/api/session',{cache:'no-store',signal:controller.signal});clearTimeout(timer);
   if(!response.ok||!(response.headers.get('content-type')||'').includes('application/json'))return false;
   const data=await response.json();return typeof data.token==='string'&&data.token.length>10;
  }catch{return false;}
 })();
 return clientBackendPromise;
}
async function clientBuffer(file){return file.buffer||file.blob.arrayBuffer();}
function clientBase64(blob){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=()=>reject(Error('文件读取失败，请重新选择文件'));reader.readAsDataURL(blob);});}
function clientExperience(fields,lines,kind){
 if(!lines.length)return;
 fields[kind+'Title']=lines[0];
 const date=lines.find(x=>/(19|20)\d{2}[./年-]/.test(x)&&(/[—–~至-]/.test(x)||/至今/.test(x)));
 fields[kind+'Date']=date||'';
 fields[kind]=lines.slice(1).join('\n')||lines.join('\n');
}
function clientParseText(input){
 const text=String(input||'').replace(/\r/g,'').replace(/\u00a0/g,' ').trim();
 if(text.replace(/\s/g,'').length<5)throw Error('没有读取到足够的文字。扫描件或图片型简历请先转换为可复制文本的 PDF、DOCX 或 TXT。');
 const lines=text.split('\n').map(x=>x.trim()).filter(Boolean),fields={};
 for(const key of ['name','contact','education','workTitle','workDate','work','projectTitle','projectDate','project','skills','other'])fields[key]='';
 const sections={education:[],work:[],project:[],skills:[],other:[]},header=[];
 const kinds=[
  [/^(教育背景|教育经历|教育|学历背景|学历)\s*[:：]?$/,'education'],
  [/^(实习经历|工作经历|实习|工作|职业经历|工作与实习经历)\s*[:：]?$/,'work'],
  [/^(项目经历|项目经验|项目|科研经历|课程项目)\s*[:：]?$/,'project'],
  [/^(技能与证书|专业技能|技能证书|技能|证书|语言能力|荣誉奖项)\s*[:：]?$/,'skills'],
  [/^(其他经历|其他|校园经历|志愿经历|自我评价|个人总结)\s*[:：]?$/,'other']
 ];
 let current='',seenHeading=false;
 for(const line of lines){
  const normalized=line.replace(/[|丨]/g,' ').replace(/\s+/g,' ').trim(),match=kinds.find(([pattern])=>pattern.test(normalized));
  if(match){current=match[1];seenHeading=true;continue;}
  if(!seenHeading&&!current)header.push(line);else sections[current||'other'].push(line);
 }
 const nameLine=header.find(x=>!/邮箱|电话|手机|@|\d{7,}|求职意向|应聘/.test(x)&&x.replace(/\s/g,'').length<=24);
 if(nameLine)fields.name=nameLine.replace(/[|丨].*$/,'').trim();
 fields.contact=header.filter(x=>x!==nameLine).join('\n');
 fields.education=sections.education.join('\n');
 clientExperience(fields,sections.work,'work');
 clientExperience(fields,sections.project,'project');
 fields.skills=sections.skills.join('\n');
 fields.other=sections.other.join('\n');
 if(!fields.education&&!fields.work&&!fields.project){
  fields.other=[fields.other,...lines.filter(x=>x!==nameLine&&!fields.contact.includes(x))].filter(Boolean).join('\n');
 }
 return {fields,text,warnings:[],unassigned:''};
}
async function clientPdfText(file){
 const pdfjs=await import('./vendor/pdf.min.mjs');
 pdfjs.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.mjs',document.baseURI).href;
 const data=new Uint8Array(await clientBuffer(file)),documentTask=pdfjs.getDocument({data,cMapUrl:new URL('./vendor/cmaps/',document.baseURI).href,cMapPacked:true,standardFontDataUrl:new URL('./vendor/standard_fonts/',document.baseURI).href}),pdf=await documentTask.promise,pages=[];
 for(let number=1;number<=pdf.numPages;number++){
  const page=await pdf.getPage(number),content=await page.getTextContent();let value='';
  for(const item of content.items){value+=item.str;if(item.hasEOL)value+='\n';else value+=' ';}
  pages.push(value.trim());
 }
 return pages.filter(Boolean).join('\n\n');
}
async function clientParseFile(file){
 let text='';
 if(file.ext==='txt')text=typeof file.text==='string'&&file.text?file.text:new TextDecoder().decode(await clientBuffer(file));
 else if(file.ext==='docx'){
  if(!window.mammoth)throw Error('DOCX 解析组件未加载，请刷新页面后重试');
  const result=await window.mammoth.extractRawText({arrayBuffer:await clientBuffer(file)});text=result.value;
 }else if(file.ext==='pdf')text=await clientPdfText(file);
 else throw Error('浏览器解析支持 PDF、DOCX 和 TXT 文件');
 const result=clientParseText(text);
 result.warnings.unshift('当前由浏览器在本机解析，文件未上传到外部服务器；请核对自动分栏结果。');
 if(file.ext==='pdf')result.warnings.push('PDF 分栏和扫描质量可能影响提取顺序，请重点核对经历标题与时间。');
 return result;
}
async function parseUploaded(id){
 const file=resumeFiles.find(x=>x.id===id);if(!file)return;
 openModal('解析简历','<p role="status">正在本机提取文字…</p><p class="modal-note">优先使用本地服务；不可用时自动改用浏览器解析。</p>');
 try{
  let result=null;
  if(await clientHasBackend()){
   try{result=await api('/api/parse',{ext:file.ext,data:await clientBase64(new Blob([await clientBuffer(file)]))});}catch{/* Fall through to browser-local parsing. */}
  }
  if(!result)result=await clientParseFile(file);
  if(!$('#modal').open)return;
  parsePending={file,...result};
  openModal('确认解析结果',parseResultForm(result));
 }catch(e){
  openModal('解析未完成',`<p class="modal-note">${esc(e.message||'无法解析这份文件')}</p><p class="modal-note">可以尝试复制简历文字到 TXT，或使用包含可选择文本的 PDF／DOCX。浏览器解析不需要 DeepSeek Key。</p>`);
 }
}
