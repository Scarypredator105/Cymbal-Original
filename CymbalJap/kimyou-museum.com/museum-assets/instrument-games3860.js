// 各本編のクリア画面。EXとは別に、残りの無料作品に直接移動する。
(() => {
  const languages = ['ja','en','ko','zh-CN','zh-TW']
  const heading = ['他の作品はこちら','More games','다른 작품 보기','更多作品','更多作品']
  const titles = {
    oboe: ['オーボエ奏者になってチューニングだけで演奏会を終わらせよう','Become an Oboist and End the Concert Just by Tuning Up','오보에 연주자가 되어 조율만으로 연주회를 끝내자','当一名双簧管演奏家，光靠调音就让音乐会落幕吧','當一名雙簧管演奏家，光靠調音就讓音樂會落幕吧'],
    trombone: ['トロンボーンで前の人の頭をガンガン突かないように演奏しよう','Play the Trombone Without Hitting the Player in Front of You','트롬본을 연주할 때 앞사람의 머리를 자꾸 치지 않도록 하세요','吹长号时别老是撞到前面那个人的头','吹長號時別老是撞到前面那個人的頭'],
    cymbal: ['オーケストラで好きなときにシンバルを鳴らそう','In the Orchestra: Crash the Cymbals at Will','오케스트라에서 마음껏 심벌즈를 쳐 보세요','在管弦乐团里想敲钹就敲钹','在管弦樂團裡想敲鈸就敲鈸']
  }
  const style = document.createElement('style')
  style.textContent = `
    #otherGames:not([hidden]){display:grid;width:min(100%,350px);gap:6px;text-align:left;letter-spacing:0}
    #otherGames small{display:flex;align-items:center;gap:10px;color:#edcb93;font:600 12px/1.4 system-ui,sans-serif;letter-spacing:.04em}
    #otherGames small::before{content:none}
    #otherGames small::after{content:"";flex:1;width:auto;height:1px;transform:none;background:linear-gradient(90deg,#c9ab7766,transparent)}
    #otherGames a{
      display:grid;grid-template-columns:18% minmax(0,1fr) 22px;align-items:center;
      box-sizing:border-box;width:100%;min-height:60px;padding:0;margin:0;overflow:hidden;
      border:1px solid #c9ab7766;border-radius:9px;background:linear-gradient(110deg,#301e19,#1e1515);
      color:#fff5df;text-decoration:none;white-space:normal;text-align:left;touch-action:manipulation;
      font:600 13px/1.38 system-ui,sans-serif;letter-spacing:0
    }
    #otherGames img{width:100%;height:100%;min-height:0;object-fit:cover}
    #otherGames span{padding:6px 10px;text-wrap:balance;overflow-wrap:anywhere}
    #otherGames:lang(ja) span{word-break:auto-phrase}
    #otherGames a::after{content:"";width:8px;height:8px;border:solid #edcb93;border-width:2px 2px 0 0;transform:rotate(45deg)}
    #otherGames a:focus-visible{outline:2px solid #ffe0a6;outline-offset:2px}
    #otherGames a:hover{border-color:#edcb93}
    #otherGames a:active{filter:brightness(.85)}
    @media(min-width:560px) and (max-height:520px){
      #otherGames:not([hidden]){gap:4px}
      #otherGames a{min-height:48px;grid-template-columns:50px minmax(0,1fr) 18px;font-size:12px;line-height:1.25}
      #otherGames span{padding:4px 7px}
    }
  `
  document.head.append(style)
  customElements.define('instrument-games', class extends HTMLElement {
    connectedCallback() {
      this.render()
      this.observer = new MutationObserver(() => this.render())
      this.observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
    }
    disconnectedCallback() { this.observer.disconnect() }
    render() {
      const code = document.documentElement.lang.replace('zh-Hans','zh-CN').replace('zh-Hant','zh-TW')
      const i = Math.max(0,languages.indexOf(code))
      const label = document.createElement('small')
      label.textContent = heading[i]
      this.replaceChildren(label)
      for (const [room,names] of Object.entries(titles)) {
        if (room === this.dataset.current) continue
        const link = document.createElement('a')
        link.href = 'https://kimyou-museum.com/' + room + '/?lang=' + languages[i]
        const image = document.createElement('img')
        image.alt = ''
        image.loading = 'lazy'
        image.src = '/museum-assets/music-' + room + '.webp'
        const title = document.createElement('span')
        title.textContent = names[i]
        link.append(image,title)
        this.append(link)
      }
    }
  })
})()
