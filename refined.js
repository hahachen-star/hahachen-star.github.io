'use strict';
let toolFilter='all',selectedTool='',infoMode=null,navigating=false;
const EMAIL='Sibei.Chen24@student.xjtlu.edu.cn';
const SHORT_NAMES={vlm:L('VLM · disentanglement','VLM · 表征解耦'),surf:L('Referring segmentation','指代图像分割'),oral:L('Oral microbiome','口腔微生物组'),whale:L('Marine bioacoustics','海洋声纹检测'),ailegacy:L('AILEGACY · memory','AILEGACY · 数字记忆'),aimatch:L('AIMATCH · public service','AIMATCH · 公共服务'),afct:L('Microdrama co-creation','微短剧人机协作'),power:L('PowerDeltaOpt · energy','PowerDeltaOpt · 能源'),ipo:L('IPO learning agent','IPO 学习智能体'),between:L('Between Us','Between Us'),dunhuang:L('Dunhuang storytelling','敦煌数字叙事'),ar:L('AR poetry','AR 诗词交互'),rural:L('Education & rural studies','研学与乡村振兴')};
const CHAPTERS={home:L('Research & practice','研究与实践'),'research-prologue':L('Attention is all you need.','Attention is all you need.'),research:L('Research in context','研究脉络'),work:L('Selected projects','项目集'),journey:L('Experience','实践经历'),recognition:L('Honours & milestones','荣誉与里程碑'),why:L('Research, craft & collaboration','研究、实践与协作'),contact:L('Let’s connect','联系与交流')};
const CHAPTER_NUMBERS={home:'00','research-prologue':'01',research:'01',work:'02',journey:'03',recognition:'04',why:'05',contact:'07'};
const researchLookup=id=>RESEARCH_RECORDS.find(x=>x.id===id)||(id==='rural'?{id:'rural',name:L('Educational study tours & rural revitalisation','教育研学与乡村振兴'),status:'2024–2025',text:L('Reviewed 122 publications and developed an educational impact model; received university-level excellence recognition.','分析 122 份文献并构建研学影响模型，获校级优秀认可。')}:null);
const recordName=id=>SHORT_NAMES[id]||researchLookup(id)?.name||byId(id)?.name||id;
function renderAtlas(){
 const n=new Set(ATLAS_GROUPS.flatMap(g=>g.items)).size;
 $('.atlas-total').textContent=n+' '+tx('CONNECTED THREADS','条相连的脉络');
 $('#atlas-groups').innerHTML=ATLAS_GROUPS.map(g=>'<section class="atlas-domain domain-'+g.id+'" style="--domain:'+g.color+'"><h3>'+esc(tr(g.name))+'</h3>'+g.items.map((id,i)=>'<button style="--twinkle:'+((i+g.items.length)*.61)+'s" data-atlas-record="'+id+'" aria-label="'+esc(tx('Explore: ','展开：')+tr(recordName(id)))+'">'+esc(tr(recordName(id)))+'</button>').join('')+'</section>').join('');
 $$('[data-atlas-record]').forEach(b=>b.addEventListener('click',()=>openRecord(b.dataset.atlasRecord)));
 $('#research-directory-count').textContent=RESEARCH_RECORDS.length+' '+tx('research threads','条研究脉络');
 $('#research-directory').innerHTML=RESEARCH_RECORDS.map(r=>'<button data-directory-record="'+r.id+'">'+esc(tr(recordName(r.id)))+' <span aria-hidden="true">↗</span></button>').join('');
 $$('[data-directory-record]').forEach(b=>b.addEventListener('click',()=>openRecord(b.dataset.directoryRecord)));
}
function renderStats(){
 const published=PAPERS.filter(x=>x.kind==='published').length,submitted=PAPERS.filter(x=>x.kind==='submitted').length,awards=RECOGNITION.competitions.filter(x=>x.award).length;
 const stats=[
  {key:'academic',number:'Top 5<em>%</em>',label:L('Academic foundation','学业积累'),sub:L('2 Academic Excellence Scholarships · 2025–26 / 2026–27','2 次卓越奖学金 · 2025–26 / 2026–27')},
  {key:'projects',number:'<b data-count="'+PROJECTS.length+'">'+PROJECTS.length+'</b>',label:L('Selected projects','项目'),sub:L('Prototypes, systems & creative work','原型、系统与创意实践')},
  {key:'research',number:'<b data-count="'+RESEARCH_RECORDS.length+'">'+RESEARCH_RECORDS.length+'</b>',label:L('Research threads','研究脉络'),sub:L('Ongoing work & research participation','进行中的研究与研究参与')},
  {key:'papers',number:published+'<i>+</i>'+submitted,label:L('Published + submitted','已发表 + 在投'),sub:L('1 IHSI paper · 1 manuscript submitted','1 篇 IHSI 论文 · 1 篇投稿论文')},
  {key:'awards',number:RECOGNITION.competitions.length+'<i>/</i>'+awards,label:L('Competitions / awarded events','竞赛经历 / 获奖赛事'),sub:L('All 8 entries · 5 confirmed awards','8 项完整经历 · 5 项明确获奖')}
 ];
 $('#milestone-grid').innerHTML=stats.map(s=>'<button data-stat="'+s.key+'" aria-label="'+esc(tr(s.label))+': '+esc(s.number.replace(/<[^>]+>/g,''))+'"><strong>'+s.number+'</strong><span>'+esc(tr(s.label))+'</span><small>'+esc(tr(s.sub))+'</small><span class="metric-arrow" aria-hidden="true">↗</span></button>').join('');
 $$('[data-stat]').forEach(b=>b.addEventListener('click',()=>openStats(b.dataset.stat)));
}
function showInfo(mode,html){
 infoMode=mode;activeProject=null;lastFocused=document.activeElement;
 $('#dialog-content').innerHTML='<div class="dialog-content info-dialog">'+html+'</div>';
 if(!dialog.open)dialog.showModal();document.body.classList.add('dialog-open');$('#dialog-close').focus();dialog.scrollTop=0;
}
function listRows(rows){return '<ul class="stats-list">'+rows.map(r=>'<li>'+esc(tr(r.name))+(r.text?'<small>'+esc(tr(r.text))+'</small>':'')+'</li>').join('')+'</ul>'}
function openStats(key){
 let title='',body='',definition='';
 if(key==='academic'){title=tx('Academic foundation','学业积累');body=listRows([{name:L('Top 5% of the programme','专业前 5%'),text:L('Data Science and Big Data Technology · XJTLU','西交利物浦大学 · 数据科学与大数据技术')},{name:L('Academic Excellence Scholarship','卓越奖学金'),text:'2025–2026; 2026–2027'}]);definition=tx('Programme ranking and scholarships describe the same academic foundation, so they share one headline metric.','专业排名与奖学金共同呈现学业积累，合并放在同一项中。')}
 if(key==='projects'){title=tx('10 selected projects','10 个项目');body=listRows(PROJECTS.map(p=>({name:p.name,text:p.subtitle})));definition=tx('Counts the distinct projects in this portfolio. Research projects can also appear in the research index.','按本页项目集中不同的项目计数；其中的研究型项目也会出现在研究索引。')}
 if(key==='research'){title=tx('4 research threads','4 条研究脉络');body=listRows(RESEARCH_RECORDS.map(r=>({name:r.name,text:r.status})));definition=tx('Four research threads: VLMs, oral microbiome, referring segmentation and right-whale detection. Other work remains in projects and experience.','研究脉络包括 VLM、口腔微生物组、指代图像分割和露脊鲸检测，共 4 项；其余经历保留在项目与实践板块。')}
 if(key==='papers'){title=tx('Publication record','论文记录');body='<div class="stat-papers"><div><strong>1</strong><small>'+tx('PUBLISHED','已发表')+'</small></div><div><strong>1</strong><small>'+tx('SUBMITTED','在投')+'</small></div></div>'+listRows(PAPERS.filter(p=>['published','submitted'].includes(p.kind)).map(p=>({name:p.title,text:p.meta})));definition=tx('The IHSI 2026 paper is published. The Nature Communications manuscript is submitted; it is not counted as accepted or published. Posters and project presentations are not counted as publications.','IHSI 2026 论文已发表；Nature Communications 稿件为投稿状态，不计作录用或已发表。海报和项目演示不计入论文发表数。')}
 if(key==='awards'){const a=RECOGNITION.competitions;title=tx('8 competitions · 5 awarded events','8 项竞赛 · 5 项获奖赛事');body=listRows(a);definition=tx('Counts awarded events once each. Preliminary-round and final results in the same event are not double-counted. Finalist-only and participation results are excluded.','按获奖赛事计数。同一赛事的初赛、决赛成绩不重复计算；仅晋级和参与的项目不计入获奖数。')}
 showInfo({type:'stats',key},'<p class="eyebrow">PROFILE / COUNTS & CONTEXT</p><h2 id="dialog-title">'+esc(title)+'</h2><p class="stats-definition">'+esc(definition)+'</p>'+body);
}
function openRecord(id){
 if(byId(id)){openProject(id);return}
 const r=researchLookup(id);if(!r)return;
 const continuation=id==='vlm'?'<p class="research-disclosure">'+tx('This research is ongoing. Further details will be shared when they are ready for public release.','研究仍在进行中，更多内容将在具备公开条件后更新。')+'</p>':id==='oral'?'<p class="research-disclosure">'+tx('The manuscript has been submitted. Further details will be shared when they are ready for public release.','论文已投稿，更多内容将在具备公开条件后更新。')+'</p>':'<p class="research-disclosure">'+tx('Detailed materials for this project are not yet public. This page will be updated when they are available to share.','该项目的详细材料暂未公开，后续将在具备公开条件后补充更新。')+'</p>';
 showInfo({type:'research',id},'<p class="eyebrow">RESEARCH ATLAS</p><h2 id="dialog-title">'+esc(tr(r.name))+'</h2><div class="tags"><span>'+esc(tr(r.status))+'</span></div><p>'+esc(tr(r.text))+'</p>'+continuation);
}
function openContact(){
 showInfo({type:'contact'},'<p class="eyebrow">LET’S CONNECT</p><h2 id="dialog-title">'+tx('A conversation starts here.','从这里开始交流。')+'</h2><p>'+tx('Research questions, project collaborations and shared interests are welcome.','欢迎交流研究问题、项目合作与共同感兴趣的方向。')+'</p><strong class="contact-modal-email">'+EMAIL+'</strong><div class="contact-actions"><button data-copy-email>'+tx('Copy email','复制邮箱')+'</button><a href="https://outlook.office.com/mail/deeplink/compose?to='+encodeURIComponent(EMAIL)+'" target="_blank" rel="noopener noreferrer">'+tx('Contact via Outlook ↗','通过 Outlook 联系 ↗')+'</a><a href="https://github.com/haha-Chen-star" target="_blank" rel="noopener noreferrer">GitHub ↗</a></div><p id="modal-copy-status" aria-live="polite"></p>');
}
async function copyEmail(){
 let success=false;
 try{await navigator.clipboard.writeText(EMAIL);success=true}catch{
  const text=document.createElement('textarea');text.value=EMAIL;text.setAttribute('readonly','');text.style.position='fixed';text.style.left='-9999px';document.body.append(text);text.select();try{success=document.execCommand('copy')}catch{}text.remove();
 }
 const msg=success?tx('Email copied.','邮箱已复制。'):tx('Select and copy the email address shown above.','请选中上方邮箱地址复制。');
 ['#copy-status','#modal-copy-status'].forEach(s=>{const el=$(s);if(el)el.textContent=msg});
}
$('#copy-email').addEventListener('click',copyEmail);
function renderToolkit(){
 const rows=TOOLKIT.filter(t=>toolFilter==='all'||t[2]===toolFilter);
 $('#tool-grid').innerHTML=rows.map(t=>'<button class="tool-tile" data-tool="'+t[0]+'" aria-pressed="'+(selectedTool===t[0])+'"><span class="tool-icon" aria-hidden="true" style="--brand:'+t[3]+';--icon:url(assets/icons/'+t[0]+'.svg)"></span><strong>'+esc(t[1])+'</strong><small>'+esc(tr(t[4]))+'</small></button>').join('');
 $$('[data-tool]').forEach(b=>b.addEventListener('click',()=>{selectedTool=b.dataset.tool;const t=TOOLKIT.find(t=>t[0]===selectedTool);$$('[data-tool]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('#tool-detail').textContent=t[1]+' — '+tr(t[4])}));
 $('#tool-detail').textContent=selectedTool?(()=>{const t=TOOLKIT.find(t=>t[0]===selectedTool);return t[1]+' — '+tr(t[4])})():tx('Explore the toolkit by selecting a category or an icon.','选择分类或图标，了解工具在项目中的用途。');
}
$$('[data-tools]').forEach(b=>b.addEventListener('click',()=>{toolFilter=b.dataset.tools;selectedTool='';$$('[data-tools]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderToolkit()}));
function renderPosterWall(){
 const imgs=['power-poster.webp','surf-poster.webp','ailegacy-poster.webp','dunhuang-video-poster.webp','between-us.webp','aimatch-poster.webp','afct-poster.webp','dunhuang-poster.webp','whale-poster.webp','power-dashboard.webp','ailegacy-poster.webp','surf-poster.webp'];
 $('#poster-wall').innerHTML=imgs.map((src,i)=>'<div style="--offset:'+(i%2?80:0)+'px"><img src="assets/'+src+'" alt="" loading="lazy"></div>').join('');
}
let previewObserver;
function hydratePreviews(){
 if(previewObserver)previewObserver.disconnect();
 const previews=$$('video[data-preview-video]');
 if(!('IntersectionObserver'in window)||motion.matches)return;
 previewObserver=new IntersectionObserver(entries=>entries.forEach(e=>{const v=e.target;if(e.isIntersecting&&!document.hidden){if(!v.src)v.src=v.dataset.previewVideo;v.play().catch(()=>{})}else v.pause()}),{threshold:.18});
 previews.forEach(v=>previewObserver.observe(v));
}
const originalRenderProjects=renderProjects;
renderProjects=function(){originalRenderProjects();hydratePreviews()};
const originalProjectDialog=projectDialog;
projectDialog=function(id){
 originalProjectDialog(id);const p=byId(id);if(!p)return;
 if(p.video){
  const figure=document.createElement('figure');figure.className='dialog-video';figure.innerHTML='<video controls playsinline preload="metadata" poster="'+p.videoPoster+'"><source src="'+p.video+'" type="video/mp4"></video><figcaption>'+tx('14-second silent excerpt from the supplied film. Open “Watch the complete film” below for the full video.','所提供影片的 14 秒静音片段。完整影片请通过下方“观看完整影片”访问。')+'</figcaption>';
  $('.dialog-content',dialog).insertBefore(figure,$('.dialog-facts',dialog));
 }
 hydratePreviews();
};
const originalOpenProject=openProject;
openProject=function(id){infoMode=null;originalOpenProject(id)};
function refreshRefined(){renderAtlas();renderStats();renderToolkit();hydratePreviews();if(infoMode&&dialog.open){const m=infoMode;if(m.type==='contact')openContact();else if(m.type==='stats')openStats(m.key);else if(m.type==='research')openRecord(m.id)}}
const originalLanguageRender=languageRender;
languageRender=function(){originalLanguageRender();refreshRefined()};
function goToChapter(id){
 const target=document.getElementById(id);if(!target||navigating)return;
 const move=()=>{if(dialog.open)dialog.close();menu(false);target.scrollIntoView({behavior:'instant',block:'start'});history.pushState(null,'','#'+id);const h=target.querySelector('h1,h2');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}updatePet();scheduleChapterFrame()};
 if(motion.matches||!CHAPTERS[id]){move();return}
 navigating=true;const layer=$('.chapter-transition');$('#transition-index').textContent=(CHAPTER_NUMBERS[id]||'')+' / SIBEI.CHEN';$('#transition-title').textContent=tr(CHAPTERS[id]);layer.classList.remove('exit');layer.classList.add('enter');
 setTimeout(()=>{move();layer.classList.add('exit');setTimeout(()=>{layer.style.transition='none';layer.classList.remove('enter','exit');layer.style.transition='';navigating=false},510)},390);
}
document.addEventListener('click',e=>{
 const contact=e.target.closest('[data-contact-open]');if(contact){e.preventDefault();openContact();return}
 const copy=e.target.closest('[data-copy-email]');if(copy){e.preventDefault();copyEmail();return}
 const a=e.target.closest('a[href^="#"]');if(!a||a.classList.contains('skip'))return;
 const id=a.getAttribute('href').slice(1);if(CHAPTERS[id]){e.preventDefault();goToChapter(id==='research'&&a.closest('#nav,.chapter-rail')?'research-prologue':id)}
});
// A pinned editorial interlude: scroll advances the poster wall while the chapter title holds.
let chapterFrame=false;
function updateChapterFrame(){
 chapterFrame=false;const vh=document.documentElement.clientHeight;const top=document.documentElement.scrollTop||document.body.scrollTop;const total=document.documentElement.scrollHeight-document.documentElement.clientHeight;document.documentElement.style.setProperty('--reading-progress',Math.max(0,Math.min(top/(total||1),1)));
 const researchBridge=$('.research-interlude');if(researchBridge){const r=researchBridge.getBoundingClientRect();researchBridge.style.setProperty('--arrival',Math.max(0,Math.min(1,(vh-r.top)/(vh+r.height))).toFixed(3))}const bridge=$('.chapter-bridge'),rect=bridge.getBoundingClientRect();const progress=Math.max(0,Math.min((vh*.6-rect.top)/(rect.height-vh*.4),1));bridge.style.setProperty('--bridge-progress',progress.toFixed(4));
 let current='home';const marker=vh*.4;Object.keys(CHAPTERS).forEach(id=>{const r=document.getElementById(id).getBoundingClientRect();if(r.top<=marker)current=id});$$('.chapter-rail a').forEach(a=>{const on=a.hash==='#'+current;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
function scheduleChapterFrame(){if(!chapterFrame){chapterFrame=true;requestAnimationFrame(updateChapterFrame)}}
addEventListener('scroll',scheduleChapterFrame,{passive:true});addEventListener('resize',scheduleChapterFrame,{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)$$('video').forEach(v=>v.pause());else hydratePreviews()});
motion.addEventListener('change',()=>{if(motion.matches)$$('video[data-preview-video]').forEach(v=>v.pause());else hydratePreviews()});
renderPosterWall();renderProjects();refreshRefined();scheduleChapterFrame();
