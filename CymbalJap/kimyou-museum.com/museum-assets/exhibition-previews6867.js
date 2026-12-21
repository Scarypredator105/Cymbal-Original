// 受付の表示時だけ、展示写真を無音のプレイ映像に切り替える。
(() => {
  function preview(dialog) {
    if (dialog.querySelector('.pass-wechat')) {
      // 読み込めない場合も、受付に元からある文字の手順を残す。
      import('/museum-assets/wechat-guide.js?v=1').then(m => m.showGuide(dialog)).catch(() => {})
    }
    const pair = dialog.querySelector('.pass-pair')
    if (!dialog.open || !pair || pair.closest('[hidden]')) return
    const lang = dialog.lang || document.documentElement.lang
    dialog.querySelector('#pass-title').textContent = {
      en: 'Museum admission', 'zh-CN': '入馆说明', 'zh-TW': '入館說明', ko: '입장 안내'
    }[lang] || '入館券の案内'
    for (const text of dialog.querySelectorAll('.pass-text')) {
      text.textContent = text.textContent.replace('今後共通券に加わる展示', '今後入館券の対象となる展示')
    }
    for (const caption of pair.querySelectorAll('figcaption[data-pass]')) {
      const image = caption.parentElement.querySelector('img')
      if (!image || caption.dataset.pass === 'suisosui') continue
      const video = document.createElement('video')
      video.style.cssText = 'display:block;width:100%;aspect-ratio:4/3;object-fit:cover'
      video.poster = image.src
      video.setAttribute('aria-label', caption.firstChild.textContent)
      video.muted = video.defaultMuted = video.playsInline = true
      video.addEventListener('error', () => video.replaceWith(image), {once:true})
      video.src = '/museum-assets/' + caption.dataset.pass + '-teaser.mp4'
      image.replaceWith(video)
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) video.controls = true
      else video.play().catch(() => { video.controls = true })
      dialog.addEventListener('close', () => video.pause(), {once:true})
    }
  }
  new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.addedNodes) if (node.id === 'mob-pass') preview(node)
    }
  }).observe(document.body, {childList:true})
})()
