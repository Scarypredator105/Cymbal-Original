// 投稿は端末の共有メニューまたはInstagramで本人が行う。画像と動画は端末内で扱う。
(() => {
  const $ = selector => document.querySelector(selector)
  const social = window.MobSocial
  if ($('#shareIG') && !social) return
  const words = {
    ja:['共有先でInstagramを選んでください。表示されない場合は、保存してInstagramで投稿できます。','共有する','保存する','Instagramを開く','閉じる','保存して、Instagramの投稿画面から選んでください。','準備中…','もう一度お試しください。'],
    en:['Choose Instagram in the share menu, or save the file and post it on Instagram.','Share','Save','Open Instagram','Close','Save the file and select it in Instagram.','Preparing…','Please try again.'],
    ko:['공유 메뉴에서 Instagram을 선택하세요. 없다면 저장 후 Instagram에 게시하세요.','공유','저장','Instagram 열기','닫기','저장한 후 Instagram에서 선택하세요.','준비 중…','다시 시도해 주세요.'],
    zh:['请在分享菜单中选择 Instagram，或保存后在 Instagram 发布。','分享','保存','打开 Instagram','关闭','请保存后在 Instagram 中选择。','准备中…','请重试。'],
    hant:['請在分享選單中選擇 Instagram，或儲存後在 Instagram 發布。','分享','儲存','開啟 Instagram','關閉','請儲存後在 Instagram 中選取。','準備中…','請再試一次。']
  }
  const style = document.createElement('style')
  style.textContent = `
    button.km-ig{all:unset;box-sizing:border-box;cursor:pointer;pointer-events:auto;touch-action:manipulation;
      display:flex;align-items:center;justify-content:center;gap:7px;min-height:44px;padding:0 14px;
      margin:8px auto;border-radius:24px;background:linear-gradient(115deg,#992644,#8c2262,#573092);
      color:white;font:600 15px/1.3 sans-serif;letter-spacing:normal}
    button.km-ig:focus-visible{outline:3px solid #e19c50;outline-offset:2px}
    button.km-ig svg{display:block;width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9}
    #kmPanel button.km-ig{width:100%;border-radius:8px;margin-bottom:0}
    #complete button.km-ig{margin:0;width:100%}
    #shareBox .actions button.km-ig,#photo .row button.km-ig{flex:0 0 44px;min-width:44px;padding:0;margin:0}
    #photo .row{flex-wrap:wrap;justify-content:center}
    #share.share+.km-ig{position:fixed;z-index:4;right:calc(env(safe-area-inset-right,0px) + 165px);top:calc(env(safe-area-inset-top,0px) + 12px);width:44px;padding:0;margin:0;border-radius:12px}
  `
  if (social) style.textContent += `
    #shareBox #shareUrl{overflow-wrap:anywhere}
    #result .res-btns{flex-wrap:wrap}
    #clr #clip .row .km-ig{grid-column:1/-1;width:100%;margin:0}
    #shareRow{flex-wrap:wrap}
  `
  document.head.append(style)
  const host = document.createElement('div')
  const root = host.attachShadow({mode:'open'})
  root.innerHTML = `<style>
    dialog{box-sizing:border-box;width:min(380px,94vw);max-height:92dvh;padding:18px;margin:auto;overflow:auto;
      touch-action:pan-y;overscroll-behavior:contain;background:#171519;color:white;border:1px solid #ffffff36;
      border-radius:18px;letter-spacing:normal;font:14px/1.55 sans-serif;text-align:center}
    dialog::backdrop{background:#000b}
    header,section{display:flex;justify-content:space-between;align-items:center;gap:8px}
    header{font-size:18px;margin-bottom:10px}
    button,a{display:block;cursor:pointer;font:600 14px/1.4 sans-serif;text-decoration:none;color:white;
      background:#38343d;padding:12px 6px;border:0;border-radius:10px;touch-action:manipulation}
    header button{padding:10px 14px}
    section>*{flex:1}
    section button{background:#94305f}
    footer a{background:transparent;text-decoration:underline;text-underline-offset:4px}
    img,video{display:block;margin:auto;max-width:100%;max-height:44dvh;border-radius:8px;user-select:auto;-webkit-touch-callout:default}
    [hidden]{display:none}
  </style><dialog aria-label="Instagram"><header><b>Instagram</b><button type="button"></button></header>
    <main></main><p role="status"></p><section><button type="button"></button><a download></a></section>
    <footer><a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer"></a></footer></dialog>`
  document.body.append(host)
  const get = selector => root.querySelector(selector)
  const dialog = get('dialog'), preview = get('main'), status = get('p'), send = get('section button'), save = get('a[download]')
  const stop = event => event.stopPropagation()
  const isolate = node => {
    for (const type of ['pointerdown','pointerup','touchstart','touchend','keydown','keyup','wheel','click']) node.addEventListener(type,stop)
  }
  isolate(host)
  get('header button').onclick = () => dialog.close()
  let generation = 0
  dialog.onclose = () => {
    preview.querySelector('video')?.pause()
    generation++
    preview.replaceChildren()
    if (save.href) URL.revokeObjectURL(save.href)
    save.removeAttribute('href')
    send.onclick = null
  }

  // リンクだけの展示は、公開用の記録文と館のメインビジュアルから縦長の画像を作る。
  async function card(message) {
    const canvas = document.createElement('canvas')
    canvas.width = 1080
    canvas.height = 1920
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#0c1924'
    ctx.fillRect(0,0,1080,1920)
    const image = new Image()
    const art = {domino:'dog0.webp',natto:'natto0.jpg',cinema:'cinema0.jpg',suisosui:'suisosui0.jpg',suizokukan:'aqua0.jpg',bosses:'bosses0.jpg'}
    image.src = '/museum-assets/'+(social ? art[social.room] || social.room+'-strip.webp' : 'lakeside.webp')
    try {
      await image.decode()
      const scale = Math.max(1080/image.width,1050/image.height)
      ctx.drawImage(image,(1080-image.width*scale)*.66,0,image.width*scale,image.height*scale)
    } catch {}
    const shade = ctx.createLinearGradient(0,490,0,social ? 900 : 1070)
    shade.addColorStop(0,'#0c192400')
    shade.addColorStop(1,'#0c1924')
    ctx.fillStyle = shade
    ctx.fillRect(0,0,1080,1920)
    ctx.fillStyle = '#fffaf0'
    ctx.font = 'bold 32px sans-serif'
    ctx.fillText('M U S E U M   O F   T H E   B I Z A R R E',78,876)
    const lines = []
    const title = social ? social.title(social.room) : document.title.split(/[｜|]/)[0].trim()
    const text = message.replace(/https?:\/\/\S+/g,'').replace(/#[^\s#]+/g,'').trim() || title
    // 英単語・韓国語の語節・カンマ入りのスコアを途中で割らない。
    const units = /[0-9]+(?:[.,:/][0-9]+)*(?:個|枚|張|圈|回|次|秒|점|개|회|pt|%)?|[a-zA-Z가-힣]+(?:[’'-][a-zA-Z]+)*|\P{M}\p{M}*/gu
    for (let size=68;size>=32;size-=4) {
      lines.length=0
      ctx.font = '600 '+size+'px serif'
      for (const part of text.split('\n')) {
        let line=''
        for (const unit of part.trim().match(units) || []) {
          if (line && ctx.measureText(line+unit).width>904 && !/^[,。！？、.!?」》]/.test(unit)) {
            lines.push(line.trimEnd())
            line=''
          }
          if (line || unit.trim()) line+=unit
        }
        if(line) lines.push(line)
      }
      if (lines.length*size*1.4<=620 || size===32) {
        const limit=Math.floor(620/(size*1.4))
        const first=1010+Math.max(0,Math.min(90,(620-lines.length*size*1.4)/2))
        lines.slice(0,limit).forEach((line,i)=>ctx.fillText(line+(i===limit-1&&lines.length>limit?'…':''),78,first+i*size*1.4,924))
        break
      }
    }
    if (social) {
      ctx.fillStyle = '#d9bf94'
      ctx.font = '500 32px sans-serif'
      ctx.fillText(social.t('奇妙な美術館','Museum of the Bizarre','기묘한 미술관','奇妙美术馆','奇妙美術館'),78,1610)
    }
    if (social?.language()==='zh-CN') {
      ctx.fillStyle = '#fffaf0'
      ctx.font = 'bold 44px sans-serif'
      ctx.fillText('搜索「奇妙な美術館」',78,1810)
    }
    ctx.fillRect(78,1650,924,2)
    ctx.font = '36px sans-serif'
    ctx.fillText(social ? social.url().slice(8) : 'kimyou-museum.com',78,1720,924)
    return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error()),'image/jpeg',.91))
  }

  async function open(source, media) {
    if (dialog.open) return
    const id = ++generation
    send.onclick = null
    preview.replaceChildren()
    dialog.scrollTop = 0
    const lang = (social?.language() || document.documentElement.lang).toLowerCase()
    const labels = words[/^zh-(tw|hant|hk)/.test(lang)?'hant':lang.split('-')[0]] || words.ja
    get('header button').textContent = labels[4]
    get('footer a').textContent = labels[3]
    send.textContent = labels[1]
    save.textContent = labels[2]
    send.hidden = save.hidden = true
    status.textContent = labels[6]
    dialog.showModal()
    dialog.scrollTop=0
    try {
      const url = media?.href || media?.src
      let blob
      if (url?.startsWith('blob:') || url?.startsWith('data:image/')) {
        const response = await fetch(url)
        if (response.ok) blob = await response.blob()
      }
      if (!blob?.size) {
        const text = source?.tagName==='A' && source.href ? new URL(source.href).searchParams.get('text') : source?.dataset.igText
        blob = await card(text || '')
      }
      if (generation!==id || !dialog.open) return
      const video = blob.type.startsWith('video/')
      const ext = video ? (blob.type.includes('webm')?'webm':'mp4') : blob.type.includes('png')?'png':'jpg'
      save.download = 'kimyou-museum.'+ext
      save.href = URL.createObjectURL(blob)
      save.hidden = false
      const item = document.createElement(video?'video':'img')
      if (video) {item.controls=true;item.playsInline=true;item.muted=true}
      else item.alt=document.title
      item.src=save.href
      preview.replaceChildren(item)
      status.textContent=labels[5]
      if (navigator.share && navigator.canShare && window.File) {
        const data={files:[new File([blob],save.download,{type:blob.type.split(';')[0]})]}
        if (navigator.canShare(data)) {
          send.hidden=false
          status.textContent=labels[0]
          send.onclick=async()=>{
            preview.querySelector('video')?.pause()
            try { await navigator.share(data) }
            catch(error) {if(error.name!=='AbortError' && id===generation) status.textContent=labels[5]}
          }
        }
      }
    } catch {if(id===generation) status.textContent=save.hidden?labels[7]:labels[5]}
  }

  function add(target,source,media,compact=false) {
    if (!target) return
    const button=document.createElement('button')
    button.type='button'
    button.className='km-ig'
    button.setAttribute('aria-haspopup','dialog')
    button.setAttribute('aria-label','Instagram')
    button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.6" cy="6.5" r=".65"/></svg>'
    if (!compact) button.append('Instagram')
    isolate(button)
    button.onclick=()=>open(source,media && $(media))
    if (source) target.after(button)
    else target.append(button)
  }
  // 終演時に作り直すオーボエも、押した時点の投稿文から結果画像を作る。
  if (document.currentScript?.hasAttribute('data-music')) {
    window.MobInstagram = source => open(source)
    return
  }
  const x=$('a#share-result,a#shareX,a#post,a#share')
  if (!social) add(x,x,'#clip:not([hidden]) #clipDl:not([hidden])',!!x?.closest('#shareBox'))
  if (social && $('#clipDl')) add($('#clipDl').parentElement.lastElementChild,$('#clipDl'),'#clipDl')
  add($('#clipShare'),$('#clipShare'),'#clipDownload',true)
  add($('#photoGo'),$('#photoGo'),'#photoImg',true)
  add($('button#share'),$('button#share'),null,true)
  if (!x && !$('#photoGo,button#share')) add($('#kmPanel'))
})()
