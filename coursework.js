'use strict';
// Coursework UI validation only. A static page cannot provide server-side access control.
const COURSE_STUDENT_ID='2471526';
let courseUnlocked=false,honoursUnlocked=false,pendingCourseTarget=null,accessFocus=null;
let topologyMode='network',selectedNetworkNode='',networkTimer;
const journeySection=$('#journey'),journeyMarkup=journeySection.innerHTML;
const honoursSection=$('#recognition'),honoursMarkup=honoursSection.innerHTML;
const originalCourseRecognition=renderRecognition;
renderRecognition=function(){if(honoursUnlocked)originalCourseRecognition()};
const courseAccess=document.createElement('dialog');courseAccess.id='course-access';courseAccess.setAttribute('aria-labelledby','access-title');document.body.append(courseAccess);
const originalCourseExperience=renderExperience;
renderExperience=function(){if(courseUnlocked)originalCourseExperience()};
function lockedJourney(){
 if(courseUnlocked)return;
 journeySection.innerHTML='<div class="course-locked"><img src="assets/companion-thinking.webp" alt=""><div><p class="eyebrow">03 / EXPERIENCE · ACCESS CHECK</p><h2>'+tx('A little more context.','进一步了解我的经历。')+'</h2><p>'+tx('I can guide you through this section. Enter my student ID to view my experience; projects and research remain open to explore.','让我带你继续了解。输入我的学号后即可查看经历；项目与研究区仍可直接浏览。')+'</p><button class="button" data-course-unlock="journey">'+tx('Enter student ID →','输入学号 →')+'</button><div class="course-public-links"><a href="#work">'+tx('Explore projects ↗','浏览项目 ↗')+'</a><a href="#research">'+tx('Explore research ↗','浏览研究 ↗')+'</a></div></div></div>';
}
function lockedHonours(){
 if(honoursUnlocked)return;
 honoursSection.innerHTML='<div class="wrap"><div class="course-locked"><img src="assets/companion-thinking.webp" alt=""><div><p class="eyebrow">04 / HONOURS · ACCESS CHECK</p><h2>'+tx('Honours & milestones.','荣誉与里程碑。')+'</h2><p>'+tx('Enter my student ID to explore honours, competitions and leadership. I’ll guide you through the access check.','输入我的学号后，即可查看荣誉、竞赛与组织经历。我会带你完成验证。')+'</p><button class="button" data-course-unlock="recognition">'+tx('Enter student ID →','输入学号 →')+'</button><div class="course-public-links"><a href="#work">'+tx('Explore projects ↗','浏览项目 ↗')+'</a><a href="#research">'+tx('Explore research ↗','浏览研究 ↗')+'</a></div></div></div></div>';
}
honoursSection.addEventListener('click',e=>{const b=e.target.closest('[data-recognition]');if(!b||!honoursUnlocked)return;recognition=b.dataset.recognition;$$('[data-recognition]',honoursSection).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));originalCourseRecognition()});
function accessDialogContent(){
 const cv=pendingCourseTarget==='cv',honours=pendingCourseTarget==='recognition';
 courseAccess.innerHTML='<button class="access-close" data-access-close aria-label="'+tx('Close access check','关闭验证')+'">×</button><div class="access-guide"><img src="assets/companion-happy.webp" alt=""><div><p class="eyebrow">CSI205TC / CW1 / Q2</p><h2 id="access-title">'+tx('Let me guide you.','让我带你继续。')+'</h2><p>'+tx('Enter my student ID to '+(cv?'open my CV in a new tab.':honours?'explore my honours and milestones.':'explore my experience.'),'输入我的学号，即可'+(cv?'在新标签页查看 CV。':honours?'查看我的荣誉与里程碑。':'查看我的经历。'))+'</p></div></div><form id="course-access-form"><label for="course-student-id">'+tx('Sibei’s student ID','思蓓的学号')+'</label><div class="access-input-row"><input id="course-student-id" name="studentId" type="password" inputmode="numeric" autocomplete="off" maxlength="7" required aria-describedby="access-error" placeholder="'+tx('Enter 7 digits','输入 7 位学号')+'"><button type="submit">'+tx('Continue →','继续 →')+'</button></div><p id="access-error" role="status" aria-live="polite"></p></form><div class="access-alternatives"><span>'+tx('Or keep exploring the open sections','也可以继续浏览公开内容')+'</span><a href="#work" data-access-public="work">'+tx('Projects ↗','项目 ↗')+'</a><a href="#research" data-access-public="research">'+tx('Research ↗','研究 ↗')+'</a><a href="#why" data-access-public="why">'+tx('About me ↗','关于我 ↗')+'</a></div>';
}
function openCourseAccess(target){
 pendingCourseTarget=target;accessFocus=document.activeElement;dismissLanguageGuide();
 if(dialog.open)dialog.close();accessDialogContent();courseAccess.showModal();document.body.classList.add('dialog-open');updatePet();$('#course-student-id').focus();
}
function closeCourseAccess(){courseAccess.close();document.body.classList.remove('dialog-open');accessFocus?.focus();updatePet()}
function goAfterAccess(target){
 if(target==='cv')window.open(new URL('assets/Sibei_Chen_CV.pdf',location.href).href,'_blank','noopener,noreferrer');
 else goToChapter(target==='recognition'?'recognition':'journey');
}
courseAccess.addEventListener('submit',e=>{
 if(e.target.id!=='course-access-form')return;e.preventDefault();
 const field=$('#course-student-id');
 if(field.value.trim()!==COURSE_STUDENT_ID){$('#access-error').textContent=tx('That student ID does not match. Please try again, or explore an open section below.','学号不匹配，请重新输入，或通过下方入口浏览公开内容。');field.setAttribute('aria-invalid','true');field.focus();field.select();return}
 const target=pendingCourseTarget;
 if(target==='journey'){courseUnlocked=true;journeySection.innerHTML=journeyMarkup;originalCourseExperience()}
 if(target==='recognition'){honoursUnlocked=true;honoursSection.innerHTML=honoursMarkup;originalCourseRecognition()}
 closeCourseAccess();languageRender();reveal();goAfterAccess(target);
});
courseAccess.addEventListener('click',e=>{
 if(e.target.closest('[data-access-close]')){closeCourseAccess();return}
 const a=e.target.closest('[data-access-public]');if(a){e.preventDefault();e.stopPropagation();const id=a.dataset.accessPublic;closeCourseAccess();goToChapter(id)}
});
courseAccess.addEventListener('cancel',()=>{document.body.classList.remove('dialog-open');updatePet()});
// Capture links before the shared page's chapter navigation to avoid bypasses via header/rail/CV links.
document.addEventListener('click',e=>{
 const a=e.target.closest('a');const unlock=e.target.closest('[data-course-unlock]');
 let target=unlock?unlock.dataset.courseUnlock:a?.getAttribute('href')?.endsWith('Sibei_Chen_CV.pdf')?'cv':a?.getAttribute('href')==='#journey'?'journey':a?.getAttribute('href')==='#recognition'?'recognition':null;
 if(!target)return;
 if(target==='cv'||(target==='journey'&&!courseUnlocked)||(target==='recognition'&&!honoursUnlocked)){e.preventDefault();e.stopImmediatePropagation();openCourseAccess(target)}
},true);
const beforeCoursePet=updatePet;
updatePet=function(){beforeCoursePet();if(courseAccess.open){pet.classList.remove('open');pet.inert=true;pet.setAttribute('aria-hidden','true')}};
// Draw the same 13 navigation nodes as a hub-and-branch topology. The animated markers are visual metaphors.
function drawKnowledgeNetwork(){
 const atlas=$('.research-atlas'),svg=$('.atlas-connections'),r=atlas.getBoundingClientRect();if(!r.width)return;
 const core=$('.atlas-core').getBoundingClientRect();const center={x:core.left-r.left+core.width/2,y:core.top-r.top+core.height/2};
 svg.setAttribute('viewBox','0 0 '+r.width+' '+r.height);svg.innerHTML='';const hubs=[];
 const ns='http://www.w3.org/2000/svg';
 $$('.atlas-domain').forEach((g,gi)=>{
  const gr=g.getBoundingClientRect(),left=gr.left-r.left<r.width/2;
  const hub={x:left?r.width*.46:r.width*.54,y:gr.top-r.top+gr.height/2};hubs.push(hub);
  const path=document.createElementNS(ns,'path');const d=`M${center.x},${center.y} L${hub.x},${center.y} L${hub.x},${hub.y}`;
  path.setAttribute('d',d);path.setAttribute('class','network-trunk'+(selectedNetworkNode&&g.querySelector('[data-atlas-record="'+selectedNetworkNode+'"]')?' route-selected':''));svg.append(path);
  const hubCircle=document.createElementNS(ns,'circle');hubCircle.setAttribute('cx',hub.x);hubCircle.setAttribute('cy',hub.y);hubCircle.setAttribute('r','4');hubCircle.setAttribute('class','network-hub');svg.append(hubCircle);
  $$('button',g).forEach((b,i)=>{
   const br=b.getBoundingClientRect(),end={x:br.left-r.left+7,y:br.top-r.top+br.height/2};
   const d=`M${hub.x},${hub.y} L${hub.x},${end.y} L${end.x},${end.y}`;
   const edge=document.createElementNS(ns,'path');edge.setAttribute('d',d);edge.setAttribute('class','network-link'+(b.dataset.atlasRecord===selectedNetworkNode?' route-selected':''));svg.append(edge);
   if(!motion.matches&&i===0){const packet=document.createElementNS(ns,'circle');packet.setAttribute('r','2');packet.setAttribute('class','network-packet');const anim=document.createElementNS(ns,'animateMotion');anim.setAttribute('dur',(5+gi)+ 's');anim.setAttribute('path',d);anim.setAttribute('repeatCount','indefinite');packet.append(anim);svg.append(packet)}
  });
 });
 if(topologyMode==='distributed'){
  [[0,1],[1,3],[3,2],[2,0],[0,3]].forEach(([a,b])=>{const edge=document.createElementNS(ns,'path');edge.setAttribute('d',`M${hubs[a].x},${hubs[a].y} Q${center.x},${center.y} ${hubs[b].x},${hubs[b].y}`);edge.setAttribute('class','collaboration-edge');svg.append(edge)});
 }
 const heading=$('.atlas-core strong');heading.textContent=topologyMode==='network'?tx('Directory','目录入口'):tx('Synthesis','成果汇聚');
 $('.atlas-core small').textContent=topologyMode==='network'?'DISCOVER → LOCATE → EXPLORE':'DECOMPOSE → CONNECT → COMBINE';
 document.querySelector('.research-atlas').dataset.mode=topologyMode;

}
const beforeCourseRender=languageRender;
languageRender=function(){beforeCourseRender();lockedJourney();lockedHonours();if(courseAccess.open)accessDialogContent();renderNetworkControls();requestAnimationFrame(drawKnowledgeNetwork)};
const beforeCourseAtlas=renderAtlas;
renderAtlas=function(){beforeCourseAtlas();requestAnimationFrame(drawKnowledgeNetwork)};
addEventListener('resize',()=>requestAnimationFrame(drawKnowledgeNetwork),{passive:true});motion.addEventListener('change',drawKnowledgeNetwork);
lockedJourney();lockedHonours();requestAnimationFrame(drawKnowledgeNetwork);
courseAccess.addEventListener('close',()=>{document.body.classList.remove('dialog-open');updatePet()});

function renderNetworkControls(){
 const controls=$('#topology-controls');controls.innerHTML='<button data-network-mode="network" aria-pressed="'+(topologyMode==='network')+'">'+tx('Network · hierarchy','网络 · 分层寻址')+'</button><button data-network-mode="distributed" aria-pressed="'+(topologyMode==='distributed')+'">'+tx('Distributed · collaboration','分布式 · 协作汇聚')+'</button>';
 controls.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{topologyMode=b.dataset.networkMode;selectedNetworkNode='';renderNetworkControls();drawKnowledgeNetwork()}));
 const caption=$('#network-route');caption.textContent=topologyMode==='network'?tx('Select a node: directory → topic → project.','点击节点：目录入口 → 主题域 → 项目详情。'):tx('Independent themes · Connected methods · Combined insights','独立探索 · 跨域连接 · 成果汇聚');
}
// Trace the selected branch before showing its content; this makes the navigation path observable.
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-atlas-record]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();clearTimeout(networkTimer);selectedNetworkNode=b.dataset.atlasRecord;drawKnowledgeNetwork();
 $('#network-route').textContent=tx('Directory → ','目录入口 → ')+b.closest('.atlas-domain').querySelector('h3').textContent+' → '+b.textContent;
 networkTimer=setTimeout(()=>openRecord(selectedNetworkNode),motion.matches?0:450);
},true);
renderNetworkControls();drawKnowledgeNetwork();
