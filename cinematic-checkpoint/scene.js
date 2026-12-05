const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const covers = [
  {
    "slug": "ai-engineering",
    "thumbnail": "/assets/project-covers/ak-studio-light.webp?v=3",
    "category": "ai",
    "name": "AK Studio",
    "alt": "AK Studio logo",
    "subtitle": "An AI-assisted workflow for short-form video",
    "summary": "Built an AI-assisted workflow to shortlist clips, check campaign requirements, and prepare editing directions.",
    "sections": [
      [
        "Problem",
        "Turning a two-hour video into four short clips used to take me around eight hours or more. I built AK Studio to simplify finding moments worth clipping and preparing them for editing."
      ],
      [
        "Approach",
        "I use signals such as frequently replayed YouTube sections, conversation context, keywords, and audio intensity to shortlist moments. I also check each clip against the campaign brief."
      ],
      [
        "Workflow",
        "For recurring campaigns, I created a reusable /clip instruction to read the brief and prepare editing directions. I then pass those directions to Codex CLI for the next stage of the workflow."
      ],
      [
        "Results",
        "In the first week of Content Rewards, 38 videos made using this workflow reached an estimated 100,000+ combined views, based on my recollection."
      ],
      [
        "Current use",
        "I use AK Studio in my own freelance work."
      ]
    ]
  },
  {
    "slug": "its-survey",
    "page": "data-science",
    "thumbnail": "/assets/project-covers/its-survey.webp",
    "category": "data",
    "name": "Applied Survey & Data Processing",
    "alt": "Department of Statistics, ITS logo",
    "subtitle": "Independent Team Project · Department of Statistics, ITS",
    "summary": "Helped design surveys, validate responses, and prepare datasets for an external organization.",
    "sections": [
      [
        "Context",
        "An independent team project with the Department of Statistics at Institut Teknologi Sepuluh Nopember, March–June 2024."
      ],
      [
        "Contribution",
        "I helped design survey instruments around an external organization’s requirements. Our team cleaned and validated responses, then prepared structured datasets for the organization to use."
      ]
    ]
  },
  {
    "slug": "data-science",
    "thumbnail": "/assets/project-covers/pertamc.webp",
    "category": "operations",
    "name": "Pertamina Maintenance and Construction",
    "alt": "Pertamina Maintenance and Construction logo",
    "subtitle": "Supplier data prototype",
    "summary": "Built a prototype to centralize supplier and vendor records and explored blockchain to help protect record integrity.",
    "sections": [
      [
        "Problem",
        "Supplier and vendor records were scattered across office computers. Staff had to coordinate access and sharing across roles."
      ],
      [
        "Contribution",
        "I built an application prototype to bring records into one place and explored blockchain in the context of record integrity."
      ],
      [
        "Outcome",
        "The prototype received positive feedback from my supervisor. It stayed outside operational use because access to internal data was restricted."
      ]
    ]
  },
  {
    "slug": "3d-motion",
    "thumbnail": "/assets/project-covers/elnusa-petrofin.webp",
    "category": "operations",
    "name": "Elnusa Petrofin",
    "alt": "Elnusa Petrofin logo",
    "subtitle": "Site monitoring and incident reporting",
    "summary": "Built a monitoring application that connected operator reports to a live dashboard and routed findings through Microsoft Teams.",
    "sections": [
      [
        "Problem",
        "Operators monitored CCTV and logged findings in Excel."
      ],
      [
        "Contribution",
        "I built an in-app reporting form connected to a live dashboard, with Microsoft Teams notifications for reported findings."
      ],
      [
        "How it worked",
        "Operators identified and recorded incidents. The application handled the reporting and notification flow."
      ]
    ]
  },
  {
    "slug": "freelance",
    "page": "3d-motion",
    "thumbnail": "/assets/project-covers/freelance-light.webp?v=4",
    "category": "operations",
    "name": "Freelance Projects",
    "alt": "Illustration of sequential video frames and an editing timeline beside an industrial CAD model",
    "subtitle": "Websites, content, and AI-assisted workflows",
    "summary": "Worked on websites, company profiles, and video content for freelance projects.",
    "sections": [
      [
        "Project work",
        "I worked on websites, company profiles, and video content for freelance projects."
      ],
      [
        "Workflow",
        "I also used AI-assisted workflows for selected AutoCAD and 3D design tasks."
      ]
    ]
  }
];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let view = '';
let active = covers[0].slug;
let category = 'all';
let mode = 'strip';
const rail = $('.rail');
const screen = document.createElement('canvas');
screen.className = 'gallery-lens';
screen.setAttribute('aria-hidden','true');
const lens = screen.getContext('2d');
let position = 0, destination = 0, galleryFrame = 0, previousFrame = 0;
let drag = null, ignoreClickUntil = 0, frameExpansion = 0;
function cards() { return [...rail.querySelectorAll('.card')]; }
function projectLink(project) {
  return project.page ? '/work/' + project.page + '/?project=' + project.slug : '/work/' + project.slug + '/';
}
function visibleCovers() { return covers.filter(c => category === 'all' || c.category === category); }
function wrap(value, count) { return ((value % count) + count) % count; }
function updateCaption(slug) {
  const project = covers.find(c => c.slug === slug);
  const title = project.name;
  active = slug;
  const caption = $('.caption strong');
  if (caption.textContent !== title && !reduced) {
    caption.animate([{opacity:0,filter:'blur(4px)',translate:'0 3px'},{opacity:1,filter:'none',translate:'0 0'}],{duration:280});
  }
  caption.textContent = title;
  $('.caption small').textContent = project.summary;
  for (const el of cards()) {
    const selected = el.dataset.slug === slug;
    el.classList.toggle('selected', selected);
  }
  for(const b of $$('.caption button')) b.disabled = cards().length < 2;
}
function cardWidth() {
  const base = Math.min(innerWidth * .70, innerHeight * .83, 760);
  // Five cards cover even an ultrawide or zoomed-out viewport.
  return landscapeStrip.matches && category === 'all' ? Math.max(base, rail.clientWidth / 3.1) : base;
}
function projectX(value, width) {
  const t = value / (width / 2);
  return width / 2 + value * (1 + .085 * t * t);
}
const landscapeStrip = matchMedia('(min-aspect-ratio: 1/1)');
const ringViewportAngle = 1.32;
function ringProjection(width, cardWidth) {
  // The visible strip is the inside of a cylinder, with its front edges beyond the viewport.
  const radius = width / (2 * Math.sin(ringViewportAngle));
  const halfCardAngle = Math.asin(cardWidth / (2 * radius));
  return offset => {
    const angle = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, offset / cardWidth * halfCardAngle * 2));
    return {
      x: width / 2 + radius * Math.sin(angle),
      bend: .86 * (1 - Math.cos(angle))
    };
  };
}
function drawStripFrame(height, coverWidth, project, bandAt) {
  const halfWidth = coverWidth / 2;
  const restingGap = Math.max(10, Math.min(14, coverWidth * .037));
  const requestedGap = restingGap + Math.min(22, coverWidth * .06) * frameExpansion;
  const samples = Array.from({length:33}, (_, i) => {
    const offset = -halfWidth + coverWidth * i / 32;
    const x = project(offset).x;
    return {x, halfBand:bandAt(x,offset)/2};
  });
  const maxHalfBand = Math.max(...samples.map(sample=>sample.halfBand));
  const slopeAt = i => {
    const previous=samples[Math.max(0,i-1)], next=samples[Math.min(samples.length-1,i+1)];
    return (next.halfBand-previous.halfBand)/(next.x-previous.x);
  };
  const cornerSlope = Math.max(Math.abs(slopeAt(0)),Math.abs(slopeAt(samples.length-1)));
  const availableGap = (height/2-maxHalfBand-3)/(Math.hypot(1,cornerSlope)+cornerSlope);
  const margin = Math.max(1,Math.min(requestedGap,availableGap));
  function outline(fringing, color) {
    const gap=margin+fringing;
    const points = samples.map(({x,halfBand},i) => {
      const slope=slopeAt(i);
      const normal=Math.hypot(1,slope);
      const side=i===0 ? -1 : i===samples.length-1 ? 1 : 0;
      // Offset perpendicular to the curve, and meet the vertical sides at the corners.
      return side
        ? [x+side*gap,halfBand+gap*(normal+side*slope)]
        : [x-gap*slope/normal,halfBand+gap/normal];
    });
    lens.beginPath();
    points.forEach(([x,y],i) => {
      if(i===0) lens.moveTo(x,height/2-y);
      else lens.lineTo(x,height/2-y);
    });
    for(let i=points.length-1;i>=0;i--) {
      const [x,y]=points[i];
      lens.lineTo(x,height/2+y);
    }
    lens.closePath();
    lens.strokeStyle=color;
    lens.stroke();
  }
  lens.lineWidth=1;
  outline(-1,'rgba(233, 124, 77, .27)');
  outline(1,'rgba(102, 184, 181, .24)');
  outline(0,'rgba(247, 230, 201, .73)');
}
function drawStrip(time) {
  galleryFrame = 0;
  if(view !== 'portfolio' || mode !== 'strip' || !lens) return;
  const elapsed = Math.min(32, time - previousFrame || 16);
  previousFrame = time;
  position += (destination - position) * (reduced ? 1 : 1 - Math.exp(-elapsed/(drag?.moved ? 38 : 96)));
  if(Math.abs(destination-position) < .001) position = destination;
  const entries = cards(), count = entries.length;
  if(!count) return;
  const focused = entries[wrap(Math.round(position),count)];
  if(active !== focused.dataset.slug) updateCaption(focused.dataset.slug);
  const moving = position !== destination || !!drag?.moved;
  const targetExpansion = drag?.moved || moving ? 1 : 0;
  frameExpansion += (targetExpansion-frameExpansion) * (reduced ? 1 : 1-Math.exp(-elapsed/86));
  if(Math.abs(targetExpansion-frameExpansion)<.003) frameExpansion=targetExpansion;
  const width=rail.clientWidth, height=rail.clientHeight, cw=cardWidth(), gap=cw*.07;
  const dpr=Math.min(1.5,devicePixelRatio || 1);
  if(screen.width!==Math.round(width*dpr) || screen.height!==Math.round(height*dpr)){
    screen.width=Math.round(width*dpr);screen.height=Math.round(height*dpr);
  }
  lens.setTransform(dpr,0,0,dpr,0,0);lens.clearRect(0,0,width,height);
  // Keep the same curvature across the center cover as its share of the viewport changes.
  const lensWidth = Math.min(width, cw / .70);
  const ring = landscapeStrip.matches;
  const project = ring ? ringProjection(width,cw) : x => ({x:projectX(x,width)});
  const ch=cw*.57;
  const bandAt = (projectedX, offset) => {
    if(ring) return Math.min(ch, height*.56) * (1 + project(offset).bend);
    const edge=Math.min(1.4, Math.abs((2*projectedX-width)/lensWidth));
    const bend=2.8*Math.max(0,edge-.52)**2;
    return lensWidth < width - 1
      ? ch*(1 + bend/(1+bend*ch/Math.max(1,height-ch)))
      : ch*(1 + bend);
  };
  for(let i=0;i<count;i++) {
    const offset=wrap(i-position+count/2,count)-count/2;
    const center=offset*(cw+gap);
    const left=project(center-cw/2).x,right=project(center+cw/2).x;
    // Hide the seam while the card farthest from the center wraps to the other side.
    const visibility = ring && count > 1 ? Math.min(1, (count / 2 - Math.abs(offset)) / .26) : 1;
    const el=entries[i];
    el.style.left=left+'px';el.style.width=(right-left)+'px';
    el.tabIndex=focused===el ? 0 : -1;
    el.style.pointerEvents=visibility < .22 || right <= left ? 'none' : '';
    if(right<0 || left>width || right<=left || !visibility) continue;
    const img=el.querySelector('img');
    const iw=img.naturalWidth, ih=img.naturalHeight;
    if(!iw || !ih) continue;
    const scale=Math.max(cw/iw,ch/ih), sw=cw/scale, sh=ch/scale;
    const sx=(iw-sw)/2, sy=(ih-sh)/2;
    const slices=92;
    for(let j=0;j<slices;j++){
      const x=center-cw/2 + cw*j/slices;
      const x1=project(x).x,x2=project(x+cw/slices).x;
      if(x2<=x1) continue;
      const sliceOffset=x+cw/(2*slices);
      const band=bandAt((x1+x2)/2,sliceOffset);
      if(ring) lens.globalAlpha=visibility;
      lens.drawImage(img,sx+sw*j/slices,sy,sw/slices,sh,x1,(height-band)/2,x2-x1+.65,band);
    }
  }
  lens.globalAlpha=1;
  drawStripFrame(height,cw,project,bandAt);
  if(position !== destination || frameExpansion !== targetExpansion) scheduleStrip();
}
function scheduleStrip(){if(!galleryFrame)galleryFrame=requestAnimationFrame(drawStrip);}
function centerCover(slug){
  if(mode!=='strip') return;
  const index=cards().findIndex(c=>c.dataset.slug===slug);
  if(index<0) return;
  position=destination=index;frameExpansion=0;scheduleStrip();
}
function renderGallery() {
  const list=visibleCovers();
  if(!list.some(c=>c.slug===active)) active=list[0].slug;
  drag=null;
  rail.replaceChildren();
  $('#portfolio').classList.toggle('grid',mode==='grid');
  rail.classList.toggle('optical',mode==='strip' && !!lens);
  for(const cover of list){
    const link=document.createElement('a');
    link.className='card';link.href=projectLink(cover);link.dataset.slug=cover.slug;
    link.setAttribute('aria-label','Open project: '+cover.name);
    const media=document.createElement('span');media.className='cover';
    const image=new Image();image.src=cover.thumbnail;image.alt=cover.alt;
    image.onload=scheduleStrip;media.append(image);
    const label=document.createElement('span');label.className='card-text';label.textContent=cover.name;
    const note=document.createElement('small');note.textContent=cover.summary;
    label.append(note);link.append(media,label);rail.append(link);
  }
  if(mode==='strip' && lens) rail.prepend(screen);
  for(const b of $$('[data-mode]')) b.setAttribute('aria-pressed',b.dataset.mode===mode);
  for(const b of $$('[data-filter]')) b.setAttribute('aria-pressed',b.dataset.filter===category);
  updateCaption(active);centerCover(active);
}
for(const b of $$('[data-filter]')) b.onclick=()=>{category=b.dataset.filter;renderGallery();};
for(const b of $$('[data-mode]')) b.onclick=()=>{mode=b.dataset.mode;renderGallery();};
function step(direction){
  if(cards().length<2) return;
  destination=Math.round(destination)+direction;
  if(!lens){cards()[wrap(destination,cards().length)].scrollIntoView({inline:'center',block:'nearest'});updateCaption(cards()[wrap(destination,cards().length)].dataset.slug);}
  scheduleStrip();
}
$('.prev').onclick=()=>step(-1);$('.next').onclick=()=>step(1);
rail.addEventListener('pointerdown',e=>{
  if(mode!=='strip' || !lens || cards().length<2 || e.button!==0) return;
  drag={id:e.pointerId,start:e.clientX,last:e.clientX,time:e.timeStamp,velocity:0,origin:position,moved:false};
});
rail.addEventListener('pointermove',e=>{
  if(!drag || drag.id!==e.pointerId)return;
  const delta=e.clientX-drag.start;
  if(!drag.moved && Math.abs(delta)<5)return;
  if(!drag.moved)rail.setPointerCapture(e.pointerId);
  drag.moved=true;
  const width=cardWidth()*1.07;
  drag.velocity=(drag.last-e.clientX)/width/Math.max(8,e.timeStamp-drag.time);
  destination=drag.origin-delta/width;
  drag.last=e.clientX;drag.time=e.timeStamp;scheduleStrip();
});
function releaseDrag(e){
  if(!drag || drag.id!==e.pointerId)return;
  if(drag.moved){
    const coast=e.timeStamp-drag.time<100 ? Math.max(-1,Math.min(1,drag.velocity*175)) : 0;
    destination=Math.round(destination+coast);ignoreClickUntil=performance.now()+220;
    if(rail.hasPointerCapture(e.pointerId))rail.releasePointerCapture(e.pointerId);
  }
  drag=null;scheduleStrip();
}
rail.addEventListener('pointerup',releaseDrag);rail.addEventListener('pointercancel',releaseDrag);
rail.addEventListener('dragstart',e=>{if(mode==='strip')e.preventDefault();});
rail.addEventListener('click',e=>{
  if(mode==='strip' && performance.now()<ignoreClickUntil){e.preventDefault();e.stopPropagation();}
},true);
let wheelTotal=0,lastWheel=0;
rail.addEventListener('wheel',e=>{
  if(mode!=='strip'||cards().length<2)return;
  e.preventDefault();
  wheelTotal+=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
  if(Math.abs(wheelTotal)>22 && performance.now()-lastWheel>230){step(Math.sign(wheelTotal));wheelTotal=0;lastWheel=performance.now();}
},{passive:false});
function updateWash() {
  const distance = $('#about').scrollTop / Math.max(1,$('#about').clientHeight);
  const progress = Math.max(0,Math.min(1,(distance-.075)/.59));
  const wash = progress*progress*(3-2*progress);
  document.body.style.setProperty('--wash', wash);
  document.body.classList.toggle('light-head', view === 'about' && wash > .67);
}
$('#about').addEventListener('scroll',updateWash,{passive:true});
const transitionVideo = $('#portrait-motion');
const zoomOutSource = () => mobilePortrait.matches ? '/assets/portrait-out-mobile-v2.mp4' : '/assets/portrait-out.mp4';
const mobilePortrait = matchMedia('(max-width: 680px) and (orientation: portrait)');
let transition;
let pendingHistory;
function finishNavigation(controller) {
  if (controller.signal.aborted) return;
  controller.abort();
  transition = undefined;
  if (pendingHistory) {
    const path = pendingHistory;
    pendingHistory = undefined;
    changeRoute(path);
  }
}
function stopPortraitTransition() {
  transition?.abort();
  transition = undefined;
  transitionVideo.pause();
  transitionVideo.classList.remove('playing');
  document.body.classList.remove('film-route');
}
function portraitTransition(path, from, to, controller = new AbortController(), revealVideo, continueRoute) {
  const { signal } = controller;
  transition = controller;
  const video = transitionVideo;
  let settled = false;
  const finish = (played = false) => {
    if (signal.aborted || settled) return;
    settled = true;
    clearTimeout(deadline);
    clearTimeout(startup);
    if (continueRoute) {
      continueRoute(controller);
      video.classList.remove('playing');
      if (!played) video.pause();
      return;
    }
    if (!played) video.pause();
    showRoute(path);
    // Paint the matching still under the held frame before releasing the film.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (signal.aborted) return;
      video.classList.remove('playing');
      document.body.classList.remove('film-route');
      const release = setTimeout(() => finishNavigation(controller), played ? 360 : 0);
      signal.addEventListener('abort', () => clearTimeout(release), {once:true});
    }));
  };
  const deadline = setTimeout(() => finish(), 5600);
  const startup = setTimeout(() => finish(), 1300);
  signal.addEventListener('abort', () => {
    clearTimeout(deadline);
    clearTimeout(startup);
  }, { once:true });
  video.addEventListener('playing', () => {
    clearTimeout(startup);
    if (signal.aborted) return;
    finishIntro();
    video.classList.add('playing');
    document.body.classList.add('film-route');
    revealVideo?.();
  }, { once:true, signal });
  video.addEventListener('ended', () => finish(true), { once:true, signal });
  video.addEventListener('error', () => finish(), { once:true, signal });
  const zoomIn = ['about','contacts'].includes(to);
  const source = zoomIn
    ? (mobilePortrait.matches ? '/assets/portrait-in-mobile.mp4' : '/assets/portrait-in-v2.mp4')
    : zoomOutSource();
  video.classList.toggle('matched-start', !zoomIn && mobilePortrait.matches);
  if (video.getAttribute('src') !== source) video.src = source;
  video.currentTime = 0;
  video.dataset.from = from;
  video.play().catch(() => finish());
}
function eyeImageRect(width, height) {
  // The crop is centered on the eyes in the same source used by About.
  const narrow = mobilePortrait.matches;
  const imageWidth = Math.max(width * 2.55, height * 6.1) * (narrow ? 1.28 : 1);
  const imageHeight = imageWidth * 720 / 1280;
  return [width / 2 - imageWidth * (narrow ? .501 : .504), height / 2 - imageHeight * (narrow ? .302 : .44), imageWidth, imageHeight];
}
function placePortrait(image, [x, y, width, height]) {
  image.style.cssText = 'left:'+x+'px;top:'+y+'px;width:'+width+'px;height:'+height+'px';
}
function frameContacts(path, destination, controller = new AbortController(), fromVideo = false) {
  const { signal } = controller;
  transition = controller;
  const leavingContacts = view === 'contacts';
  $('#contacts').scrollTop = 0;
  const width = innerWidth, height = innerHeight;
  const { left, top, right, bottom, width: eyeWidth, height: eyeHeight } = $('.eyes').getBoundingClientRect();
  const [x, y, w, h] = eyeImageRect(eyeWidth, eyeHeight);
  const color = $('#contact-frame .frame-color');
  const print = $('#contact-frame .frame-print');
  const frame = $('#contact-frame');
  const frameWindow = $('.frame-window');
  const initial = photoRect(face,width,height);
  const final = [left+x,top+y,w,h];
  const viewportClip = 'inset(0px 0px 0px 0px)';
  const eyeClip = 'inset('+top+'px '+Math.max(0,width-right)+'px '+Math.max(0,height-bottom)+'px '+left+'px)';
  const matrix = ([left,top,w,h]) => 'translate('+left+'px,'+top+'px) scale('+w/1280+','+h/720+')';
  const options = {
    duration:1040, easing:'cubic-bezier(.65,.05,.22,1)', fill:'both',
    direction:leavingContacts?'reverse':'normal',
  };
  const wash=leavingContacts || fromVideo ? 0 : Number(document.body.style.getPropertyValue('--wash'));
  finishIntro();
  frame.hidden=false;
  document.body.classList.add('framing-contact');
  if (leavingContacts) document.body.classList.add('exiting-contact');
  const pullBack = leavingContacts && ['home','portfolio'].includes(destination);
  if (pullBack) {
    transitionVideo.preload = 'auto';
    if (transitionVideo.getAttribute('src') !== zoomOutSource()) {
      transitionVideo.src = zoomOutSource();
    }
  }
  const animations = [
    frameWindow.animate([{clipPath:viewportClip,offset:0},{clipPath:viewportClip,offset:.13},{clipPath:eyeClip,offset:1}],options),
    color.animate([{transform:matrix(initial),opacity:1-wash},{transform:matrix(final),opacity:0}],options),
    print.animate([{transform:matrix(initial),opacity:Math.max(.65,wash)},{transform:matrix(final),opacity:1}],options),
  ];
  const clearFrame = () => {
    frame.hidden=true;
    document.body.classList.remove('framing-contact');
    animations.forEach(animation=>animation.cancel());
  };
  signal.addEventListener('abort', () => {
    clearFrame();
    document.body.classList.remove('exiting-contact');
  }, {once:true});
  const afterPaint = callback => requestAnimationFrame(() => requestAnimationFrame(() => {
    if (!signal.aborted) callback();
  }));
  animations[0].finished.then(() => {
    if (signal.aborted) return;
    // The pullback begins with the same full-face frame we just revealed.
    if (pullBack) {
      portraitTransition(path, 'contacts', destination, controller, () => afterPaint(clearFrame));
      return;
    }
    showRoute(path);
    document.body.classList.remove('film-route');
    afterPaint(() => finishNavigation(controller));
  }).catch(()=>{});
}
function route(path) {
  const url = new URL(path, location.origin);
  const parts = url.pathname.split('/').filter(Boolean);
  const project = url.searchParams.get('project');
  const cover = parts[0] === 'work' && covers.find(c => project
    ? c.slug === project && c.page === parts[1]
    : c.slug === parts[1] && !c.page);
  const next = cover ? 'case' : ['portfolio','about','contacts'].includes(parts[0]) ? parts[0] : 'home';
  return { cover, next };
}
function navigate(path) {
  if (transition || location.pathname + location.search === path) return;
  history.pushState({}, '', path);
  changeRoute();
}
const galleryChrome = $$('#portfolio .gallery-bar, #portfolio .caption');
function enterFilmstrip() {
  rail.animate([
    {transform:'perspective(850px) translate3d(0, 8%, 610px) scaleX(.40)',opacity:0,filter:'blur(6px)'},
    {transform:'perspective(850px) translate3d(0, 3%, 300px) scaleX(.77)',opacity:1,filter:'blur(0)',offset:.26},
    {transform:'perspective(850px) translate3d(0, 0, 0) scaleX(1)',opacity:1,filter:'blur(0)'}
  ], {duration:650,easing:'cubic-bezier(.16,.75,.25,1)'});
  for(const element of galleryChrome) {
    element.animate([{opacity:0,translate:'0 7px'},{opacity:1,translate:'0 0'}], {
      duration:320,delay:180,fill:'backwards',easing:'ease-out'
    });
  }
}
function exitFilmstrip(path) {
  const controller = new AbortController();
  transition = controller;
  const animations = [rail.animate([
    {transform:'perspective(850px) translate3d(0, 0, 0) scaleX(1)',opacity:1,filter:'blur(0)'},
    {transform:'perspective(850px) translate3d(0, -3%, 320px) scaleX(.78)',opacity:1,filter:'blur(0)',offset:.65},
    {transform:'perspective(850px) translate3d(0, -12%, 660px) scaleX(.34)',opacity:0,filter:'blur(7px)'}
  ], {duration:440,easing:'cubic-bezier(.42,0,.78,.58)',fill:'forwards'})];
  for(const element of galleryChrome) {
    animations.push(element.animate([{opacity:1},{opacity:0}], {duration:180,fill:'forwards'}));
  }
  controller.signal.addEventListener('abort', () => animations.forEach(animation=>animation.cancel()), {once:true});
  animations[0].finished.then(() => {
    if(controller.signal.aborted) return;
    $('#portfolio').classList.add('filmstrip-departed');
    const target = pendingHistory ?? path;
    pendingHistory = undefined;
    changeRoute(target, true);
  }).catch(()=>{});
}
function changeRoute(path = location.pathname + location.search, afterFilmstrip = false) {
  stopPortraitTransition();
  const { next } = route(path);
  if (!reduced && !afterFilmstrip && view === 'portfolio' && next !== 'portfolio' && mode === 'strip') {
    exitFilmstrip(path);
    return;
  }
  const fromBody = ['home','portfolio'].includes(view) && next === 'about';
  const fromFace = view === 'about' && ['home','portfolio'].includes(next);
  const intoContacts = view === 'about' && next === 'contacts';
  const outOfContacts = view === 'contacts' && ['about','home','portfolio'].includes(next);
  const approachContacts = ['home','portfolio'].includes(view) && next === 'contacts';
  if (!reduced && approachContacts) {
    portraitTransition(path, view, next, undefined, undefined, controller => frameContacts(path, next, controller, true));
  } else if (!reduced && (intoContacts || outOfContacts) && face.naturalWidth) {
    frameContacts(path, next);
  }
  else if (!reduced && (fromBody || fromFace)) portraitTransition(path, view, next);
  else showRoute(path);
}
function showRoute(path = location.pathname + location.search) {
  const { cover, next } = route(path);
  if (cover) {
    active = cover.slug;
    if (!visibleCovers().some(c => c.slug === active)) category = 'all';
    $('#case-title').textContent = cover.name;
    $('#case-subtitle').textContent = cover.subtitle;
    $('#case-notes').replaceChildren(...cover.sections.map(([label, copy]) => {
      const paragraph = document.createElement('p');
      paragraph.className = 'case-note';
      const heading = document.createElement('strong');
      heading.textContent = label;
      paragraph.append(heading, document.createElement('br'), copy);
      return paragraph;
    }));
    $('#next-case').href = projectLink(covers[(covers.indexOf(cover) + 1) % covers.length]);
    $('#case').scrollTop = 0;
  }
  document.body.classList.toggle('leaving-face', !document.body.classList.contains('film-route') && (view === 'about' || view === 'contacts') && (next === 'portfolio' || next === 'home'));
  const changed = next !== view;
  const comingFromPanel = Boolean(view);
  view = next;
  document.body.dataset.view = next;
  for (const panel of $$('.panel')) {
    const current = panel.id === next;
    panel.inert = !current;
    panel.classList.toggle('active',current);
  }
  for (const a of $$('header a')) {
    const current = next === 'case' ? '/portfolio/' : next === 'home' ? '/' : '/' + next + '/';
    if (a.pathname === current) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  document.title = (cover ? cover.name : {home:'Portfolio',portfolio:'Work',about:'About',contacts:'Contacts'}[next]) + ' — Kiagus Arif Rahman';
  $('meta[name="description"]').content = cover ? cover.subtitle + '.' : "Kiagus Arif Rahman is an AI Engineer and Data Science undergraduate at ITS. He builds applications and workflows for operational work.";
  if (changed && next === 'about') $('#about').scrollTop = 0;
  updateWash();
  if (next === 'portfolio') {
    $('#portfolio').classList.remove('filmstrip-departed');
    renderGallery();
    if (!reduced && changed && comingFromPanel && mode === 'strip') enterFilmstrip();
  }
  if (next !== 'home') $('#intro').hidden = true;
  document.body.classList.toggle('headline-live', next === 'home' && $('#intro').hidden);
}
const blockedLinkAnimations = new WeakMap();
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || a.origin !== location.origin || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  if (transition && a.closest('header')) {
    blockedLinkAnimations.get(a)?.cancel();
    const frames = reduced
      ? [{opacity:1},{opacity:.62},{opacity:1}]
      : [0,-4,4,-3,2,0].map(x => ({transform:`translateX(${x}px)`}));
    blockedLinkAnimations.set(a, a.animate(frames, {duration:260, easing:'ease-out'}));
    return;
  }
  navigate(a.pathname + a.search);
});
window.addEventListener('popstate', () => {
  if (transition) pendingHistory = location.pathname + location.search;
  else changeRoute();
});
window.addEventListener('keydown', e => {
  if (e.target.closest('input,textarea,select')) return;
  if (view === 'portfolio' && mode === 'strip' && ['ArrowLeft','ArrowRight'].includes(e.key)) { e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); }
  if (view === 'case' && e.key === 'Escape') navigate('/portfolio/');
});
let gestureY = 0;
$('#home').addEventListener('touchstart', e => { gestureY = e.touches[0].clientY; }, {passive:true});
$('#home').addEventListener('touchend', e => {
  if (gestureY - e.changedTouches[0].clientY > 55) navigate('/portfolio/');
}, {passive:true});
$('#home').addEventListener('wheel', e => { if (e.deltaY > 12) navigate('/portfolio/'); }, {passive:true});
const timeFormat = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Jakarta',hour:'2-digit',minute:'2-digit'});
function updateClock(){ $('#clock').textContent = timeFormat.format(new Date()) + ' WIB'; }
updateClock(); setInterval(updateClock,15000);
$('form').addEventListener('submit',e => {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  location.href = document.querySelector('#contacts .channels a[href^="mailto:"]').href + '?subject=' + encodeURIComponent('Portfolio enquiry from ' + data.get('name')) + '&body=' + encodeURIComponent(data.get('message') + '\n\n' + data.get('name') + '\n' + data.get('reply'));
});
showRoute();

// Render the introduction from cached layers so a phone blends a handful of
// bitmaps per frame instead of repainting individual grains during the reveal.
const photo = $('#seated');
const face = new Image();
const bodyMask = new Image(); bodyMask.src='/assets/mask-seated.png';
const faceMask = new Image();
const eyes = new Image(); eyes.src='/assets/eyes.webp';
const intro = $('#intro');
const brushCanvas = document.createElement('canvas');
brushCanvas.className='touch-film';
brushCanvas.setAttribute('aria-hidden','true');
$('.stage').insertBefore(brushCanvas, transitionVideo);
const eyeBrushCanvas = document.createElement('canvas');
eyeBrushCanvas.className='touch-film eye-touch';
eyeBrushCanvas.setAttribute('aria-hidden','true');
$('.eyes').append(eyeBrushCanvas);
const introCanvas=document.createElement('canvas');
intro.prepend(introCanvas);
const introBrush=introCanvas.getContext('2d');
const startPage=view;
let stamps=[], brushFrame=0, cachedTarget='', cachedPattern, maskSurface, maskPixels;
const noise=document.createElement('canvas');noise.width=noise.height=112;
const noiseCtx=noise.getContext('2d'), pixels=noiseCtx.createImageData(112,112);
for(let i=0;i<pixels.data.length;i+=4){
  const n=Math.random()*255;pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=n;pixels.data[i+3]=255;
}
noiseCtx.putImageData(pixels,0,0);
document.documentElement.style.setProperty('--grain-image','url('+noise.toDataURL()+')');
// A light opacity variation inside the type keeps small strokes readable.
for(let i=0;i<pixels.data.length;i+=4) pixels.data[i+3]=pixels.data[i]<14 ? 145 : 230+Math.floor(pixels.data[i]/12);
noiseCtx.putImageData(pixels,0,0);
document.documentElement.style.setProperty('--type-grain','url('+noise.toDataURL()+')');

function sizeCanvas(c,w,h){c.width=w;c.height=h;return c.getContext('2d');}
function photoRect(img,w,h,kind){
  const sourceWidth=img.naturalWidth;
  const sourceHeight=img.naturalHeight;
  const scale=Math.max(w/sourceWidth,h/sourceHeight);
  const iw=sourceWidth*scale,ih=sourceHeight*scale;
  return [(w-iw)/2,(h-ih)/2,iw,ih];
}

function sampledPhoto(img,w,h,kind){
  const c=document.createElement('canvas'),ctx=sizeCanvas(c,w,h);
  ctx.drawImage(img,...photoRect(img,w,h,kind));return ctx.getImageData(0,0,w,h).data;
}
function makeGrains(img,w,h,kind,layers,lightPaper,outline){
  const src=sampledPhoto(img,w,h,kind);
  const textures=Array.from({length:layers},()=>{const c=document.createElement('canvas');sizeCanvas(c,w,h);return c;});
  const contexts=textures.map(c=>c.getContext('2d'));
  const step=Math.max(2,Math.sqrt(w*h/76000));
  for(let y=0;y<h;y+=step) for(let x=0;x<w;x+=step){
    const xx=Math.min(w-1,Math.floor(x+Math.random()*step)),yy=Math.min(h-1,Math.floor(y+Math.random()*step));
    const i=4*(yy*w+xx),lum=(src[i]*.30+src[i+1]*.59+src[i+2]*.11)/255;
    if(src[i+3]<96)continue;
    const subject=outline?outline[i+3]/255:1;
    const strength=lightPaper ? 1-lum : lum;
    if(Math.random()>Math.min(.98,strength*1.72)*(outline ? .23+.77*subject : 1))continue;
    const batch=Math.min(layers-1,Math.floor((.65*(1-strength)+.35*Math.random())*layers));
    const ctx=contexts[batch];
    ctx.fillStyle=lightPaper?'rgba(46,35,26,'+(.22+strength*.72)+')':'rgba(246,234,213,'+(.22+strength*.72)+')';
    ctx.fillRect(xx,yy,Math.random()*1.45+.65,Math.random()*1.45+.65);
  }
  return textures;
}
const eyeWindow=$('.eyes');
const eyePrint=$('.eye-print');
function sizeEyePrint() {
  const {width,height}=eyeWindow.getBoundingClientRect();
  placePortrait(eyePrint,eyeImageRect(width,height));
}
function updatePortraitFraming() {
  const narrow = mobilePortrait.matches;
  const still = narrow ? '/assets/portrait-close-mobile.webp' : '/assets/portrait-close-v2.webp';
  const print = narrow ? '/assets/portrait-print-mobile.webp' : '/assets/portrait-print.webp';
  face.src = still;
  faceMask.src = narrow ? '/assets/mask-close-mobile.png' : '/assets/mask-close.png';
  $('#contact-frame .frame-color').src = still;
  $('#contact-frame .frame-print').src = print;
  eyePrint.src = print;
  sizeEyePrint();
}
updatePortraitFraming();
mobilePortrait.addEventListener('change', updatePortraitFraming);
new ResizeObserver(sizeEyePrint).observe(eyeWindow);
function interactionTarget(x,y){
  if(view==='home')return {key:'body',img:photo,mask:bodyMask,left:0,top:0,w:innerWidth,h:innerHeight};
  if(view==='about' && $('#about').scrollTop < innerHeight*.42)return {key:'face',img:face,mask:faceMask,left:0,top:0,w:innerWidth,h:innerHeight};
  if(view==='contacts'){
    const r=$('.eyes').getBoundingClientRect();
    if(x>=r.left && x<=r.right && y>=r.top && y<=r.bottom)return {key:'eyes',img:eyes,left:r.left,top:r.top,w:Math.round(r.width),h:Math.round(r.height)};
  }
  return null;
}
function drawTouch(now){
  brushFrame=0;
  for (const c of [brushCanvas,eyeBrushCanvas]) c.getContext('2d').clearRect(0,0,c.width,c.height);
  const c=view==='contacts'?eyeBrushCanvas:brushCanvas;
  const brush=c.getContext('2d');
  stamps=stamps.filter(s=>s.view===view && now-s.t<1050);
  if(!stamps.length)return;
  for(const s of stamps){
    const t=(now-s.t)/1050,alpha=Math.min(1,(1-t)*1.45);
    const rad=s.radius*(1+.17*t),dx=s.x-s.target.left,dy=s.y-s.target.top;
    const patch=s.patch,pc=patch.getContext('2d'),side=patch.width;
    pc.clearRect(0,0,side,side);
    pc.fillStyle='#32271e';pc.fillRect(0,0,side,side);
    pc.drawImage(s.pattern,dx-rad,dy-rad,rad*2,rad*2,0,0,side,side);
    pc.globalCompositeOperation='destination-in';
    const mask=pc.createRadialGradient(side/2,side/2,side*.20,side/2,side/2,side*.5);
    mask.addColorStop(0,'black');mask.addColorStop(1,'transparent');pc.fillStyle=mask;pc.fillRect(0,0,side,side);
    if(s.mask) pc.drawImage(s.mask,dx-rad,dy-rad,rad*2,rad*2,0,0,side,side);
    pc.globalCompositeOperation='source-over';
    brush.globalAlpha=alpha;
    brush.drawImage(patch,dx-rad,dy-rad,rad*2,rad*2);
  }
  brushFrame=requestAnimationFrame(drawTouch);
}
function touchPortrait(e){
  if(reduced || !intro.hidden || transition || e.target.closest('a,button,input,textarea,summary'))return;
  const target=interactionTarget(e.clientX,e.clientY);
  if(!target?.img.naturalWidth)return;
  const now=performance.now(),last=stamps[stamps.length-1];
  if(last && e.type==='pointermove' && now-last.t<38)return;
  const key=[target.key,target.w,target.h].join('-');
  if(cachedTarget!==key){
    if(target.mask && !target.mask.naturalWidth) return;
    cachedPattern=makeGrains(target.img,target.w,target.h,target.key,1,false)[0];
    maskSurface=null;maskPixels=null;
    if(target.mask){
      maskSurface=document.createElement('canvas');
      const maskContext=sizeCanvas(maskSurface,target.w,target.h);
      maskContext.drawImage(target.mask,...photoRect(target.mask,target.w,target.h));
      maskPixels=maskContext.getImageData(0,0,target.w,target.h).data;
    }
    cachedTarget=key;
  }
  const x=Math.floor(e.clientX-target.left),y=Math.floor(e.clientY-target.top);
  if(maskPixels && maskPixels[4*(y*target.w+x)+3]<45)return;
  const c=view==='contacts'?eyeBrushCanvas:brushCanvas;
  if(c.width!==target.w || c.height!==target.h)sizeCanvas(c,target.w,target.h);
  const patch=document.createElement('canvas');sizeCanvas(patch,144,144);
  stamps.push({x:e.clientX,y:e.clientY,radius:Math.min(100,innerWidth*.17),view,t:now,target,pattern:cachedPattern,patch,mask:maskSurface});
  if(stamps.length>9)stamps.shift();
  if(!brushFrame)brushFrame=requestAnimationFrame(drawTouch);
}
document.addEventListener('pointerdown',touchPortrait,{passive:true});document.addEventListener('pointermove',touchPortrait,{passive:true});
let timer;
addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(()=>{stamps=[];centerCover(active);},100);});
function finishIntro(){
  intro.hidden=true;document.body.classList.toggle('headline-live',view==='home');
  document.body.classList.remove('opening');
}
function introCloud(img, mask, width, height, pale) {
  const pixels=sampledPhoto(img,width,height);
  const outline=mask?.naturalWidth ? sampledPhoto(mask,width,height) : null;
  const groups=Array.from({length:7},()=>[]);
  const spacing=Math.max(1.9,Math.sqrt(width*height/34000));
  for(let y=0;y<height;y+=spacing) for(let x=0;x<width;x+=spacing){
    const px=Math.min(width-1,Math.floor(x+Math.random()*spacing));
    const py=Math.min(height-1,Math.floor(y+Math.random()*spacing));
    const i=4*(py*width+px);
    const subject=outline ? outline[i+3]>110 : true;
    const light=(pixels[i]*.30+pixels[i+1]*.59+pixels[i+2]*.11)/255;
    const strength=pale ? 1-light : light;
    if(Math.random()>Math.min(.97,(subject?.43:.03)+strength*(subject?1.36:.60))) continue;
    const start=(subject?.20:1.77)+Math.random()*(subject?.74:.55);
    const travel=(subject?.60:.47)+Math.random()*.24;
    const angle=Math.random()*Math.PI*2;
    const radius=(.12+Math.random()*.31)*Math.min(width,height);
    groups[Math.min(6,Math.floor(strength*7))].push({
      x:px,y:py,start,travel,
      dx:Math.cos(angle)*radius,dy:Math.sin(angle)*radius+height*.065,
      size:.64+Math.random()*1.15,
    });
  }
  return groups;
}
function drawIntroCloud(groups, time, development, pale) {
  const remaining=1-development;
  if(remaining<.01)return;
  for(let index=0;index<groups.length;index++){
    introBrush.fillStyle=pale?'#32261b':'#e9e5df';
    introBrush.globalAlpha=(.20+index*.108)*remaining;
    for(const dot of groups[index]){
      if(time<dot.start)continue;
      const progress=Math.min(1,(time-dot.start)/dot.travel);
      const distance=(1-progress)**2;
      const spiral=Math.sin(progress*Math.PI)*distance;
      const x=dot.x+dot.dx*distance+dot.dy*.48*spiral;
      const y=dot.y+dot.dy*distance-dot.dx*.48*spiral;
      const size=dot.size*Math.min(1,.32+progress*2.5);
      introBrush.fillRect(x,y,size,size);
    }
  }
}
async function startIntro(){
  if(reduced || !['home','about'].includes(startPage)){finishIntro();return;}
  const pale=startPage==='about';
  const img=pale?face:photo;
  const mask=pale?faceMask:bodyMask;
  intro.hidden=false;
  intro.classList.toggle('pale',pale);
  document.body.classList.add('opening');
  // Wait for the subject mask so no room particles can appear in the first pass.
  try{await img.decode();await mask.decode().catch(()=>{});}catch{finishIntro();return;}
  if(view!==startPage || intro.hidden){finishIntro();return;}
  const width=innerWidth,height=innerHeight;
  sizeCanvas(introCanvas,width,height);
  const groups=introCloud(img,mask,width,height,pale);
  const rect=photoRect(img,width,height);
  const ease=value=>{
    const p=Math.max(0,Math.min(1,value));
    return p*p*(3-2*p);
  };
  const start=performance.now();
  intro.classList.add('forming');
  function animate(now){
    if(view!==startPage || intro.hidden){finishIntro();return;}
    const t=(now-start)/1000;
    introBrush.clearRect(0,0,width,height);
    const exposure=ease((t-2.52)/.78);
    const color=ease((t-2.87)/.61);
    if(exposure>0){
      introBrush.globalAlpha=exposure;
      introBrush.filter='grayscale('+(1-color)+') brightness('+(.64+color*.36)+')';
      introBrush.drawImage(img,...rect);
      introBrush.filter='none';
    }
    drawIntroCloud(groups,t,exposure,pale);
    intro.style.opacity=String(1-ease((t-3.21)/.53));
    if(t>3.29)document.body.classList.remove('opening');
    if(t>3.33 && view==='home')document.body.classList.add('headline-live');
    if(t<3.77)requestAnimationFrame(animate);
    else finishIntro();
  }
  requestAnimationFrame(animate);
}

startIntro();

if (!reduced && 'IntersectionObserver' in window) {
  const canvas=document.createElement('canvas');
  canvas.className='title-dots';
  canvas.setAttribute('aria-hidden','true');
  document.body.append(canvas);
  const brush=canvas.getContext('2d');
  document.body.classList.add('particle-enabled');

  const selector=[
    '#home .particle-title','#about .bio-hero h2','#about .bio-hero p',
    '#about .reading h3','#about .reading h4','#about .reading p','#about .reading dt','#about .reading dd',
    '#about .reading summary',
    '#about .reading .dark-button',
  ].join(',');
  const entries=new Map($$(selector).map(element=>{
    const entry={element, panel:element.closest('.panel'), visible:false, shown:false};
    element.classList.add('dots-wait');
    return [element,entry];
  }));
  const running=new Map();
  const finePointer=matchMedia('(hover: hover) and (pointer: fine)');
  let frame=0;

  function sample(element) {
    const rect=element.getBoundingClientRect();
    if (!rect.width || !rect.height) return {points:[],lines:[]};
    const image=document.createElement('canvas');
    image.width=Math.ceil(rect.width);
    image.height=Math.ceil(rect.height);
    const ctx=image.getContext('2d',{willReadFrequently:true});
    const range=document.createRange();
    const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);
    const lines=[];
    for (let text=walker.nextNode();text;text=walker.nextNode()) {
      const style=getComputedStyle(text.parentElement);
      ctx.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
      ctx.letterSpacing=style.letterSpacing==='normal' ? '0px' : style.letterSpacing;
      ctx.fillStyle=style.color;
      for (const word of text.textContent.matchAll(/\S+/g)) {
        range.setStart(text,word.index);
        range.setEnd(text,word.index+word[0].length);
        const box=range.getBoundingClientRect();
        if (!box.width) continue;
        const top=box.top-rect.top;
        let line=lines.find(row=>Math.abs(row.top-top)<box.height*.45);
        if(!line) {
          line={top,left:Infinity,right:-Infinity};
          lines.push(line);
        }
        line.left=Math.min(line.left,box.left-rect.left);
        line.right=Math.max(line.right,box.right-rect.left);
        const ascent=ctx.measureText(word[0]).fontBoundingBoxAscent || parseFloat(style.fontSize)*.8;
        ctx.fillText(word[0],box.left-rect.left,box.top-rect.top+ascent);
      }
    }
    lines.sort((a,b)=>a.top-b.top);
    const pixels=ctx.getImageData(0,0,image.width,image.height).data;
    const step=Math.max(2,Math.sqrt(image.width*image.height/7200));
    const points=[];
    for (let y=0;y<image.height;y+=step) for(let x=0;x<image.width;x+=step) {
      const i=(Math.floor(y)*image.width+Math.floor(x))*4;
      if (pixels[i+3]<115) continue;
      const angle=Math.random()*Math.PI*2;
      const travel=22+Math.random()*54;
      const line=lines.findLastIndex(row=>y>=row.top-1);
      points.push({
        x,y,line:Math.max(0,line),size:step*.78,color:'rgb('+pixels[i]+','+pixels[i+1]+','+pixels[i+2]+')',
        dx:Math.cos(angle)*travel,dy:Math.sin(angle)*travel,
        start:Math.random(),
      });
    }
    return {points,lines};
  }

  function revealText(element, lines, progress, rect) {
    const row=Math.min(lines.length-1,Math.floor(progress));
    const line=lines[row];
    const top=row===0 ? -2 : line.top;
    const bottom=lines[row+1]?.top ?? rect.height+2;
    const edge=line.left+(line.right-line.left+2)*(progress-row);
    const right=rect.width+2;
    element.style.clipPath=`polygon(-2px -2px,${right}px -2px,${right}px ${top}px,${edge}px ${top}px,${edge}px ${bottom}px,-2px ${bottom}px)`;
  }

  function finish(entry) {
    entry.element.classList.remove('dots-wait','dots-active');
    entry.element.style.removeProperty('--text-opacity');
    entry.element.style.removeProperty('clip-path');
    entry.element.style.removeProperty('mask-image');
    running.delete(entry);
  }

  function draw(now) {
    frame=0;
    const width=innerWidth,height=innerHeight;
    if(canvas.width!==width || canvas.height!==height){
      canvas.width=width;
      canvas.height=height;
    }
    brush.clearRect(0,0,width,height);
    for (const [entry,motion] of running) {
      const {element,panel}=entry;
      if (!panel.classList.contains('active') || !entry.visible || transition) {
        finish(entry);
        continue;
      }
      if (now<motion.start) continue;
      const t=Math.min(1,(now-motion.start)/motion.duration);
      if (t===1) {
        finish(entry);
        continue;
      }
      const rect=element.getBoundingClientRect();
      const readProgress=Math.min(motion.lines.length, Math.max(0,(t-.53)/.44)*motion.lines.length);
      const breakup=motion.hit ? Math.sin(Math.PI*t**.64) : 0;
      if(motion.hit) {
        const {x,y}=motion.hit;
        element.style.setProperty('--text-opacity',1);
        element.style.maskImage=`radial-gradient(circle at ${x}px ${y}px,rgba(0,0,0,${1-breakup}) 0 42px,#000 105px)`;
      } else {
        element.style.setProperty('--text-opacity',t>.53 ? 1 : 0);
        revealText(element,motion.lines,readProgress,rect);
      }
      for (const dot of motion.points) {
        const targetX=rect.left+dot.x,targetY=rect.top+dot.y;
        let x,y;
        if (motion.hit) {
          const dx=dot.x-motion.hit.x, dy=dot.y-motion.hit.y;
          const distance=Math.hypot(dx,dy);
          const local=Math.max(0,Math.min(1,(105-distance)/63));
          if(!local) continue;
          const scatter=breakup*local;
          brush.globalAlpha=scatter;
          x=targetX+(dot.dx*.66+dx*.44)*scatter;
          y=targetY+(dot.dy*.66+dy*.44)*scatter;
        } else {
          const line=motion.lines[dot.line];
          const across=Math.max(0,Math.min(1,(dot.x-line.left)/Math.max(1,line.right-line.left)));
          const settle=.53+.44*(dot.line+across)/motion.lines.length;
          const travel=.46+dot.start*.06;
          const arrival=Math.max(0,Math.min(1,(t-settle+travel)/travel));
          if(arrival===0 || t>settle+.07) continue;
          const approach=arrival*arrival*(3-2*arrival);
          const fromX=-32+dot.start*50;
          const fromY=-30-dot.start*54;
          // Both turns share a rhythm; a small amount of spread preserves the visible stream.
          const envelope=Math.sin(arrival*Math.PI);
          const swing=Math.sin(arrival*Math.PI*2)*envelope;
          const strength=swing>0 ? Math.min(width*.44,235) : Math.min(width*.32,180,40+targetX*.6);
          x=fromX+(targetX-fromX)*approach+strength*swing+dot.dx*.23*envelope;
          y=fromY+(targetY-fromY)*approach+95*swing+dot.dy*.23*envelope;
          brush.globalAlpha=Math.min(1,arrival*7)*Math.min(1,Math.max(0,(settle+.07-t)/.07));
        }
        brush.fillStyle=dot.color;
        brush.fillRect(x,y,dot.size,dot.size);
      }
    }
    if (running.size) frame=requestAnimationFrame(draw);
  }

  function launch(entry, delay=0, hit=null) {
    const {points,lines}=sample(entry.element);
    if (!points.length || !lines.length) {
      finish(entry);
      return;
    }
    if(hit && !points.some(dot=>Math.hypot(dot.x-hit.x,dot.y-hit.y)<105)) return;
    if(hit) entry.element.style.setProperty('--text-opacity',1);
    entry.element.classList.add('dots-active');
    running.set(entry,{points,lines,hit,start:performance.now()+delay,duration:hit?520:Math.min(2500,1270+lines.length*150)});
    if(!frame) frame=requestAnimationFrame(draw);
  }

  function revealVisible() {
    if (!intro.hidden || document.body.classList.contains('film-route') || document.body.classList.contains('framing-contact')) return;
    const ready=[];
    for (const entry of entries.values()) {
      if (!entry.panel.classList.contains('active')) {
        if (entry.shown) {
          finish(entry);
          entry.shown=false;
          entry.element.classList.add('dots-wait');
        }
        continue;
      }
      if (!entry.visible || entry.shown) continue;
      entry.shown=true;
      ready.push({entry,bounds:entry.element.getBoundingClientRect()});
    }
    ready.sort((a,b)=>a.bounds.top-b.bounds.top || a.bounds.left-b.bounds.left);
    ready.forEach(({entry},i)=>launch(entry,i*120));
  }

  const observer=new IntersectionObserver(changes=>{
    for(const change of changes) entries.get(change.target).visible=change.isIntersecting;
    revealVisible();
  },{threshold:.08});
  const stateObserver=new MutationObserver(revealVisible);
  stateObserver.observe(document.body,{attributes:true,attributeFilter:['class','data-view']});
  stateObserver.observe(intro,{attributes:true,attributeFilter:['hidden']});
  for(const [element,entry] of entries) {
    observer.observe(element);
    element.addEventListener('focusin',()=>{
      entry.shown=true;
      finish(entry);
    });
    element.addEventListener('pointermove',event=>{
      if(!finePointer.matches || event.pointerType!=='mouse' || !entry.shown || running.has(entry)) return;
      const bounds=element.getBoundingClientRect();
      const hit={x:event.clientX-bounds.left,y:event.clientY-bounds.top};
      if(entry.lastHit && Math.hypot(hit.x-entry.lastHit.x,hit.y-entry.lastHit.y)<36) return;
      entry.lastHit=hit;
      launch(entry,0,hit);
    });
    element.addEventListener('pointerleave',()=>{entry.lastHit=null;});
  }
}
