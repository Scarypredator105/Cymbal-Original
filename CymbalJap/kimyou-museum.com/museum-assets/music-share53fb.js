// 3作品の記録画面で使う。投稿・ダウンロードは本人の操作時のみ。
window.MusicShare = (() => {
  const {room,t,language,url} = MobSocial
  const pieces = {
    cymbal:['シンバル鳴らそう','CymbalRoom','심벌즈의방','想敲钹就敲钹','想敲鈸就敲鈸'],
    trombone:['トロンボーンガンガン','TromboneRoom','트롬본의방','长号别撞头','長號別撞頭'],
    oboe:['オーボエ終わらせよう','OboeRoom','오보에의방','双簧管调音谢幕','雙簧管調音謝幕']
  }
  function tags(piece=true){
    const museum=t('奇妙な美術館','BizarreMuseum','기묘한미술관','奇妙美术馆','奇妙美術館')
    return (piece?'#'+t(...pieces[room])+' ':'')+'#'+museum
  }
  const link=()=>url()+'&via=share'
  // 引用先は末尾に残し、その直前に言語を引き継いだゲームへのリンクを付ける。
  function links(original){
    return original.startsWith('https://x.com/')?link()+'\n'+original:link()
  }
  function metric(action){
    if(location.origin!=='https://kimyou-museum.com')return
    fetch('/museum-assets/music-events/'+room+'-'+action+'.txt',{
      cache:'no-store',keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'
    }).catch(()=>{})
  }
  let started=false
  function start(){
    if(!started && new URLSearchParams(location.search).get('via')==='share') metric('play')
    started=true
  }
  const videoLabel=()=>t('動画を保存','Save video','동영상 저장','保存视频','儲存影片')
  const instagramLabel=()=>t('インスタでシェア','Share on Instagram','Instagram에 공유','分享到 Instagram','分享到 Instagram')
  function film(){
    const cn=language()==='zh-CN' && room!=='oboe'
    return '/museum-assets/share/'+room+(cn?'-zh.mp4':'.mp4?v=voice1')
  }
  const style=document.createElement('style')
  style.textContent=`
    html body #results .km-social,html body #overlay #shareRow,html body #panel .win-social,html body .music-actions{
      display:grid;gap:7px;width:min(100%,354px);grid-template-columns:repeat(2,minmax(0,1fr));order:1;margin:0 auto;flex:none}
    html body #results .km-social>*,html body #overlay #shareRow>*,html body #panel .win-social>*,html body .music-actions>*{
      display:flex;align-items:center;justify-content:center;text-align:center;width:100%;max-width:100%;min-width:0;
      box-sizing:border-box;min-height:44px;margin:0;padding:7px 5px;white-space:normal;text-wrap:balance;
      font:600 14px/1.35 system-ui,sans-serif;text-decoration:none;letter-spacing:normal;
      border-radius:10px;cursor:pointer;pointer-events:auto;touch-action:manipulation}
    html body :is(#shareRow,.km-social,.win-social,.music-actions) .music-button{
      background:#3b271f;color:#ffe8b4;border:1px solid #c49a62;order:2;gap:6px}
    html body :is(#shareRow,.km-social,.win-social) .music-instagram{
      background:linear-gradient(112deg,#9d3627,#af2055 42%,#6c319d);color:white;border:1px solid #f1b5c590}
    html body .music-instagram + .music-button{grid-column:1/-1}
    html body .music-button::before{content:"";flex:0 0 24px;height:24px;background:center/contain no-repeat url('/museum-assets/result-video.svg')}
    html body .music-actions{margin-block:10px;grid-template-columns:1fr}
    html body :is(#shareRow,.km-social,.win-social,.music-actions) [hidden]{display:none!important}
    html body #panel .win-social #shareX svg{display:none}
    html body #results .km-social,html body #panel .win-social,html body #overlay.cleared #shareRow{order:0}
    html body #results .km-social #post{grid-area:auto}
    html body #overlay:not(.cleared) #shareRow{order:1}
    html body #results .km-social{grid-area:1/2}
  `
  document.head.append(style)
  function refresh(){
    document.querySelectorAll('.music-instagram').forEach(button=>{button.textContent=instagramLabel()})
    document.querySelectorAll('a.music-button').forEach(save=>{
      save.href=film()
      save.textContent=videoLabel()
    })
  }
  function mount(row){
    const save=document.createElement('a')
    save.className='music-button'
    save.download='MoB-'+room+'.mp4'
    save.onclick=()=>metric('film')
    row.append(save)
    refresh()
  }
  function result(x){
    if(x.parentElement.querySelector('.music-button'))return
    if(x.closest('#results')){
      const row=document.createElement('div')
      row.className='km-social'
      x.before(row)
      row.append(x)
    }
    x.addEventListener('click',()=>metric('share'))
    if(window.MobInstagram){
      const instagram=document.createElement('button')
      instagram.className='music-instagram'
      instagram.type='button'
      instagram.setAttribute('aria-haspopup','dialog')
      instagram.onclick=()=>{metric('share');window.MobInstagram(x)}
      x.after(instagram)
    }
    mount(x.parentElement)
  }
  function extras(panel){
    const row=document.createElement('div')
    row.className='music-actions'
    panel.append(row)
    mount(row)
  }
  const x=document.querySelector('a#post,a#share')
  if(x)result(x)
  new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
  return {start,tags,links,metric,link,film,result,extras,refresh}
})()
