'use strict';
let editorHash='',baseline,previousPage='',pendingExit;
const draftSnapshot=()=>structuredClone({resume:state.resume,layout:state.layout,activeVersion,hidden:state.draftHidden,job:state.draftJob});
function rememberDraft(){
 baseline=draftSnapshot();
 try{sessionStorage.setItem('editorBaseline',JSON.stringify({hash:editorHash,baseline}))}catch{}
}
function enterEditor(first=false){
 const from=previousPage;
 previousPage=location.hash;
 if(route().page!=='resume')return;
 editorHash=location.hash;
 if(first)try{
  const saved=JSON.parse(sessionStorage.getItem('editorBaseline'));
  if(saved?.hash===editorHash){baseline=saved.baseline;return}
 }catch{}
 rememberDraft();
 const id=route().id,j=jobs().find(x=>x.id===id);
 if(j&&!from.startsWith('#archives')&&(!first||state.draftJob!==id)){
  const title=j.company+' · '+j.title;
  const current=state.versions.find(v=>v.id===activeVersion);
  if(current?.jobId!==id||current?.name!==title)activeVersion=null;
  state.resume=structuredClone(state.resume);
  cvData().title=title;
  state.draftHidden=false;
 }
 state.draftJob=id;persist();render();
}
function askExit(target,replace=false){
 pendingExit={target,replace};
 const modal=$('#modal');if(modal.open)modal.close();
 openModal('退出前保存草稿吗？','<label>简历名称<input id="exit-name" style="width:100%;margin-top:10px;padding:12px;border:1px solid #ddd4ef;border-radius:10px" value="'+esc(cvData().title)+'"></label>',
 '<button class="btn" data-action="close-modal">继续编辑</button><button class="btn" id="discard-exit">不保存</button><button class="btn primary" id="save-exit">保存草稿</button>');
 $('#save-exit').onclick=()=>finishExit(true);
 $('#discard-exit').onclick=()=>finishExit(false);
}
function finishExit(save){
 if(save){
  const title=$('#exit-name').value.trim();
  if(!title){$('#exit-name').focus();return}
  cvData().title=title;
  if(!cvSave())return;
 }else{
  const b=structuredClone(baseline);
  state.resume=b.resume;state.layout=b.layout;activeVersion=b.activeVersion;
  state.draftHidden=b.hidden;state.draftJob=b.job;
  if(!persist())return;
 }
 $('#modal').close();editorHash='';sessionStorage.removeItem('editorBaseline');
 const {target,replace}=pendingExit;
 if(replace){history.replaceState(history.state,'',target);window.dispatchEvent(new HashChangeEvent('hashchange'))}
 else location.hash=target;
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(!editorHash||!a||a.hash===editorHash||e.ctrlKey||e.metaKey||e.shiftKey)return;
 e.preventDefault();e.stopImmediatePropagation();askExit(a.hash||'#chat');
},true);
window.addEventListener('hashchange',e=>{
 if(editorHash&&location.hash!==editorHash){
  e.stopImmediatePropagation();
  const target=location.hash||'#chat';
  history.replaceState(history.state,'',editorHash);
  render();
  askExit(target,true);return;
 }
 enterEditor();
},true);
enterEditor(true);

