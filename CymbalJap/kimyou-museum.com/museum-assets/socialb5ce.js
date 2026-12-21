// 公開展示の共有。URLには展示と言語以外の来館情報を含めない。
window.MobSocial = (() => {
  const codes = ['ja','en','ko','zh-CN','zh-TW']
  function language() {
    const code = document.documentElement.lang
    if (/^zh/i.test(code)) return /TW|HK|MO|Hant/i.test(code) ? 'zh-TW' : 'zh-CN'
    return codes.includes(code.split('-')[0]) ? code.split('-')[0] : 'ja'
  }
  const t = (...variants) => variants[codes.indexOf(language())]
  const games = {
    domino:['犬になってドミノの邪魔をしよう','Become a Dog and Knock Down Dominoes','강아지가 되어 도미노 놓기를 방해하세요','变成小狗，推倒多米诺骨牌','化身小狗，推倒骨牌'],
    natto:['混ぜ放題の納豆','Stir Natto to Your Heart’s Content','낫토 마음껏 젓기','尽情搅拌纳豆','盡情攪拌納豆'],
    cymbal:['オーケストラで好きなときにシンバルを鳴らそう','Crash the Cymbals Whenever You Like in an Orchestra','오케스트라에서 원할 때마다 심벌즈를 쳐 보세요','在管弦乐团里随时敲响铙钹','在管弦樂團裡隨時敲響鈸'],
    oboe:['オーボエ奏者になってチューニングだけで演奏会を終わらせよう', 'Become an Oboist and End the Concert Just by Tuning Up', '오보에 연주자가 되어 조율만으로 연주회를 끝내자', '当一名双簧管演奏家，光靠调音就让音乐会落幕吧', '當一名雙簧管演奏家，光靠調音就讓音樂會落幕吧'],
    trombone:['トロンボーンで前の人の頭をガンガン突かないように演奏しよう','Play the Trombone Without Hitting the Person in Front of You','앞사람의 머리를 치지 않도록 트롬본을 연주해 보세요','演奏长号时别撞到前面人的头','演奏長號時別撞到前面人的頭'],
    bosses:['楽器魔神大決戦','Battle of the Instrument Demons','악기 마신 대결전','乐器魔神大决战','樂器魔神大決戰'],
    suisosui:['水素水信者を論破しよう','Debate a Hydrogen Water Believer','수소수 신봉자 논파하기','反驳氢水信徒','反駁氫水信徒'],
    suizokukan:['ハンマーで水族館の巨大水槽を割ろう','Smash the Giant Aquarium Tank with a Hammer','망치로 수족관의 대형 수조를 깨 보세요','用锤子打破水族馆的巨大水槽','用槌子打破水族館的巨大水槽'],
    cinema:['やり放題映画館','Anything Goes Cinema','마음대로 영화관','随心所欲电影院','隨心所欲電影院'],
    mensetsu:['しっこ面接','Pee Interview','쉬야 면접','面试尿尿','面試尿尿'],
    shawashikko:['シャワしっこ','Shower Pee','샤워 쉬야','淋浴尿尿','淋浴尿尿'],
    piano:['巨大なピアノの上で銃弾を避けよう','Dodge Bullets on a Giant Piano','거대한 피아노 위에서 총알 피하기','在巨型钢琴上躲子弹','在巨型鋼琴上躲子彈']
  }
  const title = id => t(...games[id])
  const room = location.pathname.split('/')[1]
  const paid = ['bosses','suisosui','suizokukan','cinema']
  function url(id=room) {
    if (!Object.hasOwn(games,id)) throw new Error('Unknown exhibition')
    const target = new URL('https://kimyou-museum.com/')
    target.searchParams.set('lang',language())
    if (paid.includes(id)) target.hash = id
    else target.pathname = '/'+id+'/'
    return target.href
  }
  const networks = {
    ja:['X','LINE','Instagram','TikTok','Threads'],
    en:['X','Facebook','Threads','Instagram','TikTok'],
    ko:['KakaoTalk','Instagram','X','Threads','TikTok'],
    'zh-TW':['LINE','Threads','Facebook','Instagram','TikTok','X'],
    'zh-CN':['WeChat','RED','Weibo','X','Instagram','TikTok']
  }
  function buttons(container,text,href,status,pause,xText,music=false) {
    const enc = encodeURIComponent
    const body = text+'\n'+href
    const links = {
      X:'https://x.com/intent/tweet?text='+enc(xText || body),
      LINE:'https://line.me/R/share?text='+enc(body),
      Threads:'https://www.threads.com/intent/post?text='+enc(body),
      Facebook:'https://www.facebook.com/sharer/sharer.php?u='+enc(href),
      Weibo:'https://service.weibo.com/share/share.php?url='+enc(href)+'&title='+enc(text),
      Instagram:'https://www.instagram.com/',TikTok:'https://www.tiktok.com/upload'
    }
    container.replaceChildren()
    const copy = async (value=href, note='') => {
      try {
        await navigator.clipboard.writeText(value)
        status.textContent = note || t('リンクをコピーしました。','Link copied.','링크를 복사했어요.','已复制链接。','已複製連結。')
      } catch {
        const field = document.createElement(value===href?'input':'textarea')
        field.readOnly = true
        field.value = value
        if (value!==href) {
          field.rows = 4
          field.style.width = '95%'
          status.textContent = t('選択してコピーしてください。','Select and copy the text.','문구를 선택해 복사하세요.','请长按复制文案','請長按複製貼文')
        }
        field.setAttribute('aria-label',value===href?'URL':t('投稿文','Caption','게시글','文案','貼文'))
        if (value===href) status.replaceChildren(field)
        else status.append(field)
        field.focus()
        field.select()
      }
    }
    const apps = [...networks[language()]]
    const canSend = ['ko','zh-CN'].includes(language()) && !!navigator.share && (!navigator.canShare || navigator.canShare({text,url:href}))
    if (music || !['ko','zh-CN'].includes(language()) || canSend) apps.push('copy')
    if (music) apps.push('caption')
    for (const app of apps) {
      const item = document.createElement(links[app]?'a':'button')
      item.dataset.network = app
      if (links[app]) {
        item.href = links[app]
        if (app !== 'LINE') item.target = '_blank'
        item.rel = 'noopener noreferrer'
        item.textContent = app === 'X' ? t('Xでシェア','Share on X','X에 공유','分享到 X','分享到 X') : app
      } else {
        item.type = 'button'
        if (app === 'WeChat') {
          item.textContent = canSend ? '微信等分享' : '复制链接发微信'
          item.onclick = async () => {
            if (canSend) {
              try { await navigator.share({text,url:href}); return }
              catch (e) { if (e.name==='AbortError') return }
            }
            await copy(href,'已复制链接，请粘贴到微信聊天。')
          }
        } else if (app === 'RED') {
          item.textContent = '复制小红书文案'
          const caption = text.replace(/#奇妙美术馆/g,'').replace(/https?:\/\/\S+/g,'').trim()+'\n搜索「奇妙な美術館」，选择简体中文。\n#奇妙美术馆 #网页游戏'
          item.onclick = () => copy(caption,'文案已复制。请在小红书添加已保存的图片或视频，再粘贴文案。')
        } else if (app === 'caption') {
          item.textContent = t('投稿文をコピー','Copy caption','게시글 복사','复制文案','複製貼文')
          item.onclick = () => copy(body,t('投稿文をコピーしました。','Caption copied.','게시글을 복사했습니다.','已复制文案。','已複製貼文。'))
        } else if (app === 'copy') {
          item.textContent = t('リンクをコピー','Copy link','링크 복사','复制链接','複製連結')
          item.onclick = () => copy()
        } else {
          // カカオの専用SDKを使わず、利用者が端末の共有先を選ぶ。
          const data = {text,url:href}
          if (!canSend) {
            item.textContent = '카카오톡용 링크 복사'
            item.onclick = () => copy()
          } else {
            item.textContent = '카카오톡 등으로 공유'
            item.onclick = async () => {
              try { await navigator.share(data) }
              catch (e) { if (e.name !== 'AbortError') status.textContent = '링크를 복사해서 카카오톡에 붙여 넣어 주세요.' }
            }
          }
        }
      }
      if (pause) item.addEventListener('click',pause)
      container.append(item)
    }
  }
  // 同じ端末・同じ種目のクリアタイムのみを保存する。通信しない。
  function recordTime(stamp,mode='full') {
    if (language()!=='zh-CN' || !/^\d{2,4}:[0-5]\d\.\d{2}$/.test(stamp) || stamp==='00:00.00') return
    const key = 'mob.times.'+room+'.'+mode
    try {
      const prev = JSON.parse(localStorage.getItem(key) || '[]')
      const times = Array.isArray(prev) ? prev.filter(n=>Number.isSafeInteger(n) && n>0) : []
      const [min,sec,cs] = stamp.split(/[:.]/).map(Number)
      const current = min*6000+sec*100+cs
      const top = [...new Set([...times,current])].sort((a,b)=>a-b).slice(0,3)
      localStorage.setItem(key,JSON.stringify(top))
      const two = n=>String(n).padStart(2,'0')
      return top.map(n=>two(Math.floor(n/6000))+':'+two(Math.floor(n/100)%60)+'.'+two(n%100))
    } catch { return null }
  }
  return {language,t,games,title,url,buttons,room,recordTime}
})()
