// 結果画面を先に用意しておき、クリアしたときだけ短い無音映像を重ねる。
(() => {
  const game = location.pathname.split('/')[1]
  const films = {
    cymbal: ['bosses','ex-cymbal'], trombone: ['bosses','ex-trombone'], oboe: ['bosses','ex-oboe'],
    piano: ['bosses','bosses-teaser'], domino: ['suizokukan','suizokukan-teaser'],
    natto: ['cinema','cinema-teaser'], mensetsu: ['suisosui','suisosui-strip'], shawashikko: ['suizokukan','suizokukan-teaser']
  }
  if (!films[game]) return
  const [room, clip] = films[game]
  const copy = {
    bosses: ['楽器魔神大決戦','Battle of the Instrument Demons','악기 마신 대결전','乐器魔神大决战','樂器魔神大決戰'],
    suizokukan: ['ハンマーで水族館の巨大水槽を割ろう','Smash the Giant Aquarium Tank with a Hammer','망치로 수족관의 대형 수조를 깨 보세요','用大锤砸破水族馆的巨型水槽','用槌子打破水族館的巨大水槽'],
    cinema: ['やり放題映画館','Anything Goes Cinema','마음대로 영화관','随心所欲电影院','隨心所欲電影院'],
    suisosui: ['水素水信者を論破しよう','Debate a Hydrogen Water Believer','수소수 신봉자 논파하기','反驳氢水信徒','反駁氫水信徒'],
    pass: ['入館券で遊べる展示','Included with admission','입장권으로 즐기는 전시','持票可体验的展览','持票可體驗的展覽'],
    skip: ['結果を見る','View results','결과 보기','查看结果','查看結果']
  }
  function preview() {
    if (document.hidden || document.querySelector('dialog[open]:not(#shareBox)') ||
        matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return
    const language = document.documentElement.lang.toLowerCase()
    const i = /^en/.test(language) ? 1 : /^ko/.test(language) ? 2 :
      /^zt|^zh.*(tw|hant|hk|mo)/.test(language) ? 4 : /^zh/.test(language) ? 3 : 0
    const host = document.createElement('div')
    host.className = 'km-clear-preview'
    const root = host.attachShadow({mode:'open'})
    root.innerHTML = `<style>
      :host{all:initial}
      dialog{position:fixed;inset:0;box-sizing:border-box;width:100vw;height:100dvh;max-width:none;max-height:none;
        margin:0;padding:12px;border:0;background:#100e0bee;color:#fff9eb;text-align:center;cursor:pointer;touch-action:manipulation}
      dialog::backdrop{background:#100e0b}
      dialog[open]{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(6px,1.6dvh,16px)}
      small{color:#efd399;letter-spacing:.09em;font:600 12px/1.4 system-ui}
      h2{font:500 clamp(18px,5.5vw,28px)/1.36 "Hiragino Mincho ProN",serif;text-wrap:balance;margin:0;max-width:24em}
      video{border-radius:3px;max-width:min(100%,520px);max-height:58dvh;min-height:0;object-fit:contain}
      button{flex:none;color:#fff7e6;font:600 15px/1.4 system-ui;background:none;border:1px solid #dfc09299;
        border-radius:24px;min-height:44px;padding:0 26px;cursor:pointer}
      button::after{content:" →"}
      @media(max-height:480px) and (orientation:landscape){
        dialog[open]{display:grid;grid-template-columns:minmax(0,46dvw) minmax(0,40dvw);grid-template-rows:1fr auto 1fr;column-gap:5vw;justify-items:center}
        video{grid-area:1/1/4/2;max-height:84dvh}
        small{align-self:end}h2{font-size:clamp(17px,4.5dvh,22px)}button{align-self:start}
      }
    </style><dialog aria-labelledby="title"><small></small><h2 id="title"></h2><video muted playsinline disablepictureinpicture></video><button type="button" autofocus></button></dialog>`
    const panel = root.querySelector('dialog')
    const video = root.querySelector('video')
    root.querySelector('small').textContent = copy.pass[i]
    root.querySelector('h2').textContent = copy[room][i]
    root.querySelector('button').textContent = copy.skip[i]
    video.muted = true
    document.body.append(host)
    function done() {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', done)
      video.pause()
      if (panel.open) panel.close()
      host.remove()
    }
    for (const type of ['pointerdown','pointerup','touchstart','touchend','keydown','keyup'])
      host.addEventListener(type, e => e.stopPropagation())
    host.addEventListener('click', e => { e.stopPropagation(); done() })
    panel.oncancel = done
    video.onended = video.onerror = done
    document.addEventListener('visibilitychange', done)
    // 読み込みが遅い場合は結果を遮らない。再生中に止まっても自動で閉じる。
    let timer = setTimeout(done, 750)
    video.addEventListener('playing', () => {
      if (!host.isConnected) return
      clearTimeout(timer)
      timer = setTimeout(done, 2500)
    }, {once:true})
    video.src = '/museum-assets/' + clip + '.mp4'
    panel.showModal()
    video.play().catch(done)
  }
  // ピアノは一曲ごとに結果が出るため、続けて演奏する場合は最初の成功時に一度だけ。
  window.addEventListener('km-finish', () => queueMicrotask(preview), {once:game === 'piano'})
})()
