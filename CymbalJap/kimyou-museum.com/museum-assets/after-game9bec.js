// 展示の終了・記録画面。終了のない展示は設定からも開けるようにする。
(() => {
  const html = document.documentElement
  const room = location.pathname.split('/')[1]
  const instrument = ['cymbal','trombone','oboe'].includes(room)
  const copy = {
    ja: ['裏話を聞く','奇妙な美術館の入館券を買って','他のゲームも遊ぶ','閉じる','公開中の裏話','裏話を読み込めませんでした。'],
    en: ['Listen behind the scenes','Get a Bizarre Museum ticket','Play more games','Close','Available episodes','Could not load episodes.'],
    ko: ['비하인드 스토리 듣기','기묘한 미술관 입장권을 구매하고','다른 게임도 즐기기','닫기','공개된 이야기','목록을 불러오지 못했습니다.'],
    'zh-Hans': ['听幕后故事','购买奇妙美术馆门票','畅玩其他游戏','关闭','已发布的故事','无法加载故事。'],
    'zh-Hant': ['聽幕後故事','購買奇妙美術館門票','暢玩其他遊戲','關閉','已發布的故事','無法載入故事。']
  }
  function lang() {
    const l = html.lang.toLowerCase()
    if (/^zh|^zt/.test(l)) return /hant|tw|hk|mo|zt/.test(l) ? 'zh-Hant' : 'zh-Hans'
    return ['en','ko'].includes(l.split('-')[0]) ? l.split('-')[0] : 'ja'
  }
  const siteLanguage = () => ({'zh-Hans':'zh-CN', 'zh-Hant':'zh-TW'})[lang()] || lang()
  const words = () => copy[lang()] || copy.ja
  const style = document.createElement('style')
  style.textContent = `
    #round:has(#shareX[hidden]) .km-next,#results .notice,#complete #line-notice,#overlay #line{display:none!important}
    #results .km-next{grid-area:2/2}
    #res #card{min-height:0;flex-shrink:1}
    #round,#photo,#overlay,#clr .in,#shareBox{max-height:94dvh;overflow-y:auto;touch-action:pan-y}
    dialog.km-audio-host{position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;
      background:transparent;margin:0;border:none;padding:0;transform:none}
  `
  document.head.append(style)

  // 既存のプレイヤーを使用。結果がモーダルの場合もその手前で操作できるようにする。
  function listen(button) {
    button.click()
    const panel = html.querySelector(':scope > .km-radio')
    if (!panel) return
    const dialog = document.createElement('dialog')
    dialog.className = 'km-audio-host'
    dialog.setAttribute('aria-label', words()[0])
    html.append(dialog)
    dialog.append(panel)
    dialog.oncancel = e => { e.preventDefault(); panel.querySelector('.km-radio-x').click() }
    const observer = new MutationObserver(() => {
      if (panel.parentNode === dialog) return
      observer.disconnect()
      dialog.close()
      dialog.remove()
    })
    observer.observe(dialog, {childList:true})
    dialog.showModal()
  }
  const url = new URL(location.href)
  if (url.searchParams.get('listen') === '1') {
    url.searchParams.delete('listen')
    history.replaceState(history.state,'',url)
    const ready = new MutationObserver(openEpisode)
    function openEpisode() {
      const button = document.querySelector('.km-radio-btn')
      if (button) { ready.disconnect(); listen(button) }
    }
    ready.observe(html,{childList:true})
    openEpisode()
    setTimeout(() => ready.disconnect(),15000)
  }

  // 受付と同じ条件で判定する。ゲーム内で言語を変えた場合も、現在の販売方法に合わせる。
  const simplifiedBrowser = /^zh[-_](?:Hans|CN|SG|MY)(?:[-_]|$)/i.test(navigator.language || navigator.languages?.[0] || '')
  let offer = null
  const usesPolar = () => siteLanguage() === 'zh-CN' || offer.preferPolar || simplifiedBrowser
  function canBuy() {
    if (!offer) return false
    if (!usesPolar()) return true
    return offer.products.some(p => p?.id === 'pass') && offer.polar?.cny === 20 &&
      typeof offer.polar.url === 'string' && /^https:\/\/buy\.polar\.sh\/polar_cl_[A-Za-z0-9_-]{43}$/.test(offer.polar.url)
  }
  // 受付で最初に選ばれる通貨で共通入館券の価格を示す。
  function ticketLabel(buy) {
    const pass = offer.products.find(p => p?.id === 'pass')
    if (!pass) return buy
    const currency = usesPolar() ? 'CNY' : offer.currency === 'krw' ? 'KRW' : 'JPY'
    const amount = currency === 'CNY' ? offer.polar.cny : currency === 'KRW' ? pass.krw : pass.price
    if (!Number.isInteger(amount) || amount <= 0) return buy
    const price = currency === 'JPY' && lang() === 'ja' ? amount + '円'
      : currency === 'JPY' && lang() === 'zh-Hant' ? amount + '日圓'
      : currency === 'CNY' ? (lang() === 'zh-Hans' ? amount + '元' : 'CNY ' + amount)
      : new Intl.NumberFormat(siteLanguage(), {style:'currency', currency}).format(amount)
    if (lang() === 'ja') return buy.replace('入館券', '入館券（' + price + '）')
    if (lang() === 'ko') return buy.replace('입장권', '입장권(' + price + ')')
    return buy + (lang() === 'en' ? ' (' + price + ')' : '（' + price + '）')
  }
  const labels = []
  function update() { labels.forEach(draw => draw()) }
  new MutationObserver(update).observe(html,{attributes:true,attributeFilter:['lang']})
  async function check() {
    try {
      const data = await fetch('/api/ticket/status',{cache:'no-store'}).then(r => r.ok ? r.json() : null)
      offer = data?.have === false && data.sale && data.mail && data.disclosure &&
        Array.isArray(data.products) && data.products.length ? data : null
    } catch { offer = null }
    update()
  }
  check()
  addEventListener('pageshow', e => { if (e.persisted) check() })

  function actions(floating = false) {
    const host = document.createElement('div')
    host.className = 'km-next'
    host.style.cssText = 'width:min(100%,350px);margin:6px auto;pointer-events:auto;flex:none;min-width:0'
    const root = host.attachShadow({mode:'open'})
    root.innerHTML = `<style>
      section{display:grid;gap:6px;font:600 14px/1.4 system-ui,sans-serif;letter-spacing:normal;touch-action:pan-y}
      button,a{box-sizing:border-box;min-height:44px;padding:6px 8px;border:1px solid #bdb4a5;border-radius:9px;
        display:grid;place-content:center;background:#fffaf1;color:#261d18;cursor:pointer;text-decoration:none;
        font:inherit;text-align:center;touch-action:manipulation;text-wrap:balance}
      a.ticket{font-size:clamp(12px,4vw,14px);background:#922d22;color:white;border-color:#cc8979}
      :host([data-music]) section > *{display:flex;align-items:center;justify-content:center;gap:7px}
      :host([data-music]) section > *::before{content:"";flex:0 0 26px;height:26px;background:center/contain no-repeat url('/museum-assets/result-radio.svg')}
      :host([data-music]) section > .ticket::before{background-image:url('/museum-assets/result-ticket.svg')}
      button:hover,a:hover{filter:brightness(.93)}
      :focus-visible{outline:3px solid #398ce8;outline-offset:1px}
      dialog{width:min(340px,80vw);background:#faf7ef;color:#211a16;border:0;border-radius:12px;max-height:76dvh;overflow:auto}
      dialog::backdrop{background:#000a}h3{margin:0 0 12px}nav{display:grid;gap:8px;margin-bottom:10px}
      dialog button{width:100%}
    </style><section><button type="button"></button><a class="ticket"></a></section>
    <dialog><h3></h3><nav></nav><button type="button"></button></dialog>`
    for (const type of ['click','pointerdown','pointerup','touchstart','touchend','mousedown','mouseup','keydown','keyup'])
      host.addEventListener(type, e => e.stopPropagation())
    const ticket = root.querySelector('.ticket')
    const audio = root.querySelector('section button')
    const ticketCopy = instrument ? document.createElement('span') : ticket
    if (instrument) {
      host.dataset.music = ''
      audio.before(ticket)
      ticket.append(ticketCopy)
    }
    const picker = root.querySelector('dialog')
    const nav = root.querySelector('nav')
    const close = picker.querySelector('button')
    close.onclick = () => picker.close()
    audio.onclick = async () => {
      if (window.kmOpenSupporterOffer?.(audio)) return
      const button = document.querySelector('.km-radio-btn')
      if (button && !['cinema','suizokukan'].includes(room)) return listen(button)
      nav.textContent = '…'
      picker.showModal()
      try {
        const {episodes} = await fetch('/radio/list.json',{cache:'no-store'}).then(r => r.json())
        if (button && episodes[room]?.file) { picker.close(); return listen(button) }
        nav.replaceChildren()
        for (const [key, item] of Object.entries(episodes)) {
          if (!item.file || !/^[a-z0-9-]+$/.test(key)) continue
          const link = document.createElement('a')
          link.href = '/' + key + '/?listen=1&lang=' + siteLanguage()
          link.textContent = item.titles?.[lang()] || item.title
          nav.append(link)
        }
        if (!nav.children.length) nav.textContent = words()[5]
      } catch { nav.textContent = words()[5] }
    }
    let dismiss
    if (floating) {
      host.style.cssText += ';position:fixed;inset:auto 0 max(14px,env(safe-area-inset-bottom));width:min(350px,92vw);z-index:1000'
      host.hidden = true
      dismiss = document.createElement('button')
      dismiss.onclick = () => { host.hidden = true }
      root.querySelector('section').append(dismiss)
      addEventListener('km-finish', () => { host.hidden = false })
      addEventListener('pointerdown', e => {
        if (!picker.open && !host.contains(e.target) && !document.querySelector('.km-radio,.km-story-offer')) host.hidden = true
      },true)
    }
    labels.push(() => {
      const [story,buy,more,exit,title] = words()
      const sale = canBuy()
      audio.textContent = story
      ticket.href = (sale ? '/?tickets=1&lang=' : '/?lang=') + siteLanguage() + '#exhibits'
      ticketCopy.textContent = more
      if (sale) ticketCopy.prepend(ticketLabel(buy),document.createElement('br'))
      picker.querySelector('h3').textContent = title
      close.textContent = exit
      if (dismiss) dismiss.textContent = exit
    })
    return host
  }
  const anchor = document.querySelector('#result .res-btns,#clr #thanks,#clr #clrB,#complete #line-notice,#shareBox #textArea,#results .notice,#overlay #line,#round #begin,#res .bar,#photo .row')
  if (anchor?.id === 'textArea') anchor.after(actions())
  else if (anchor) anchor.before(actions())
  else (document.querySelector('[data-after-game]') || document.querySelector('#kmPanel'))?.append(actions())
  if (document.currentScript.hasAttribute('data-ending')) html.append(actions(true))
  update()
})()
