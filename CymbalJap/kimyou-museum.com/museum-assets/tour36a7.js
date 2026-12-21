(() => {
  const root = document.documentElement
  const hero = document.querySelector('.hero')
  const photo = hero.querySelector('.photo')
  const scene = photo.querySelector('.landscape')
  const canvas = scene.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const rows = [...document.querySelectorAll('#exhibits .row')]
  const num = n => String(n).padStart(2,'0')
  const names = {
    close: ['閉じる','Close','关闭','닫기','關閉'],
    back: ['前の写真','Previous image','上一张','이전 사진','上一張'],
    next: ['次の写真','Next image','下一张','다음 사진','下一張'],
  }
  const tr = key => names[key][['ja','en','zh-CN','ko','zh-TW'].indexOf(root.lang)] || names[key][0]
  const icons = {
    close:'M5 5l14 14M19 5 5 19',back:'M21 12H3l7-7M3 12l7 7',next:'M3 12h18l-7-7m7 7-7 7'
  }
  function icon(el,key) {
    el.dataset.tool = key
    el.setAttribute('aria-label',tr(key))
    el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[key]+'"/></svg>'
  }
  function button(container,key,fn) {
    const el = document.createElement('button')
    el.className = 'round'
    icon(el,key)
    el.addEventListener('click',fn)
    container.append(el)
    return el
  }

  // The original photograph stays intact under a transparent atmospheric layer.
  let skyWidth, skyHeight, side, originX, originY
  let time = 0, lastTime, frame, inView = true, drift = 0
  function setPaused(state) {
    paused = state
    syncClips()
    root.classList.toggle('stillPage', state)
    label()
    if (state) {
      scene.style.transform = ''
      hero.style.removeProperty('--drift')
      ctx?.clearRect(0,0,canvas.width,canvas.height)
    }
    updateClock()
  }
  motion.onclick = () => {until=0;setPaused(!paused)}
  reduced.addEventListener('change', () => setPaused(reduced.matches))

  function resizeSky() {
    skyWidth = scene.clientWidth
    skyHeight = scene.clientHeight
    if (!skyWidth || !skyHeight) return
    const pixel = Math.min(devicePixelRatio,1.6,1550/Math.max(skyWidth,skyHeight))
    canvas.width = Math.round(skyWidth*pixel)
    canvas.height = Math.round(skyHeight*pixel)
    side = Math.max(skyWidth,skyHeight)
    const [x,y] = getComputedStyle(scene.querySelector('img')).objectPosition.split(' ').map(parseFloat)
    originX = (skyWidth-side)*x/100
    originY = (skyHeight-side)*y/100
    canvas.style.visibility = 'visible'
  }
  function atmosphere(s) {
    if (!ctx || !side) return
    ctx.clearRect(0,0,canvas.width,canvas.height)
    const k = canvas.width/skyWidth
    ctx.save()
    ctx.scale(k,k)
    ctx.translate(originX,originY)
    ctx.scale(side/1536,side/1536)
    // A small flock banks into the distance above the roofline.
    for (let i=0;i<6;i++) {
      const u = (s+4-i*.38)%23/17
      if (u<0 || u>1) continue
      const x = 100+1240*u
      const y = 290-180*u-48*Math.sin(u*Math.PI)+[0,23,-18,9,39,-32][i]+8*Math.sin(s*.74+i)
      const size = (1.13-.58*u)*(1-i*.045)
      const wing = 6*Math.sin(s*6.7+i*2.4)*(.5+.5*Math.sin(s*1.8+i)) - 2
      ctx.save()
      ctx.translate(x,y)
      ctx.scale(size,size)
      ctx.rotate(.14*Math.sin(s*.82+i))
      ctx.globalAlpha = Math.min(1,u*7,(1-u)*7)*.74
      ctx.fillStyle = '#101d2b'
      ctx.beginPath()
      ctx.moveTo(-14,wing)
      ctx.quadraticCurveTo(-5,wing-4,0,0)
      ctx.quadraticCurveTo(5,wing-4,14,wing)
      ctx.quadraticCurveTo(6,wing-1,0,3)
      ctx.quadraticCurveTo(-6,wing-1,-14,wing)
      ctx.fill()
      ctx.restore()
    }
    // Diffuse vapour rises from the pool and disperses in the breeze.
    if (originY+side*.69<skyHeight) {
      for (let i=0;i<24;i++) {
        const u=(s/(5+i%5)+i*.618)%1
        const x=635+(i*139)%510+42*u+16*Math.cos(i+s*.61)
        const y=1290-172*u
        ctx.save()
        ctx.translate(x,y)
        ctx.scale(48+u*58,20+u*50)
        const haze=ctx.createRadialGradient(0,0,0,0,0,1)
        haze.addColorStop(0,'rgba(235,242,249,.16)')
        haze.addColorStop(1,'rgba(235,242,249,0)')
        ctx.globalAlpha=Math.sin(Math.PI*u)
        ctx.fillStyle=haze
        ctx.fillRect(-1,-1,2,2)
        ctx.restore()
      }
    }
    ctx.restore()
  }
  function tick(now) {
    frame = requestAnimationFrame(tick)
    if (now-lastTime<32) return
    time+=Math.min(65,now-lastTime)/1000
    lastTime=now
    const scale=1.005+.062*Math.exp(-time*.82)+.014*(1-Math.cos(time*.29))+drift*.105
    scene.style.transform='scale('+scale+')'
    atmosphere(time)
  }
  function updateClock() {
    cancelAnimationFrame(frame)
    if (!paused && inView && !document.hidden && !viewer.open) {
      lastTime=performance.now()
      frame=requestAnimationFrame(tick)
    }
  }

  const viewer = document.createElement('dialog')
  viewer.className = 'viewer'
  viewer.setAttribute('aria-labelledby','viewerTitle')
  viewer.innerHTML = '<div class="viewerBar"><h2 class="viewerTitle" id="viewerTitle"></h2></div><div class="viewerStage"></div><div class="viewerFoot"><output aria-live="polite"></output></div>'
  document.body.append(viewer)
  const stage = viewer.querySelector('.viewerStage')
  const foot = viewer.querySelector('.viewerFoot')
  const close = button(viewer.querySelector('.viewerBar'),'close',()=>viewer.close())
  const prev = button(foot,'back',()=>slide(-1))
  foot.prepend(prev)
  button(foot,'next',()=>slide(1))
  let active,index,count,origin,opening
  const ease = 'cubic-bezier(.22,.8,.24,1)'
  function position() {
    if (!viewer.open) return
    const w=stage.clientWidth,h=stage.clientHeight
    stage.style.setProperty('--fw', Math.min(w,h*4/3)+'px')
  }
  function render(direction=0) {
    viewer.querySelector('h2').textContent = active.querySelector('h3').textContent
    foot.querySelector('output').textContent=num(index+1)+' / '+num(count)
    const shot = active.querySelector('.shots').children[index].cloneNode(true)
    const img=shot.querySelector('img')||shot
    img.loading='eager'
    stage.replaceChildren(shot)
    if (direction && !paused) stage.animate([{opacity:.25,transform:'translateX('+direction*28+'px)'},{opacity:1,transform:'none'}],{duration:460,easing:ease})
    position()
  }
  function show(row,start) {
    active=row
    index=start
    count=row.querySelector('.shots').children.length
    origin=row.querySelector('.shots')
    viewer.showModal()
    close.focus({preventScroll:true})
    updateClock()
    render()
    if (!paused) {
      const bounds=row.querySelector('.shots').getBoundingClientRect()
      const clip='inset('+[bounds.top,innerWidth-bounds.right,innerHeight-bounds.bottom,bounds.left].map(n=>Math.max(0,n)+'px').join(' ')+')'
      opening=viewer.animate([{clipPath:clip,opacity:.45},{clipPath:'inset(0px)',opacity:1}],{duration:540,easing:ease})
    }
  }
  function slide(n) {
    index=(index+n+count)%count
    render(n)
  }
  viewer.addEventListener('close',()=>{
    opening?.cancel()
    if (active) active.querySelectorAll('.picker button')[index].click()
    stage.replaceChildren()
    origin.focus({preventScroll:true})
    updateClock()
  })
  viewer.addEventListener('keydown',e=>{
    if (e.key==='ArrowLeft'||e.key==='ArrowRight') {e.preventDefault();slide(e.key==='ArrowLeft'?-1:1)}
  })
  let down
  stage.onpointerdown=e=>{down=e.clientX;stage.setPointerCapture(e.pointerId)}
  stage.onpointercancel=()=>{down=null}
  stage.onpointerup=e=>{
    if (down==null) return
    const dx=e.clientX-down
    if (Math.abs(dx)>42) slide(dx<0?1:-1)
    down=null
  }
  new ResizeObserver(position).observe(stage)
  new ResizeObserver(resizeSky).observe(scene)
  document.addEventListener('visibilitychange',updateClock)
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;updateClock()}).observe(hero)
  // The rail has three copies for continuous scrolling. Share one player per game.
  const visible = new Set()
  const players = new Map()
  function syncClips() {
    const active = !paused && !document.hidden && !navigator.connection?.saveData && !document.querySelector('dialog[open]')
    for (const video of players.values()) {
      if (!active || !visible.has(video.parentElement)) video.pause()
    }
    if (!active) return
    for (const figure of visible) {
      const src = figure.dataset.clip
      let video = players.get(src)
      if (!video) {
        video = document.createElement('video')
        video.muted = video.defaultMuted = video.loop = video.playsInline = true
        video.disablePictureInPicture = true
        video.setAttribute('aria-hidden','true')
        video.addEventListener('playing', () => video.classList.add('playing'))
        video.addEventListener('error', () => video.classList.remove('playing'))
        video.src = src
        players.set(src, video)
      }
      if (video.parentElement !== figure) figure.querySelector('img').after(video)
      // Leave the first frame visible when the browser blocks inline playback.
      if (video.paused && !video.error) video.play().catch(() => {})
    }
  }
  const clipObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target)
      else visible.delete(entry.target)
    }
    syncClips()
  })
  rail.querySelectorAll('figure[data-clip]').forEach(figure => clipObserver.observe(figure))
  document.addEventListener('visibilitychange',syncClips)
  window.addEventListener('pageshow',syncClips)
  navigator.connection?.addEventListener('change',syncClips)
  new MutationObserver(syncClips).observe(document.body,{attributes:true,subtree:true,attributeFilter:['open']})
  setPaused(paused)

  // Exhibition plates and the scrolling index.
  const logo=document.querySelector('header .logo svg').cloneNode(true)
  logo.classList.add('signature')
  logo.setAttribute('aria-hidden','true')
  logo.querySelectorAll('g > *').forEach(path=>path.setAttribute('pathLength','1'))
  document.querySelector('#about').append(logo)
  rows.forEach(row=>{
    const key=row.querySelector('h3').dataset.i18n
    if (!row.id) row.id=key
    const shots=row.querySelector('.shots')
    const picker=row.querySelector('.picker')
    const current=()=>Math.min(shots.children.length-1,Math.round(shots.scrollLeft/Math.max(1,shots.clientWidth)))
    function refresh(){picker.dataset.count=num(current()+1)+' / '+num(shots.children.length)}
    refresh()
    shots.addEventListener('scroll',refresh,{passive:true})
    shots.addEventListener('click',e=>{
      const shot=e.target.closest('.shots > *')
      if (shot) show(row,[...shots.children].indexOf(shot))
    })
    shots.onkeydown=e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight') {
        e.preventDefault()
        const change=e.key==='ArrowLeft'?-1:1
        picker.children[(current()+change+shots.children.length)%shots.children.length].click()
      }
    }
    linkClips(key,row.id)
  })
  for (const title of document.querySelectorAll('.wc-list strong[data-i18n]')) {
    linkClips(title.dataset.i18n,'toilet','WC')
  }
  function linkClips(key,target,badge) {
    rail.querySelectorAll('figcaption[data-i18n="'+key+'"]').forEach((caption,j)=>{
      const figure=caption.parentNode
      if (badge) figure.dataset.badge=badge
      const link=document.createElement('a')
      link.href='#'+target
      if (figure.closest('[aria-hidden]')) link.tabIndex=-1
      caption.id='plate-'+key+'-'+j
      link.setAttribute('aria-labelledby',caption.id)
      figure.append(link)
    })
  }
  rail.addEventListener('focusin',e=>{
    if (e.target.matches('a:focus-visible') && !paused) setPaused(true)
  })
  new MutationObserver(()=>{
    document.querySelectorAll('[data-tool]').forEach(el=>el.setAttribute('aria-label',tr(el.dataset.tool)))
  }).observe(root,{attributes:true,attributeFilter:['lang']})

  const appear=new IntersectionObserver(entries=>{
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('seen')
      appear.unobserve(entry.target)
    }
  },{rootMargin:'0px 0px -4% 0px'})
  for (const item of [...rows,...document.querySelectorAll('#about,#news,#visit')]) {
    item.classList.add('reveal')
    appear.observe(item)
  }
  const nav=[...document.querySelectorAll('nav a')].map(a=>[a,document.querySelector(a.hash)])
  let scheduled=false
  function scrollUpdate() {
    scheduled=false
    const y=Math.max(0,scrollY),height=innerHeight
    const activeSection=nav.filter(([,section])=>section.getBoundingClientRect().top<=height*.36).at(-1)
    const progress=Math.min(1,y/Math.max(1,root.scrollHeight-height))
    root.style.setProperty('--read',progress)
    for (const pair of nav) {
      if (pair===(progress>.995?nav.at(-1):activeSection)) pair[0].setAttribute('aria-current','location')
      else pair[0].removeAttribute('aria-current')
    }
    drift=Math.min(1,y/Math.max(hero.offsetHeight,1))
    if (!paused && inView) hero.style.setProperty('--drift',drift*height*.115+'px')
  }
  function requestUpdate(){if(!scheduled){scheduled=true;requestAnimationFrame(scrollUpdate)}}
  addEventListener('scroll',requestUpdate,{passive:true})
  addEventListener('resize',requestUpdate)
  new ResizeObserver(requestUpdate).observe(document.body)
  root.classList.add('tour')
  scrollUpdate()
})()
