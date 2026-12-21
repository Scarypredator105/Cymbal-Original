(() => {
  const {t,games,url,buttons} = window.MobSocial
  function title(id) {
    const key = ({mensetsu:'interviewWC',shawashikko:'showerWC'})[id] || id
    return document.querySelector('h3[data-i18n="'+key+'"],strong[data-i18n="'+key+'"]')?.textContent || MobSocial.title(id)
  }
  const root = document.querySelector('#share-films')
  const get = selector => root.querySelector(selector)
  const video = get('video'), select = get('select'), save = get('a[download]')
  const help = get('#film-help')
  for (const id of Object.keys(games)) select.add(new Option(title(id),id))
  function updateText() {
    get('#cn-museum').hidden = window.MobSocial.language()!=='zh-CN'
    const heading = t('展示動画をシェア','Share an exhibition video','전시 영상 공유','分享展览视频','分享展覽影片')
    get('#film-title span').textContent = heading
    video.setAttribute('aria-label',heading)
    get('label span').textContent = t('展示を選ぶ','Choose an exhibition','전시 선택','选择展览','選擇展覽')
    get('#shuffle-film').textContent = t('ランダムに選び直す','Choose another at random','다른 영상 무작위 선택','随机换一个','隨機換一部')
    get('a[download] span').textContent = t('動画を保存','Save video','영상 저장','保存视频','儲存影片')
    get('p').textContent = t('保存した動画を投稿先で添付してください。','Attach the saved video when posting.','저장한 영상을 게시물에 첨부하세요.','保存视频后，可复制文案到小红书发布，或把链接分享给微信好友。','發文時請附上已儲存的影片。')
    for (const option of select.options) option.textContent = title(option.value)
    if (select.value) choose()
  }
  function caption() {
    const id = select.value
    const intro = t('奇妙な美術館でこれを見ました。','I saw this at the Museum of the Bizarre.','기묘한 미술관에서 이 전시를 봤어요.','我在奇妙美术馆看了这个展览。','我在奇妙美術館看了這個展覽。')
    const text = intro+'\n'+t('「','“','〈','《','《')+title(id)+t('」','”','〉','》','》')
    help.textContent = ''
    get('blockquote').textContent = text+'\n'+url(id)
    buttons(get('#film-apps'),text,url(id),help,()=>video.pause())
  }
  function choose() {
    const cn = window.MobSocial.language()==='zh-CN' && ['trombone','cymbal'].includes(select.value)
    save.href = '/museum-assets/share/'+select.value+(cn?'-zh.mp4':'.mp4?v='+(select.value==='piano'?'pianoaudio1':'voice1'))
    save.download = 'MoB-'+select.value+'.mp4'
    video.preload = 'metadata'
    if (video.src!==save.href) { video.pause(); video.src=save.href }
    caption()
  }
  video.onerror = () => {
    help.textContent = t('動画を読み込めませんでした。展示を選び直してください。','Video unavailable. Choose another exhibition.','영상을 불러올 수 없습니다. 다른 전시를 선택하세요.','无法加载视频，请重新选择。','無法載入影片，請重新選擇。')
  }
  function randomize() {
    const choices = Object.keys(games).filter(id => id !== select.value && id !== 'piano')
    select.value = choices[Math.floor(Math.random()*choices.length)]
    choose()
  }
  select.onchange = choose
  get('#shuffle-film').onclick = randomize
  select.selectedIndex = -1
  updateText()
  new MutationObserver(updateText).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      observer.disconnect()
      if (!select.value) randomize()
    }
  },{rootMargin:'400px'})
  observer.observe(root)
})()
