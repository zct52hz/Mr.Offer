'use strict';
// Curated snapshots, never a claim of a live crawl. Descriptions are summaries.
const discoveryRows=[
['byte-risk','字节跳动','金融风控产品经理 · 国际支付','北京 / 上海','金融科技','产品与风控','校招','本科及以上','https://jobs.bytedance.com/campus/position/7716487919002962229/detail','协助建设支付风控产品，参与需求调研、产品迭代与上线效果评估。\n使用 SQL 和行业研究梳理需求，协调研发、测试推进问题闭环。','2027届本科及以上，金融科技、金融工程及计算机等相关专业优先。\n具备产品文档、Excel / SQL 数据分析能力，对支付反欺诈有兴趣。','SQL,Excel,金融,产品','https://jobs.ultraai.site/jobs/bytedance_campus/7716487919002962229','第三方收录，官网待核验'],
['byte-fin-intern','字节跳动','产品实习生 · 财经业务','北京','金融科技','产品与风控','实习','本科及以上','https://jobs.bytedance.com/campus/position/7711579064292821301/detail','参与增长 Agent、智能助手及金融用户增长产品设计。\n结合行为数据和用户反馈提出方案，协同团队推动 AI 在金融场景落地。','本科及以上在读，金融、经济、统计及计算机等专业优先。\n熟悉 SQL / Python / Excel 者优先；每周至少到岗4天，日常实习3个月以上。','Python,SQL,金融,AI,产品','https://jobs.ultraai.site/jobs/bytedance_campus/7711579064292821301','第三方收录，官网待核验'],
['byte-growth-intern','字节跳动','增长算法实习生 · 财经业务','北京','金融科技','AI与数据开发','实习','本科及以上','https://jobs.bytedance.com/campus/position/7714909990578489605/detail','优化金融场景的推荐排序与营销模型，提升转化和营销效率。\n开展文本分析与知识图谱建设，运用深度学习、因果模型等支持增长。','本科及以上在读，计算机、数学、统计等相关专业优先。\n掌握编程与算法，熟悉 PyTorch 或 TensorFlow，对推荐与机器学习有兴趣。','Python,AI,金融','https://jobs.ultraai.site/jobs/bytedance_campus/7714909990578489605','第三方收录，官网待核验'],
['bosch-ai','博世','AI与数据开发工程师_BCI','苏州','制造与数字化','AI与数据开发','校招','本科及以上','https://jobs.smartrecruiters.com/BoschGroup/744000159324718-ai-bci','面向制造、物流与企业数字化，使用 Python / SQL 进行数据处理和应用开发。\n参与 RAG、Agent、工作流与 API 集成，评估准确性、成本及稳定性。','2027届本科或硕士，计算机、数据科学、数学等相关专业，硕士优先。\n熟悉 Python / SQL；有 RAG、Agent、课程或项目实践者优先，具备中英文沟通能力。','Python,SQL,AI','https://jobs.smartrecruiters.com/BoschGroup/744000159324718-ai-bci','官网摘要'],
['bosch-fin','博世','研发财务业务伙伴_XC','苏州','制造与数字化','财务与经营分析','社招','本科及以上','https://jobs.smartrecruiters.com/BoschGroup/744000146920988--xc','支持研发投资与资源配置的财务分析，管理预算、滚动预测及绩效指标。\n向业务团队提供经营建议，推进自动化报表和财务数字化。','财务、会计、经济等专业本科及以上，0—3年经验；匹配的应届生实习经历亦可考虑。\n熟悉 Excel 建模、预算与差异分析，英语可作为工作语言，Python / Power BI 为加分项。','Python,Excel,金融','https://jobs.smartrecruiters.com/BoschGroup/744000146920988--xc','官网摘要'],
['niq-data','尼尔森IQ','数据运营','武汉','咨询与专业服务','数据分析','社招','本科及以上','https://jobs.smartrecruiters.com/NielsenIQ/439a0690-a593-4934-99bf-1a75bff8b886','负责项目数据交付、质量检查与维护，跟进客户需求和项目进度。\n定位数据异常并协同解决，指导团队进行数据处理。','统计、数据、计算机或理工科本科，需相关数据运营或交付经验。\n熟练使用 SQL、Excel、PPT，了解 Tableau，具备项目协调和沟通能力。','SQL,Excel','https://jobs.smartrecruiters.com/NielsenIQ/439a0690-a593-4934-99bf-1a75bff8b886','官网摘要'],
['pingan-data','中国平安','客户大数据应用团队数据挖掘岗','深圳','银行与保险','数据分析','社招','官网未明确','https://talent.pingan.com/recruit/position.html?positionId=18B4B31E7F79401EA02083A2A6569DC7','建设客户数据与标签体系，建立留存、转化等漏斗指标和客户分层模型。\n结合业务开展策略分析与推荐，支持客户运营。','数学、精算、统计、计算机等专业优先，要求2年以上相关数据应用经验。\n熟悉 SQL、Python 建模及 Excel，能够用数据支持业务决策。','Python,SQL,Excel,金融','https://talent.pingan.com/recruit/position.html?positionId=18B4B31E7F79401EA02083A2A6569DC7','官网索引摘要'],
['pingan-product','中国平安','产品经理岗 · 投保与后援系统','深圳','银行与保险','产品与风控','社招','本科及以上','https://talent.pingan.com/recruit/position.html?positionId=5E2154571CBE4ADFA61D76407653CD2A','分析寿险投保流程与用户数据，规划产品需求、原型与迭代。\n跟踪实验和业务指标，协调研发交付，兼顾保险合规与科技创新。','本科及以上，金融、保险、计算机等专业优先；要求3年以上产品经验。\n具备 SQL / Python 分析、需求与项目管理能力，熟悉寿险业务。','SQL,Python,产品,金融','https://talent.pingan.com/recruit/position.html?positionId=5E2154571CBE4ADFA61D76407653CD2A','官网索引摘要']
];
const curatedJobs=discoveryRows.map(([id,company,title,city,industry,direction,type,degree,url,duties,qualifications,skills,sourceUrl,sourceLabel])=>({id,company,logo:company[0],title,city,industry,direction,type,degree,url,duties,qualifications,skills:skills.split(','),sourceUrl,sourceLabel,captured:'2026-12-08',category:direction.includes('产品')?'产品':direction.includes('开发')?'开发':'分析',track:type==='校招'?'2027届校招':type,salary:'官网未公布薪资',score:0}));
const discoveryOldJobs=jobs;
jobs=function(){return [...curatedJobs,...discoveryOldJobs().map(j=>({...j,industry:j.industry||'互联网',direction:j.direction||({产品:'产品',分析:'数据分析',开发:'AI与数据开发',运营:'运营',设计:'设计'}[j.category]),type:j.type||'校招',skills:j.skills||[],sourceLabel:j.sourceLabel||'交互样例 · JD待核验'}))];};
const discoveryDefaults={industry:'不限',direction:'不限',city:'不限',type:'不限',keyword:''};
state.discovery={...discoveryDefaults,...state.discovery};
let discoveryDraft={...state.discovery};
function discoverySelect(key,label,options){return `<label>${label}<select name="${key}" aria-label="${label}">${options.map(v=>`<option ${discoveryDraft[key]===v?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`;}
const choices={city:['工作地点','深圳','广州','上海','北京','杭州','成都','南京','武汉','苏州','香港','远程'],industry:['行业分类','银行','证券','基金','保险','支付','消费金融','金融科技','咨询'],direction:['岗位类型','产品','金融产品','AI 产品','数据分析','商业分析','风险管理','量化研究','投资研究','数字化审计','合规','策略运营','AI 应用','数据开发'],type:['招聘类型','实习','校招','社招']};
function discoveryForm(){return `<section class="discovery-filter"><form id="discovery-form">${Object.entries(choices).map(([k,[label,...opts]])=>{const selected=[discoveryDraft[k]].flat().filter(v=>opts.includes(v));return `<fieldset class="pick"><legend>${label}</legend>${['不限',...opts].map(v=>`<label><input type="checkbox" name="${k}" value="${v}" ${(v==='不限'?!selected.length:selected.includes(v))?'checked':''}><span>${v}</span></label>`).join('')}</fieldset>`}).join('')}<label class="extra-key">关键词（可选）<input name="keyword" maxlength="80" value="${esc(discoveryDraft.keyword)}" placeholder="公司、技能或其他关键词"></label><div class="row between discovery-bottom"><button type="button" class="btn small" data-discovery="reset">重置</button><button class="btn primary">发送求职需求</button></div></form></section>`;}
function readChoices(form){const d=new FormData(form);return Object.fromEntries([...Object.keys(choices).map(k=>[k,d.getAll(k).filter(v=>v!=='不限')]),['keyword',d.get('keyword').trim()]]);}
function discoveryRank(f){return jobs().filter(j=>['industry','direction','type'].every(k=>f[k]==='不限'||j[k]===f[k])&&(f.city==='不限'||j.city.includes(f.city))&&(!f.keyword||`${j.company} ${j.title} ${j.duties||''} ${j.skills.join(' ')}`.toLowerCase().includes(f.keyword.toLowerCase()))).map(j=>{const reasons=[];let points=0;for(const [k,label,weight] of [['industry','行业',4],['direction','方向',4],['city','地点',3],['type','招聘类型',3]])if(f[k]!=='不限'){points+=weight;reasons.push(`${label}符合：${f[k]}`);}if(f.keyword){points+=2;reasons.push(`包含关键词：${f.keyword}`);}const relevant=j.skills.filter(s=>/Python|SQL|Excel|金融|AI|产品/.test(s));points+=relevant.length;if(relevant.length)reasons.push(`相关技能：${relevant.join('、')}`);if(j.sourceUrl)points+=3;else points-=4;return {...j,matchPoints:points,reasons:reasons.length?reasons:['符合当前浏览范围'],score:undefined};}).sort((a,b)=>b.matchPoints-a.matchPoints||a.id.localeCompare(b.id));}
function discoveryResults(f){const all=discoveryRank(f),selected=all;return `<section class="discovery-results"><div class="row between"><h2>${selected.length?'为你搜索到':'暂时没有符合全部条件的岗位'}</h2><span class="muted">${all.length} 个岗位 · ${new Set(all.map(j=>j.company)).size} 家公司</span></div><p class="subtitle">${selected.length?'按条件与技能相关度排序。':'试试减少一个条件，或更换城市。不会自动放宽你的筛选条件。'}</p><div class="discovery-chips">${Object.entries(f).filter(([k,v])=>v&&v!=='不限').map(([k,v])=>`<span class="pill">${esc(v)}</span>`).join('')||'<span class="pill">全部方向</span>'}</div><div class="job-grid">${selected.map(j=>discoveryCard(j)).join('')}</div></section>`;}
function discoveryCard(j){return `<article class="job-card"><div class="row between">${logo(j)}<span class="pill">${esc(j.type)}</span></div><p class="company-name">${esc(j.company)} · ${esc(j.industry)}</p><h3><a href="#detail/${esc(j.id)}">${esc(j.title)}</a></h3><p class="meta">${esc(j.city)} · ${esc(j.degree)}</p><div class="discovery-reasons">${(Array.isArray(j.reasons)?j.reasons:[]).slice(0,3).map(r=>`<span>${icon('check')}${esc(r)}</span>`).join('')}</div><div class="row between card-footer"><a href="#detail/${esc(j.id)}">查看岗位 ${icon('chevron')}</a><button class="icon-btn" data-action="save-job" data-id="${esc(j.id)}" aria-label="收藏${esc(j.title)}">${icon('heart')}</button></div><p class="source-note">${esc(j.sourceLabel)}</p></article>`;}
const discoveryOldChat=chat;
chat=function(){let html=discoveryOldChat();const start=html.indexOf('<div class="welcome">'),end=html.indexOf('<div class="messages"');html=html.slice(0,start)+(state.messages.length?'':'<div class="welcome discovery-welcome"><div class="spark-orb">'+icon('spark')+'</div><h1>你的下一站，<span>从这里开始。</span></h1><p>告诉我想去的行业、岗位和城市。</p></div>')+html.slice(end);if(!state.messages.length){const a=html.indexOf('<div class="messages"'),b=html.indexOf('<div class="compose-wrap"');html=html.slice(0,a)+'<div class="messages" id="messages"></div>'+html.slice(b);}return html.replace('<div class="compose-bottom">','<div class="compose-bottom"><button type="button" class="btn small" data-action="prompt" data-text="看看我的求职进度">'+icon('board')+' 看看我的求职进度</button><button type="button" class="btn small" data-resume-picker>'+icon('doc')+' 为心仪岗位改简历</button><button type="button" class="btn small discovery-toggle"  data-discovery="open">'+icon('settings')+' 筛选条件</button>').replace('上海有哪些产品经理岗位？','帮我找北京的金融科技产品实习岗位');};
const discoveryOldResult=resultContent;
resultContent=function(m){if(m.type==='discovery')return discoveryResults(m.filters||state.discovery);if(m.type==='jobs')return discoveryOldResult({...m,text:m.text.replace(/在预置样例中找到|在预置数据中找到/,'为你搜索到')});return discoveryOldResult(m);};
function discoverySentence(f){const parts=Object.keys(choices).filter(k=>f[k].length).map(k=>choices[k][0]+'选'+f[k].join('或'));if(f.keyword)parts.push('关键词是'+f.keyword);return '帮我找在招岗位'+(parts.length?'，'+parts.join('，'):'')+'。';}
function discoveryParse(text){
 const city=text.match(/深圳|北京|上海|广州|杭州|苏州|武汉|成都|南京|西安|重庆|长沙|厦门|天津|珠海|佛山|东莞|香港|远程/)?.[0]||'不限';
 const type=text.match(/实习|校招|社招|秋招|春招|应届/)?.[0]||'不限';
 const keyword=text.replace(city,'').replace(/帮我|找一下|寻找|搜索|推荐|有哪些|我想|想找|看看|有没有|一些|几个|相关|方向|行业|岗位|职位|工作|实习(?:生)?|校招|社招|秋招|春招|应届生?|在招|[的找在请吗呢。？！?]/g,'').trim();
 return {...discoveryDefaults,city,type:/秋招|春招|应届/.test(type)?'校招':type,keyword};
}
const discoveryOldSend=send;
send=async function(text,filters){if(!filters&&/进度|投递记录|看板|简历|润色/.test(text))return discoveryOldSend(text);text=text.trim();if(!text)return;const f=filters||discoveryParse(text);discoveryDraft={...f};state.discovery={...f};state.discoverySearched=true;state.messages.push({role:'user',text},{role:'assistant',type:'discovery',filters:{...f}});persist();go('chat');requestAnimationFrame(()=>$('#messages')?.lastElementChild?.scrollIntoView({behavior:'smooth',block:'start'}));};
function discoveryAside(j,a){const profileText=Object.values(state.resume).filter(v=>typeof v==='string').join(' ');const found=(j.skills||[]).filter(v=>profileText.toLowerCase().includes(v.toLowerCase()));const total=(j.skills||[]).length;const score=total?Math.round(found.length/total*100):null;return `<aside class="detail-aside stack discovery-aside"><div class="panel"><h3 class="row">${icon('spark')} 你与这个机会</h3><div class="match-ring" style="--match:${score||0}%" title="简历技能关键词覆盖率，未调用AI"><strong>${score===null?'—':score+'<small>%</small>'}</strong></div><div class="insight"><b>值得展现的优势</b>${found.length?'你的简历中包含 '+esc(found.join('、'))+'，可以结合具体经历展示这些能力。':'可以从课程、项目和实习中选择与岗位职责相关的经历。'}</div><div class="insight"><b>可以补充的内容</b>${j.type==='社招'?'此岗位要求相关工作经验，请先核对任职条件。':'补充你的具体职责、使用的方法和可验证的成果。'}${total?' 结合 JD 进一步说明业务场景与应用深度。':''}</div><a class="btn soft" href="#resume/${esc(j.id)}">${icon('spark')} 为这个岗位修改简历</a></div><div class="panel"><h3>官网岗位</h3><a class="btn primary" href="${esc(j.url)}" target="_blank" rel="noopener noreferrer">${icon('external')} 查看官网岗位</a><button class="btn" data-action="confirm-applied" data-id="${esc(j.id)}">${icon('check')} 我已完成投递</button>${a?`<p class="source-note">当前记录：${esc(stageName(a.stage))}</p>`:''}</div></aside>`;}
const discoveryOldDetail=detail;
detail=function(id){const j=job(id);if(!j.sourceUrl)return discoveryOldDetail(id);const a=state.applications[id];return `<section class="page"><a href="#chat" class="back-link">${icon('back')} 返回岗位推荐</a><div class="detail-grid"><div class="stack"><article class="panel detail-hero">${logo(j)}<p class="company-name">${esc(j.company)} · ${esc(j.industry)}</p><h1>${esc(j.title)}</h1><div class="detail-meta"><span>${icon('pin')}${esc(j.city)}</span><span>${esc(j.degree)}</span><span>${esc(j.track)}</span></div><div class="row between" style="margin-top:20px"><span>${esc(j.salary)}</span><button class="btn soft" data-action="save-job" data-id="${esc(id)}">${icon('heart')}${a?'已加入看板':'加入求职看板'}</button></div></article><article class="panel detail-copy"><h3 class="section-head">岗位职责</h3><ul class="jd-list">${j.duties.split('\n').map(t=>`<li>${esc(t)}</li>`).join('')}</ul><h3 class="section-head">任职要求</h3><ul class="jd-list">${j.qualifications.split('\n').map(t=>`<li>${esc(t)}</li>`).join('')}</ul><details class="discovery-source"><summary>岗位来源</summary><p>${esc(j.sourceLabel)} · 整理于 ${j.captured}。招聘状态以官网为准。</p><a href="${esc(j.sourceUrl)}" target="_blank" rel="noopener noreferrer">查看收录来源 ${icon('external')}</a></details></article></div>${discoveryAside(j,a)}</div></section>`;};
const discoveryOldJD=jdText;
jdText=function(id){const j=job(id);return state.jdOverrides[id]??(j.qualifications?`${j.company} · ${j.title}\n${j.city} · ${j.track}\n岗位职责：\n${j.duties}\n任职要求：\n${j.qualifications}`:discoveryOldJD(id));};
function discoveryOpen(){openModal('筛选岗位',discoveryForm().replace('寻找匹配岗位','发送求职需求'));requestAnimationFrame(()=>$('#modal select')?.focus());}
document.addEventListener('change',e=>{const x=e.target;if(!x.closest('.pick'))return;const boxes=[...x.closest('.pick').querySelectorAll('input')];if(x===boxes[0])boxes.slice(1).forEach(b=>b.checked=false);boxes[0].checked=!boxes.slice(1).some(b=>b.checked);});
document.addEventListener('submit',e=>{if(e.target.id!=='discovery-form')return;e.preventDefault();const f=readChoices(e.target);$('#modal').close();send(discoverySentence(f),f);});
document.addEventListener('click',e=>{const b=e.target.closest('[data-discovery]');if(!b)return;if(b.dataset.discovery==='open'){discoveryOpen();return;}if(b.dataset.discovery==='reset')discoveryDraft={...discoveryDefaults};else discoveryDraft=b.dataset.preset==='finance'?{...discoveryDefaults,industry:'金融科技',city:'北京',direction:'产品与风控'}:{...discoveryDefaults,direction:'AI与数据开发',type:'校招'};const section=$('#modal .discovery-filter');if(section)section.outerHTML=discoveryForm().replace('寻找匹配岗位','发送求职需求');});
const historyShell=shell;
function threadTitle(messages){return (messages.find(m=>m.role==='user')?.text||'求职对话').replace(/\s+/g,' ').replace(/[。！？]+$/,'').slice(0,32);}
shell=function(content,page){
 const items=[...(state.messages.length?[{messages:state.messages}]:[]),...(state.jobChats||[])];
 const list=items.map(t=>{const name=threadTitle(t.messages);return '<button class="history-choice '+(!t.id&&page==='chat'?'current':'')+'" data-history="'+esc(t.id||'')+'" title="'+esc(name)+'">'+icon('chat')+'<span>'+esc(name)+'</span></button>'}).join('');
 return historyShell(content,page).replace('</nav>','</nav>'+(list?'<section class="job-history"><small>历史对话</small>'+list+'</section>':''));
};
function latestChat(){requestAnimationFrame(()=>{if(!$('#messages'))return;for(let n=$('#messages');n;n=n.parentElement)n.scrollTop=n.scrollHeight;window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'});});}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-history],[data-action="new-chat"],a[href="#chat"]');if(!b)return;
 if(!b.matches('a')){
 e.preventDefault();e.stopImmediatePropagation();
 if(chatBusy){toast('请等待当前回复完成');return;}
 const id=b.dataset.history;
 if(id!==''){
 const saved=state.jobChats||[],next=saved.find(t=>t.id===id);
 if(id&&!next)return;
 state.jobChats=saved.filter(t=>t!==next);
 if(state.messages.length)state.jobChats.unshift({id:crypto.randomUUID(),messages:state.messages,filters:state.discovery});
 state.messages=next?.messages||[];
 state.discovery={...discoveryDefaults,...next?.filters};discoveryDraft={...state.discovery};state.discoverySearched=!!next;
 persist();
 }
 go('chat');
 }
 latestChat();
},true);
window.addEventListener('hashchange',()=>latestChat());
window.addEventListener('pageshow',()=>latestChat());

document.addEventListener('click',e=>{
 if(e.target.closest('[data-resume-picker]')){
 const list=jobs().filter(j=>state.applications[j.id]);
 openModal('选择目标岗位','<p class="modal-note">仅显示已加入求职看板的岗位。</p>'+(list.length?'<div class="target-options">'+list.map(j=>`<a class="btn" data-target-link href="#resume/${esc(j.id)}">${esc(j.company)} · ${esc(j.title)}</a>`).join('')+'</div>':'<p>看板里还没有岗位。先将心仪岗位加入看板，再为它修改简历。</p><a class="btn soft" data-target-link href="#board">前往求职看板</a>'));
 }
 if(e.target.closest('[data-target-link]'))$('#modal').close();
});
const previousResult=resultContent;
resultContent=function(m){
 if(m.type!=='live')return previousResult(m);
 const catalog=new Map(jobs().map(j=>[j.id,j]));
 const ids=Array.isArray(m.ids)?m.ids:[];
 const rows=ids.map(id=>catalog.get(id)).filter(Boolean);
 if(ids.length&&!rows.length)return "<p>这次搜索的岗位记录已缺失，请重新发送上面的搜索条件。</p>";
 return rows.length?`<p>为你搜索到 ${rows.length} 个岗位</p><div class="discovery-results"><div class="job-grid">${rows.map(discoveryCard).join('')}</div></div>`:'职先机暂未返回符合条件的在招岗位。可以换个关键词或放宽地点。';
};
send=async function(text,filters){
 text=text.trim();if(!text||chatBusy)return;
 if(!filters&&/进度|投递记录|看板|简历|润色/.test(text))return discoveryOldSend(text);
 const f=filters||discoveryParse(text);
 state.discovery=discoveryDraft={...f};const messages=state.messages;
 messages.push({role:'user',text});chatBusy=true;persist();render();latestChat();
 try{
 const {rows}=await api('/api/jobs',f);
 for(const j of rows){const i=state.jobs.findIndex(x=>x.id===j.id);if(i<0)state.jobs.push(j);else state.jobs[i]=j;}
 messages.push({role:'assistant',type:'live',ids:rows.map(j=>j.id)});
 }catch(e){messages.push({role:'assistant',type:'text',text:'搜索未完成。'+e.message});}
 finally{chatBusy=false;persist();if(route().page==='chat'){render();latestChat();}}
};
const savedDetailView=detail, jdPending=new Set(),jdAttempted=new Set();
detail=function(id){
 const j=job(id),html=savedDetailView(id);
 if(!id.startsWith('live-')||!j.sourceUrl)return html;
 const incomplete=!j.qualifications||j.qualifications.includes('请查看官网')||/摘要|部分信息/.test(j.sourceLabel);
 if(incomplete&&!jdAttempted.has(id)){jdAttempted.add(id);queueMicrotask(()=>refreshSavedJD(id));}
 return html.replace('<article class="panel detail-copy">','<article class="panel detail-copy"><div style="text-align:right;margin-bottom:10px"><button class="btn small" data-refresh-jd="'+esc(id)+'" '+(jdPending.has(id)?'disabled':'')+'>'+(jdPending.has(id)?'正在读取完整 JD…':'重新获取 JD')+'</button></div>');
};
async function refreshSavedJD(id){
 if(jdPending.has(id))return;
 const j=state.jobs.find(x=>x.id===id);if(!j)return;
 jdPending.add(id);render();
 try{
 const r=await api('/api/jobs',{refreshPath:new URL(j.sourceUrl).pathname});
 const v=r.rows?.[0];
 if(!v||!v.sourceLabel.includes('岗位详情'))throw Error('暂未取得完整详情，已保留原内容');
 Object.assign(j,{duties:v.duties,qualifications:v.qualifications,sourceLabel:v.sourceLabel});
 persist();toast('岗位职责和任职要求已更新');
 }catch(e){toast(e.message)}finally{jdPending.delete(id);if(route().page==='detail'&&route().id===id)render();}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-refresh-jd]');if(b)refreshSavedJD(b.dataset.refreshJd)});

function tidyJobJD(j){
 if(!j.id?.startsWith('live-'))return j;
 const parts=(j.duties||'').split(/(?:^|[\s。；;])(?:【)?(?:职位要求|任职要求|岗位要求|任职资格|招聘要求)(?:】)?(?:\s*[:：]|(?=\s*(?:\n|\d+[、.．])))/m);
 const duties=parts.shift();
 const req=[...parts,...(/^请查看官网/.test(j.qualifications)&&parts.length?[]:[j.qualifications])].join('\n');
 const seen=new Set();
 function clean(s){return s.replace(/(^|[\s；;。])\s*\d{1,2}[、．.](?!\d)/gm,'$1\n').split(/[\n•]+/).map(x=>x.trim().replace(/^(?:岗位职责|职位要求|任职要求|岗位要求|任职资格)\s*[:：]\s*/,'' )).filter(x=>{const k=x.replace(/[\s，,。；;：:]+/g,'');if(!k||seen.has(k))return false;seen.add(k);return true}).join('\n')}
 const qualifications=clean(req);
 return {...j,duties:clean(duties),qualifications};
}
const rawJobCatalog=jobs;
jobs=function(){return rawJobCatalog().map(tidyJobJD)};
// Render restored messages only after live card and JD handlers are installed.
render();latestChat();
