// 開始画面のない部屋には共通の入口を表示し、既存の入口には不足する操作だけを足す。
(() => {
  const script = document.currentScript
  const path = script.dataset.game
  const html = document.documentElement
  const screen = script.dataset.screen && document.querySelector(script.dataset.screen)
  const gameLocale = script.hasAttribute('data-game-locale')
  const nativeLang = script.hasAttribute('data-localized') && screen
  const languages = ['ja','en','ko','zh-CN','zh-TW']
  const titles = {
    piano:['巨大なピアノの上で銃弾を避けよう','Dodge Bullets on a Giant Piano','거대한 피아노 위에서 총알 피하기','在巨型钢琴上躲子弹','在巨型鋼琴上躲子彈'],
    cpap:['CPAPでおじさんにおならを嗅がせよう','Fart into a Sleeping Man’s CPAP','자는 아저씨의 양압기에 방귀 넣기','往熟睡大叔的呼吸机里放屁','往熟睡大叔的呼吸機裡放屁'],
    kinai:['機内で本物のアーティストを見つけよう','Find the Real Artist on the Plane','기내에서 진짜 아티스트 찾기','在飞机上找出真正的歌手','在飛機上找出真正的歌手'],
    natto:['混ぜ放題の納豆','Stir Natto to Your Heart’s Content','낫토 마음껏 젓기','尽情搅拌纳豆','盡情攪拌納豆'],
    suizokukan:['ハンマーで水族館の巨大水槽を割ろう','Smash the Giant Aquarium Tank with a Hammer','망치로 수족관의 대형 수조 깨기','用锤子打破水族馆的巨大水槽','用槌子打破水族館的巨大水槽'],
    haisha:['最悪の歯医者の部屋','The Worst Dentist','최악의 치과 의사','最糟糕的牙医','最糟糕的牙醫'],
    henshin:['『変身』の部屋','The Metamorphosis','변신','变形记','變形記'],
    higuma:['ヒグマ荒らしの部屋','Brown Bear Rampage','불곰의 습격','棕熊来袭','棕熊來襲'],
    horitsu:['変な法律展','Strange Laws','이상한 법률전','奇怪的法律展','奇怪的法律展'],
    jaguchi:['蛇口の部屋','The Faucet Room','수도꼭지의 방','水龙头之屋','水龍頭之屋'],
    jintai:['人体コースターの部屋','Human Body Coaster','인체 롤러코스터','人体过山车','人體雲霄飛車'],
    kugiri:['区切りの部屋','Word Breaks','띄어쓰기의 방','断句之屋','斷句之屋'],
    melody:['あのメロディの部屋','Familiar Melodies','익숙한 멜로디','熟悉的旋律','熟悉的旋律'],
    natsuyasumi:['夏休み最終日の部屋','The Last Day of Summer Break','여름 방학 마지막 날','暑假的最后一天','暑假的最後一天'],
    oolong:['ウーロン茶の部屋','The Oolong Tea Room','우롱차의 방','乌龙茶之屋','烏龍茶之屋'],
    pyramid:['ピラミッドブレイカーの部屋','Pyramid Breaker','피라미드 브레이커','金字塔破坏者','金字塔破壞者'],
    rakugaki:['落書きの部屋','The Graffiti Room','낙서의 방','涂鸦之屋','塗鴉之屋'],
    shiin:['死の体験館','Experiencing Death','죽음 체험관','死亡体验馆','死亡體驗館'],
    shikko:['しっこエリア','Restroom','화장실','洗手间','洗手間'],
    urashikko:['有料しっこエリア','Restroom · Pass required','화장실 · 입장권 필요','洗手间 · 需购票','洗手間 · 需購票'],
    utagai:['友達に疑われる部屋','Under Suspicion by Friends','친구들의 의심','被朋友怀疑','被朋友懷疑'],
    warp:['ワープの部屋','The Warp Room','순간 이동의 방','瞬移之屋','瞬移之屋']
  }
  const copy = {
    start:['スタート','Start','시작','开始','開始'],
    ticketError:['受付に接続できません。時間をおいてお試しください。','Unable to reach the ticket desk. Please try again later.','매표소에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.','无法连接售票处，请稍后重试。','無法連線至售票處，請稍後再試。'],
    story:['裏話を聞く','Behind the scenes','제작 이야기 듣기','听幕后故事','聽幕後故事'],
    visit:[
      ['こういうゲームや展示が多数ある','「奇妙な美術館」に行ってみる'],
      ['Explore more games and exhibitions','Visit the Museum of the Bizarre'],
      ['더 많은 게임과 전시를 만나보세요','기묘한 미술관에 가기'],
      ['探索更多游戏和展览','前往奇妙美术馆'],
      ['探索更多遊戲和展覽','前往奇妙美術館']
    ],
    list:['公開中の裏話','Available episodes','공개된 이야기','已发布的故事','已發布的故事'],
    close:['閉じる','Close','닫기','关闭','關閉'],
    error:['裏話を読み込めませんでした。','Could not load episodes.','목록을 불러오지 못했습니다.','无法加载故事。','無法載入故事。'],
    note:['','Game content in Japanese','게임 본문은 일본어입니다','游戏内容为日语','遊戲內容為日文']
  }
  function normalize(value) {
    if (/^(zh|zt)/i.test(value)) return /TW|HK|MO|Hant|zt/i.test(value) ? 'zh-TW' : 'zh-CN'
    return languages.find(l => l === value?.split('-')[0])
  }
  const languageControl = `<label class="km-language" lang="en">
    <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6">
      <circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.4" ry="10"/><path d="M2 12h20"/>
    </svg>Language<select aria-label="Language"></select></label>`
  const languageStyle = `
    label.km-language{box-sizing:border-box;position:relative;display:flex;align-items:center;justify-content:center;gap:7px;
      min-height:44px;padding:7px 14px;border:1px solid #b79b6c;border-radius:26px;background:#1b1613f5;color:#fff6e4;
      font:600 14px/1.35 system-ui,sans-serif;letter-spacing:normal;cursor:pointer}
    .km-language:after{content:"";width:6px;height:6px;transform:rotate(45deg);border:solid currentColor;border-width:0 1.5px 1.5px 0;margin:-3px 2px 0}
    .km-language:focus-within{outline:3px solid #85c9ff;outline-offset:2px}
    .km-language:hover{background:#41352d}
    .km-language select{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:16px;touch-action:manipulation}
  `
  const host = document.createElement('div')
  const root = host.attachShadow({mode:'open'})
  const cover = !screen
  const embedded = screen && ['sel','start','intro','entrance','title'].includes(screen.id)
  const style = document.createElement('style')
  style.textContent = `
    html.km-has-start > .km-radio-btn{display:none!important}
    html.km-has-start > .km-radio{z-index:2147483646}
    html.km-has-start > .km-audio-host{z-index:2147483647}
    html.km-has-start #ttl:not(.off){box-sizing:border-box}
    html.km-has-start #ttl:lang(en) h1{max-width:94vw;font-size:clamp(26px,8vw,62px)}
    html.km-has-start #ttl{padding-top:calc(144px + env(safe-area-inset-top));overflow:auto;justify-content:safe center}
    html.km-has-start #ttl:has(.lang){padding-bottom:100px}
    @media(max-height:600px){
      html.km-has-start #ttl{padding-top:calc(110px + env(safe-area-inset-top))}
      html.km-has-start #ttl:has(.lang){padding:calc(76px + env(safe-area-inset-top)) 8px 58px}
      html.km-has-start #ttl .lang{bottom:8px}
      html.km-has-start #ttl h1{font-size:clamp(24px,9vh,46px)!important;margin-top:0}
      html.km-has-start #ttl .dif,html.km-has-start #ttl .lv{margin-top:12px;flex-direction:row;width:auto;gap:8px;flex-wrap:wrap;justify-content:center}
      html.km-has-start #ttl .dif button{font-size:16px;padding:10px 14px}
      html.km-has-start #ttl .drops{display:none}
      html.km-has-start #intro,html.km-has-start #start.full,html.km-has-start #entrance .marquee{overflow-y:auto;touch-action:pan-y}
    }
    html.km-has-start #intro .links a[data-museum],
    html.km-has-start body:has(#title.title-screen:not([hidden])) .sui-home{display:none}
    html.km-has-start #intro:has(.ex-stage){overflow-y:auto;touch-action:pan-y}
    html.km-has-start #start .cover .km-start{margin-top:16px}
    html.km-has-start #sel .km-start{padding-bottom:env(safe-area-inset-bottom)}
    html.km-has-start #sel .bar{padding-bottom:4px}
    @media(max-height:680px){
      html.km-has-start #title.title-screen{padding-top:max(26px,env(safe-area-inset-top))}
      html.km-has-start #title .title-art{width:min(74vw,38svh)}
      html.km-has-start #title .howto{margin:12px 0}
      html.km-has-start #title .streaming{margin-top:12px}
    }
    @media(min-width:570px) and (max-height:500px){
      html.km-has-start #start .cover:has(.km-start){padding-top:12px}
      html.km-has-start #start .cover .km-start{margin-top:10px}
      html.km-has-start #sel h1{font-size:24px;padding-top:8px}
      html.km-has-start #sel .bar button{height:44px}
      html.km-has-start #sel .bar{padding-top:4px}
      html.km-has-start .app:has(#title.title-screen:not([hidden])){max-width:840px}
      html.km-has-start #title.title-screen:not([hidden]){
        display:grid;grid-template-columns:1fr minmax(300px,46%);gap:8px 16px;align-content:center;
        min-height:100svh;padding:12px max(16px,env(safe-area-inset-right)) 12px max(16px,env(safe-area-inset-left))}
      html.km-has-start #title .title-art{grid-area:1/1/3;align-self:end;width:min(82%,48svh);margin:0 auto}
      html.km-has-start #title #title-text{grid-area:3/1/5;align-self:start;font-size:clamp(21px,4vw,32px)}
      html.km-has-start #title :is(#start,.km-start,.howto,.streaming){grid-column:2;margin:0 auto}
      html.km-has-start #title .howto{padding-inline:28px;text-wrap:balance;line-height:1.45;font-size:13px}
      html.km-has-start #title #start{padding:8px 32px}

      html.km-has-start #intro #entrance:has(.ex-stage) .km-start{grid-area:2/1/4/2}
      html.km-has-start #intro #entrance:has(.ex-stage) .ex-stage{grid-row:1/4}
      html.km-has-start #intro #entrance:has(.ex-stage) .km-stream-open{grid-column:1/-1}
    }
    html:lang(en) #controls #lift{font-size:13px;letter-spacing:0}
    html:lang(en) header:has(#hardness) h1{letter-spacing:0;font-size:clamp(14px,4vw,24px);max-width:calc(100vw - 132px)}
    html:lang(en) #hardness,html:lang(en) #hint{letter-spacing:0}
    @media(max-width:600px){
      html:lang(en) header:has(#hardness) h1{font-size:3.65vw}
      html:lang(en) #hint{font-size:12px}
    }
    ${languageStyle}
    html.km-has-start .km-language-group{padding:0!important;border:0!important;background:none!important;flex:none!important}
    .km-language-group>button{display:none!important}
    .km-start[hidden]{display:none!important}
  `
  host.className = 'km-start'
  root.innerHTML = `<style>
    :host{display:block;pointer-events:auto;flex:none;font:500 14px/1.4 system-ui,sans-serif;letter-spacing:0;text-align:center;color:#fffaf0}
    :host(.cover){position:fixed;inset:0;z-index:2147483644;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;
      background:linear-gradient(155deg,#110d0be0,#110d0ba8 52%,#0e0b09f5);backdrop-filter:blur(8px)}
    :host(.strip){position:fixed;z-index:59;top:calc(env(safe-area-inset-top) + 10px);left:0;right:0;width:fit-content;max-width:100%;margin:auto}
    article{box-sizing:border-box;min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;
      padding:calc(24px + env(safe-area-inset-top)) 22px calc(24px + env(safe-area-inset-bottom))}
    small{letter-spacing:.2em;font-size:11px;color:#ead2a7}
    h1{font:600 clamp(26px,6vw,46px)/1.4 Georgia,"Hiragino Mincho ProN",serif;text-wrap:balance;max-width:19em;margin:18px 0 32px;color:#fff;text-shadow:0 2px 12px #000}
    button,a,select{box-sizing:border-box;min-height:44px;cursor:pointer;background:#1b1613f5;color:#fff6e4;border:1px solid #b79b6c;
      border-radius:26px;font:600 14px/1.35 system-ui,sans-serif;padding:8px 14px;touch-action:manipulation;text-decoration:none}
    ${languageStyle}
    button:hover,a:hover{background:#41352d} :focus-visible{outline:3px solid #85c9ff;outline-offset:2px}
    .play{background:#f6e3bc;color:#241910;border:none;font-size:17px;min-height:50px;margin:22px 0 10px}
    .play:hover{background:white}
    .story:before{content:"";display:inline-block;width:9px;height:9px;background:#e5402a;border-radius:50%;margin-right:8px}
    .visit{display:flex;align-items:center;justify-content:space-between;gap:8px;width:min(310px,100%,calc(100vw - 28px));margin:0 auto;
      border-radius:12px;background:#f9f4e9;color:#241913;border:1px solid #d2bb90;box-shadow:0 2px 9px #0a060536;
      font:700 14px/1.4 system-ui,sans-serif;padding:7px 13px;text-shadow:none;white-space:normal;letter-spacing:0;text-wrap:balance}
    .visit:hover{background:#fff}.visit:active{background:#eddcc6}
    .visit svg{flex:none;color:#8b3022}
    .visit span{display:block}
    .visit .lead{font-size:11.5px;font-weight:500;color:#564638}
    .visit::after{content:"";width:7px;height:7px;flex:none;transform:rotate(45deg);border:solid #8b3022;border-width:1.8px 1.8px 0 0;margin-right:3px}
    article .destination{margin-top:14px;width:min(300px,100%)}
    :host(.cover) .visit{width:100%}
    aside .destination{width:100%;margin-top:3px}
    :host(.strip) aside{max-width:calc(100vw - 20px)}
    :host(.strip) p{order:1}
    :host(.dog) aside{justify-content:flex-start}
    :host(.dog) aside .destination{width:auto;margin:0}
    @media(max-aspect-ratio:11/10){
      :host(.dog) aside{justify-content:center}
      :host(.dog) aside .destination{width:100%}
      :host(.dog) .visit{width:100%}
    }
    @media(min-width:570px){
      :host(.strip) aside .destination,:host(.map) aside .destination{width:auto;margin:0}
      :host(.strip) aside,:host(.map) aside{width:fit-content}
      :host(.strip) .visit,:host(.map) .visit{width:290px;padding-inline:9px;gap:5px;font-size:13px}
    }
    @media(min-width:570px) and (max-width:660px){
      :host(.strip) label.km-language,:host(.strip) .story,:host(.map) label.km-language,:host(.map) .story{font-size:12px;padding-inline:9px}
      :host(.strip) .visit,:host(.map) .visit{width:268px}
    }
    @media(max-width:370px),(max-height:500px) and (max-width:760px){
      label.km-language,.story{font-size:12px;padding:6px 9px}
      .visit{padding-inline:9px;gap:5px;font-size:13px}
      .visit .lead{font-size:11px}
    }
    article button,article label{width:min(300px,100%)}
    aside{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;margin:4px auto}
    p{margin:5px 0 0;font-size:12px}p:empty{display:none}
    aside p{flex-basis:100%;width:fit-content;text-shadow:0 1px 4px black;background:#17120fe6;border-radius:14px;margin:0 auto;padding:2px 6px}
    dialog{width:min(340px,78vw);background:#faf7ef;color:#211a16;border:0;border-radius:12px;max-height:76dvh;overflow:auto;touch-action:pan-y}
    dialog::backdrop{background:#000a}h2{margin:0 0 12px;font-size:19px}nav{display:grid;gap:8px;margin-bottom:10px}dialog button{width:100%}
    @media(max-height:500px){h1{margin:8px 0 12px;font-size:24px}.play{margin:10px 0}article{padding-block:14px}}
  </style>
  ${cover ? '<article><small>MUSEUM OF THE BIZARRE</small><h1></h1>' : '<aside>'}
  ${nativeLang ? '' : languageControl}
  ${cover ? '<button class="play" type="button"></button>' : ''}
  <slot></slot><button type="button" class="story"></button><p></p>
  <div class="destination"><a class="visit" href="/#exhibits">
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">
      <path d="M2 9V7L12 2l10 5v2H2Zm3 2v7m5-7v7m4-7v7m5-7v7M3 19h18M1 22h22"/><circle cx="12" cy="6" r=".6"/>
    </svg>
    <span><span class="lead"></span><span class="name"></span></span>
  </a></div>
  ${cover ? '</article>' : '</aside>'}
  <dialog><h2></h2><nav></nav><button type="button"></button></dialog>`
  const get = s => root.querySelector(s)
  const picker = get('dialog')
  const select = get('select')
  const index = () => Math.max(0,languages.indexOf(normalize(html.lang)))
  const text = k => copy[k][index()]
  // 既存のボタンに処理を委ね、各ゲームの翻訳・保存・URLの更新を保つ。
  const nativeSelects = []
  if (nativeLang) {
    for (const group of document.querySelectorAll('#intro .languages,#menu .languages,#start .languages,#ttl #lang')) {
      const buttons = [...group.querySelectorAll('button[lang],button[data-l]')]
      if (!buttons.length) continue
      group.insertAdjacentHTML('beforeend',languageControl)
      const menu = group.querySelector('.km-language select')
      for (const button of buttons) menu.add(new Option(button.textContent,normalize(button.lang || button.dataset.l)))
      menu.onchange = () => buttons[menu.selectedIndex].click()
      for (const type of ['pointerdown','click','keydown','touchstart','touchend'])
        menu.addEventListener(type,e => e.stopPropagation())
      group.classList.add('km-language-group')
      nativeSelects.push(menu)
    }
  }
  // 日本語の原文を保持し、スタート前に何度切り替えても同じ表示に戻す。
  const labels = {
    '音量':['Volume','음량','音量','音量'],'視点':['View','시점','视角','視角'],
    '一人称':['First person','1인칭','第一人称','第一人稱'],'三人称':['Third person','3인칭','第三人称','第三人稱'],
    '美術館に戻る':['Back to the museum','미술관으로 돌아가기','返回美术馆','返回美術館'],
    'タップしてはじめる':['Tap to start','탭하여 시작','点击开始','點擊開始'],
    'プレイする名作小説':['Playable literature','플레이하는 명작 소설','可玩的名著','可玩的名著'],
    'プレイする史実':['Playable history','플레이하는 역사','可玩的历史','可玩的歷史'],
    '『走れメロス』':['Run, Melos!','달려라 메로스','奔跑吧，梅洛斯','奔跑吧，梅洛斯'],
    '『山月記』':['The Moon over the Mountain','산월기','山月记','山月記'],
    '八甲田山':['Mount Hakkōda','핫코다산','八甲田山','八甲田山'],
    '雪中行軍':['March Through the Snow','눈 속의 행군','雪中行军','雪中行軍'],
    '人間消火器':['Human Fire Extinguisher','인간 소화기','人体灭火器','人體滅火器'],
    'ノーマル':['Normal','보통','普通','普通'],'ハード':['Hard','어려움','困难','困難'],
    '都道府県ボルダリング':['Prefecture Bouldering','일본 지역 볼더링','都道府县抱石','都道府縣抱石'],
    '登る県を選ぶ。選んだ順に下から並ぶ（6つまで）':['Choose up to six prefectures, bottom first.','아래부터 순서대로 최대 6개를 선택하세요.','从下往上依次选择，最多6个。','從下往上依次選擇，最多6個。'],
    'おまかせ':['Random','무작위','随机','隨機'],'けす':['Clear','지우기','清除','清除'],'登る':['Climb','오르기','攀登','攀登'],
    '混ぜ放題の納豆':titles.natto.slice(1),'液体化':['Liquefaction','액체화','液化','液化'],
    '硬さ':['Firmness','단단함','硬度','硬度'],'やわらかめ':['Soft','부드럽게','软','軟'],
    'ふつう':['Normal','보통','普通','普通'],'かため':['Firm','단단하게','硬','硬'],
    '器の中で円を描く':['Draw circles in the bowl','그릇 안에 원을 그리세요','在碗里画圈','在碗裡畫圈'],
    '道具':['Tools','도구','工具','工具'],'累計':['Total','누적','累计','累計'],'周':[' turns','회','圈','圈'],
    '箸':['Chopsticks','젓가락','筷子','筷子'],'ミキサー':['Mixer','믹서','搅拌器','攪拌器'],
    'トンネル掘削機':['Tunnel drill','터널 굴착기','隧道掘进机','隧道掘進機'],'掘削機':['Drill','굴착기','钻机','鑽機'],
    '混ぜる':['Stir','젓기','搅拌','攪拌'],'長押し':['Hold','길게 누르기','长按','長按'],
    '箸で持ち上げる':['Lift with chopsticks','젓가락으로 들기','用筷子夹起','用筷子夾起'],
    '器に戻す':['Put back','다시 놓기','放回碗里','放回碗裡'],'粘り':['Stickiness','끈기','黏度','黏度'],
    'とても強い':['Very high','매우 강함','极强','極強'],'強い':['High','강함','强','強'],
    '中くらい':['Medium','보통','中等','中等'],'弱い':['Low','약함','弱','弱'],
    'ごく弱い':['Very low','매우 약함','极弱','極弱'],'なし':['None','없음','无','無'],
    'クリア　完全な液体になりました':['Complete! Fully liquefied.','성공! 완전히 액체가 됐습니다.','完成！已完全液化。','完成！已完全液化。'],
    'でシェア':[' Share',' 공유',' 分享',' 分享'],
    'もう一度':['Play again','다시 하기','再玩一次','再玩一次'],
    '最初からやり直しますか？':['Start over?','처음부터 다시 할까요?','重新开始吗？','重新開始嗎？'],
    '続ける':['Continue','계속하기','继续','繼續'],'やり直す':['Restart','다시 시작','重新开始','重新開始']
  }
  const fixed = []
  if (!nativeLang && !gameLocale && path !== 'suizokukan') {
    const targets = path === 'natto' ? 'header, #hint, #rack, #controls, #report, #confirm' : '#kmPanel, #ttl, #sel, #start, #intro'
    for (const parent of document.querySelectorAll(targets)) {
      const nodes = document.createTreeWalker(parent,NodeFilter.SHOW_TEXT)
      while (nodes.nextNode()) {
        const node = nodes.currentNode
        const raw = node.data
        const key = raw.trim()
        if (Object.hasOwn(labels,key)) fixed.push(() => { node.data = raw.replace(key,labels[key][index()-1] ?? key) })
      }
    }
  }
  function localizeNatto() {
    if (path !== 'natto' || !index()) return
    const i = index()-1
    for (const slot of document.querySelectorAll('.status')) {
      for (const node of slot.childNodes) if (node.nodeType === 3) node.data = node.data.replace('周',labels['周'][i])
    }
    const dynamic = new MutationObserver(entries => {
      for (const entry of entries) for (const node of entry.addedNodes) {
        if (node.nodeType !== 3) continue
        const original = node.data
        const result = original.replace(/トンネル掘削機|ミキサー|箸で持ち上げる|器に戻す|とても強い|ごく弱い|強い|中くらい|弱い|なし|箸|周/g,k => labels[k][i])
          .replace('を解禁',[' unlocked',' 잠금 해제','已解锁','已解鎖'][i])
        if (result !== original) node.data = result
      }
    })
    for (const el of document.querySelectorAll('#lift,#report,#record,#message,.status')) dynamic.observe(el,{childList:true,subtree:true})
    new MutationObserver(() => {
      for (const span of document.querySelectorAll('#mix span')) {
        const translation = labels[span.textContent]?.[i]
        if (translation) span.textContent = translation
      }
    }).observe(document.querySelector('#mix'),{childList:true})
  }
  const paint = () => {
    fixed.forEach(render => render())
    if (path === 'suisosui') {
      screen.querySelector('#title-text').textContent = ['水素水信者を\n論破しよう','Debate a Hydrogen Water Believer','수소수 신봉자 논파하기','反驳氢水信徒','反駁氫水信徒'][index()]
      screen.querySelector('#start').textContent = ['はじめる','Start','시작','开始','開始'][index()]
      screen.querySelector('#howto').textContent = ['友だちの主張から、おかしいところを見つけて\nメモ帳の証拠を見せよう。','Find a flaw in your friend’s argument and show the evidence in your notebook.','친구의 주장에 허점이 있다면 수첩 속 증거를 보여 주세요.','找出朋友说法中的漏洞，出示笔记本里的证据。','找出朋友說法中的漏洞，出示筆記本裡的證據。'][index()]
      document.querySelector('.sui-home').textContent = ['美術館に戻る','Back to the museum','미술관으로 돌아가기','返回美术馆','回到美術館'][index()]
    }
    if (cover) {
      get('h1').textContent = titles[path]?.[index()] || document.title.split('｜')[0]
      get('.play').textContent = text('start')
    }
    const [lead, name] = text('visit')
    get('.visit .lead').textContent = lead
    get('.visit .name').textContent = name
    get('.visit').href = '/?lang=' + languages[index()] + '#exhibits'
    get('.story').textContent = text('story')
    get('h2').textContent = text('list')
    get('dialog button').textContent = text('close')
    if (!gameLocale && !script.hasAttribute('data-localized')) get('p').textContent = text('note')
    if (select) select.value = languages[index()]
    for (const menu of nativeSelects) menu.value = languages[index()]
  }
  if (select) {
    const names = ['日本語','English','한국어','简体中文','繁體中文']
    languages.forEach((code,i) => select.add(new Option(names[i],code)))
    let saved
    try { saved = localStorage.getItem('mob.site.language') } catch {}
    const aquarium = document.getElementById('aqLang')
    const url = new URL(location.href)
    const preferred = gameLocale && (navigator.languages || [navigator.language]).map(normalize).find(Boolean)
    html.lang = aquarium?.value || normalize(url.searchParams.get('lang')) || normalize(saved) || preferred || 'ja'
    select.onchange = () => {
      const code = select.value
      html.lang = code
      try {
        localStorage.setItem('mob.site.language',code)
        if (code.startsWith('zh-')) localStorage.setItem('km.suizokukan.zh',code)
      } catch {}
      if (url.searchParams.has('lang')) {
        const current = new URL(location.href)
        current.searchParams.set('lang',code)
        history.replaceState(history.state,'',current)
      }
      if (aquarium) {
        aquarium.value = code
        aquarium.dispatchEvent(new Event('change'))
      }
      paint()
    }
  }
  paint()
  new MutationObserver(paint).observe(html,{attributes:true,attributeFilter:['lang']})
  for (const type of ['click','pointerdown','pointerup','touchstart','touchend','mousedown','mouseup','keydown','keyup','wheel'])
    host.addEventListener(type,e => e.stopPropagation())
  get('dialog button').onclick = () => picker.close()
  // 購入案内はゲームのスタイル・入力操作と分離し、結果画面の上にも重ねられるようにする。
  let admissionScript
  function loadAdmission() {
    if (window.mobAdmission?.openSupporter) return Promise.resolve()
    if (!admissionScript) admissionScript = new Promise((resolve,reject) => {
      const asset = document.createElement('script')
      asset.src = '/museum-assets/admission.js?v=passbar1'
      asset.setAttribute('data-on-demand','')
      asset.onload = resolve
      asset.onerror = () => { admissionScript = null; asset.remove(); reject() }
      document.head.append(asset)
    })
    return admissionScript
  }
  const hasRadio = () => /(?:^|;\s*)km_radio=1(?:;|$)/.test(document.cookie)
  window.kmOpenSupporterOffer = trigger => {
    if (hasRadio()) return false
    if (html.querySelector('.km-story-offer')) return true
    const container = document.createElement('div')
    container.className = 'km-story-offer'
    const shadow = container.attachShadow({mode:'open'})
    shadow.innerHTML = `<style>
      :host{all:initial}
      *,*::before,*::after{box-sizing:border-box}
      dialog{max-width:90vw;color:#191813;background:#f7f5ef;touch-action:pan-y;overflow:auto}
      dialog::backdrop{background:#060b11ba}
      .pending{display:flex;align-items:center;gap:12px;padding:12px;font:15px/1.6 system-ui}
      .pending button{background:none;border:0;font-size:24px;min-width:44px;min-height:44px;cursor:pointer}
    </style>
    <dialog id="mob-pass"><div class="pending"><span role="status">…</span><button type="button">×</button></div></dialog>`
    const panel = shadow.querySelector('dialog')
    const close = panel.querySelector('button')
    close.setAttribute('aria-label',text('close'))
    close.onclick = () => panel.close()
    const language = languages[index()]
    panel.lang = language
    const hide = () => panel.close()
    panel.addEventListener('close', () => {
      window.removeEventListener('pagehide',hide)
      container.remove()
    },{once:true})
    window.addEventListener('pagehide',hide)
    for (const type of ['click','pointerdown','pointerup','touchstart','touchend','mousedown','mouseup','keydown','keyup','wheel'])
      container.addEventListener(type,e => e.stopPropagation())
    html.append(container)
    panel.showModal()
    const css = new Promise((resolve,reject) => {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = '/museum-assets/admission.css?v=passbar1'
      link.onload = resolve
      link.onerror = reject
      shadow.append(link)
    })
    Promise.all([css,loadAdmission()]).then(async () => {
      if (!panel.open) return
      const result = await window.mobAdmission.openSupporter(panel,language)
      if (!panel.open) return
      if (result !== 'owned') {
        // ゲーム内の受付は Shadow DOM 内にあり、特設サイトの表示処理は届かない。
        if (panel.querySelector('.pass-wechat')) {
          import('/museum-assets/wechat-guide.js?v=1').then(m => m.showGuide(panel)).catch(() => {})
        }
        const notice = document.querySelector('.km-radio-btn')?.dataset.notice
        if (notice) {
          const line = document.createElement('p')
          line.textContent = notice
          panel.querySelector('#pass-title')?.after(line)
        }
        return
      }
      if (!hasRadio()) throw Error('入館券の状態を確認できません')
      panel.close()
      trigger.click()
    }).catch(() => {
      if (panel.open) panel.querySelector('[role="status"]').textContent = text('ticketError')
    })
    return true
  }
  get('.story').onclick = async event => {
    if (window.kmOpenSupporterOffer(event.currentTarget)) return
    const nav = get('nav')
    const native = () => document.querySelector('.km-radio-btn')
    if (native() && !['cinema','suizokukan'].includes(path)) return native().click()
    picker.showModal()
    nav.textContent = '…'
    try {
      const {episodes} = await fetch('/radio/list.json',{cache:'no-store'}).then(r => r.json())
      if (!picker.open) return
      if (episodes[path]?.file && native()) { picker.close(); native().click(); return }
      nav.replaceChildren()
      for (const [key,episode] of Object.entries(episodes)) {
        if (!episode.file || !/^[a-z0-9-]+$/.test(key)) continue
        const link = document.createElement('a')
        link.href = '/' + key + '/?listen=1&lang=' + languages[index()]
        link.textContent = episode.titles?.[['ja','en','ko','zh-Hans','zh-Hant'][index()]] || episode.title
        nav.append(link)
      }
      if (!nav.children.length) nav.textContent = text('error')
    } catch { nav.textContent = text('error') }
  }
  document.head.append(style)
  html.classList.add('km-has-start')
  if (cover) {
    host.classList.add('cover')
    html.append(host)
    document.body.inert = true
    get('.play').onclick = () => {
      localizeNatto()
      document.body.inert = false
      host.remove()
      document.querySelector('canvas')?.focus()
    }
    get('select').focus({preventScroll:true})
  } else if (embedded) {
    const target = screen.querySelector('.marquee, #entrance') || (screen.id === 'start' ? screen.lastElementChild : screen)
    // シンバルのシェア操作を残し、古いスタート用の美術館リンクだけを共通ボタンにまとめる。
    const share = path === 'cymbal' && target.querySelector('.links')
    if (share) host.append(share)
    if (path === 'boulder') host.classList.add('map')
    if (path === 'domino') {
      host.classList.add('dog')
      screen.querySelector('.menuActions').after(host)
    } else if (path === 'suisosui') screen.querySelector('#start').after(host)
    else target.append(host)
  } else {
    host.classList.add('strip')
    html.append(host)
    const sync = () => { host.hidden = !screen.isConnected || screen.hidden || screen.classList.contains('off') }
    const observer = new MutationObserver(sync)
    observer.observe(screen,{attributes:true,attributeFilter:['hidden','class']})
    observer.observe(screen.parentElement,{childList:true})
    sync()
  }
})()
