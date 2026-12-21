// 展示ごとの設定・開始画面から、ゲームを離れずに規約を確認できるようにする。
(() => {
  const targets = document.querySelectorAll(document.currentScript.dataset.streaming)
  if (!targets.length) return
  const copy = {
    ja: ['配信規約', '有料展示を含むすべての展示で、プレイのライブ配信、実況、動画投稿ができます。収益化も可能です。', '購入確認メール、入館リンク、個別の招待リンクが配信や動画に映らないようにしてください。', 'ゲーム自体をコピーしたり、複製したものを公開・再配布・販売したりすることは禁止です。', '閉じる'],
    en: ['Streaming guidelines', 'You may livestream, comment on, post videos of, and monetize gameplay from all exhibits, including paid ones.', 'Keep purchase confirmation emails, entry links and personal invitation links out of streams and videos.', 'You may not copy the games themselves or publish, redistribute, or sell copies.', 'Close'],
    ko: ['방송 가이드라인', '유료 전시를 포함한 모든 전시의 플레이를 실시간으로 방송하거나 해설하고 영상을 게시할 수 있습니다. 수익 창출도 가능합니다.', '방송이나 영상에 구매 확인 이메일, 입장 링크, 개인 초대 링크가 노출되지 않도록 주의해 주세요.', '게임 자체를 복제하거나 복제본을 공개, 재배포 또는 판매하는 행위는 금지됩니다.', '닫기'],
    zh: ['直播与视频发布须知', '所有展览（包括付费展览）均可进行游戏直播、解说和视频投稿，也可以通过这些内容获得收益。', '请勿在直播或视频中展示购票确认邮件、入馆链接或专属邀请链接。', '禁止复制游戏本身，或公开、再分发、出售游戏副本。', '关闭'],
    hant: ['直播與影片發布須知', '所有展覽（包括付費展覽）均可進行遊戲直播、解說及發布影片，也可以透過這些內容獲得收益。', '請勿在直播或影片中顯示購票確認信、入館連結或專屬邀請連結。', '禁止複製遊戲本身，或公開、散布、出售遊戲副本。', '關閉']
  }
  const css = document.createElement('style')
  css.textContent = `
    #kmPanel.on{max-height:calc(100dvh - 78px - env(safe-area-inset-top) - env(safe-area-inset-bottom));overflow-y:auto;touch-action:pan-y}
    button.km-stream-open,#guide footer button.km-stream-open{
      all:unset;display:block;box-sizing:border-box;width:fit-content;max-width:100%;min-height:36px;
      margin:3px auto;cursor:pointer;pointer-events:auto;color:inherit;text-align:center;
      font:500 13px/1.5 sans-serif;text-decoration:underline;text-underline-offset:4px;touch-action:manipulation}
    footer button.km-stream-open,#guide footer button.km-stream-open{display:inline-block;margin:0 8px;font-size:12px}
    header button.km-stream-open{margin:3px 0;background:#17130ec9;color:white;padding:0 12px;border-radius:18px}
    button.km-stream-open:focus-visible{outline:2px solid currentColor}
  `
  document.head.append(css)
  // 独自のボタンや画面全体のスタイルを規約に適用しない。
  const host = document.createElement('div')
  const root = host.attachShadow({mode:'open'})
  root.innerHTML = `<style>
    dialog{box-sizing:border-box;width:min(390px,92vw);max-height:88dvh;margin:auto;padding:24px;
      background:#faf8f2;color:#201e1a;border:0;border-top:5px solid #a4251a;text-align:left;
      font:400 15px/1.8 sans-serif;letter-spacing:.02em;overflow:auto;touch-action:pan-y;overscroll-behavior:contain}
    dialog::backdrop{background:#000a}
    h2{font:600 22px/1.4 serif;margin:0 0 16px}
    p{margin:0 0 18px}
    button{width:100%;padding:12px;background:#24211d;color:white;border:0;font:600 15px/1.5 sans-serif;cursor:pointer}
  </style><dialog aria-labelledby="stream-title"><h2 id="stream-title"></h2><p></p><p></p><p></p><button type="button"></button></dialog>`
  document.body.append(host)
  const dialog = root.querySelector('dialog')
  const close = root.querySelector('button')
  close.onclick = () => dialog.close()
  const stop = event => event.stopPropagation()
  for (const event of ['pointerdown','pointerup','touchstart','touchend','click','keydown','keyup','wheel']) host.addEventListener(event, stop)
  const buttons = []
  for (const target of targets) {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'km-stream-open'
    button.setAttribute('aria-haspopup','dialog')
    for (const event of ['pointerdown','pointerup','touchstart','touchend','keydown','keyup']) button.addEventListener(event, stop)
    button.onclick = event => {
      stop(event)
      dialog.showModal()
      dialog.scrollTop = 0
    }
    target.append(button)
    buttons.push(button)
  }
  function translate() {
    const lang = document.documentElement.lang.toLowerCase()
    const key = /^(zt|zh[-_](tw|hant|hk|mo))([-_]|$)/.test(lang) ? 'hant' : lang.split(/[-_]/)[0]
    const words = copy[key] || copy.ja
    for (const button of buttons) button.textContent = words[0]
    Array.from(dialog.children).forEach((node,i) => {node.textContent = words[i]})
  }
  translate()
  new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
})()
