// 言語を選べる作品では作品の設定を優先。日本語のみの作品では特設サイトの設定を引き継ぐ。
(() => {
  const copy = {
    'zh-TW': ['參觀奇妙美術館', '來奇妙美術館，探索更多遊戲和展覽'],
    en: ['Visit the museum', 'Explore more games and exhibitions at the Museum of the Bizarre'],
    ko: ['미술관 둘러보기', '기묘한 미술관에서 더 많은 게임과 전시 둘러보기'],
    'zh-CN': ['参观奇妙美术馆', '来奇妙美术馆，探索更多游戏和展览']
  }
  const links = Array.from(document.querySelectorAll('a[data-museum],a[href^="https://lin.ee/"]'), link => ({
    link, original: [...link.childNodes], url: link.href,
    compact: !!link.closest('.links')
  }))
  const picker = document.querySelector('#languages, .languages')
  let local = !!picker
  const initial = new URLSearchParams(location.search).get('lang') || navigator.language || 'ja'
  // 作品の言語に日本語しか該当しなかった場合も、案内先は端末の言語に合わせる。
  let automatic = local && document.documentElement.lang === 'ja' && !/^ja\b/i.test(initial)
  try {
    if (localStorage.getItem(picker?.id === 'languages' ? 'km.domino.lang' : 'km.cymbal.lang')) automatic = false
  } catch {}
  function locale() {
    let saved
    try { saved = localStorage.getItem('mob.site.language') } catch {}
    const tag = local ? (automatic ? initial : document.documentElement.lang) :
      new URLSearchParams(location.search).get('lang') || saved || navigator.language || 'ja'
    const lang = tag.split(/[-_]/)[0].toLowerCase()
    if (lang === 'zh' || lang === 'zt') return /^(zt|zh[-_](TW|Hant|HK|MO))([-_]|$)/i.test(tag) ? 'zh-TW' : 'zh-CN'
    return ['ja','th'].includes(lang) ? 'ja' : lang === 'ko' ? 'ko' : 'en'
  }
  function update() {
    const lang = locale()
    for (const {link,original,url,compact} of links) {
      link.removeAttribute('target')
      if (!copy[lang] || (lang === 'zh-TW' && !link.hasAttribute('data-museum'))) {
        link.href = url
        link.replaceChildren(...original)
        link.removeAttribute('lang')
        link.classList.remove('visit-museum')
        continue
      }
      link.classList.add('visit-museum')
      link.lang = lang
      link.href = 'https://kimyou-museum.com/?lang=' + lang + '#exhibits'
      link.textContent = copy[lang][compact ? 0 : 1] + ' →'
    }
  }
  update()
  // 共通の言語選択が後から読み込まれる作品でも、選択中の言語を反映する。
  new MutationObserver(() => {
    local = true
    automatic = false
    update()
  }).observe(document.documentElement, {attributes:true,attributeFilter:['lang']})
})()
