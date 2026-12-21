(() => {
  // 日本語はHTMLの元の表示を使用。翻訳は英語、簡体字中国語、韓国語・繁体字中国語の順。
  const languages = ['ja', 'en', 'zh-CN', 'ko', 'zh-TW']
  const copy = {
    benefits: ['Your Super Supporter Pass','超级赞助入馆券权益','슈퍼 후원 입장권 혜택','超級贊助入館券專屬禮遇'],
    patronUpgrade: ['Upgrade to a Super Supporter Pass','升级为超级赞助入馆券','슈퍼 후원 입장권으로 변경','升級為超級贊助入館券'],
    recoverPass: ['Resend my upgraded pass','重新发送升级后的入馆券','변경한 입장권 다시 받기','重新寄送升級後的入館券'],
    storyTitle: ["What was the most shocking moment of your life?", "你人生中最震撼的经历是什么？", "살면서 가장 충격적이었던 순간을 들려주세요.", "你人生中最震撼的經歷是什麼？"],
    storyIntro: ["We invite you to share a personal experience. We’ll turn selected stories into games and exhibit them at the museum.", "我们正在征集亲身经历。我们会挑选其中一些故事，制作成游戏并在本馆展出。", "여러분의 경험담을 모집합니다. 보내 주신 이야기 중 일부를 게임으로 만들어 미술관에서 공개합니다.", "我們正在募集親身經歷。我們會挑選其中一些故事，製作成遊戲並在本館展出。"],
    storyNote: ["Please omit real names, specific locations and other details that could identify you or anyone else.", "请隐去真实姓名、具体地名等可能识别您或他人身份的信息。", "본인이나 다른 사람을 알아볼 수 있는 실명과 구체적인 지명은 빼 주세요.", "請隱去真實姓名、具體地名等可能辨識您或他人身分的資訊。"],
    storySend: ["Email your story", "通过邮件投稿", "이메일로 경험담 보내기", "以電子郵件投稿"],

    musicRoom: ['Music Room','音乐厅','음악실','音樂廳'],
    exhibitList: ['Exhibitions','展览一览','전시 목록','展覽一覽'],
    piano: ['Dodge Bullets on a Giant Piano','在巨型钢琴上躲子弹','거대한 피아노 위에서 총알 피하기','在巨型鋼琴上躲子彈'],
    pianoText: ['Jump from key to key to dodge bullets and play 20 pieces, from “Twinkle, Twinkle, Little Star” to “Fantaisie-Impromptu”.','在琴键间跳跃，躲开子弹，奏出从《小星星》到《幻想即兴曲》的20首乐曲。','총알을 피하며 건반 사이를 뛰어다니세요. 「반짝반짝 작은 별」부터 「환상 즉흥곡」까지 총 20곡을 연주할 수 있어요.','在琴鍵間跳躍，躲開子彈，奏出從《小星星》到《幻想即興曲》的20首樂曲。'],
    'piano-jump': ['A frog dodging bullets on giant piano keys','在巨大琴键上躲避子弹的青蛙','거대한 건반 위에서 총알을 피하는 개구리','在巨大琴鍵上躲避子彈的青蛙'],
    'piano-stage': ['A shooter aiming at the frog’s feet on a grand piano','瞄准青蛙脚下的射手和三角钢琴','개구리 발밑을 겨누는 사수와 그랜드 피아노','瞄準青蛙腳下的射手與平台鋼琴'],
    oboe: ['Become an Oboist and End the Concert Just by Tuning Up', '当一名双簧管演奏家，光靠调音就让音乐会落幕吧', '오보에 연주자가 되어 조율만으로 연주회를 끝내자', '當一名雙簧管演奏家，光靠調音就讓音樂會落幕吧'],
    oboeText: ['Start by playing an A.', '请先吹奏一个标准音 A。','먼저 라 음을 불어 주세요.', '請先吹奏一個標準音 A。'],
    solo: ['Oboe solo','双簧管独奏','오보에 독주','雙簧管獨奏'],
    fork: ['Battle with the giant tuning fork','迎战巨大音叉','거대한 소리굽쇠와 대결','迎戰巨大音叉'],
    trombone: ['Play the Trombone Without Hitting the Person in Front of You','演奏长号时别撞到前面人的头','앞사람의 머리를 치지 않도록 트롬본을 연주해 보세요','吹奏長號時別撞到前面人的頭'],
    tromboneText: ['If you hit the person in front of you, they’ll tell you off.', '撞到前面的人会挨骂哦。', '앞사람을 치면 혼나요.', '撞到前面的人會挨罵喔。'],
    'stage-share': ['A trombone pointed at the musician in front','长号朝向前排的演奏者','앞사람을 향한 트롬본','長號朝向前排的演奏者'],
    cover: ['Trombone exhibition','长号展览','트롬본 전시','長號展覽'],
    upcomingNote: ['Many more exhibits are coming.', '今后将陆续增加更多展品。', '앞으로 많은 전시 작품이 추가될 예정입니다.', '我們將陸續推出更多展品。'],
    planned: ['Planned exhibits', '计划展出的作品', '전시 예정 작품 목록', '預計展出的作品'],
    restroom: ['Restroom', '洗手间', '화장실', '洗手間'],
    interviewWC: ['Pee Interview', '小便面试', '소변 면접', '小便面試'],
    showerWC: ['Pee in the Shower', '淋浴时小便', '샤워 중 소변보기', '淋浴時小便'],
    language: ['Language', 'Language / 语言', 'Language / 언어', 'Language / 語言'],
    menu: ['Menu', '菜单', '메뉴', '選單'],
    about: ['About', '关于本馆', '미술관 소개', '關於本館'],
    lobbyLink: ['Enter the lobby', '进入大厅', '로비 입장하기', '進入大廳'],
    exhibitions: ['Exhibitions', '特别展览', '기획전', '企劃展'],
    news: ['News', '公告', '공지사항', '最新消息'],
    visit: ['Visitor info', '参观指南', '관람 안내', '參觀資訊'],
    opening: ['Checking opening status', '正在确认开放状态', '개관 여부 확인 중', '正在確認開館狀態'],
    museum: ['Museum of the Bizarre', '奇妙美术馆', '기묘한 미술관', '奇妙美術館'],
    tagline: ['Absurd and impossible.', '荒诞，难以置信。', '엉뚱하고도 믿기 힘든 곳.', '荒唐得令人難以置信。'],
    intro: ['This museum exists online.', '这是一座线上美术馆。', '이곳은 온라인 미술관입니다.', '這是一座美術館，開在網路上。'],
    description: ['We’ll keep adding new exhibits. Explore an array of unusual exhibitions and installations on your phone.', '我们会陆续推出更多新展品。用手机就能体验各种奇妙的特展和装置艺术。', '앞으로도 새로운 전시를 계속 선보일 예정입니다. 스마트폰으로 다양한 이색 기획전과 설치 작품을 감상할 수 있습니다.', '我們會陸續推出更多新展品。用手機就能體驗各式各樣的奇妙展覽與裝置藝術。'],
    gallery: ['Exhibition images', '展览图片', '전시 이미지', '展覽照片'],
    films: ['Gameplay videos', '游戏实录', '플레이 영상', '遊戲實錄'],
    scroll: ['Scroll through gameplay videos', '左右滑动浏览游戏实录', '플레이 영상 가로로 넘기기', '左右滑動瀏覽遊戲實錄'],
    pause: ['Pause videos and automatic scrolling', '暂停视频和自动滚动', '영상 및 자동 스크롤 정지', '暫停影片和自動捲動'],
    resume: ['Resume videos and automatic scrolling', '继续播放视频和自动滚动', '영상 및 자동 스크롤 재개', '繼續播放影片和自動捲動'],
    domino: ['Be a Dog and Knock Over the Dominoes', '化身小狗，推倒多米诺骨牌', '강아지가 되어 도미노 놓기를 방해하세요', '化身小狗，干擾孩子們排骨牌'],
    dominoText: ['Children are setting up dominoes in the gym. Get in their way as much as you like.', '孩子们正在体育馆里摆多米诺骨牌。尽情去捣乱吧。', '아이들이 체육관에서 도미노를 세우고 있습니다. 마음껏 방해해 보세요.', '孩子們正在體育館裡排骨牌。想怎麼搗亂都可以。'],
    natto: ['Stir Natto to Your Heart’s Content', '尽情搅拌纳豆', '낫토 마음껏 젓기', '盡情攪拌納豆'],
    nattoText: ['Stir the natto until it turns to liquid. You can also use a mixer or a tunnel boring machine.', '请把纳豆搅拌成液体。也可以使用搅拌机或隧道掘进机。', '낫토가 액체가 될 때까지 저어 주세요. 믹서나 터널 굴착기도 사용할 수 있습니다.', '請把納豆攪拌到完全變成液體。也可以使用攪拌機或隧道掘進機。'],
    cymbal: ['Join the Orchestra and Play Cymbals Whenever You Like', '在管弦乐团里随心敲钹', '오케스트라에서 원할 때마다 심벌즈를 쳐 보세요', '在管弦樂團裡，想敲鈸就敲'],
    cymbalText: ['Keep playing the cymbals until you defeat the boss.', '打败首领之前，请不要停止敲击。', '보스를 쓰러뜨릴 때까지 심벌즈를 계속 쳐 주세요.', '在打倒頭目之前，請不停地敲鈸。'],
    law: ['Strange Laws', '奇怪的法律展', '이상한 법률전', '奇怪的法律展'],
    lawText: ['In some parts of the world, even keeping just one guinea pig is illegal. Experience these unusual laws firsthand.', '在世界上的某些地方，单独饲养一只豚鼠也是违法的。来亲身体验这些奇怪的法律吧。', '세계 어딘가에서는 기니피그를 한 마리만 키우는 것도 불법입니다. 이상한 법들을 직접 체험해 보세요.', '世界上有些地方，連只養一隻天竺鼠都違法。請親自體驗這些奇特的法律。'],
    suisosui: ['Debate a Hydrogen Water Believer','反驳氢水信徒','수소수 신봉자 논파하기','反駁氫水信徒'],
    suisosui0: ['Debate a Hydrogen Water Believer','反驳氢水信徒','수소수 신봉자 논파하기','反駁氫水信徒'],
    suisosui1: ['Sui looks surprised','惊讶的小水','놀란 스이','驚訝的小水'],
    suisosuiText: ['Save your friend from their obsession with hydrogen water.', '请救救沉迷于氢水的朋友。', '수소수에 빠진 친구를 구해 주세요.', '請救救沉迷於氫水的朋友。'],
    bosses: ['Battle of the Instrument Demons','乐器魔神大决战','악기 마신 대결전', '樂器魔神大決戰'],
    bossesText: ['Face the Violin Demon, the Triangle Fairy and the Cello Knight with cymbals, trombone or oboe.', '用钹、长号或双簧管迎战小提琴恶魔、三角铁精灵与大提琴骑士。','심벌즈, 트롬본 또는 오보에로 바이올린 악마, 트라이앵글 요정, 첼로 기사를 상대하세요.', '拿起鈸、長號或雙簧管，挑戰小提琴惡魔、三角鐵精靈和大提琴騎士。'],
    bosses0: ['Violin Demon','小提琴恶魔','바이올린 악마', '小提琴惡魔'],
    bosses1: ['Triangle Fairy','三角铁精灵','트라이앵글 요정', '三角鐵精靈'],
    bosses2: ['Cello Knight','大提琴骑士','첼로 기사', '大提琴騎士'],
    suizokukan: ['Smash the Giant Aquarium Tank with a Hammer', '用大锤砸破水族馆的巨型水槽', '망치로 수족관의 대형 수조를 깨 보세요', '用槌子打破水族館的巨大水槽'],
    aquaText: ['Use your strength to set the sharks free.', '请用你的力量帮助鲨鱼们逃出去。', '여러분의 힘으로 상어들이 탈출할 수 있게 도와주세요.', '請用你的力量幫助鯊魚們逃出去。'],
    passRequired: ['An admission pass is required.', '需要入馆券。', '입장권이 필요합니다.', '需持入館券。'],
    preparing: ['In preparation', '筹备中', '준비 중', '籌備中'],
    cinema: ['Anything Goes Cinema', '随心所欲电影院', '마음대로 영화관', '隨心所欲電影院'],
    cinemaText: ['During the film, you can shout, make phone calls or even fart. Do as you please.', '电影放映期间，可以大声说话、打电话，甚至放屁。请尽情享受。', '영화 상영 중에 큰 소리로 떠들거나 전화를 하거나 방귀를 뀌어도 괜찮습니다. 마음껏 하세요.', '電影放映時，大聲說話、打電話、放屁都沒問題。請隨意。'],
    buyPass: ['Buy a museum pass', '购买入馆券', '입장권 구매하기', '購買入館券'],
    preview: ['Free exhibition', '免费展览', '무료 전시', '免費展覽'],
    enter: ['Try it', '立即体验', '체험하기', '立即體驗'],
    later: ['In production', '制作中', '제작 중', '製作中'],
    notice: ['Museum news', '前台公告', '안내 데스크 소식', '服務台公告'],
    announcement: ['The museum is now open.', '奇妙美术馆现已开馆。', '기묘한 미술관이 개관했습니다.', '奇妙美術館已開館。'],
    venue: ['Venue', '场馆', '장소', '地點'],
    online: ['Museum of the Bizarre (online)', '奇妙美术馆（线上）', '기묘한 미술관(온라인)', '奇妙美術館（線上）'],
    status: ['Status', '开放状态', '개관 현황', '開館狀態'],
    fee: ['Admission', '票价', '관람료', '票價'],
    disclosure: ['Commercial disclosure (Japan)', '特定商业交易法规定的公示信息', '특정상거래법에 따른 표기', '依日本《特定商業交易法》揭露的資訊'],
    terms: ['Terms of use', '使用条款', '이용약관', '使用條款'],
    privacy: ['Privacy policy', '隐私政策', '개인정보 처리방침', '隱私權政策'],
    device: ['Devices', '参观设备', '관람 환경', '參觀設備'],
    browser: ['A browser on your phone or computer', '手机或电脑浏览器', '스마트폰 또는 PC의 웹 브라우저', '手機或電腦的瀏覽器'],
    walk: ['How do I move around the museum?', '如何在馆内移动？', '미술관 안에서 어떻게 이동하나요?', '如何在館內移動？'],
    walkText: ["In the lobby, use the stick at the bottom left to move and swipe to look around. On a computer, move with W, A, S and D and drag the mouse to look around. You can also choose an exhibition from the Floor guide at the top right.", "在大厅里，用左下角的摇杆移动，滑动屏幕环顾四周。在电脑上，用 W、A、S、D 键移动，拖动鼠标调整视角。也可以从右上角的馆内指南选择展览。", "로비에서는 왼쪽 아래의 조이스틱으로 이동하고 화면을 밀어 주변을 둘러보세요. PC에서는 W, A, S, D 키로 이동하고 마우스를 드래그해 둘러볼 수 있습니다. 오른쪽 위의 관람 안내에서도 전시를 선택할 수 있습니다.", '在大廳中，使用畫面左下角的搖桿移動，滑動畫面環顧四周。使用電腦時，按 W、A、S、D 鍵移動，拖曳滑鼠調整視角。也可以從右上角的「館內導覽」選擇展覽。'],
    back: ['How do I leave an exhibition?', '如何从展厅返回？', '전시실에서 어떻게 돌아가나요?', '如何從展廳返回美術館網站？'],
    backText: ['Choose “Return to the museum” in Settings (⚙) or the pause menu to return to the museum website.', '在设置（⚙）或暂停菜单中选择“返回美术馆”，即可回到美术馆官网。', '설정(⚙)이나 일시 정지 메뉴에서 ‘미술관으로 돌아가기’를 선택하면 미술관 웹사이트로 돌아갈 수 있습니다.', '在設定（⚙）或暫停選單中選擇「回到美術館」，即可返回美術館網站。'],
    route: ["Is there a set route through the galleries?", "参观有规定的路线吗？", "관람 순서가 정해져 있나요?", '有固定的參觀順序嗎？'],
    routeText: ["You can visit the galleries in any order.", "没有固定路线。您可以从喜欢的展厅开始参观。", "정해진 순서는 없습니다. 원하시는 전시실부터 관람해 주세요.", '沒有固定順序。您可以從喜歡的展廳開始參觀。'],
    reentry: ["Can I visit the same gallery more than once?", "可以再次进入同一展厅吗？", "같은 전시실에 다시 입장할 수 있나요?", '可以重複進入同一個展廳嗎？'],
    reentryText: ["A single museum pass lets you return to the galleries it covers as often as you like for as long as the museum operates.", "购买一次通票，即可在本馆运营期间不限次数地进入通票所含的展厅。", "통합 관람권을 한 번 구입하시면 미술관이 운영되는 동안 해당 전시실에 횟수 제한 없이 다시 입장하실 수 있습니다.", '在本館營運期間，憑一張通票即可不限次數進入票券涵蓋的展廳。'],
    facilities: ["Where is the restroom?", "洗手间在哪里？", "화장실은 어디에 있나요?", '洗手間在哪裡？'],
    facilitiesText: ["As you enter the lobby, look to your right for the red and blue restroom sign between the two benches.", "进入主馆大厅后，洗手间就在右手边的两张长椅之间。请留意红蓝色标志。", "본관 로비에 들어서면 오른쪽 벤치 두 개 사이에 있습니다. 빨간색과 파란색 표지를 찾아주세요.", '進入本館大廳後，洗手間就在右手邊兩張長椅之間。請留意紅藍色標誌。'],
    top: ['Back to top', '返回顶部', '맨 위로', '回到頁首'],
    line: ['', '', '', ''],
    alert: ['', '', '', ''],
    lakeside: ['A giant cat sleeps on the lakeside museum roof. People and animals walk on the walls, and monkeys bathe by the lake.', '巨猫睡在湖畔美术馆的屋顶上。人和动物沿着外墙行走，猴子在湖边泡温泉。', '호숫가 미술관 지붕에서 거대한 고양이가 자고 있다. 사람과 동물은 외벽을 걷고 원숭이는 온천에 몸을 담그고 있다.', '湖畔美術館的屋頂上睡著一隻巨貓，人和動物沿著外牆行走，猴子在湖邊泡溫泉。'],
    dog0: ['A Shiba Inu sniffing a domino', '柴犬凑近多米诺骨牌嗅闻', '도미노에 코를 가까이 대는 시바견', '柴犬湊近骨牌嗅聞'],
    dog1: ['Rear view of a Shiba Inu watching the dominoes', '望着一排骨牌的柴犬背影', '도미노 줄을 바라보는 시바견의 뒷모습', '望著一排骨牌的柴犬背影'],
    dog2: ['A Shiba Inu raising a paw', '抬起前爪的柴犬', '앞발을 드는 시바견', '抬起前腳的柴犬'],
    dog3: ['Visitors watching a Shiba Inu', '注视着柴犬的观众', '시바견을 지켜보는 관람객', '注視著柴犬的觀眾'],
    natto0: ['Strands of natto stretching from chopsticks', '筷子夹起拉丝的纳豆', '젓가락으로 들어 올린 낫토에서 늘어나는 실', '筷子夾起牽絲的納豆'],
    natto1: ['A tunnel boring machine stirring natto in a bowl', '隧道掘进机在碗中搅拌纳豆', '그릇 안의 낫토를 젓는 터널 굴착기', '隧道掘進機在碗裡攪拌納豆'],
    stage0: ['The conductor between two cymbals', '两面铙钹之间的指挥', '양쪽 심벌즈 사이로 보이는 지휘자', '兩面鈸之間的指揮'],
    stage1: ['The conductor running toward you', '朝你跑来的指挥', '이쪽으로 달려오는 지휘자', '朝你跑來的指揮'],
    aqua0: ['A hammer cracks the glass of a giant shark tank', '大锤砸裂鲨鱼池的玻璃', '상어 수조에 금을 내는 망치', '槌子敲裂鯊魚水槽的玻璃'],
    aqua1: ['Water surges from the broken tank onto the floor', '水从破裂的水槽涌向地面', '깨진 수조에서 바닥으로 쏟아지는 물', '水從破裂的水槽湧向地面'],
    judge0: ['A judge at the reception desk', '坐在前台的法官', '안내 데스크에 앉은 판사', '坐在服務台的法官'],
    judge1: ['A judge handing a ticket to a visitor', '向观众递票的法官', '관람객에게 표를 건네는 판사', '遞票給觀眾的法官'],
    judge2: ['A judge reaching for a gavel', '伸手拿法槌的法官', '의사봉에 손을 뻗는 판사', '伸手拿法槌的法官'],
    judge3: ['Visitors queuing at reception', '在前台排队的观众', '안내 데스크 앞에 줄을 선 관람객', '在服務台前排隊的觀眾'],
    judge4: ['A judge about to bring down a gavel', '即将落槌的法官', '의사봉을 내리치려는 판사', '準備敲下法槌的法官'],
    cinema0: ['A man turning around as popcorn flies through the theater', '爆米花飞舞，座位上的男子回头张望', '팝콘이 흩날리는 객석에서 뒤돌아보는 남성', '爆米花四處飛散，座位上的男子回頭張望'],
    cinema1: ['A woman cupping her hands around her mouth to shout during a film', '放映时双手拢在嘴边大喊的女子', '상영 중 두 손을 입에 모아 외치는 여성', '電影放映時，女子雙手圍在嘴邊大喊']
  }

  // 開館後の文言のみ、日本語・英語・簡体字中国語・韓国語・繁体字中国語の順。金額は受付の応答を使う。
  const openCopy = {
    opening: ['開館中', 'Open', '开放中', '개관 중', '開館中'],
    announcement: [
      '「やり放題映画館」「ハンマーで水族館の巨大水槽を割ろう」「楽器魔神大決戦」「水素水信者を論破しよう」は、入館券があれば何度でもご覧いただけます。「変な法律展」は準備中です。',
      'The pass gives you unlimited visits to Anything Goes Cinema, Smash the Giant Aquarium Tank with a Hammer, Battle of the Instrument Demons, and Debate a Hydrogen Water Believer. Strange Laws is in preparation.',
      '购买通票后，可不限次数参观“随心所欲电影院”、“用大锤砸破水族馆的巨型水槽”、“乐器魔神大决战”和“反驳氢水信徒”。“奇怪的法律展”正在筹备中。',
      '통합 관람권으로 ‘마음대로 영화관’, ‘망치로 수족관의 대형 수조를 깨 보세요’, ‘악기 마신 대결전’, ‘수소수 신봉자 논파하기’를 횟수 제한 없이 관람할 수 있습니다. ‘이상한 법률전’은 준비 중입니다.', '憑入館券即可不限次數體驗「隨心所欲電影院」、「用槌子打破水族館的巨大水槽」、「樂器魔神大決戰」與「反駁氫水信徒」。「奇怪的法律展」正在籌備中。'],
    alert: ['新しい展示をお知らせします。', '', '', '', ''],
    lobby: ['本館ロビーは無料', 'Free lobby access', '大厅免费开放', '본관 로비 무료 입장', '本館大廳免費開放'],
    jpy: ['{n}円', '¥{n}', '{n} 日元', '{n}엔', '{n} 日圓'],
    krw: ['{n}ウォン', '₩{n}', '{n} 韩元', '{n}원', '{n} 韓元'],
    cny: ['{n} 元', 'CNY {n}', '{n} 元', '{n}위안', '{n} 元人民幣'],
    polarPass: [
      '共通入館券 {price}（Polar・18歳以上）。税込総額は決済画面でご確認ください。',
      'Exhibition pass {price} via Polar (18+). Check the total including tax at checkout.',
      '通票 {price}（Polar，限年满18周岁）。含税总额以付款页面为准。',
      '통합 관람권 {price} (Polar, 만 18세 이상). 세금 포함 총액은 결제 화면에서 확인하세요.',
      '通票 {price}（Polar，限年滿18歲）。含稅總額以結帳頁面為準。'],
    polarBenefit: ['共通入館券 {price}・18歳以上','Exhibition pass {price} · 18+','通票 {price}，限年满18周岁','통합 관람권 {price} · 만 18세 이상','通票 {price}，限年滿18歲'],
    polarFrom: ['入館券 {price}から・18歳以上','From {price} · 18+','入馆券 {price}起，限年满18周岁','입장권 {price}부터 · 만 18세 이상','入館券 {price}起，限年滿18歲'],
    polarSpecial: ['応援入館券','Supporter pass','赞助入馆券','후원 입장권','贊助入館券'],
    polarPatron: ['超支援入館券','Super Supporter Pass','超级赞助入馆券','슈퍼 후원 입장권','超級贊助入館券'],
    active: ['入館券あり','Pass active','已有入馆券','입장권 보유','已有入館券'],
    noUpgrade: ['この券は差額での切り替え対象外です。','This pass cannot be upgraded.','此票不支持补差价升级。','이 입장권은 차액 결제로 변경할 수 없습니다.','此票不支援補差額升級。'],
    unavailable: ['この入館券は現在ご購入いただけません。','This pass is currently unavailable.','此票种暂停售卖。','현재 이 입장권을 구매할 수 없습니다.','此票種暫停販售。'],
    passBenefit: ['{price}で{count}作品遊び放題。', 'Unlimited play · {count} games for {price}', '{price} 畅玩 {count} 款游戏', '{price}으로 게임 {count}개 무제한 이용', '{price} 無限暢玩 {count} 款遊戲'],
    pass: ['入館券 {price}（税込）', 'Pass {price} incl. tax', '通票 {price}（含税）', '통합 관람권 {price} (세금 포함)', '入館券 {price}（含稅）'],
    details: ['体験する', 'Try it', '立即体验', '체험하기', '立即體驗'],
    purchased: ['入館券あり', 'Pass purchased', '已购票', '입장권 구매 완료', '已有入館券'],
    supporterPaused: ['現在、応援入館券の販売を休止しています。','Supporter pass sales are currently paused.','赞助入馆券暂停售卖。','현재 후원 입장권 판매가 중단되었습니다.','目前暫停販售贊助入館券。'],
    supporterOwned: ['応援入館券をお持ちです。ゲームに戻って「裏話を聞く」を押してください。','You already have a supporter pass. Return to the game and select Behind the scenes.','您已持有赞助入馆券。请返回游戏，选择“听幕后故事”。','이미 후원 입장권이 있습니다. 게임으로 돌아가 제작 비화 듣기를 선택하세요.','您已持有贊助入館券。請返回遊戲，選擇「聽幕後故事」。'],
    ticketError: ['受付に接続できません。時間をおいて再読み込みしてください。','Unable to reach the ticket desk. Please reload the page later.','无法连接售票处，请稍后刷新页面。','매표소에 연결할 수 없습니다. 잠시 후 새로고침해 주세요.','無法連線至售票處，請稍後重新整理頁面。'],
    paused: ['入館券の販売休止中', 'Pass sales paused', '通票暂停售卖', '통합 관람권 판매 일시 중단', '入館券暫停販售'],
    resend: ['入館券を再送', 'Resend pass', '重新发送入馆券', '입장권 다시 받기', '重新寄送入館券']
  }
  let admission = null
  const select = document.querySelector('#language')
  const updates = []
  // 元の要素を保持し、日本語に戻したときに改行や装飾を復元する。
  function bind(element, key, attribute) {
    if (!element || !copy[key]) return
    const original = attribute ? element.getAttribute(attribute) : [...element.childNodes]
    updates.push(i => {
      const value = copy[key][i]
      if (admission && openCopy[key]) element.textContent = openCopy[key][i + 1]
      else if (attribute) element.setAttribute(attribute, value ?? original)
      else if (i < 0) element.replaceChildren(...original)
      else element.textContent = value
    })
  }
  document.querySelectorAll('[data-i18n]').forEach(el => bind(el, el.dataset.i18n))
  document.querySelectorAll('img[alt]:not([alt=""])').forEach(img => {
    const key = img.getAttribute('src').split('/').pop().split('.')[0]
    bind(img, key, 'alt')
  })
  bind(select, 'language', 'aria-label')
  bind(document.querySelector('#menu'), 'menu', 'aria-label')
  bind(document.querySelector('.ribbon'), 'films', 'aria-label')
  bind(document.querySelector('.rail'), 'scroll', 'aria-label')
  document.querySelectorAll('.row').forEach(row => {
    const title = row.querySelector('h3').dataset.i18n
    const targets = [row.querySelector('.shots'), row.querySelector('.entry a'), ...row.querySelectorAll('.picker button')]
    targets.forEach((el, index) => {
      if (!el) return
      const ja = el.getAttribute('aria-label')
      updates.push(i => {
        const suffix = index === 0 ? copy.gallery : index === 1 ? copy.enter :
          ['Image ' + (index-1), '图片 ' + (index-1), '사진 ' + (index-1), '圖片 ' + (index-1)]
        el.setAttribute('aria-label', i < 0 ? ja : copy[title][i] + ' · ' + suffix[i])
      })
    })
  })
  // 予定作品は日本語の正式名を保持し、繁体字選択時だけ案内を訳す。
  const planned = document.querySelector('#planned ul')
  const future = {
    'しこしこポーカー': '自慰撲克',
    '血まみれのおばあちゃん': '渾身是血的老奶奶',
    'し/お/や/さ/い/い/た/め': 'し/お/や/さ/い/い/た/め（鹽炒蔬菜）'
  }
  const originals = Array.from(planned.children, item => item.textContent)
  updates.push(i => {
    const tw = languages[i + 1] === 'zh-TW'
    planned.lang = tw ? 'zh-TW' : 'ja'
    Array.from(planned.children).forEach((item, n) => {
      item.textContent = tw ? future[originals[n]] ?? originals[n] : originals[n]
    })
  })
  const metadata = document.querySelector('meta[name="description"]')
  const originalDescription = metadata.content
  const originalTitle = document.title
  const motionButton = document.querySelector('.motion')
  const storageKey = 'mob.site.language'
  const ticketNotice = document.querySelector('.ticket-notice')
  const polarOnly = lang => lang === 'zh-CN' || admission?.preferPolar
  const selling = lang => admission?.sale && (!polarOnly(lang) || !!admission.polar)
  const patronUpgrade = document.getElementById('patron-upgrade')
  patronUpgrade?.addEventListener('click', () => window.mobAdmission.open('', false, {patron:true}))
  const recoverPass = document.getElementById('pass-recover')
  recoverPass?.addEventListener('click', () => window.mobAdmission.open('', true))
  ticketNotice.addEventListener('click', () => {
    if (selling(document.documentElement.lang) && !admission.have) window.mobAdmission.open()
  })
  const rooms = document.querySelectorAll('.entry button[data-room]')
  for (const button of rooms) {
    button.addEventListener('click', () => {
      const room = button.dataset.room
      if (admission?.have) location.assign('/' + room + '/?lang=' + document.documentElement.lang)
      else window.mobAdmission.open(room)
    })
  }
  const ticketMessage = document.getElementById('ticket-message')
  function showAdmission(lang) {
    const text = key => openCopy[key][languages.indexOf(lang)]
    const simplified = polarOnly(lang)
    const sale = selling(lang)
    if (ticketMessage.dataset.message) ticketMessage.textContent = text(ticketMessage.dataset.message)
    const fee = document.querySelector('#admission-fee')
    const closed = !admission
    const patron = document.getElementById('patron-link')
    if (patron) {
      patron.hidden = !admission?.benefits
      patron.href = '/patron?lang=' + lang
    }
    if (patronUpgrade) patronUpgrade.hidden = simplified || !(admission?.patron?.from && admission.patron.langs.includes(lang))
    if (recoverPass) recoverPass.hidden = !admission?.recover
    const lobby = document.querySelector('a.lobby-link:not(#patron-link)')
    lobby.hidden = closed
    lobby.href = '/lobby?lang=' + lang
    for (const link of document.querySelectorAll('.entry a, .wc-list a, footer a[data-legal]')) {
      const target = new URL(link.href)
      target.searchParams.set('lang', lang)
      if (link.id === 'disclosure') target.hash = simplified ? 'polar' : ''
      link.href = target.href
    }
    document.querySelector('#news time').hidden = !closed
    fee.previousElementSibling.hidden = fee.hidden = closed
    const pass = admission?.products.find(product => product.id === 'pass')
    // 受付と同じ初期通貨で、料金欄・よくある質問・追従ボタンを案内する。
    const won = admission?.currency === 'krw' && admission.products.every(p => Number.isInteger(p.krw) && p.krw > 0)
    const product = pass ?? admission?.products[0]
    const amount = won ? product?.krw : admission?.price
    const localPrice = text(won ? 'krw' : 'jpy').replace('{n}', amount?.toLocaleString(lang) ?? '')
    const polar = simplified && sale && admission.polar
    const yuan = product => text('cny').replace('{n}',product.cny)
    const total = polar ? yuan(polar) : localPrice
    const prices = [total]
    if (polar?.special) prices.push(text('polarSpecial') + ' ' + yuan(polar.special))
    if (polar?.patron) prices.push(text('polarPatron') + ' ' + yuan(polar.patron))
    for (const benefit of document.querySelectorAll('.pass-benefit')) {
      benefit.hidden = !pass || !sale || admission.have
      benefit.textContent = benefit.hidden ? '' : text(prices.length > 1 ? 'polarFrom' : simplified ? 'polarBenefit' : 'passBenefit').replace('{price}', total).replace('{count}', rooms.length)
    }
    const ownedLabel = text(admission?.passSource === 'gift' ? 'active' : 'purchased')
    const price = admission?.have ? ownedLabel :
      sale ? text(simplified ? 'polarPass' : 'pass').replace('{price}', prices.join(' / ')) : text('paused')
    fee.textContent = closed ? '' : text('lobby') + ' / ' + price
    for (const button of rooms) {
      const row = button.closest('.row')
      row.classList.toggle('live', !closed)
      row.querySelector('.upcoming').hidden = !closed
      button.parentElement.hidden = closed
      const label = button.previousElementSibling
      if (closed) {
        label.textContent = button.textContent = ''
        button.removeAttribute('aria-label')
        continue
      }
      label.textContent = admission.have ? ownedLabel
        : sale ? row.querySelector('[data-i18n="passRequired"]').textContent : text('paused')
      button.hidden = !admission.have && !sale && !admission.mail
      button.textContent = text(admission.have || sale ? 'details' : 'resend')
      button.setAttribute('aria-label', row.querySelector('h3').textContent + ' · ' + button.textContent)
    }
  }
  function apply(lang) {
    const i = languages.indexOf(lang) - 1
    document.documentElement.lang = lang
    ticketNotice.hidden = !selling(lang) || admission.have
    select.value = lang
    updates.forEach(update => update(i))
    showAdmission(lang)
    document.title = i < 0 ? originalTitle : i === 0 ? copy.museum[i] : copy.museum[i] + '｜MUSEUM OF THE BIZARRE'
    metadata.content = i < 0 ? originalDescription : copy.intro[i] + ' ' + copy.description[i]
    motionButton.dataset.pause = copy.pause[i] ?? '動画と自動スクロールを停止'
    motionButton.dataset.resume = copy.resume[i] ?? '動画と自動スクロールを再開'
    label()
  }
  const url = new URL(location.href)
  const code = url.searchParams.get('lang')
  const requested = /^zh-(TW|HK|MO|Hant)(-|$)/i.test(code) ? 'zh-TW' :
    /^zh($|-)/i.test(code) ? 'zh-CN' : code
  let saved
  try { saved = localStorage.getItem(storageKey) } catch {}
  function remember(lang) {
    try {
      localStorage.setItem(storageKey, lang)
      if (lang.startsWith('zh')) localStorage.setItem('km.suizokukan.zh',lang)
    } catch {}
  }
  if (languages.includes(requested)) remember(requested)
  apply(languages.includes(requested) ? requested : languages.includes(saved) ? saved : 'ja')
  window.addEventListener('mob-admission', event => {
    const page = new URL(location.href)
    const tickets = page.searchParams.get('tickets') === '1'
    const supporter = tickets && page.searchParams.get('pass') === 'special'
    const patron = tickets && page.searchParams.get('pass') === 'patron'
    if (!admission && !event.detail && !supporter && !patron) return
    admission = event.detail
    const lang = document.documentElement.lang
    const simplified = polarOnly(lang)
    const upgrade = simplified && tickets && page.searchParams.get('pass') === 'upgrade'
    let showOffer = !upgrade && selling(lang) && !admission.have
    if (patron) {
      showOffer = simplified ? !!admission?.polar?.patron : admission?.patron?.langs.includes(lang)
      ticketMessage.hidden = !!showOffer || !!admission?.benefits || !!admission?.recover
      ticketMessage.dataset.message = ticketMessage.hidden ? '' : !admission ? 'ticketError' :
        admission.passSource ? 'noUpgrade' : 'unavailable'
    }
    if (supporter) {
      // 応援入館券を販売していない場合に、代わりに共通入館券の購入を促さない。
      showOffer = simplified ? !!admission?.polar?.special : admission?.sale && !admission.radio && (admission.have
        ? !!admission.upgrade
        : admission.products.some(product => product.id === 'special'))
      ticketMessage.hidden = !!showOffer
      ticketMessage.dataset.message = showOffer ? '' : !admission ? 'ticketError' :
        admission.radio ? 'supporterOwned' : admission.passSource ? 'noUpgrade' : 'supporterPaused'
    }
    apply(document.documentElement.lang)
    if (!tickets || !admission) return
    // 共通受付がURLから券種を読み取ったあとに消し、通常の購入ボタンに選択を引き継がない。
    if (patron && admission.recover) window.mobAdmission.open('', true)
    else if (showOffer) window.mobAdmission.open('', false, {supporter, patron})
    page.searchParams.delete('tickets')
    if (supporter || patron || upgrade) page.searchParams.delete('pass')
    history.replaceState(history.state, '', page)
  })
  // 開館前・販売休止中に開いたタブだけを再確認する。
  // 受付の状態が切り替わった時に一度だけ読み直し、共通受付と表示をそろえる。
  let checking = false
  let lastCheck = 0
  const waiting = () => !document.hidden && !admission?.sale && !admission?.have &&
    !document.querySelector('dialog[open], header.open')
  async function checkOpening() {
    if (checking || !waiting() || Date.now() - lastCheck < 10000) return
    checking = true
    lastCheck = Date.now()
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 10000)
    try {
      const response = await fetch('/api/ticket/status', {
        cache: 'no-store', redirect: 'error', signal: controller.signal
      })
      if (!response.ok) return
      const status = await response.json()
      const open = Array.isArray(status.exhibitions) && status.exhibitions.length > 0
      const selling = status.sale && status.mail && status.disclosure && status.products?.length
      if (!waiting() || !open || (admission && !selling)) return
      const key = 'mob.opening.lastReload'
      if (Date.now() - Number(sessionStorage.getItem(key)) < 120000) return
      sessionStorage.setItem(key, String(Date.now()))
      location.reload()
    } catch {
      // 通信に失敗したときは現在の画面を保つ。
    } finally {
      clearTimeout(timeout)
      checking = false
    }
  }
  document.addEventListener('visibilitychange', checkOpening)
  window.addEventListener('online', checkOpening)
  setInterval(checkOpening, 60000)
  select.addEventListener('change', () => {
    const lang = select.value
    apply(lang)
    remember(lang)
    const current = new URL(location.href)
    current.searchParams.set('lang', lang)
    history.replaceState(history.state, '', current)
  })
})()
