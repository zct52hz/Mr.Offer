'use strict';
// Default-resume selection and visible scoring provenance, without changing the base layout.
function defaultResumeName(){return state.defaultResume?.name||'演示默认简历';}
const defaultBaseArchives=archives;
archives=function(){
 let html=defaultBaseArchives();
 const banner=`<section class="default-resume-banner"><div><small>默认评分简历</small><strong>${esc(defaultResumeName())}</strong><p>所有岗位规则初评和 DeepSeek AI 评分都固定使用这份简历快照，不随当前编辑稿切换。</p></div><span>更换后重新计算</span></section>`;
 html=html.replace('<div class="archives-grid">',banner+'<h3 style="margin:24px 0 16px">简历管理</h3><div class="archives-grid">');
 if(!state.draftHidden){const active=state.defaultResume?.sourceId==='draft';html=html.replace('<div class="row"><button class="btn soft small" data-action="edit-draft">编辑</button>',`<div class="row"><button class="btn small ${active?'soft':''}" data-action="set-default-draft" ${active?'disabled':''}>${active?'默认评分中':'设为默认'}</button><button class="btn soft small" data-action="edit-draft">编辑</button>`);}
 for(const version of state.versions){
  const active=state.defaultResume?.sourceId===version.id,target=`<div class="row"><button class="btn small" data-action="load-version" data-version="${esc(version.id)}">编辑</button>`;
  html=html.replace(target,`<div class="row"><button class="btn small ${active?'soft':''}" data-action="set-default-resume" data-version="${esc(version.id)}" ${active?'disabled':''}>${active?'默认评分中':'设为默认'}</button><button class="btn small" data-action="load-version" data-version="${esc(version.id)}">编辑</button>`);
 }
 return html;
};
const defaultBaseScorePanel=fitScorePanel;
fitScorePanel=function(j){return defaultBaseScorePanel(j).replace('<div class="fit-score-lockup',`<div class="fit-default-resume"><span>评分简历：${esc(defaultResumeName())}</span><a href="#archives">更换</a></div><div class="fit-score-lockup`);};
render();
