'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const safeRead=(k,d)=>{try{return localStorage.getItem(k)||d}catch{return d}};
const safeSave=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
let language='en',filter='all',recognition='honours',activeProject=null,lastFocused=null;
const tr=v=>typeof v==='object'?v[language]:v;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tx=(en,zh)=>language==='en'?en:zh;
function cover(p,dialog=false){
 const classes='project-cover cover-'+p.cover+' cover-id-'+p.id+(dialog?' dialog-cover':'');
 let content='';
 if(p.cover==='between')content='<img src="assets/between-us.webp" alt="Between Us voice check-in prototype screens" loading="lazy">';
 if(p.cover==='surf')content='<div class="cover-title"><small>SURF 2026</small>Language<br>meets<br>geometry.</div><img src="assets/surf-poster.webp" alt="SURF referring image segmentation research poster" loading="lazy">';
 if(p.cover==='dunhuang')content='<div class="cover-title"><small>HUMAN × AI</small>Ancient art.<br>New stories.</div><img src="assets/dunhuang-paper.webp" alt="Published Dunhuang paper first page" loading="lazy">';
 if(p.cover==='power')content='<div class="cover-title"><small>POWERDELTAOPT</small>Energy, optimised.</div><div class="mini-chart" aria-hidden="true">'+[35,68,52,82,61,91,75,56,70].map(h=>'<i style="--height:'+h+'%"></i>').join('')+'</div>';
 if(p.cover==='ar')content='<div class="cover-title"><small>ROKID × ALIPAY MCP</small>A spoken thought.<br>A poem delivered.</div><div class="ar-glasses" aria-hidden="true"></div><div class="poem-lines" aria-hidden="true">明月松间照<br>清泉石上流</div>';
 if(p.cover==='whale')content='<div class="cover-title"><small>BIOACOUSTICS</small>Signals in the deep.</div><div class="waveform" aria-hidden="true">'+Array.from({length:46},(_,i)=>'<i style="--height:'+(12+Math.abs(Math.sin(i*.63)*Math.cos(i*.17))*85)+'%"></i>').join('')+'</div>';
 if(p.cover==='poster')content=(p.video?'<video class="card-film" muted loop playsinline preload="none" poster="'+p.videoPoster+'" data-preview-video="'+p.video+'" aria-hidden="true"></video>':'<img class="material-cover" src="'+p.coverImage+'" alt="'+esc(tr(p.name))+': supplied project material" loading="lazy">')+'<div class="cover-title"><small>'+esc(p.coverKicker)+'</small>'+esc(p.coverHeading)+'</div>';
 if(p.cover==='agent')content='<div class="agent-mini"><span>IPO / LEARNING ASSISTANT</span><strong>'+tx('A clearer route<br>to going public.','把上市流程<br>问清楚。')+'</strong><div class="agent-query">'+tx('What are the listing requirements?','上市需要满足哪些条件？')+'</div><div class="agent-answer"><i></i><i></i><i></i><small>KNOWLEDGE BASE → RAG → RESPONSE</small></div></div>';
 return '<div class="'+classes+'">'+content+'<span class="card-index">'+String(PROJECTS.indexOf(p)+1).padStart(2,'0')+' / '+String(PROJECTS.length).padStart(2,'0')+'</span></div>';
}
function renderProjects(){
 const list=PROJECTS.filter(p=>filter==='all'||p.category===filter);
 $('#project-gallery').innerHTML=list.map(p=>'<button class="project-card" data-project="'+p.id+'" aria-label="'+esc(tx('Explore ','查看项目：')+tr(p.name))+'">'+cover(p)+'<div class="project-info"><div class="project-meta"><span>'+esc(p.label)+'</span><span aria-hidden="true">↗</span></div><h3>'+esc(tr(p.name))+'</h3><p>'+esc(tr(p.subtitle))+'</p></div></button>').join('');
 $('#project-count').textContent=String(list.length).padStart(2,'0')+' '+tx('PROJECTS','个项目');
 $$('[data-project]',$('#project-gallery')).forEach(b=>b.addEventListener('click',()=>{if(!galleryDragged)openProject(b.dataset.project)}));
 $('#project-gallery').scrollLeft=0;requestAnimationFrame(galleryState);
}
function renderPapers(){
 $('#paper-list').innerHTML=PAPERS.filter(p=>!p.project||['surf','whale'].includes(p.project)).map(p=>'<article class="paper reveal"><div class="paper-meta"><span class="'+p.kind+'">'+esc(tr(p.status))+'</span></div><h3>'+esc(p.title)+'</h3><p>'+esc(tr(p.meta))+'</p><p>'+esc(tr(p.description))+'</p>'+(p.link?'<a href="'+p.link+'" target="_blank" rel="noopener noreferrer">'+tx('Read paper ↗','阅读论文 ↗')+'</a>':p.project?'<button data-research-project="'+p.project+'">'+tx('Explore research ↗','了解研究 ↗')+'</button>':'')+'</article>').join('');
 $$('[data-research-project]').forEach(b=>b.addEventListener('click',()=>openProject(b.dataset.researchProject)));
}
function renderExperience(){
 $('#experience-list').innerHTML=EXPERIENCE.map(x=>'<article class="experience reveal"><div class="experience-date">'+esc(x.date)+'</div><div><h3>'+esc(x.name)+'</h3><h4>'+esc(tr(x.role))+'</h4><p>'+esc(tr(x.description))+'</p>'+(x.project?'<button class="experience-project" data-experience-project="'+x.project+'">'+tx('Explore the agent ↗','体验智能体 ↗')+'</button>':'')+'</div></article>').join('');
 $('#additional-research').innerHTML=ADDITIONAL.map(x=>'<p><strong>'+esc(tr(x.title))+'</strong>'+esc(tr(x.text))+(x.project?' <button class="experience-project" data-experience-project="'+x.project+'">'+tx('View research materials ↗','查看研究材料 ↗')+'</button>':'')+'</p>').join('');
 $$('[data-experience-project]').forEach(b=>b.addEventListener('click',()=>openProject(b.dataset.experienceProject)));
}
function renderRecognition(){
 $('#recognition-list').innerHTML=RECOGNITION[recognition].map(x=>'<article class="recognition-item"><div><h3>'+esc(tr(x.name))+'</h3><p class="'+(recognition==='competitions'?'result':'')+'">'+esc(tr(x.text))+'</p>'+(x.certificate?'<a class="certificate-link" href="'+x.certificate+'" target="_blank" rel="noopener">'+tx('View certificate ↗','查看证书 ↗')+'</a>':'')+'</div><small>'+esc(x.date)+'</small></article>').join('');
}
function renderWhy(){
 $('#why-grid').innerHTML=WHY.map(x=>'<article class="why-card reveal"><div class="why-top"><span aria-hidden="true">'+x.symbol+'</span><span>'+x.tag+'</span></div><h3>'+esc(tr(x.title))+'</h3><p>'+esc(tr(x.intro))+'</p><details><summary>'+tx('Read the evidence','展开具体经历')+'</summary>'+esc(tr(x.detail))+'</details><div class="why-evidence"><strong>'+esc(x.number)+'</strong><small>'+esc(tr(x.caption))+'</small></div><div class="why-graphic" aria-hidden="true"></div></article>').join('');
}
const dialog=$('#project-dialog');
function projectDialog(id){
 const p=PROJECTS.find(x=>x.id===id);if(!p)return;
 activeProject=p.id;
 const links=[...p.links];if(p.demoUrl)links.unshift({label:L('Try the experience ↗','在线体验 ↗'),url:p.demoUrl});
 $('#dialog-content').innerHTML=cover(p,true)+'<div class="dialog-content"><p class="eyebrow">'+esc(p.label)+'</p><h2 id="dialog-title">'+esc(tr(p.name))+'</h2><p>'+esc(tr(p.summary))+'</p><div class="dialog-facts"><div><small>'+tx('PERIOD','时间')+'</small><span>'+esc(tr(p.date))+'</span></div><div><small>'+tx('MY ROLE','我的参与')+'</small><span>'+esc(tr(p.role))+'</span></div></div><div class="tags">'+p.tech.split(' · ').map(x=>'<span>'+esc(x)+'</span>').join('')+'</div><h3>'+tx('Approach & outcomes','方法与成果')+'</h3><ul>'+p.bullets.map(x=>'<li>'+esc(tr(x))+'</li>').join('')+'</ul>'+(links.length?'<div class="dialog-links">'+links.map(x=>'<a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">'+esc(tr(x.label))+'</a>').join('')+'</div>':'')+(p.image?'<img class="dialog-image" src="'+p.image+'" alt="'+esc(tr(p.name))+': project material">':'')+'</div>';
}
function openProject(id){lastFocused=document.activeElement;projectDialog(id);dialog.showModal();document.body.classList.add('dialog-open');$('#dialog-close').focus();dialog.scrollTop=0;}
$('#dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{$$('video',dialog).forEach(v=>v.pause());activeProject=null;document.body.classList.remove('dialog-open');lastFocused?.focus()});
dialog.addEventListener('click',e=>{const r=dialog.getBoundingClientRect();if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()});
$$('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;$$('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderProjects()}));
$$('[data-recognition]').forEach(b=>b.addEventListener('click',()=>{recognition=b.dataset.recognition;$$('[data-recognition]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderRecognition()}));
function galleryState(){const g=$('#project-gallery');$('#previous-project').disabled=g.scrollLeft<=2;$('#next-project').disabled=g.scrollLeft+g.clientWidth>=g.scrollWidth-2;}
$('#previous-project').addEventListener('click',()=>$('#project-gallery').scrollBy({left:-$('#project-gallery').clientWidth*.77,behavior:motion.matches?'instant':'smooth'}));
$('#next-project').addEventListener('click',()=>$('#project-gallery').scrollBy({left:$('#project-gallery').clientWidth*.77,behavior:motion.matches?'instant':'smooth'}));
let galleryDown=false,galleryStartX=0,galleryStartScroll=0,galleryDragged=false;
const gallery=$('#project-gallery');
gallery.addEventListener('scroll',galleryState,{passive:true});
gallery.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;galleryDown=true;galleryDragged=false;galleryStartX=e.clientX;galleryStartScroll=gallery.scrollLeft});
window.addEventListener('pointermove',e=>{if(!galleryDown)return;const dx=e.clientX-galleryStartX;if(Math.abs(dx)>7){galleryDragged=true;gallery.classList.add('dragging');gallery.scrollLeft=galleryStartScroll-dx;e.preventDefault()}});
window.addEventListener('pointerup',()=>{galleryDown=false;gallery.classList.remove('dragging');setTimeout(()=>galleryDragged=false,0)});
function menu(open){$('#nav').classList.toggle('open',open);$('#menu-toggle').setAttribute('aria-expanded',String(open))}
$('#menu-toggle').addEventListener('click',()=>menu($('#menu-toggle').getAttribute('aria-expanded')!=='true'));
$$('#nav a').forEach(a=>a.addEventListener('click',()=>menu(false)));
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
let revealObserver;
function reveal(){
 if(motion.matches||!('IntersectionObserver'in window))return;
 document.documentElement.classList.add('js-motion');
 if(!revealObserver)revealObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');revealObserver.unobserve(e.target)}}),{threshold:.08});
 $$('.reveal').forEach(x=>revealObserver.observe(x));
}
function languageRender(){
 document.documentElement.lang=language==='en'?'en':'zh-CN';
 $$('[data-en][data-zh]').forEach(el=>el.textContent=el.dataset[language]);
 $('#language').textContent=language==='en'?'EN · English':'中 · 中文';$('#language').setAttribute('aria-label',tx('Current language: English. Switch to Chinese.','当前语言：中文。点击切换至英文。'));$('#language').title=tx('Switch to 中文','Switch to English');
 $('#menu-toggle').setAttribute('aria-label',tx('Open navigation','打开导航'));
 renderPapers();renderProjects();renderExperience();renderRecognition();renderWhy();reveal();if(activeProject)projectDialog(activeProject);petMessage(false);
}
$('#language').addEventListener('click',()=>{language=language==='en'?'zh':'en';safeSave('sibei-language',language);languageRender()});
// Two consistent expressions. The whole companion leaves on scroll, not just the bubble.
const pet=$('#pet'),petLines=[L('Hi, I’m Sibei. You’re on the home page. Scroll for more, click relevant page items to navigate, or tap me to chat. This is my CSI205TC CW1 Q2 portfolio.','嗨，我是思蓓。现在在首页，向下滑动查看更多，点击页面相关部分即可跳转；也可以点我聊聊。这是我的 CSI205TC CW1 Q2 个人主页。'),L('The capybara and I are working on it. One small step at a time.','卡皮巴拉和我都在做了，一点一点往前走。'),L('Attention is all you need. Stay curious, and look a little closer.','Attention is all you need. 保持好奇，再多看一点。')];
let petIndex=0,petDismissed=false,petReady=false,petTimer,petRest,petGuide=false,petGuideTimer;
function petMessage(animate){clearTimeout(petTimer);clearTimeout(petRest);const msg=tr(petLines[petIndex]);$('#pet-message').setAttribute('aria-label',msg);$('#pet-count').textContent=String(petIndex+1).padStart(2,'0')+' / 03';if(!animate||motion.matches||!pet.classList.contains('open')){$('#pet-text').textContent=msg;pet.dataset.state='calm';return}pet.dataset.state='happy';let i=0;const chars=Array.from(msg);$('#pet-text').textContent='';const type=()=>{$('#pet-text').textContent=chars.slice(0,++i).join('');if(i<chars.length)petTimer=setTimeout(type,language==='zh'?45:22);else petRest=setTimeout(()=>pet.dataset.state='calm',550)};type()}
function updatePet(){const homeVisible=$('#home').getBoundingClientRect().bottom>innerHeight*.6;const open=petReady&&(!petDismissed||petGuide)&&(homeVisible||petGuide)&&!dialog.open;const changed=pet.classList.contains('open')!==open;pet.classList.toggle('open',open);pet.inert=!open;pet.setAttribute('aria-hidden',String(!open));if(changed){if(open)petMessage(true);else{clearTimeout(petTimer);clearTimeout(petRest);pet.dataset.state='calm'}}}
function petNext(){petIndex=(petIndex+1)%petLines.length;petMessage(true)}
$('#pet-actor').addEventListener('click',petNext);$('#pet-message').addEventListener('click',petNext);$('#pet-actor').addEventListener('pointerenter',()=>pet.dataset.state='happy');$('#pet-actor').addEventListener('pointerleave',()=>{clearTimeout(petRest);petRest=setTimeout(()=>pet.dataset.state='calm',250)});$('#pet-close').addEventListener('click',()=>{petDismissed=true;updatePet()});
addEventListener('scroll',updatePet,{passive:true});
$$('a[href="#home"]').forEach(a=>a.addEventListener('click',()=>{petDismissed=false;updatePet()}));
new MutationObserver(updatePet).observe(dialog,{attributes:true,attributeFilter:['open']});
Promise.allSettled($$('.pet-actor img').map(x=>x.decode())).then(()=>{petReady=true;updatePet()});
languageRender();$('#year').textContent=new Date().getFullYear();
if('IntersectionObserver'in window){
 const spy=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)$$('#nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+e.target.id))}),{rootMargin:'-15% 0px -60% 0px'});$$('main section[id]').forEach(x=>spy.observe(x));
 const counted=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){$$('[data-count]',e.target).forEach(n=>{const end=+n.dataset.count;if(motion.matches)return;const start=performance.now();function count(t){const p=Math.min((t-start)/850,1);n.textContent=Math.round(end*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(count)}requestAnimationFrame(count)});counted.unobserve(e.target)}}),{threshold:.3});counted.observe($('#milestones'));
}
// Lightweight, locally rendered starfields; no network assets or tracking.
const starCanvases=[];
$$('.starfield').forEach((canvas,canvasIndex)=>{
 const ctx=canvas.getContext('2d');if(!ctx)return;let w=1,h=1,visible=false,stars=[];
 function resize(){const r=canvas.parentElement.getBoundingClientRect();w=r.width;h=r.height;const dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);stars=Array.from({length:Math.min(130,Math.floor(w*h/5500))},(_,i)=>({x:((i*137.508+canvasIndex*97)%997)/997*w,y:((i*269.41+19)%991)/991*h,r:.4+(i%5)*.17,phase:i*1.7}));draw(0)}
 function draw(t){ctx.clearRect(0,0,w,h);for(const s of stars){const alpha=motion.matches?.4:.22+(Math.sin(t*.0007+s.phase)+1)*.19;ctx.fillStyle='rgba(199,220,237,'+alpha+')';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill()}if(canvasIndex===1){ctx.strokeStyle='#7eafba15';for(let j=0;j<4;j++){ctx.beginPath();for(let x=0;x<w;x+=12){let y=h*.75+Math.sin(x*.004+j*.35)*h*.27+j*20;x?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()}}}
 const item={resize,draw,get visible(){return visible}};starCanvases.push(item);resize();
 if('ResizeObserver'in window)new ResizeObserver(resize).observe(canvas.parentElement);
 if('IntersectionObserver'in window)new IntersectionObserver(entries=>visible=entries[0].isIntersecting).observe(canvas.parentElement);else visible=true;
});
let lastStar=0;function animateStars(t){if(!document.hidden&&!motion.matches&&t-lastStar>45){starCanvases.forEach(x=>{if(x.visible)x.draw(t)});lastStar=t}requestAnimationFrame(animateStars)}requestAnimationFrame(animateStars);
addEventListener('resize',()=>{galleryState();if(innerWidth>800)menu(false)},{passive:true});
motion.addEventListener('change',()=>{if(motion.matches){document.documentElement.classList.remove('js-motion');starCanvases.forEach(x=>x.draw(0))}else reveal()});

const orbit=document.querySelector(".research-atlas"),hero=document.querySelector(".hero");hero.addEventListener("pointermove",e=>{if(motion.matches||e.pointerType!=="mouse")return;const r=hero.getBoundingClientRect();orbit.style.setProperty("--orbit-x",((e.clientX-r.left)/r.width-.5)*12+"px");orbit.style.setProperty("--orbit-y",((e.clientY-r.top)/r.height-.5)*12+"px")});hero.addEventListener("pointerleave",()=>{orbit.style.setProperty("--orbit-x","0px");orbit.style.setProperty("--orbit-y","0px")});

function languageGuide(){clearTimeout(petGuideTimer);petGuide=true;pet.classList.add('language-guide');updatePet();clearTimeout(petTimer);clearTimeout(petRest);pet.dataset.state='happy';const text=tx('You’re viewing English. Click here for 中文.','当前是中文界面，点击这里切换到 English。');$('#pet-text').textContent=text;$('#pet-message').setAttribute('aria-label',text);$('#pet-count').textContent='EN ⇄ 中';}
function dismissLanguageGuide(){clearTimeout(petGuideTimer);petGuide=false;pet.classList.remove('language-guide');updatePet();if(pet.classList.contains('open'))petMessage(false)}
function finishLanguageGuide(){clearTimeout(petGuideTimer);petGuideTimer=setTimeout(dismissLanguageGuide,1200)}
$('#language').addEventListener('pointerenter',languageGuide);$('#language').addEventListener('focus',languageGuide);$('#language').addEventListener('pointerleave',finishLanguageGuide);$('#language').addEventListener('blur',finishLanguageGuide);$('#language').addEventListener('click',dismissLanguageGuide);
$('#pet-close').addEventListener('click',()=>{petGuide=false;clearTimeout(petGuideTimer);pet.classList.remove('language-guide');updatePet()});



const companionDock=document.createElement('div');companionDock.className='companion-dock';document.body.append(companionDock);companionDock.append(pet);
