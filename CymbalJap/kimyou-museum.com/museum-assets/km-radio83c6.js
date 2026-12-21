// 制作の裏話ラジオ。各展示のスタート画面に「裏話を聞く」ボタンを出す（その部屋の回があるときだけ）。
// - ボタンは誰にでも出す（sho 2026-12-18）。目印のクッキー km_radio=1 がある人（応援入館券・スタッフ）は再生、
//   ない人にはゲーム内で応援入館券の案内を出す。共通スタート画面がない旧版はロビー受付を使う。
// - 直したら各部屋の script タグの ?v= の数字を上げる（このファイルはブラウザに4時間残るため）
// - /radio/list.json（題名だけ）は誰でも読める。音声と文字起こし（radio/<部屋>.json）は応援入館券の人だけ（ほかは 403）
// - 文字起こしは日本語と、英語・韓国語・中国語（簡体・繁体）の訳。部屋の言語（html の lang）に合わせて出す（sho 2026-12-18）
//   再生中の行を明るくして、行をタップするとそこから再生
// - その部屋の回があればボタンを出す。ゲームを始めた（ほかの所をタップ・キーを押した）らボタンは消える
// - まだ録音がない回は list.json に soon（例 "12/19"）を書くと、ボタンは出て押すと公開予定日を出す
// - 回を足すときは radio/<部屋>.mp3・radio/<部屋>.json を置き、radio/list.json に足す
(() => {
  const hasPass = () => /(?:^|;\s*)km_radio=1(?:;|$)/.test(document.cookie)
  const room = location.pathname.split('/')[1]
  if (!room || window.__kmRadio) return
  window.__kmRadio = true

  const forget = () => { document.cookie = 'km_radio=; Path=/; Max-Age=0; Secure; SameSite=Lax' }
  // 部屋の言語 → ja / en / ko / zh-Hans / zh-Hant
  const lang = () => {
    const l = (document.documentElement.lang || 'ja').toLowerCase()
    if (l.startsWith('en')) return 'en'
    if (l.startsWith('ko')) return 'ko'
    if (l.startsWith('zh') || l === 'zt') return /hant|tw|hk|mo|zt/.test(l) ? 'zh-Hant' : 'zh-Hans'
    return 'ja'
  }
  const COPY = {
    button: {ja:'裏話を聞く', en:'Behind the scenes', ko:'제작 비화 듣기', 'zh-Hans':'听幕后故事', 'zh-Hant':'聽幕後故事'},
    label: {ja:'制作の裏話ラジオ', en:'Behind-the-scenes radio', ko:'제작 비화 라디오', 'zh-Hans':'幕后故事电台', 'zh-Hant':'幕後故事電台'},
    close: {ja:'閉じる', en:'Close', ko:'닫기', 'zh-Hans':'关闭', 'zh-Hant':'關閉'},
    lead: {ja:'この裏話は、応援入館券を持っている人だけ聞けます。応援入館券があると',
      en:'This talk is for supporter pass holders. With a supporter pass you can',
      ko:'이 이야기는 후원 입장권이 있는 분만 들을 수 있습니다. 후원 입장권이 있으면',
      'zh-Hans':'只有持赞助入馆券的人才能收听。持有赞助入馆券可以',
      'zh-Hant':'只有持贊助入館券的人才能收聽。持有贊助入館券可以'},
    perks: {ja:['各展示の制作の裏話ラジオがすべて聞ける', '有料の展示がすべて見られる'],
      en:['listen to every behind-the-scenes talk', 'see every paid exhibition'],
      ko:['모든 전시의 제작 비화 라디오를 들을 수 있음', '유료 전시를 모두 볼 수 있음'],
      'zh-Hans':['收听所有展览的幕后故事电台', '观看所有付费展览'],
      'zh-Hant':['收聽所有展覽的幕後故事電台', '觀看所有付費展覽']},
    go: {ja:'応援入館券について', en:'About the supporter pass', ko:'후원 입장권 안내', 'zh-Hans':'关于赞助入馆券', 'zh-Hant':'關於贊助入館券'},
    voice: {ja:'', en:'Spoken in Japanese. Subtitles below.', ko:'일본어로 말합니다. 아래 자막을 보세요.',
      'zh-Hans':'讲述为日语，下方有字幕。', 'zh-Hant':'講述為日語，下方有字幕。'},
    soon: {ja:'裏話は{d}に公開予定です', en:'* This talk will be released on {d}.', ko:'※ 이 방의 제작 비화는 {d}에 공개 예정입니다.',
      'zh-Hans':'※本展厅的幕后故事预计于{d}公开。', 'zh-Hant':'※本展廳的幕後故事預計於{d}公開。'},
    music: {ja:'音楽：', en:'Music: ', ko:'음악: ', 'zh-Hans':'音乐：', 'zh-Hant':'音樂：'},
    license: {ja:'ライセンス', en:'License', ko:'라이선스', 'zh-Hans':'许可', 'zh-Hant':'授權'}
  }
  const t = key => COPY[key][lang()] ?? COPY[key].ja
  const titleOf = episode => (lang() !== 'ja' && episode.titles?.[lang()]) || episode.title

  const notice = episode => episode.file || !episode.soon ? '' :
    t('soon').replace('{d}', episode.soonDates?.[lang()] || episode.soon)

  const css = `
.km-radio-btn{position:fixed;z-index:60;left:calc(env(safe-area-inset-left,0px) + 12px);top:calc(env(safe-area-inset-top,0px) + 72px);
  height:44px;padding:0 16px 0 12px;display:flex;align-items:center;gap:8px;border-radius:22px;border:1px solid rgba(201,164,92,.75);
  background:rgba(20,16,14,.78);color:#f3ead8;font:700 14px/1 "Zen Kaku Gothic New","Hiragino Sans",sans-serif;letter-spacing:.04em;
  cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;box-shadow:0 4px 14px rgba(0,0,0,.35)}
.km-radio-btn i{width:10px;height:10px;border-radius:50%;background:#e5402a;box-shadow:0 0 8px #e5402a}
.km-radio-btn.gone{display:none}
.km-radio{position:fixed;inset:0;z-index:61;display:flex;align-items:center;justify-content:center;background:rgba(4,4,6,.7);
  -webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}
.km-radio>div{width:min(380px,calc(100vw - 32px));max-height:calc(100dvh - 40px);box-sizing:border-box;padding:22px 20px 18px;background:#14100e;color:#f3ead8;
  border-top:6px solid #e5402a;border-radius:4px;font:15px/1.6 "Zen Kaku Gothic New","Hiragino Sans","PingFang SC","Apple SD Gothic Neo",sans-serif;position:relative;
  display:flex;flex-direction:column}
.km-radio small{display:block;color:#e5402a;font-weight:700;font-size:12px;letter-spacing:.14em}
.km-radio h4{margin:4px 40px 14px 0;font-size:19px;line-height:1.4}
.km-radio audio{width:100%;display:block;flex:none}
.km-radio .km-radio-note{margin:8px 0 0;color:#cbbfa8;font-size:12px}
.km-radio .km-radio-lines{margin:12px -6px 0;padding:0 6px;overflow-y:auto;min-height:80px;max-height:42dvh;flex:1 1 auto;
  -webkit-overflow-scrolling:touch;overscroll-behavior:contain;border-top:1px solid rgba(243,234,216,.12)}
.km-radio .km-radio-lines div{padding:7px 4px;color:#8f8676;font-size:14px;line-height:1.55;cursor:pointer;border-radius:3px}
.km-radio .km-radio-lines div.on{color:#fff;background:rgba(229,64,42,.18)}
.km-radio p{margin:10px 0 0;color:#8f8676;font-size:10px;line-height:1.5;flex:none}
.km-radio p a{color:inherit}
.km-radio .km-radio-soon{margin:0 0 12px;color:#f3c76a;font-weight:700}
.km-radio>div>.km-radio-soon:last-child{margin:0}
.km-radio ul{margin:0 0 14px;padding:0 0 0 1.2em}
.km-radio li{margin:2px 0}
.km-radio .km-radio-go{display:block;text-align:center;padding:12px;border-radius:22px;background:#e5402a;color:#fff;font-weight:700;text-decoration:none}
.km-radio .km-radio-x{position:absolute;right:6px;top:6px;width:44px;height:44px;border:0;background:none;color:#cbbfa8;font:24px/1 sans-serif;cursor:pointer}
`
  let button, panel, refresh = null
  const stop = event => event.stopPropagation()
  const guard = el => ['pointerdown','pointerup','mousedown','mouseup','touchstart','touchend','click','keydown'].forEach(type => el.addEventListener(type, stop))
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n }

  function close() {
    panel?.querySelector('audio')?.pause()
    panel?.remove()
    panel = null
    refresh = null
  }
  function frame(episode) {
    panel = el('div', 'km-radio')
    panel.setAttribute('role', 'dialog')
    const box = el('div')
    const label = el('small'), title = el('h4')
    const shut = el('button', 'km-radio-x', '×')
    shut.type = 'button'
    shut.onclick = close
    box.append(shut, label, title)
    panel.append(box)
    panel.addEventListener('click', event => { if (event.target === panel) close() })
    guard(panel)
    document.documentElement.append(panel)
    const words = () => {
      panel.setAttribute('aria-label', t('label'))
      label.textContent = t('label')
      title.textContent = titleOf(episode)
      shut.setAttribute('aria-label', t('close'))
    }
    words()
    return {box, words}
  }
  // 券のない人: 応援入館券の説明（まだ録音がない回は公開予定日も）
  function info(episode) {
    // 公開回の直リンクや、再生時に券の無効が分かった場合もゲーム内で案内する。
    if (window.kmOpenSupporterOffer?.(button)) return
    const {box, words} = frame(episode)
    const soon = el('div', 'km-radio-soon'), lead = el('div'), list = el('ul'), go = el('a', 'km-radio-go')
    box.append(soon, lead, list, go)
    soon.hidden = !notice(episode)
    refresh = () => {
      words()
      if (episode.soon) soon.textContent = notice(episode)
      lead.textContent = t('lead')
      list.replaceChildren(...t('perks').map(text => el('li', null, text)))
      const language = lang()
      go.href = '/lobby?pass=special&lang=' + ({'zh-Hans':'zh-CN', 'zh-Hant':'zh-TW'}[language] || language)
      go.textContent = t('go')
    }
    refresh()
  }
  // 券のある人で、まだ録音がない回: 公開予定日だけ
  function later(episode) {
    const {box, words} = frame(episode)
    const soon = el('div', 'km-radio-soon')
    box.append(soon)
    refresh = () => { words(); soon.textContent = notice(episode) }
    refresh()
  }
  function play(episode) {
    if (panel) return
    if (!hasPass()) return info(episode)
    if (!episode.file) return later(episode)
    const {box, words} = frame(episode)
    const audio = el('audio')
    audio.controls = true
    audio.preload = 'none'
    audio.src = '/radio/' + encodeURIComponent(episode.file)
    const note = el('div', 'km-radio-note')
    const lines = el('div', 'km-radio-lines')
    lines.hidden = true
    box.append(audio, note, lines)
    let credit, music, license
    if (episode.credit) {
      credit = el('p')
      music = document.createTextNode('')
      license = el('a')
      license.href = 'https://creativecommons.org/licenses/by/4.0/'
      license.target = '_blank'
      license.rel = 'noopener'
      credit.append(music, ' ', license)
      box.append(credit)
    }
    // 文字起こし
    let rows = [], data = null, current = -1
    const draw = () => {
      if (!data) return
      const l = lang()
      rows = data.lines.map((line, i) => {
        const row = el('div', i === current ? 'on' : null, line[l] || line.ja)
        row.onclick = () => { audio.currentTime = line.s; audio.play().catch(() => {}) }
        return row
      })
      lines.replaceChildren(...rows)
      lines.hidden = !rows.length
    }
    const follow = () => {
      if (!data) return
      const now = audio.currentTime
      let i = -1
      for (let k = 0; k < data.lines.length; k++) if (data.lines[k].s <= now + 0.2) i = k
      if (i === current) return
      rows[current]?.classList.remove('on')
      current = i
      const row = rows[current]
      if (!row) return
      row.classList.add('on')
      // 再生中の行が見えるように（手で読み進めているときも、行が変わるたびに戻す）
      lines.scrollTo({top: row.offsetTop - lines.offsetTop - lines.clientHeight / 3, behavior: 'smooth'})
    }
    audio.addEventListener('timeupdate', follow)
    if (episode.transcript) {
      fetch('/radio/' + encodeURIComponent(episode.transcript), {credentials:'same-origin'})
        .then(res => res.ok ? res.json() : null).then(json => {
          if (!json?.lines?.length || !panel?.contains(lines)) return
          data = json
          draw()
          follow()
        }).catch(() => {})
    }
    refresh = () => {
      words()
      note.textContent = t('voice')
      note.hidden = !t('voice')
      if (credit) { music.textContent = t('music') + episode.credit; license.textContent = t('license') }
      draw()
    }
    refresh()
    // 券が返金などで無効になっていたら（音声が 403）、目印を消して説明に切り替える
    audio.addEventListener('error', () => {
      fetch(audio.src, {method:'HEAD', credentials:'same-origin'}).then(res => {
        if (res.status !== 403 || !panel) return
        forget()
        close()
        info(episode)
      }).catch(() => {})
    })
    audio.play().catch(() => {})
  }

  // スタート画面のあいだだけ出す。ほかの所をさわったらゲームが始まったとみなして消す
  function leave(event) {
    if (panel || event.target?.closest?.('.km-radio-btn,.km-set,.km-panel,.languages,select')) return
    button?.classList.add('gone')
    removeEventListener('pointerdown', leave, true)
    removeEventListener('keydown', leave, true)
  }

  fetch('/radio/list.json', {cache:'no-store', credentials:'same-origin'}).then(res => res.ok ? res.json() : null).then(list => {
    const episode = list?.episodes?.[room]
    if (!episode?.title || !(episode.file || episode.soon)) return
    const style = document.createElement('style')
    style.textContent = css
    document.head.append(style)
    button = el('button', 'km-radio-btn')
    button.type = 'button'
    const text = el('span')
    button.append(el('i'), text)
    const label = () => {
      text.textContent = t('button')
      button.dataset.notice = notice(episode)
    }
    label()
    button.onclick = () => play(episode)
    guard(button)
    // body の直下に置くと部屋の CSS で隠されることがある（スタート画面以外を隠す部屋）ので html の直下に置く
    document.documentElement.append(button)
    addEventListener('pointerdown', leave, true)
    addEventListener('keydown', leave, true)
    // 部屋の言語の切り替え（html の lang）に合わせる
    new MutationObserver(() => { label(); refresh?.() })
      .observe(document.documentElement, {attributes:true, attributeFilter:['lang']})
  }).catch(() => {})
})()
