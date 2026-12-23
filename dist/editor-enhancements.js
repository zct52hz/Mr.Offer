'use strict';
const cvPresets={classic:{name:'简洁黑白',color:'#34313b',structure:'single',heading:'line'},accent:{name:'紫色强调',color:'#7752a8',structure:'single',heading:'block'},business:{name:'商务蓝',color:'#245a86',structure:'single',heading:'line'},columns:{name:'清晰双栏',color:'#287875',structure:'split',heading:'plain'}};
function cvTheme(){const l=cvData().layout,p=cvPresets[l.template]||cvPresets.classic;return {color:/^#[0-9a-f]{6}$/i.test(l.color||'')?l.color:p.color,structure:l.structure||p.structure,heading:l.heading||p.heading};}
cvClean=function(html){const box=document.createElement('div');box.innerHTML=html||'';const allowed=new Set(['B','STRONG','I','EM','U','BR','P','DIV','UL','OL','LI','BLOCKQUOTE']);const walk=node=>{for(const child of [...node.childNodes]){if(child.nodeType===3)continue;if(child.nodeType!==1){child.remove();continue;}if(['SCRIPT','STYLE','IFRAME','OBJECT','SVG','MATH'].includes(child.tagName)){child.remove();continue;}walk(child);if(!allowed.has(child.tagName)){child.replaceWith(...child.childNodes);continue;}const align=child.style.textAlign||child.getAttribute('align');for(const a of [...child.attributes])child.removeAttribute(a.name);if(['left','center','right','justify'].includes(align))child.style.textAlign=align;}};walk(box);return box.innerHTML;};
const cvPhase1Paper=cvPaper;
cvPaper=function(edit=true){const d=cvData(),theme=cvTheme();const box=document.createElement('div');box.innerHTML=cvPhase1Paper(edit);const paper=box.firstElementChild;paper.classList.add('cv-heading-'+theme.heading);paper.style.setProperty('--cv-color',theme.color);const photo=paper.querySelector('.cv-photo');if(photo){const shape=d.photo.shape||'rounded';photo.classList.add('cv-photo-'+shape);if(shape==='circle')photo.style.height=photo.style.width;const image=photo.querySelector('img');if(image)image.style.transformOrigin=`${d.photo.x}% ${d.photo.y}%`;}
 if(theme.structure==='split'){paper.classList.add('cv-split');const layout=document.createElement('div');layout.className='cv-columns-layout';const left=document.createElement('aside'),right=document.createElement('div');left.className='cv-rail';right.className='cv-main-column';const visible=d.sections.filter(s=>!s.hidden);for(const section of [...paper.querySelectorAll(':scope > .cv-section')]){const data=visible.find(s=>s.id===section.dataset.cvSection);(data&&['skills','intent','summary','awards'].includes(data.kind)?left:right).append(section);}if(left.childElementCount){layout.append(left,right);paper.append(layout);}else {paper.classList.remove('cv-split');paper.append(...right.children);}}
 if(edit)paper.querySelectorAll('.cv-item-actions').forEach(el=>{const article=el.closest('.cv-item'),sid=article.closest('.cv-section').dataset.cvSection;el.insertAdjacentHTML('beforeend',`<button data-enh="move-item" data-section="${sid}" data-item="${article.dataset.cvItem}">移动至…</button>`);});return box.innerHTML;};
cvTemplates=function(){const d=cvData();return `<h3>选择简历模板</h3><div class="cv-template-grid">${Object.entries(cvPresets).map(([id,p])=>`<button class="cv-template ${d.layout.template===id?'active':''}" aria-label="${p.name}" data-enh="template" data-value="${id}"><div class="cv-mini ${id}"><b>姓名</b><i></i><div class="cv-mini-content">${[1,2,3,4].map(()=>'<div><strong></strong><i></i><i></i><i class="short"></i></div>').join('')}</div></div><span>${p.name}</span></button>`).join('')}</div><p class="cv-note">切换模板保留经历、照片和文字格式。</p>`;};
const cvBasicSettings=cvSettings;
cvSettings=function(){const theme=cvTheme();return cvBasicSettings()+`<hr><h3>版式与主题</h3><label class="field"><span>页面结构</span><select data-enh-setting="structure" aria-label="页面结构"><option value="single" ${theme.structure==='single'?'selected':''}>上下结构</option><option value="split" ${theme.structure==='split'?'selected':''}>左右双栏</option></select></label><p class="cv-note">双栏将技能、求职意向、荣誉和自我评价放在左栏，经历放在右栏；左栏模块全部隐藏时使用单栏。</p><label class="field"><span>模块标题样式</span><select data-enh-setting="heading" aria-label="模块标题样式">${[['line','细线标题'],['block','色块标题'],['plain','简洁标题']].map(([k,n])=>`<option value="${k}" ${theme.heading===k?'selected':''}>${n}</option>`).join('')}</select></label><label class="field"><span>主题颜色</span><input type="color" aria-label="主题颜色" data-enh-setting="color" value="${theme.color}"></label><label class="field"><span>照片形状</span><select data-enh-photo="shape" aria-label="照片形状">${[['rounded','圆角矩形'],['square','直角矩形'],['circle','圆形']].map(([k,n])=>`<option value="${k}" ${(cvData().photo.shape||'rounded')===k?'selected':''}>${n}</option>`).join('')}</select></label><button class="btn small" data-enh="reset-layout">恢复当前模板排版</button>`;};
const cvBasicModules=cvModules;
cvModules=function(){const box=document.createElement('div');box.innerHTML=cvBasicModules();box.querySelectorAll('[data-cv-module]').forEach(row=>{const title=row.querySelector('.cv-module-title');title.outerHTML=`<button class="cv-module-title cv-rename" data-enh="rename-module" data-section="${row.dataset.cvModule}" title="重命名模块">${esc(title.textContent)} <span>✎</span></button>`;});return box.innerHTML;};
const cvBasicResume=resume;
resume=function(id){return cvBasicResume(id).replace('<button class="cv-polish-button"',`${[['outdent','⇤','减少缩进'],['indent','⇥','增加缩进'],['justifyLeft','左','左对齐'],['justifyCenter','中','居中对齐'],['justifyRight','右','右对齐']].map(([cmd,text,label])=>`<button data-cv-format="${cmd}" aria-label="${label}" title="${label}">${text}</button>`).join('')}<button class="cv-polish-button"`);};
function cvMeasureLayout(candidate){const previous=state.resume;const test=structuredClone(cvData());test.layout=candidate;const host=document.createElement('div');host.id='cv-measure-layout';const margin=candidate.margin;host.style.width=(794-2*margin)+'px';try{state.resume={...previous,_canvas:test};host.innerHTML=cvPaper(false);document.body.append(host);return {height:host.firstElementChild.getBoundingClientRect().height,limit:1122-2*margin};}finally{state.resume=previous;host.remove();}}
function cvCompactFit(){const old={...cvData().layout};const current=cvMeasureLayout(old);if(current.height<=current.limit){toast('当前内容已可容纳一页，无需缩小字号');return;}let chosen=old,fits=false;for(let size=Math.min(old.size,14);size>=Math.min(10.5,old.size);size-=.5){for(const line of [1.5,1.35,1.2]){const candidate={...old,size,line:Math.min(old.line,line),gap:Math.min(old.gap,10),margin:Math.min(old.margin,28)};const measure=cvMeasureLayout(candidate);chosen=candidate;if(measure.height<=measure.limit){fits=true;break;}}if(fits)break;}cvChange(d=>d.layout=chosen);render();toast(fits?'已根据内容适配一页，请在导出预览确认':'已收紧排版，内容仍超过一页；建议精简内容');}
document.addEventListener('click',e=>{const compact=e.target.closest('[data-cv="compact"]');if(compact){e.preventDefault();e.stopImmediatePropagation();cvCompactFit();}},true);
document.addEventListener('click',e=>{const el=e.target.closest('[data-enh]');if(!el)return;const a=el.dataset.enh;if(a==='template'){const p=cvPresets[el.dataset.value];cvChange(d=>Object.assign(d.layout,{template:el.dataset.value,color:p.color,structure:p.structure,heading:p.heading}));render();}
 if(a==='reset-layout'){const p=cvPresets[cvData().layout.template]||cvPresets.classic;cvChange(d=>Object.assign(d.layout,{color:p.color,structure:p.structure,heading:p.heading,font:'sans',size:13,line:1.55,margin:40,gap:12}));render();}
 if(a==='rename-module'){const s=cvData().sections.find(s=>s.id===el.dataset.section);openModal('重命名模块',`<form id="cv-rename-form" data-section="${s.id}"><label class="field"><span>模块名称</span><input name="title" maxlength="30" required value="${esc(s.title)}"></label><button class="btn primary">保存名称</button></form>`);}
 if(a==='move-item'){const d=cvData(),targets=d.sections.filter(s=>s.id!==el.dataset.section);if(!targets.length){toast('请先添加目标模块');return;}openModal('移动经历',`<form id="cv-move-form" data-section="${el.dataset.section}" data-item="${el.dataset.item}"><label class="field"><span>目标模块</span><select name="target" aria-label="目标模块">${targets.map(s=>`<option value="${s.id}">${esc(s.title)}${s.hidden?'（已隐藏，移动后恢复）':''}</option>`).join('')}</select></label><button class="btn primary">确认移动</button></form>`);}
});
document.addEventListener('change',e=>{const el=e.target;if(el.dataset.enhSetting){const k=el.dataset.enhSetting;cvChange(d=>d.layout[k]=el.value);render();}if(el.dataset.enhPhoto){cvChange(d=>d.photo[el.dataset.enhPhoto]=el.value);render();}});
document.addEventListener('submit',e=>{const form=e.target;if(form.id==='cv-rename-form'){e.preventDefault();const name=form.elements.title.value.trim();if(!name)return;cvChange(d=>d.sections.find(s=>s.id===form.dataset.section).title=name);document.querySelector('#modal').close();render();}if(form.id==='cv-move-form'){e.preventDefault();cvChange(d=>{const source=d.sections.find(s=>s.id===form.dataset.section),target=d.sections.find(s=>s.id===form.elements.target.value);const i=source.items.findIndex(x=>x.id===form.dataset.item);target.items.push(source.items.splice(i,1)[0]);target.hidden=false;});cvSelected=null;document.querySelector('#modal').close();render();toast('经历已移动，可撤销');}});
render();

const cvInitialPhotoPreview=cvPhotoPreview;
cvPhotoPreview=function(){cvInitialPhotoPreview();const image=document.querySelector('#cv-photo-preview img');if(image&&cvPhotoDraft)image.style.transformOrigin=`${cvPhotoDraft.x}% ${cvPhotoDraft.y}%`;};
// Only enrich the recognizable sample draft, never archived versions or unrelated imports.
function enrichSample(save=true){
 const r=state.resume;
 if(r.sampleExpanded||![r.workTitle,r.work,...(r._canvas?.sections||[]).filter(s=>s.kind==='work').flatMap(s=>s.items.map(x=>x.title))].join(' ').includes(initialResume.workTitle))return;
 const d=structuredClone(cvData());
 const extra=[
 ['work','深圳某商业银行 · 风险策略实习生','2025.12 — 2026.02','协助零售信贷团队按渠道、客群和申请月份拆分授信漏斗，用 SQL 核对申请、审批与放款数据，整理指标口径。\n跟踪首期逾期表现，单独标记尚未到期的样本，避免低估新增客群风险。\n抽查规则拦截案例，区分资料缺失与风险拒绝，整理误拒案例和策略复盘周报。'],
 ['work','广州某基金销售平台 · 基金数据实习生','2025.07 — 2025.08','维护基金筛选工具的数据表，用 Python 合并净值、分红和交易日历，核查节假日缺失值及分红引起的净值跳变。\n按统一观察区间计算近一年收益率、最大回撤和波动率，抽样对照基金定期报告，记录统计口径差异。\n为成立不足一年的产品设计单独展示规则，协助产品团队完善同类基金比较页的指标说明。'],
 ['project','金融制度问答助手 · AI 应用原型负责人','2026.10 — 2026.11','针对金融制度条款分散、答案难以追溯的问题，整理公开监管文件，按章节切分并保留文件名称、生效日期和条款编号。\n在 Dify 搭建检索增强问答流程，要求回答附原文出处，对依据不足的问题提示补充信息。\n设计跨条款、相似概念和无答案三类测试题，逐条核对引用，针对版本混淆增加生效日期筛选。'],
 ['project','个人信贷违约预测 · 数据建模负责人','2025.09 — 2025.11','使用公开信贷数据构建贷前风险模型，剔除还款状态等申请时不可获得的字段，按放款月份划分训练集与验证集。\n对比逻辑回归与树模型的 AUC、KS 和分组违约率，检查不同收入区间的模型表现。\n模拟不同审批阈值下的通过率与风险变化，制作风险分层图表并说明样本偏差和模型适用范围。']
 ];
 for(const [kind,title,date,body] of extra){
 const s=d.sections.find(s=>s.kind===kind);if(!s||s.items.some(x=>x.title===title))continue;
 const item={id:cvId(),title,date,html:cvHTML(body)};
 const at=s.items.findIndex(x=>/^20/.test(x.date)&&x.date.slice(0,7)<date.slice(0,7));
 s.items.splice(at<0?s.items.length:at,0,item);
 }
 state.resume={...r,sampleExpanded:true};cvSync(d,save);if(save)render();
}
function fullSample(){
 const old=state;
 try{
  state={resume:{...initialResume},versions:[],layout:defaultLayout()};
  enrichSample(false);
  state.resume._canvas.title='林同学 · 金融科技完整版';
  return {name:state.resume._canvas.title,resume:state.resume,layout:state.layout};
 }finally{state=old}
}
function protectDraft(){
 if(state.draftHidden||state.versions.some(v=>JSON.stringify(v.resume)===JSON.stringify(state.resume)&&JSON.stringify(v.layout)===JSON.stringify(state.layout)))return true;
 const old=state.versions.find(v=>v.id===activeVersion);
 state.versions.unshift({id:'backup-'+cvId(),name:(state.resume.name||'我的简历')+' · 切换前草稿 '+stamp(),jobId:old?.jobId||'tencent-pm',time:stamp(),resume:structuredClone(state.resume),layout:structuredClone(state.layout||defaultLayout())});
 if(persist())return true;
 state.versions.shift();return false;
}
function installSample(){
 if(state.fullSampleInstalled)return;
 state.versions.unshift({...fullSample(),id:'sample-'+cvId(),jobId:'tencent-pm',time:stamp()});
 state.fullSampleInstalled=true;
 if(!activeVersion&&state.resume.name===initialResume.name)enrichSample(false);
 persist();render();
}
installSample();

// Upgrade only unchanged sample entries. Keep user edits and job-specific copies.
function refreshSampleWork(){
 const old=[["深圳某金融科技公司 · 数据分析实习生", "2026.07 — 2026.09", "协助产品团队梳理理财工具的注册、风险测评与产品浏览流程，整理关键页面的埋点需求及指标口径。\n使用 SQL 汇总用户行为数据，以 Python 完成缺失值、重复记录检查，制作周度转化漏斗与留存分析表。\n结合用户反馈定位风险测评环节的信息理解问题，整理问题清单，与产品、设计同事讨论提示文案和交互调整。\n参与需求评审与上线验收，核对数据口径及页面状态，沉淀分析文档和验收记录。"], ["深圳某会计师事务所 · 数字化审计实习生", "2025.07 — 2025.08", "参与制造企业收入审计，将订单、发票与回款流水按客户及单据编号关联，核对跨期入账和金额差异。\n使用 Python 标记重复记录及一笔回款对应多张发票的情况，保留原始凭证索引，供项目组复核并归档底稿。"]];
 const fresh=fullSample().resume._canvas.sections.find(s=>s.kind==='work').items;
 const norm=x=>x.replace(/\s/g,'');
 function update(r){
  if(!r?._canvas||r.name!==initialResume.name)return false;
  const sections=r._canvas.sections.filter(s=>s.kind==='work');
  let changed=false;
  for(const item of sections.flatMap(s=>s.items)){
   const i=old.findIndex(([title,date,body])=>item.title===title&&item.date===date&&norm(cvText(item.html))===norm(body));
   if(i<0)continue;
   const replacement=fresh.find(x=>x.date===old[i][1]);
   if(!replacement)continue;
   Object.assign(item,{title:replacement.title,html:replacement.html});changed=true;
  }
  if(changed)r.work=sections.flatMap(s=>s.items.map(x=>[x.title,x.date,cvText(x.html)].filter(Boolean).join('\n'))).join('\n\n');
  return changed;
 }
 let changed=false;
 for(const v of state.versions)if(v.id.startsWith('sample-')||v.name==='林同学 · 金融科技完整版')changed=update(v.resume)||changed;
 if(!activeVersion||String(activeVersion).startsWith('sample-'))changed=update(state.resume)||changed;
 if(changed){persist();render()}
}
refreshSampleWork();
