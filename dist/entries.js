'use strict';
// Flat fields remain the API/export representation; editable entries are versioned with the resume.
const entryKinds={work:'实习经历',project:'项目经历',education:'教育经历',other:'其他经历'};
const entryDate=/(?:19|20)\d{2}[年.\/-]\d{1,2}(?:月)?(?:\s*(?:—|–|-|~|至|到){1,2}\s*(?:(?:19|20)\d{2}[年.\/-])?\d{1,2}(?:月)?|\s*(?:—|–|-|~|至|到){1,2}\s*(?:至今|现在)|\s*至今)?/;
function splitEntries(text,title='',date=''){
 const lines=String(text||'').normalize('NFKC').split('\n').map(x=>x.trim()).filter(Boolean),out=[];
 let item=null;
 for(let i=0;i<lines.length;i++){
  let line=lines[i],match=line.match(entryDate),heading=match?line.replace(match[0],'').trim():'';
  if(match&&line.length<180){
   if(!heading&&i>0&&item&&item.description){const parts=item.description.split('\n');const prev=parts.at(-1);if(prev.length<100&&!/[。；;]$/.test(prev)){heading=parts.pop();item.description=parts.join('\n');}}
   if(!heading&&item&&!item.date&&!item.description){item.date=match[0];continue;}
   item={title:heading,date:match[0],description:''};out.push(item);
  }else{if(!item){item={title:'',date:'',description:''};out.push(item);}item.description+=(item.description?'\n':'')+line;}
 }
 if(!out.length)out.push({title:'',date:'',description:''});
 if(title)out[0].title=title;if(date)out[0].date=date;
 return out.filter(x=>x.title||x.date||x.description);
}
function entrySource(r,k){return JSON.stringify([r[k]||'',r[k+'Title']||'',r[k+'Date']||'']);}
function entriesFor(k){const r=state.resume,cache=r._entries?.[k];if(cache&&cache.source===entrySource(r,k))return cache.items;return splitEntries(r[k],r[k+'Title'],r[k+'Date']);}
function commitEntries(k,items){const r=state.resume;items=items.map(x=>({...x}));r[k]=items.map(x=>[x.title,x.date,x.description].filter(Boolean).join('\n')).filter(Boolean).join('\n\n');if(['work','project'].includes(k)){r[k+'Title']='';r[k+'Date']='';}r._entries={...r._entries,[k]:{source:entrySource(r,k),items}};persist();}
const entryBaseEditor=editorFields;
editorFields=function(){if(!entryKinds[module])return entryBaseEditor();const k=module,items=entriesFor(k);return `<div class="experience-list">${items.map((x,i)=>`<section class="experience-card"><div class="row between"><strong>${entryKinds[k]} ${i+1}</strong><div class="row"><button class="btn small" data-entry-action="up" data-kind="${k}" data-index="${i}" ${i===0?'disabled':''}>上移</button><button class="btn small" data-entry-action="down" data-kind="${k}" data-index="${i}" ${i===items.length-1?'disabled':''}>下移</button><button class="btn small" data-entry-action="delete" data-kind="${k}" data-index="${i}">删除</button></div></div>${[['title',k==='education'?'学校、专业与学历':k==='work'?'单位与职位':'经历名称'],['date','起止时间'],['description','经历描述']].map(([key,label])=>`<label class="field"><span>${label}</span>${key==='description'?`<textarea class="long" data-entry-field="${key}" data-kind="${k}" data-index="${i}" maxlength="30000">${esc(x[key])}</textarea>`:`<input data-entry-field="${key}" data-kind="${k}" data-index="${i}" value="${esc(x[key])}" maxlength="500">`}</label>`).join('')}</section>`).join('')}<button class="btn soft" data-entry-action="add" data-kind="${k}">＋ 新增${entryKinds[k]}</button></div>`;};
const entryBasePaper=paper;
paper=function(){let html=entryBasePaper();for(const k of Object.keys(entryKinds)){const labels={work:'实习经历',project:'项目经历',education:'教育背景',other:'其他经历'};const title=labels[k];const content=entriesFor(k).filter(x=>x.title||x.date||x.description).map(x=>`<article class="paper-experience"><div class="entry-heading"><h4>${esc(x.title)}</h4><span>${esc(x.date)}</span></div><p>${esc(x.description)}</p></article>`).join('');html=html.replace(new RegExp('<section><h3>'+title+'</h3>[\\s\\S]*?</section>'),content?`<section><h3>${title}</h3>${content}</section>`:'');}return html;};
let deletedEntry=null;
document.addEventListener('input',e=>{const el=e.target;if(!el.dataset.entryField)return;const k=el.dataset.kind,items=entriesFor(k).map(x=>({...x}));items[Number(el.dataset.index)][el.dataset.entryField]=el.value;commitEntries(k,items);const preview=document.querySelector('#resume-preview');if(preview)preview.innerHTML=paper();});
document.addEventListener('click',e=>{const el=e.target.closest('[data-entry-action]');if(!el)return;const k=el.dataset.kind,action=el.dataset.entryAction,items=entriesFor(k).map(x=>({...x})),i=Number(el.dataset.index);if(action==='add')items.push({title:'',date:'',description:''});else if(action==='delete'){deletedEntry={k,items:structuredClone(items)};items.splice(i,1);}else if(action==='undo'){if(!deletedEntry)return;commitEntries(deletedEntry.k,deletedEntry.items);deletedEntry=null;render();return;}else{const n=i+(action==='up'?-1:1);if(n<0||n>=items.length)return;[items[i],items[n]]=[items[n],items[i]];}commitEntries(k,items);render();if(action==='delete'){const host=document.querySelector('.experience-list');host?.insertAdjacentHTML('afterbegin',`<button class="btn small" data-entry-action="undo" data-kind="${k}">撤销刚才的删除</button>`);}});
render();
