'use strict';
// Resume-fit scoring, company-first discovery and visual preferences.
state.matchScores=state.matchScores||{};
state.exploreSelections=state.exploreSelections||{};
state.exploreSort=state.exploreSort||'match';
state.theme=state.theme||'paper';
const fitBusy=new Set();
const fitWeights={skills:40,experience:25,direction:20,eligibility:15};
const fitDimensionNames={skills:'技能匹配',experience:'相关经历',direction:'方向契合',eligibility:'基础条件'};
const fitSignals=[
 {name:'Python',terms:['python','pandas','matplotlib']},
 {name:'SQL',terms:['sql','数据库','数据查询']},
 {name:'Excel',terms:['excel','数据透视表']},
 {name:'Figma',terms:['figma','axure','交互原型','产品原型']},
 {name:'AI 应用',terms:['人工智能','ai ','ai应用','agent','智能体','rag','机器学习','深度学习','大模型']},
 {name:'数据分析',terms:['数据分析','数据挖掘','数据运营','商业分析','统计分析','漏斗','留存','a/b']},
 {name:'产品设计',terms:['产品经理','产品实习','产品设计','需求文档','需求梳理','用户研究','产品方案']},
 {name:'金融知识',terms:['金融','支付','信贷','银行','证券','基金','保险','风控','反欺诈','财务']},
 {name:'开发能力',terms:['javascript','java ','前端','后端','软件开发','api','html','css','pytorch','tensorflow']},
 {name:'运营增长',terms:['运营','增长','营销','推荐','转化','用户分层']},
 {name:'设计表达',terms:['交互设计','体验设计','视觉表达','作品集','可用性测试']},
 {name:'英语',terms:['英语','英文','cet-6','雅思','托福']}
];
const fitDomains={
 产品:['产品','需求','原型','用户研究','figma','axure'],
 数据:['数据','sql','python','统计','漏斗','留存','建模'],
 金融:['金融','支付','信贷','银行','证券','基金','保险','风控','财务'],
 AI:['ai','人工智能','智能体','agent','rag','机器学习','深度学习','大模型'],
 开发:['开发','javascript','java','前端','后端','html','css','api'],
 设计:['设计','figma','作品集','交互','视觉','可用性'],
 运营:['运营','增长','营销','活动','转化','用户分层'],
 财务:['财务','会计','预算','审计','经营分析']
};
function fitHash(text){let h=2166136261;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(36);}
function fitResumePayload(){const source=state.defaultResume?.resume||state.resume,r={};for(const k of ['name','contact','education','workTitle','workDate','work','projectTitle','projectDate','project','skills','other'])r[k]=String(source[k]||'');return r;}
function fitResumeText(onlyExperience=false){const r=fitResumePayload(),keys=onlyExperience?['workTitle','work','projectTitle','project','other']:Object.keys(r);return keys.map(k=>r[k]||'').join('\n').toLowerCase();}
function fitHasResume(){return fitResumeText().replace(/\s/g,'').length>=20;}
function fitDuties(j){return String(j.duties||(responsibility[j.category]||responsibility.产品||[]).join('\n')||'');}
function fitQualifications(j){return String(j.qualifications||(requirements[j.category]||requirements.产品||[]).join('\n')||'');}
function fitJD(j){return state.jdOverrides?.[j.id]??`${j.company} · ${j.title}\n${j.city||''} · ${j.track||j.type||''}\n岗位职责：\n${fitDuties(j)}\n任职要求：\n${fitQualifications(j)}`;}
function fitCacheHash(j){return fitHash('match-v4|'+fitResumeText()+'|'+fitJD(j));}
function fitHas(text,terms){const value=String(text||'').toLowerCase();return terms.some(t=>value.includes(t.toLowerCase()));}
function fitJobSignals(j){const text=`${j.title} ${j.category||''} ${j.direction||''} ${fitDuties(j)} ${fitQualifications(j)} ${(j.skills||[]).join(' ')}`,found=[];for(const signal of fitSignals)if(fitHas(text,signal.terms))found.push(signal);for(const raw of j.skills||[]){const signal=fitSignals.find(s=>s.name===raw||fitHas(raw,[s.name])||fitHas(s.name,[raw]));if(signal&&!found.includes(signal))found.push(signal);}return found;}
function fitEligibility(j,resume){const text=`${j.type||''} ${j.track||''} ${j.degree||''} ${fitQualifications(j)}`,student=/202[6-9]|本科|硕士|大学|学院/.test(resume);if(/硕士及以上|硕士学历/.test(text)&&!/硕士|研究生/.test(resume))return 4;if(/社招|\d+\s*年以上/.test(text)&&/2027|2028|本科/.test(resume)&&!/工作\d+年|\d+年工作经验/.test(resume))return 4;if(/校招|实习|应届/.test(text))return student?15:9;return 9;}
function fitEmptyMatch(hash){return {hash,score:null,source:'empty',dimensions:{skills:0,experience:0,direction:0,eligibility:0},matched:[],missing:[],strengths:[],gaps:['先填写或上传一份简历，再进行岗位匹配。'],summary:'未提供可评分的简历，暂不生成匹配分。'};}
function fitRuleMatch(j,hash){
 const resume=fitResumeText(),experience=fitResumeText(true);if(!fitHasResume())return fitEmptyMatch(hash);
 const required=fitJobSignals(j),matched=required.filter(s=>fitHas(resume,s.terms)),missing=required.filter(s=>!matched.includes(s));
 const skills=required.length?Math.round(40*matched.length/required.length):20;
 const domains=Object.entries(fitDomains).filter(([,terms])=>fitHas(`${j.title} ${fitDuties(j)} ${fitQualifications(j)}`,terms));
 const domainHits=domains.filter(([,terms])=>fitHas(experience,terms));
 const actions=['分析','设计','搭建','优化','跟进','协调','负责','整理','核对','复盘','开发'].filter(x=>experience.includes(x)).length;
 const experienceScore=Math.min(25,domainHits.length*7+Math.min(4,actions));
 const primary=domains[0]?.[0],direction=primary?(fitHas(experience,fitDomains[primary])?20:fitHas(resume,fitDomains[primary])?10:4):10;
 const eligibility=fitEligibility(j,resume),raw=skills+experienceScore+direction+eligibility,dimensions={skills,experience:experienceScore,direction,eligibility};
 if(raw>95){const scaled=Object.entries(dimensions).map(([key,value],index)=>{const exact=value*95/raw;return {key,index,value:Math.floor(exact),fraction:exact%1};});let remainder=95-scaled.reduce((sum,item)=>sum+item.value,0);for(const item of [...scaled].sort((a,b)=>b.fraction-a.fraction||a.index-b.index)){if(!remainder)break;item.value++;remainder--;}for(const item of scaled)dimensions[item.key]=item.value;}
 const score=Object.values(dimensions).reduce((sum,value)=>sum+value,0);
 const strengths=[];if(matched.length)strengths.push(`简历可印证：${matched.slice(0,4).map(s=>s.name).join('、')}`);if(domainHits.length)strengths.push(`相关经历方向：${domainHits.slice(0,3).map(([name])=>name).join('、')}`);if(!strengths.length)strengths.push('可从课程与项目中补充和岗位职责直接相关的证据。');
 const gaps=missing.slice(0,4).map(s=>`尚未看到 ${s.name} 的明确经历`);if(eligibility<8)gaps.push('招聘类型或经验门槛需要优先核对');if(!gaps.length)gaps.push('补充项目场景、个人贡献与可验证成果');
 return {hash,score,source:'rules',dimensions,matched:matched.map(s=>s.name),missing:missing.map(s=>s.name),strengths,gaps,summary:required.length?`技能证据覆盖 ${matched.length}/${required.length}，结合经历和基础条件综合计算。`:'岗位缺少结构化技能标签，当前主要依据经历与基础条件。'};
}
function fitFor(j){const hash=fitCacheHash(j);if(!fitHasResume())return fitEmptyMatch(hash);const cached=state.matchScores[j.id];if(cached?.hash===hash)return cached;const value=fitRuleMatch(j,hash);state.matchScores[j.id]=value;return value;}
function fitSource(match){return match.source==='deepseek'?'DeepSeek AI 评分':match.source==='empty'?'未评分':'规则初评';}
function fitScore(match){return match.score===null||match.score===undefined?'—':match.score;}
function fitValues(v){return [...new Set((Array.isArray(v)?v:[v]).filter(x=>x&&x!=='不限').map(String))];}
function fitNormalizeFilters(f={}){return {city:fitValues(f.city),industry:fitValues(f.industry),direction:fitValues(f.direction),type:fitValues(f.type),keyword:String(f.keyword||'').trim()};}
const fitFilterAliases={
 industry:{银行:['银行','信贷'],证券:['证券','券商'],基金:['基金','资管'],保险:['保险','寿险'],支付:['支付','跨境'],消费金融:['消费金融','信贷'],金融科技:['金融科技','财经','金融','支付'],咨询:['咨询','专业服务']},
 direction:{产品:['产品'],金融产品:['金融产品经理','金融产品实习','金融产品岗','产品与风控','支付产品经理','支付产品实习','金融风控产品经理','信贷产品经理','消费金融产品经理','投保与后援'], 'AI 产品':['ai产品','ai 产品','智能产品','agent产品','agent 产品'],数据分析:['数据分析','数据挖掘','数据运营','经营数据分析'],商业分析:['商业分析','经营分析'],风险管理:['风险管理','风控','反欺诈'],量化研究:['量化'],投资研究:['投资研究','投研'],数字化审计:['数字化审计','审计'],合规:['合规'],策略运营:['策略运营','运营策略'], 'AI 应用':['ai应用','ai 应用','agent','智能体','rag'],数据开发:['数据开发','ai与数据开发','数据工程师']}
};
function fitAnyAlias(value,text,aliases){return aliases.some(group=>fitHas(text,group));}
function fitKeywordTerms(keyword){return String(keyword||'').split(/或者|以及|与|或|[、，,／/\s]+/).map(x=>x.trim()).filter(Boolean);}
function fitMatches(j,input={}){
 const f=fitNormalizeFilters(input),company=`${j.company||''} ${j.title||''}`,directionText=`${j.title||''} ${j.direction||''} ${j.category||''}`.toLowerCase(),all=`${company} ${j.city||''} ${j.industry||''} ${j.direction||''} ${j.category||''} ${fitDuties(j)} ${fitQualifications(j)} ${(j.skills||[]).join(' ')}`.toLowerCase();
 if(f.city.length&&!f.city.some(v=>String(j.city||'').includes(v)))return false;
 if(f.type.length&&!f.type.some(v=>(j.type||j.track||'').includes(v)))return false;
 if(f.industry.length&&!f.industry.some(v=>fitAnyAlias(v,all,[fitFilterAliases.industry[v]||[v]])))return false;
 if(f.direction.length&&!f.direction.some(v=>fitAnyAlias(v,directionText,[fitFilterAliases.direction[v]||[v]])))return false;
 const terms=fitKeywordTerms(f.keyword);if(terms.length&&!terms.every(t=>all.includes(t.toLowerCase())))return false;
 return true;
}
function fitRank(rows,f){return rows.filter(j=>fitMatches(j,f)).map(j=>({...j,fit:fitFor(j)})).sort((a,b)=>(b.fit.score??-1)-(a.fit.score??-1)||a.company.localeCompare(b.company,'zh-CN')||a.title.localeCompare(b.title,'zh-CN'));}
discoveryRank=function(f){return fitRank(jobs(),f).map(j=>({...j,matchPoints:j.fit.score||0,reasons:j.fit.strengths,score:undefined}));};
discoveryParse=function(text){
 const city=[...new Set(text.match(/深圳|北京|上海|广州|杭州|苏州|武汉|成都|南京|西安|重庆|长沙|厦门|天津|珠海|佛山|东莞|香港|远程/g)||[])];
 const type=/实习/.test(text)?['实习']:/社招/.test(text)?['社招']:/校招|秋招|春招|应届/.test(text)?['校招']:[];
 const industry=Object.keys(fitFilterAliases.industry).filter(k=>text.includes(k));
 const direction=[];if(/数据分析|数据挖掘|数据运营/.test(text))direction.push('数据分析');if(/商业分析/.test(text))direction.push('商业分析');if(/风控|风险管理|反欺诈/.test(text))direction.push('风险管理');if(/量化/.test(text))direction.push('量化研究');if(/投研|投资研究/.test(text))direction.push('投资研究');if(/审计/.test(text))direction.push('数字化审计');if(/合规/.test(text))direction.push('合规');if(/策略运营|运营策略/.test(text))direction.push('策略运营');if(/数据开发/.test(text))direction.push('数据开发');if(/AI\s*应用|Agent|智能体/i.test(text))direction.push('AI 应用');if(/AI\s*产品|智能产品/i.test(text))direction.push('AI 产品');if(/金融|支付/.test(text)&&/产品/.test(text))direction.push('金融产品');if(/产品经理|产品岗|产品职位|产品实习|产品助理|产品运营/.test(text)&&!direction.some(v=>['金融产品','AI 产品'].includes(v)))direction.push('产品');
 let keyword=text.replace(/产品经理|产品岗|产品职位|产品实习|产品助理|产品运营/g,'');for(const term of [...city,...type,...industry,...direction,'秋招','春招','应届','校招','社招','实习','金融科技','金融','支付','AI','ai','产品实习'])keyword=keyword.replaceAll(term,'');
 keyword=keyword.replace(/帮我|找一下|寻找|搜索|推荐|有哪些|我想|想找|看看|有没有|一些|几个|相关|方向|行业|岗位|职位|工作|产品经理|在招|[的找在请吗呢。？！?！\s]/g,'').trim();
 if(/腾讯|字节|阿里|美团|网易|博世|尼尔森|平安|Python|SQL|Excel|Figma|前端|后端|开发|设计|运营/.test(text)&&!keyword)keyword=text.match(/腾讯|字节跳动|字节|阿里巴巴|阿里|美团|网易|博世|尼尔森IQ|尼尔森|中国平安|平安|Python|SQL|Excel|Figma|前端|后端|开发|设计|运营/i)?.[0]||'';
 return {city,type,industry,direction,keyword};
};

function fitMessageId(m){if(!m.fitId)m.fitId=crypto.randomUUID();return m.fitId;}
function fitMessageRows(m){
 const catalog=new Map(jobs().map(j=>[j.id,j]));
 if(m.type==='discovery')return fitRank(jobs(),m.filters||state.discovery);
 return (Array.isArray(m.ids)?m.ids:[]).map(id=>catalog.get(id)).filter(Boolean);
}
function fitFilterChips(f){const n=fitNormalizeFilters(f),labels={city:'城市',industry:'行业',direction:'方向',type:'类型'},chips=[];for(const k of Object.keys(labels))for(const v of n[k])chips.push(`${labels[k]} · ${v}`);if(n.keyword)chips.push(`关键词 · ${n.keyword}`);return chips;}
function fitOpeningCard(j){
 const match=fitFor(j),saved=!!state.applications[j.id],reason=match.matched.length?`简历匹配：${match.matched.slice(0,3).join('、')}`:match.gaps[0]||match.summary;
 return `<article class="opening-row"><div class="opening-copy"><div class="opening-tags"><span>${esc(j.type||j.track||'招聘')}</span><span>${esc(j.direction||j.category||j.industry||'综合岗位')}</span></div><h3><a href="#detail/${esc(j.id)}">${esc(j.title)}</a></h3><p class="opening-meta">${esc(j.city||'地点待确认')}<span>·</span>${esc(j.degree||'要求见 JD')}<span>·</span>${esc(j.salary||'薪资见官网')}</p><p class="opening-reason">${icon('check')}${esc(reason)}</p><p class="opening-source">${esc(j.sourceLabel||'预置演示岗位')}</p></div><div class="opening-fit" title="技能、经历、方向和基础条件的综合分，不是录用概率"><div><strong>${fitScore(match)}</strong><span>${match.score===null?'':'/100'}</span></div><small>${fitSource(match)}</small></div><div class="opening-actions"><button class="save-opening ${saved?'saved':''}" data-action="save-job" data-id="${esc(j.id)}" aria-label="${saved?'已收藏':'收藏'}${esc(j.title)}" title="${saved?'已加入看板':'加入看板'}">${icon('heart')}</button><a class="opening-arrow" href="#detail/${esc(j.id)}" aria-label="查看${esc(j.title)}详情">${icon('chevron')}</a></div></article>`;
}
function fitExplorer(m){
 const mid=fitMessageId(m),rows=fitMessageRows(m),filters=m.filters||state.discovery,chips=fitFilterChips(filters);
 if(!rows.length)return `<section class="opportunity-explorer empty-explorer" data-explorer="${mid}"><span class="section-kicker">SEARCH / 0</span><h2>没有找到同时满足这些条件的机会</h2><p>系统没有自动放宽筛选。可以减少一个条件，或换一个关键词重新搜索。</p><div class="active-filter-chips">${chips.map(x=>`<span>${esc(x)}</span>`).join('')}</div><button class="btn primary" data-discovery="open">${icon('settings')} 调整筛选条件</button></section>`;
 const groups=[];for(const j of rows){let g=groups.find(x=>x.company===j.company);if(!g){g={company:j.company,jobs:[]};groups.push(g);}g.jobs.push(j);}for(const g of groups){g.jobs.sort((a,b)=>(fitFor(b).score??-1)-(fitFor(a).score??-1)||a.title.localeCompare(b.title,'zh-CN'));g.best=Math.max(...g.jobs.map(j=>fitFor(j).score??-1));}
 if(state.exploreSort==='company')groups.sort((a,b)=>a.company.localeCompare(b.company,'zh-CN'));else groups.sort((a,b)=>b.best-a.best||a.company.localeCompare(b.company,'zh-CN'));
 let selected=state.exploreSelections[mid];if(!groups.some(g=>g.company===selected))selected=groups[0].company;state.exploreSelections[mid]=selected;
 const current=groups.find(g=>g.company===selected),busy=fitBusy.has(mid),hasResume=fitHasResume(),source=m.searchSource==='live'?'联网收录':m.searchSource==='snapshot'?'内置快照':'演示岗位';
 return `<section class="opportunity-explorer" data-explorer="${mid}"><div class="explorer-heading"><div><span class="section-kicker">OPPORTUNITY MAP</span><h2>先看公司，再挑岗位</h2></div><div class="result-total"><strong>${rows.length}</strong><span>个岗位<br>${groups.length} 家公司</span></div></div>${m.notice?`<p class="search-notice">${icon('refresh')}${esc(m.notice)}</p>`:''}${!hasResume?'<p class="search-notice">未提供可评分的简历。当前仅按公司名称整理，不生成匹配分；添加简历后再计算四维得分。</p>':m.notice?'':'<p class="explorer-intro">已按你的条件筛选。公司与岗位均优先展示简历匹配度更高的机会。</p>'}<div class="active-filter-chips">${chips.length?chips.map(x=>`<span>${esc(x)}</span>`).join(''):'<span>不限方向</span>'}</div><div class="explorer-toolbar"><div class="sort-switch" aria-label="结果排序"><button data-fit="sort" data-value="match" data-mid="${mid}" aria-pressed="${hasResume&&state.exploreSort==='match'}" ${!hasResume?'disabled title="提供简历后可按匹配度排序"':''}>匹配度优先</button><button data-fit="sort" data-value="company" data-mid="${mid}" aria-pressed="${!hasResume||state.exploreSort==='company'}">公司名称</button></div><button class="ai-evaluate" data-fit="ai" data-mid="${mid}" ${busy||!hasResume?'disabled':''}>${icon('spark')}${busy?'正在评估…':hasResume?'AI 深度评分':'先提供简历'}</button></div><div class="company-browser"><div class="company-index" aria-label="公司名单">${groups.map((g,i)=>{const best=g.best<0?'—':g.best;return `<button class="company-row ${g.company===selected?'selected':''}" data-fit="company" data-company="${esc(g.company)}" data-mid="${mid}" aria-pressed="${g.company===selected}"><span class="company-rank">${String(i+1).padStart(2,'0')}</span><span class="company-monogram">${esc(g.company.slice(0,1))}</span><span class="company-row-copy"><strong>${esc(g.company)}</strong><small>${g.jobs.length} 个岗位 · ${esc([...new Set(g.jobs.flatMap(j=>String(j.city||'').split(' / ')))].slice(0,2).join(' / '))}</small></span><span class="company-best"><b>${best}</b><small>${hasResume?'最高匹配':'待评分'}</small></span><span class="company-chevron">${icon('chevron')}</span></button>`;}).join('')}</div><section class="company-openings" aria-live="polite"><div class="openings-heading"><div><span>当前公司</span><h3>${esc(current.company)}</h3></div><small>${current.jobs.length} 个机会，${hasResume?'按匹配度排列':'提供简历后评分'}</small></div><div class="opening-list">${current.jobs.map(fitOpeningCard).join('')}</div></section></div><div class="explorer-footnote"><span>${esc(source)} · ${hasResume?'匹配分不等于录用概率':'未提供简历，不生成分数'}</span><span>${!hasResume?'提供简历后显示四维得分':rows.length>12?'AI 每次优先评估前 12 个岗位':'可查看每个评分的维度与依据'}</span></div></section>`;
}
function fitFindMessage(mid){return state.messages.find(m=>m.fitId===mid);}
function fitUpdateExplorer(mid){const m=fitFindMessage(mid),el=document.querySelector(`[data-explorer="${mid}"]`);if(m&&el)el.outerHTML=fitExplorer(m);}
const fitPreviousResult=resultContent;
resultContent=function(m){if(['live','discovery','jobs'].includes(m.type)&&((Array.isArray(m.ids))||m.type==='discovery'))return fitExplorer(m);return fitPreviousResult(m);};
let fitChatDraft='';
function fitWelcome(){return `<div class="welcome home-welcome"><div class="home-copy"><span class="section-kicker">MR.OFFER / 求职工作台</span><h1>别海投。<br>先找到<span>真正适合</span><br>你的机会。</h1><p>告诉我行业、岗位和城市。我会先按公司整理结果，再用你的当前简历计算匹配度，让每一次投递更有依据。</p><div class="suggestions"><button data-action="prompt" data-text="帮我找北京的金融科技产品实习岗位">${icon('search')} 北京 · 金融科技产品实习</button><button data-action="prompt" data-text="帮我找上海的数据分析岗位">${icon('search')} 上海 · 数据分析</button><button data-fit="demo">${icon('board')} 用示例数据看看</button></div><div class="home-assurance"><span>${icon('check')} 条件不被自动放宽</span><span>${icon('check')} 评分依据可展开</span><span>${icon('check')} 数据保存在本机</span></div></div><aside class="search-blueprint" aria-label="岗位匹配流程示意"><div class="blueprint-head"><span>YOUR SEARCH, ORGANIZED</span><b>求职策略单 / 01</b></div><div class="blueprint-query"><small>一个求职想法</small><strong>“北京，金融科技，<br>产品实习。”</strong></div><ol class="blueprint-steps"><li><span>01</span><div><b>先按公司整理</b><small>不再被零散岗位卡片打断</small></div></li><li><span>02</span><div><b>再比较岗位匹配</b><small>技能 / 经历 / 方向 / 基础条件</small></div></li><li><span>03</span><div><b>最后定制简历</b><small>看清优势，也知道该补什么</small></div></li></ol><div class="blueprint-weights"><span>技能 40</span><span>经历 25</span><span>方向 20</span><span>条件 15</span></div></aside></div>`;}
function fitRenderMessage(m){if(m.role==='user')return `<div class="message user"><div class="bubble">${esc(m.text)}</div><div class="avatar user-avatar">林</div></div>`;return `<div class="message assistant-message"><div class="bot-avatar">${icon('spark')}</div><div class="message-body"><div class="message-label">Mr.Offer <span>/</span> 求职策略</div>${resultContent(m)}</div></div>`;}
chat=function(){const hasMessages=state.messages.length>0;return `<section class="chat-page ${hasMessages?'has-conversation':'is-home'}">${hasMessages?'':fitWelcome()}<div class="messages" id="messages">${state.messages.map(fitRenderMessage).join('')}${chatBusy?'<div class="reading" aria-label="正在搜索与整理岗位"><i></i><i></i><i></i><span>正在搜索并按公司整理…</span></div>':''}</div><div class="compose-wrap"><form id="chat-form" class="composer"><textarea id="chat-input" aria-label="告诉我你的求职想法" placeholder="比如：帮我找北京的金融科技产品实习岗位" maxlength="500">${esc(fitChatDraft)}</textarea><div class="compose-bottom"><button type="button" class="btn small" data-action="prompt" data-text="看看我的求职进度">${icon('board')} 求职进度</button><button type="button" class="btn small" data-resume-picker>${icon('doc')} 为岗位改简历</button><button type="button" class="btn small discovery-toggle" data-discovery="open">${icon('settings')} 筛选条件</button><button class="send-btn" ${chatBusy?'disabled':''} aria-label="发送消息">${icon('send')}</button></div></form><p class="compose-hint">Enter 发送 · Shift + Enter 换行。AI 评分仅在配置 DeepSeek 后调用。</p></div></section>`;};

function fitBars(match){const empty=match.source==='empty';return Object.entries(fitWeights).map(([key,max])=>{const value=Number(match.dimensions?.[key]||0),percent=empty?0:Math.max(0,Math.min(100,value/max*100));return `<div class="fit-dimension ${empty?'is-pending':''}"><div><button type="button" class="fit-dimension-name" data-fit="explain" data-dimension="${key}" aria-label="查看${fitDimensionNames[key]}计分标准">${fitDimensionNames[key]}<span>计分标准</span></button><small>${empty?'待评分 · 满分 '+max:value+' / '+max}</small></div><div class="fit-track" aria-hidden="true"><i style="width:${percent}%"></i></div></div>`;}).join('');}
function fitScorePanel(j){const match=fitFor(j),empty=match.source==='empty',busy=fitBusy.has('detail:'+j.id);return `<section class="panel fit-panel ${empty?'is-empty':''}"><div class="fit-panel-heading"><div><span class="section-kicker">RESUME FIT</span><h3>你与这个机会</h3></div><span class="fit-source">${fitSource(match)}</span></div><div class="fit-score-lockup ${empty?'is-empty':''}"><strong>${empty?'未评分':fitScore(match)}</strong><span>${empty?'提供简历后计算':'/ 100'}</span></div><p class="fit-summary">${esc(match.summary)}</p><button class="fit-explain-link" data-fit="explain">查看四项计分标准${icon('chevron')}</button><div class="fit-dimensions">${fitBars(match)}</div>${empty?'<div class="fit-empty-note"><b>先提供简历，再开始评分</b><p>填写或上传至少 20 字的有效简历内容后，才会显示四个维度的实际得分、优势和缺口。空白简历不会调用 AI，也不会生成匹配分。</p></div>':`<div class="fit-evidence"><div><b>值得展现</b><ul>${match.strengths.slice(0,2).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div><b>可以补充</b><ul>${match.gaps.slice(0,3).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div>`}<button class="btn primary fit-ai-button" data-fit="ai-detail" data-id="${esc(j.id)}" ${busy||empty?'disabled':''}>${icon('spark')}${empty?'先提供简历':busy?'DeepSeek 正在评估…':match.source==='deepseek'?'重新进行 AI 评分':'AI 深度评估'}</button><a class="btn soft fit-resume-button" href="#resume/${esc(j.id)}">${icon('doc')}${empty?'先填写或上传简历':'为这个岗位修改简历'}</a><p class="fit-privacy">${empty?'未提供简历时，不生成规则分或 AI 分。':'AI 评估会发送当前简历和岗位 JD；结果仅用于求职参考。'}</p></section>`;}
function fitDetail(id){
 const j=jobs().find(x=>x.id===id);if(!j)return `<section class="page"><div class="empty"><h1>岗位记录不存在</h1><p>这条搜索结果可能来自旧对话。</p><a class="btn primary" href="#chat">重新搜索</a></div></section>`;
 const a=state.applications[id],duties=fitDuties(j).split('\n').filter(Boolean),qualifications=fitQualifications(j).split('\n').filter(Boolean),live=id.startsWith('live-'),incomplete=live&&(!j.qualifications||j.qualifications.includes('请查看官网')||/摘要|部分信息/.test(j.sourceLabel||''));
 if(incomplete&&!jdAttempted.has(id)){jdAttempted.add(id);queueMicrotask(()=>refreshSavedJD(id));}
 return `<section class="page detail-page"><a href="#chat" class="back-link">${icon('back')} 返回岗位推荐</a><div class="detail-grid"><div class="stack"><article class="panel detail-hero"><div class="detail-hero-top"><div>${logo(j)}</div><span class="detail-number">JOB / ${esc(id.slice(-6).toUpperCase())}</span></div><p class="company-name">${esc(j.company)} <span>·</span> ${esc(j.industry||j.category||'招聘')}</p><h1>${esc(j.title)}</h1><div class="detail-meta"><span>${icon('pin')}${esc(j.city||'地点待确认')}</span><span>${icon('school')}${esc(j.degree||'要求见 JD')}</span><span>${icon('work')}${esc(j.track||j.type||'招聘')}</span></div><div class="detail-salary-row"><strong>${esc(j.salary||'薪资见官网')}</strong><button class="btn ${a?'soft':'primary'}" data-action="save-job" data-id="${esc(id)}">${icon('heart')}${a?'已加入看板':'加入求职看板'}</button></div><div class="detail-tags"><span class="pill">${esc(j.direction||j.category||'综合')}方向</span><span class="pill">${esc(j.type||j.track||'招聘')}</span></div></article><article class="panel detail-copy"><div class="jd-heading"><div><span class="section-kicker">JOB DESCRIPTION</span><h2>这份工作在找什么人？</h2></div>${live?`<button class="btn small" data-refresh-jd="${esc(id)}" ${jdPending.has(id)?'disabled':''}>${jdPending.has(id)?'正在读取…':'更新 JD'}</button>`:''}</div><h3 class="section-head">岗位职责</h3><ol class="jd-list">${duties.map(t=>`<li>${esc(t)}</li>`).join('')}</ol><h3 class="section-head qualifications-head">任职要求</h3><ol class="jd-list">${qualifications.map(t=>`<li>${esc(t)}</li>`).join('')}</ol><details class="discovery-source"><summary>岗位来源与使用边界</summary><p>${esc(j.sourceLabel||'内置演示岗位')} ${j.captured?'· 整理于 '+esc(j.captured):''}。招聘状态与要求以官网为准。</p>${j.sourceUrl?`<a href="${esc(j.sourceUrl)}" target="_blank" rel="noopener noreferrer">查看收录来源 ${icon('external')}</a>`:''}</details></article></div><aside class="detail-aside stack">${fitScorePanel(j)}<section class="panel detail-action-panel"><span class="section-kicker">NEXT STEP</span><h3>确认机会，再行动</h3>${j.url?`<a class="btn primary" href="${esc(j.url)}" target="_blank" rel="noopener noreferrer">${icon('external')} 查看官网岗位</a>`:'<p class="muted">暂未收录官网链接</p>'}<button class="btn" data-action="confirm-applied" data-id="${esc(id)}">${icon('check')} 我已完成投递</button>${a?`<p class="source-note">当前记录：${esc(stageName(a.stage))}</p>`:'<p class="source-note">收藏后可跟踪笔试、面试和 Offer 进度</p>'}</section></aside></div></section>`;
}
detail=fitDetail;
function fitExplain(selected=''){
 const rules={
  skills:{desc:'从岗位名称、职责、任职要求和技能标签中提取技能，再与简历中的明确技能及同义词逐项核对。',formula:'40 × 命中技能数 ÷ 岗位所需技能数，四舍五入；岗位未识别出技能时暂记 20 分。'},
  experience:{desc:'检查实习、项目和其他经历是否覆盖岗位相关领域，并识别分析、设计、搭建、优化、跟进、负责、开发、复盘等实际行动。',formula:'每个相关领域 7 分，实际行动最多加 4 分，合计最高 25 分。'},
  direction:{desc:'判断经历是否沿着岗位主要方向发展，避免只凭少量技能词获得高分。',formula:'实习或项目直接相关 20 分；仅简历其他内容相关 10 分；未看到相关证据 4 分；岗位方向不明确时暂记 10 分。'},
  eligibility:{desc:'核对招聘类型、学历和明确经验年限，不推断年龄、性别等敏感属性。',formula:'符合校招、实习或应届身份特征 15 分；无法充分确认或一般情况 9 分；学历或明确经验门槛明显不符时 4 分。'}
 };
 openModal('匹配度评分逻辑',`<div class="fit-method-modal"><p class="modal-note">未提供至少 20 字的有效简历内容时不评分。规则初评最高 95 分；配置 DeepSeek 后可按同样的四维权重进行 AI 复评。分数用于比较岗位，不代表录用概率。</p>${Object.entries(fitWeights).map(([key,max])=>`<div class="method-row ${selected===key?'is-selected':''}" id="method-${key}"><span>${fitDimensionNames[key]}</span><strong>满分 ${max} 分</strong><p>${rules[key].desc}</p><div class="method-formula"><b>具体计分</b>${rules[key].formula}</div></div>`).join('')}<div class="method-note"><strong>总分与排序</strong><p>四项相加得到原始分；规则原始分超过 95 时按比例校准，并保证四项之和等于最终总分。公司与岗位按匹配分排序。城市、行业、方向和招聘类型仍是硬筛选，不会用高分替代筛选。简历或 JD 修改后，旧评分自动失效。</p></div></div>`);
 if(selected)requestAnimationFrame(()=>document.querySelector('#method-'+selected)?.scrollIntoView({block:'center'}));
}
async function fitRunAI(ids,mid=null,force=false){
 if(!fitHasResume()){toast('请先填写或上传简历，再进行 AI 深度评分');return;}
 const key=mid||'detail:'+ids[0];if(fitBusy.has(key))return;
 const catalog=new Map(jobs().map(j=>[j.id,j])),candidates=ids.map(id=>catalog.get(id)).filter(Boolean).sort((a,b)=>(fitFor(b).score??-1)-(fitFor(a).score??-1));
 const targets=(force?candidates:candidates.filter(j=>state.matchScores[j.id]?.source!=='deepseek'||state.matchScores[j.id]?.hash!==fitCacheHash(j))).slice(0,12);
 if(!targets.length){if(candidates.length)toast('相同默认简历和 JD 已有最新 AI 评分，无需重复调用');return;}
 let config;try{config=await api('/api/config');}catch(e){toast(e.message);return;}
 if(!config.configured){toast('配置 DeepSeek 后即可使用 AI 深度评分');configure();return;}
 fitBusy.add(key);if(mid)fitUpdateExplorer(mid);else render();
 const snapshot=fitResumePayload(),hashes=new Map(targets.map(j=>[j.id,fitCacheHash(j)]));
 try{
  const response=await api('/api/match',{resume:snapshot,jobs:targets.map(j=>({id:j.id,jd:fitJD(j)}))});
  let applied=0;for(const result of response.results||[]){const j=targets.find(x=>x.id===result.id);if(!j)continue;const currentHash=fitCacheHash(j);if(currentHash!==hashes.get(j.id))continue;state.matchScores[j.id]={hash:currentHash,score:result.score,source:'deepseek',model:response.model,dimensions:result.dimensions,matched:fitFor(j).matched,missing:fitFor(j).missing,strengths:result.strengths,gaps:result.gaps,summary:result.summary};applied++;}
  if(!applied)throw Error('简历或 JD 已变化，请重新评估');persist();toast(`已完成 ${applied} 个岗位的 AI 匹配评分`);
 }catch(e){toast(e.message);}finally{fitBusy.delete(key);if(mid)fitUpdateExplorer(mid);else if(route().page==='detail')render();}
}
async function fitPerhapsAutoAI(m){try{const c=await api('/api/config');if(c.configured)await fitRunAI(m.ids,m.fitId);}catch{/* Manual retry remains available. */}}
function fitSnapshotRows(f){return fitRank(jobs().filter(j=>!j.id.startsWith('live-')&&!j.id.startsWith('manual-')),f);}
const fitPreviousSend=send;
send=async function(text,filters){
 text=String(text||'').trim();if(!text||chatBusy)return;fitChatDraft='';
 if(!filters&&/进度|投递记录|看板|简历|润色/.test(text))return fitPreviousSend(text);
 const f=fitNormalizeFilters(filters||discoveryParse(text));state.discovery=discoveryDraft={...f};const messages=state.messages;
 messages.push({role:'user',text,fitId:crypto.randomUUID()});chatBusy=true;state.discoverySearched=true;persist();if(route().page!=='chat')location.hash='chat';else render();latestChat();
 let result;
 try{
  const {rows}=await api('/api/jobs',f),ranked=fitRank(rows,f);for(const j of rows){const i=state.jobs.findIndex(x=>x.id===j.id);if(i<0)state.jobs.push(j);else state.jobs[i]=j;}
  if(ranked.length)result={role:'assistant',type:'live',fitId:crypto.randomUUID(),ids:ranked.map(j=>j.id),filters:{...f},searchSource:'live'};
  else{const fallback=fitSnapshotRows(f);result=fallback.length?{role:'assistant',type:'live',fitId:crypto.randomUUID(),ids:fallback.map(j=>j.id),filters:{...f},searchSource:'snapshot',notice:'联网搜索暂无符合全部条件的结果。以下为符合条件的内置岗位快照，未自动放宽筛选。'}:{role:'assistant',type:'text',text:'没有找到同时满足这些条件的岗位。可以减少一个条件或更换关键词，系统不会自动放宽你的筛选。'};}
 }catch(e){const fallback=fitSnapshotRows(f);result=fallback.length?{role:'assistant',type:'live',fitId:crypto.randomUUID(),ids:fallback.map(j=>j.id),filters:{...f},searchSource:'snapshot',notice:'联网搜索暂时不可用。以下为符合条件的内置岗位快照，未自动放宽筛选。'}:{role:'assistant',type:'text',text:'搜索未完成。'+e.message+' 你也可以减少筛选条件后重试。'};}
 messages.push(result);chatBusy=false;persist();if(route().page==='chat'){render();latestChat();}if(result.type==='live'&&result.searchSource==='live')fitPerhapsAutoAI(result);
};
function fitDemo(){if(chatBusy)return;fitChatDraft='';state.messages.push({role:'user',text:'用示例数据看看公司分组和匹配评分',fitId:crypto.randomUUID()});const f=fitNormalizeFilters(discoveryDefaults),rows=fitSnapshotRows(f);const message={role:'assistant',type:'live',fitId:crypto.randomUUID(),ids:rows.map(j=>j.id),filters:f,searchSource:'snapshot',notice:'这是内置岗位快照，用来演示公司分组与评分，不代表实时在招。'};state.discovery=f;state.messages.push(message);persist();go('chat');latestChat();}
const fitBaseShell=shell;
shell=function(content,page){const themes=[['paper','原野浅色'],['dark','墨黑深色'],['blush','柔粉浅色']];const switcher=`<div class="theme-switch" role="group" aria-label="界面配色">${themes.map(([id,name])=>`<button data-theme-choice="${id}" class="theme-choice theme-${id}" aria-label="${name}" title="${name}" aria-pressed="${state.theme===id}"><i></i></button>`).join('')}</div>`;return fitBaseShell(content,page).replace('<div class="brand-name">Mr.Offer</div>','<div class="brand-name">Mr.Offer</div><div class="brand-sub">CAREER COPILOT</div>').replace('<div class="row"><div class="avatar"','<div class="row">'+switcher+'<div class="avatar"');};
const fitBaseRender=render;
render=function(){fitBaseRender();document.documentElement.dataset.theme=state.theme;};
latestChat=function(){requestAnimationFrame(()=>{const messages=$('#messages');if(!messages)return;if(!state.messages.length){window.scrollTo({top:0,behavior:'auto'});return;}const target=messages.lastElementChild;if(!target)return;const top=target.getBoundingClientRect().top+window.scrollY-84;window.scrollTo({top:Math.max(0,top),behavior:'auto'});});};
document.documentElement.dataset.theme=state.theme;
document.addEventListener('click',e=>{
 const theme=e.target.closest('[data-theme-choice]');if(theme){state.theme=theme.dataset.themeChoice;persist();render();return;}
 const el=e.target.closest('[data-fit]');if(!el)return;const action=el.dataset.fit,mid=el.dataset.mid;
 if(action==='company'){state.exploreSelections[mid]=el.dataset.company;persist();fitUpdateExplorer(mid);return;}
 if(action==='sort'){state.exploreSort=el.dataset.value;persist();document.querySelectorAll('[data-explorer]').forEach(node=>{const m=fitFindMessage(node.dataset.explorer);if(m)node.outerHTML=fitExplorer(m);});return;}
 if(action==='demo'){fitDemo();return;}
 if(action==='explain'){fitExplain(el.dataset.dimension||'');return;}
 if(action==='ai'){const m=fitFindMessage(mid);if(m)fitRunAI(m.ids,mid);return;}
 if(action==='ai-detail'){fitRunAI([el.dataset.id],null,true);return;}
 if(action==='new-chat')fitChatDraft='';
});
document.addEventListener('input',e=>{if(e.target.id==='chat-input')fitChatDraft=e.target.value;});
const fitBaseDiscoveryForm=discoveryForm;
discoveryForm=function(){return fitBaseDiscoveryForm().replace('<div class="row between discovery-bottom">','<p class="filter-logic-note">同一条件内为“或”，不同条件之间为“且”。筛选后再按简历匹配度排序，不会自动放宽条件。</p><div class="row between discovery-bottom">');};
render();
