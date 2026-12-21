// 本編のEXボタンから、入館済みなら選んだ楽器で入室、未購入ならその場で共通受付を開く。
(() => {
  let admission, pending
  const root = document.documentElement
  const language = () => {
    const lang = root.lang.toLowerCase()
    if (/^zh|^zt/.test(lang)) return /hant|tw|hk|mo|zt/.test(lang) ? 'zh-TW' : 'zh-CN'
    return ['en','ko'].includes(lang.split('-')[0]) ? lang.split('-')[0] : 'ja'
  }

  function enter(link) {
    const lang = language()
    if (!admission || !window.mobAdmission) {
      // 受付の読み込みに失敗したときも、ロビーを経由せず特設の券種選択へ。
      location.assign('/?tickets=1&lang=' + encodeURIComponent(lang) + '#exhibits')
      return
    }
    try {
      // 決済後の /bosses/ には楽器のクエリが付かないので、同じタブで選択を引き継ぐ。
      if (link.search.includes('instrument=oboe')) sessionStorage.setItem('km.ex.oboe', String(Date.now()))
      else sessionStorage.removeItem('km.ex.oboe')
      if (link.search.includes('instrument=trombone')) sessionStorage.setItem('km.ex.trombone', String(Date.now()))
      else sessionStorage.removeItem('km.ex.trombone')
    } catch {}
    if (admission.have) {
      const target = new URL(link.href)
      target.searchParams.set('lang', lang)
      location.assign(target.href)
      return
    }
    // シンバルの中国語表記を受付の言語コードに合わせ、案内の作成後に元に戻す。
    const original = root.lang
    if (original !== lang) root.lang = lang
    try {
      window.mobAdmission.open('bosses')
      document.querySelector('#mob-pass')?.addEventListener('close', () => {
        // 外部決済へ移動した場合は、戻るまで楽器を保持する。
        if (admission === undefined) return
        try { sessionStorage.removeItem('km.ex.oboe'); sessionStorage.removeItem('km.ex.trombone') } catch {}
      }, {once:true})
    } finally {
      if (original !== lang) queueMicrotask(() => { root.lang = original })
    }
  }

  function clearPending() {
    pending?.removeAttribute('aria-busy')
    pending = null
  }
  function receive(state) {
    admission = state
    if (!pending) return
    const link = pending
    clearPending()
    enter(link)
  }
  window.addEventListener('mob-admission', event => receive(event.detail))
  window.addEventListener('DOMContentLoaded', () => {
    if (!window.mobAdmission) receive(null)
  })
  window.addEventListener('pagehide', () => {
    clearPending()
    admission = undefined
  })
  // 確認中の連打は最後の選択だけを有効にし、本編を始めた場合は取り消す。
  document.addEventListener('click', event => {
    clearPending()
    const link = event.target.closest('a.ex-stage, .ex-links a')
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (admission !== undefined) return enter(link)
    pending = link
    link.setAttribute('aria-busy','true')
  }, true)
})()
