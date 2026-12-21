// 特設サイトと本館の共通受付。開館前の API 応答では購入ボタンを出さない。
(() => {
  // 券で入れる展示（変な法律展は現在制作中なので、まだ入れない）
  const rooms = ['cinema', 'suizokukan', 'bosses', 'suisosui']
  const languages = ['ja','en','zh-CN','ko','zh-TW']
  const api = '/api/ticket/'
  let current = null
  let dialog
  const attempts = new Map()

  // ページやゲームの表示言語はそのままに、新規購入の受付だけを簡体字にする。
  // Accept-Language を送らないブラウザでも、第二言語や繁体字は対象にしない。
  const simplifiedBrowser = () => /^zh[-_](?:Hans|CN|SG|MY)(?:[-_]|$)/i.test(navigator.language || navigator.languages?.[0] || '')
  const saleLanguage = (state, language) => state?.preferPolar ? 'zh-CN' : language
  function languageOf(value) {
    if (languages.includes(value)) return value
    if (/^zh-(TW|HK|MO|Hant)(-|$)/i.test(value)) return 'zh-TW'
    if (/^zh($|-)/i.test(value)) return 'zh-CN'
    return null
  }

  // 券種ごとに別の固定リンクを使う。共通券と同じリンクや、別の価格を使い回さない。
  function polarOffers(data) {
    const valid = (offer, cny) => offer?.cny === cny && typeof offer.url === 'string' &&
      /^https:\/\/buy\.polar\.sh\/polar_cl_[A-Za-z0-9_-]{43}$/.test(offer.url)
    if (!valid(data,20)) return null
    const offers = {id:'pass', cny:data.cny, url:data.url, individual:data.individual === true}
    for (const [id,cny] of [['special',40],['patron',120]]) {
      const item = data[id]
      if (!valid(item,cny) || item.url === data.url || data.special?.url === data.patron?.url) continue
      offers[id] = {id,cny,url:item.url,...(id === 'patron' ? {audio:item.audio === true} : {})}
    }
    return offers
  }

  async function request(path, data) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 15000)
    try {
      const response = await fetch(api + path, {
        cache: 'no-store', redirect: 'error', signal: controller.signal,
        ...(data ? {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data)} : {})
      })
      if (!response.ok) throw Error('受付に接続できません')
      return await response.json()
    } finally {
      clearTimeout(timer)
    }
  }

  async function status() {
    const data = await request('status')
    // 開館前でも、審査用の表記だけを公開できる。販売者情報は /tokusho/ で確認する。
    const disclosure = data.disclosure === true
    if (!Array.isArray(data.exhibitions) || !rooms.every(id => data.exhibitions.includes(id)) ||
        typeof data.have !== 'boolean' || typeof data.sale !== 'boolean') return {disclosure}
    const mail = data.mail === true
    // 値段はサーバーが決める。画面はサーバーの一覧どおりに並べるだけ
    const products = Array.isArray(data.products) ? data.products.filter(p =>
      ['pass','special'].includes(p?.id) && Number.isInteger(p.price) && p.price > 0) : []
    const upgrade = Number.isInteger(data.upgrade?.price) ? {id:'upgrade', price:data.upgrade.price, krw:data.upgrade.krw} : null
    // 超支援入館券の新規販売と、購入済みの特典へのアクセスは別に扱う。
    const patron = data.patron?.id === 'patron' && Number.isInteger(data.patron.price) && data.patron.price > 0 &&
      Array.isArray(data.patron.langs) && !data.benefits &&
      (data.have ? ['pass','special'].includes(data.patron.from) : !data.patron.from) ? data.patron : null
    const selling = data.sale && mail && disclosure
    const sale = selling && products.length > 0
    const polar = sale && !data.have && products.some(p => p.id === 'pass') && polarOffers(data.polar)
    return {disclosure, admission: {sale, mail, have: data.have, disclosure,
      preferPolar: !data.have && (data.preferPolar === true || simplifiedBrowser()),
      passSource: data.have && ['polar','gift'].includes(data.passSource) ? data.passSource : null,
      ...(polar ? {polar} : {}),
      price: sale ? products.find(p => p.id === 'pass')?.price ?? products[0].price : 0,
      products: sale ? products : [], upgrade: selling ? upgrade : null, patron: sale ? patron : null,
      currency: data.currency === 'krw' ? 'krw' : 'jpy', radio: data.radio === true,
      benefits: data.benefits === true, recover: mail && data.recover === true}}
  }

  function display(state) {
    current = state?.admission ?? null
    for (const link of document.querySelectorAll('footer a[data-legal]')) link.hidden = !state?.disclosure
    window.dispatchEvent(new CustomEvent('mob-admission', {detail: current}))
  }

  const copy = {
    title: ['入館券','Admission','入馆券','입장권', '入館券'],
    supporterTitle: ['応援入館券の購入','Buy a supporter pass','购买赞助入馆券','후원 입장권 구매','購買贊助入館券'],
    supporterPrice: ['1枚・買い切り','One-time payment','1 张票 · 一次性付款','1매 · 일시불','1 張票 · 一次付清'],
    radioTitle: ['制作の裏話ラジオ','Backstage radio','制作幕后电台','제작 뒷이야기 라디오','製作幕後電台'],
    radioExcluded: [
      'この券には裏話ラジオが含まれていません。差額での切り替えはできません。',
      'This pass does not include the backstage radio and cannot be upgraded.',
      '此票不含幕后电台，也不支持补差价升级。',
      '이 입장권에는 비하인드 라디오가 포함되지 않으며 차액 결제로 변경할 수 없습니다.',
      '此票不含幕後電台，也不支援補差額升級。'],
    polarReturn: [
      '再入館には美術館からのメールにある入館リンクをお使いください。旧券はPolarの購入確認メールか顧客ポータルから再入館できます。',
      'Use the link emailed by the museum to return. For an older pass, use your Polar confirmation email or customer portal.',
      '再次入馆时，请使用美术馆邮件中的入馆链接。旧版通票请从 Polar 确认邮件或客户门户点击「进入美术馆」。',
      '다시 입장하려면 미술관에서 보낸 이메일의 입장 링크를 이용하세요. 구형 통합 관람권은 Polar 구매 확인 이메일이나 고객 포털에서 이용할 수 있습니다.',
      '再次入館時，請使用美術館寄來的電子郵件中的入館連結。舊版通票可從 Polar 確認信或顧客入口網站再次入館。'],
    giftReturn: [
      '招待券の再入館には、受け取り時に保存した入館リンクをお使いください。',
      'To return with a guest pass, use the entry link you saved when you claimed it.',
      '使用赠票再次入馆时，请打开领取时保存的入馆链接。',
      '초대권으로 다시 입장하려면 수령할 때 저장한 입장 링크를 이용하세요.',
      '使用贈票再次入館時，請開啟領取時儲存的入館連結。'],
    radioBenefit: ['全エピソードを聞けます。','Listen to every episode in Japanese with subtitles.','畅听全部节目（日语音频，附字幕）。','모든 에피소드를 들을 수 있습니다. 일본어 음성에 자막이 제공됩니다.','暢聽全部節目（日語發音，附字幕）。'],
    includedShows: ['対象の有料展示を何度でも遊べます','Unlimited play at these paid exhibitions','以下收费展览可无限次体验','대상 유료 전시를 무제한으로 즐기세요','以下付費展覽可無限次體驗'],
    keptShows: ['引き続き何度でも遊べる有料展示','Keep unlimited access to these exhibitions','以下收费展览仍可无限次体验','계속 무제한으로 즐길 수 있는 유료 전시','以下付費展覽仍可無限次體驗'],
    supporterPaused: ['現在、応援入館券の販売を休止しています。','Supporter pass sales are currently paused.','赞助入馆券暂停售卖。','현재 후원 입장권 판매가 중단되었습니다.','目前暫停販售贊助入館券。'],
    upgradeTitle: ['応援入館券への切り替え','Upgrade to the supporter pass','升级为赞助入馆券','후원 입장권으로 변경', '升級為贊助入館券'],
    changeTitle: ['入館券の切り替え','Upgrade your pass','升级入馆券','입장권 변경','升級入館券'],
    difference: [
      '表示金額は、お持ちの{n}との差額です。',
      'The prices below show only the difference from your current pass ({n}).',
      '以下金额为您持有的{n}升级时需补的差价。',
      '아래 금액은 현재 보유하신 {n}과의 차액입니다.',
      '以下金額為您持有的{n}升級時需補的差額。'],
    passName: ['共通入館券','Exhibition pass','通票','통합 관람권', '通票'],
    passText: ['映画館、水族館、楽器魔神大決戦、水素水信者を論破しよう、今後共通券に加わる展示に入れます','Cinema, aquarium, Battle of the Instrument Demons, Debate a Hydrogen Water Believer and future exhibitions covered by the pass','可参观电影院、水族馆、乐器魔神大决战、反驳氢水信徒及今后纳入通票的展览','영화관, 수족관, 악기 마신 대결전, 수소수 신봉자 논파하기와 앞으로 관람권에 포함되는 전시', '可參觀電影院、水族館、樂器魔神大決戰、反駁氫水信徒，以及日後納入通票的展覽。'],
    specialName: ['応援入館券','Supporter pass','赞助入馆券','후원 입장권', '贊助入館券'],
    specialText: ['共通入館券でできることすべてに加えて、各展示の制作の裏話ラジオがすべて聞けます','Everything in the exhibition pass, plus every behind-the-scenes radio talk (subtitles in each language)','包含通票的全部内容，另可收听各展览的全部幕后电台（提供各语言字幕）','통합 관람권의 모든 내용에 더해 각 전시의 제작 뒷이야기 라디오를 모두 들을 수 있습니다(각 언어 자막 제공)', '包含通票的所有權益，還能收聽所有展覽的幕後製作廣播。'],
    patronName: ['超支援入館券','Super Supporter Pass','超级赞助入馆券','슈퍼 후원 입장권','超級贊助入館券'],
    restoreFirst: [
      'Stripeで共通・応援入館券を購入した方は、最新の入館券メールから入館すると差額で切り替えられます。',
      'If you bought an exhibition or supporter pass through Stripe, open the link in your latest pass email to upgrade for the price difference.',
      '通过 Stripe 购买通票或赞助入馆券的朋友，可先打开最新入馆券邮件中的链接，再补差价升级。',
      'Stripe에서 통합 관람권이나 후원 입장권을 구매하셨다면 가장 최근에 받은 입장권 이메일의 링크를 열어 차액만 결제하고 변경할 수 있습니다.',
      '透過 Stripe 購買通票或贊助入館券的朋友，可先開啟最新入館券郵件中的連結，再補差額升級。'],
    patronText: [
      '応援入館券の全特典に加え、館内の壁への記名、番号入りの記念入館証（PNG）、友人に贈れる共通入館券1枚が付きます。',
      'All supporter benefits, your name on the museum wall, a numbered souvenir card (PNG) and one exhibition pass for a friend.',
      '包含赞助入馆券的全部权益、馆内墙上留名、带编号的纪念入馆证（PNG）和可赠给朋友的通票1张。',
      '후원 입장권의 모든 혜택에 더해 관내 벽에 이름을 남길 수 있으며, 일련번호가 있는 기념 입장권(PNG)과 친구에게 선물할 통합 관람권 1매를 드립니다.',
      '包含贊助入館券的所有權益、館內牆上留名、附編號的紀念入館證（PNG）及可贈送給朋友的通票 1 張。'],
    patronAudio: ['館長からのお礼音声（日本語）も聞けます。','Includes a thank-you recording from the director in Japanese.','还可收听馆长的日语致谢录音。','관장님의 감사 인사(일본어 음성)도 들을 수 있습니다.','另可收聽館長的日語致謝錄音。'],
    patronPending: ['館長からのお礼音声（日本語）は準備中です。','A thank-you recording from the director in Japanese is coming soon.','馆长的日语致谢录音正在准备中。','관장님의 감사 인사(일본어 음성)는 준비 중입니다.','館長的日語致謝錄音正在準備中。'],
    wallLabel: ['掲載する名前（任意・ニックネーム可・20字まで）','Display name or nickname (optional, up to 20 characters)','展示的名字（最多20字，可用昵称或留空）','표시할 이름 (최대 20자, 닉네임 가능, 선택 사항)','顯示名稱（最多 20 字，可用暱稱或留空）'],
    wallNote: [
      '記念入館証にこの名前を入れます。館内の壁では確認後に全来館者に公開します。招待相手に名前を見せるかどうかは選べます。入館券をお持ちでない友人に、専用の招待リンクだけをお送りください。最初に受け取った1人が使えます。',
      'Your name appears on the souvenir card and, after approval, on the wall for all visitors to see. You can choose whether to show it on the invitation. Send only the separate invitation link to a friend without a pass. Only the first person to claim the gift can use it.',
      '名字会印在纪念入馆证上，审核通过后在馆内墙上向所有来馆者公开。您可选择是否向受邀人显示名字。请将专属邀请链接发给尚未持有入馆券的朋友，仅限首位领取者使用。',
      '이름은 기념 입장권에 표시되며 승인 후 관내 벽에 모든 관람객이 볼 수 있도록 공개됩니다. 초대장에 이름을 표시할지는 선택할 수 있습니다. 입장권이 없는 친구에게 별도 초대 링크만 보내세요. 가장 먼저 수령한 한 명만 사용할 수 있습니다.',
      '名字會印在紀念入館證上，審核通過後在館內牆上向所有來館者公開。您可選擇是否向受邀人顯示名字。請將專屬邀請連結傳給尚未持有入館券的朋友，僅限首位領取者使用。'],
    upgradeName: ['差額で切り替え','Upgrade (difference only)','升级（只付差价）','변경 (차액만)', '補差額升級'],
    upgradeText: ['お持ちの共通入館券を、差額で応援入館券に切り替えます。制作の裏話ラジオがすべて聞けるようになります','Pay the difference to turn your exhibition pass into a supporter pass with every behind-the-scenes radio talk','支付差价，将通票升级为赞助入馆券，可收听全部幕后电台','차액을 내고 통합 관람권을 후원 입장권으로 바꿉니다. 제작 뒷이야기 라디오를 모두 들을 수 있습니다', '補足差額，即可將現有通票升級為贊助入館券，收聽所有幕後製作廣播。'],
    close: ['閉じる','Close','关闭','닫기', '關閉'],
    suisosui: ['水素水信者を論破しよう','Debate a Hydrogen Water Believer','反驳氢水信徒','수소수 신봉자 논파하기','反駁氫水信徒'],
    bosses: ['楽器魔神大決戦','Battle of the Instrument Demons','乐器魔神大决战','악기 마신 대결전', '樂器魔神大決戰'],
    suizokukan: ['ハンマーで水族館の巨大水槽を割ろう','Smash the Giant Aquarium Tank with a Hammer','用大锤砸破水族馆的巨型水槽','망치로 수족관의 대형 수조를 깨 보세요', '用槌子打破水族館的巨大水槽'],
    cinema: ['やり放題映画館','Anything Goes Cinema','随心所欲电影院','마음대로 영화관', '隨心所欲電影院'],
    next: ['お支払い後に入室','Enter after payment','付款后进入','결제 후 입장', '付款後進入'],
    pass: ['1枚・買い切り','1 pass · One-time payment','1 张 · 一次性付款','1매 · 일시불', '1 張・一次付清'],
    total: ['{n}円（税込）','¥{n} incl. tax','{n} 日元（含税）','{n}엔 (세금 포함)', '{n} 日圓（含稅）'],
    totalKrw: ['{n}ウォン（税込）','₩{n} incl. tax','{n} 韩元（含税）','{n}원 (세금 포함)','{n} 韓元（含稅）'],
    payIn: ['お支払いの通貨','Pay in','支付货币','결제 통화','付款幣別'],
    payKrw: ['韓国ウォン','KRW (₩)','韩元','원 (KRW)','韓元'],
    payJpy: ['日本円','JPY (¥)','日元','엔 (JPY)','日圓'],
    paymentKrw: [
      'ご注文時に決済します。カード、韓国発行カード、Kakao Pay、Naver Pay、Samsung Pay、PAYCOが使えます。',
      'You are charged at checkout. Cards, Korean cards, Kakao Pay, Naver Pay, Samsung Pay and PAYCO are accepted.',
      '下单时付款。可使用银行卡、韩国发行的卡、Kakao Pay、Naver Pay、Samsung Pay、PAYCO。',
      '주문 시 결제합니다. 카드, 한국 발행 카드, 카카오페이, 네이버페이, 삼성페이, PAYCO를 사용할 수 있습니다.',
      '下單時付款。可使用信用卡、韓國發行的卡片、Kakao Pay、Naver Pay、Samsung Pay、PAYCO。'],
    terms: [
      '美術館の運営が続くあいだ、映画館、水族館、楽器魔神大決戦、水素水信者を論破しようと今後追加される対象展示に何度でも入れます（特別展などは別料金のことがあります）。入館券はメールで届きます。入館券はご本人用で、他の方に渡したり公開したりした場合は無効にすることがあります。',
      'As long as the museum is open, visit the cinema, aquarium, Battle of the Instrument Demons, Debate a Hydrogen Water Believer and future exhibitions covered by this pass as often as you like (special exhibitions may be charged separately). Your pass arrives by email. It is for you only; passes shared with others or posted publicly may be cancelled.',
      '在美术馆运营期间，可无限次参观电影院、水族馆、乐器魔神大决战、反驳氢水信徒及今后纳入通票的展览（特别展等可能另行收费）。入馆券将通过邮件发送，仅限本人使用，转让或公开的凭证可能会被作废。',
      '미술관이 운영되는 동안 영화관, 수족관, 악기 마신 대결전, 수소수 신봉자 논파하기와 앞으로 관람권에 포함되는 전시를 횟수 제한 없이 관람할 수 있습니다(특별전 등은 별도 요금일 수 있습니다). 입장권은 이메일로 발송되며 본인 전용입니다. 타인에게 양도하거나 공개한 입장권은 무효 처리될 수 있습니다.', '在本館營運期間，您可不限次數參觀電影院、水族館、樂器魔神大決戰、反駁氫水信徒及日後納入通票的展覽（特展等可能另行收費）。入館券將以電子郵件寄送，限本人使用。如轉交他人或公開分享，本館可能會將該票券作廢。'],
    payment: [
      'ご注文時に決済します。カード、Apple Pay、Google Payが使えます。',
      'You are charged at checkout. Cards, Apple Pay and Google Pay are accepted.',
      '下单时付款。可使用银行卡、Apple Pay、Google Pay。',
      '주문 시 결제합니다. 카드, Apple Pay, Google Pay를 사용할 수 있습니다.', '下單時付款。可使用信用卡、Apple Pay、Google Pay。'],
    refund: [
      '韓国にお住まいの消費者は、契約書面の受領と利用可能日の遅い方から7日以内にメールでキャンセルすれば、利用後も全額返金します。その他のお客様都合のキャンセルは、法令で認められる場合を除きお受けできません。',
      'Consumers living in South Korea can cancel by email for a full refund even after use, within 7 days of receiving the written terms or gaining access, whichever is later. Other changes of mind are nonrefundable unless required by law.',
      '居住在韩国的消费者可在收到书面合同或入馆券可用之日（以较晚者为准）起7天内通过邮件取消，使用后也可全额退款。其他个人原因的取消仅依法受理。',
      '한국 거주 소비자는 계약 서면 수령일과 입장권 이용 가능일 중 늦은 날부터 7일 이내에 이메일로 취소하면 이용 후에도 전액 환불받을 수 있습니다. 그 외 단순 변심 취소는 법령에 따릅니다.',
      '居住在韓國的消費者可自收到書面契約或入館券可使用之日（以較晚者為準）起7天內以電子郵件取消，使用後也可全額退款。其他因個人因素取消的申請僅依法受理。'],
    buyFor: ['{n}で購入する','Buy for {n}','支付 {n}','{n}에 구매하기','以 {n} 購買'],
    switchFor: ['差額{n}で切り替える','Upgrade for {n}','补差价 {n} 升级','차액 {n}으로 전환','補差額 {n} 升級'],
    yen: ['{n}円','¥{n}','{n} 日元','{n}엔','{n} 日圓'],
    won: ['{n}ウォン','₩{n}','{n} 韩元','{n}원','{n} 韓元'],
    benefit: [
      '{n}で{count}作品遊び放題。\n今後追加される対象展示も楽しめます。',
      'Play all {count} games as often as you like for {n}. Future games covered by the pass are included too.',
      '只需{n}，即可无限畅玩{count}款游戏。今后新增的适用展览也包含在内。',
      '{n}으로 게임 {count}개를 무제한 즐기세요. 앞으로 추가되는 입장권 대상 전시도 이용할 수 있습니다.',
      '只需 {n}，即可無限暢玩 {count} 款遊戲。日後新增的適用展覽也包含在內。'
    ],
    checkout: ['お支払いに進む','Continue to payment','前往付款','결제 화면으로', '前往付款'],
    disclosure: ['特定商取引法に基づく表記','Seller and terms','特定商业交易法相关信息','판매자 및 거래 조건', '依日本《特定商業交易法》揭露的資訊'],
    privacy: ['プライバシーポリシー','Privacy policy','隐私政策','개인정보 처리방침', '隱私權政策'],
    rules: ['利用規約','Terms of use','使用条款','이용약관','使用條款'],
    resend: ['Stripeで購入した入館券の再送','Resend a pass purchased via Stripe','重新发送通过 Stripe 购买的入馆券','Stripe 구매 입장권 재발송','補寄透過 Stripe 購買的入館券'],
    label: ['購入時のメールアドレス','Email used at checkout','购买时的邮箱地址','구매 시 사용한 이메일 주소', '購票時使用的電子郵件地址'],
    send: ['入館券を再送する','Resend pass','重新发送入馆券','입장권 다시 받기', '重新寄送入館券'],
    sent: [
      '有効なStripeの購入記録がある場合に入館券を送信します。再度のご依頼は1分以上空けてください。',
      'If we find a valid Stripe purchase, we’ll email your pass. Wait at least one minute before trying again.',
      '如有有效的 Stripe 购票记录，我们将发送入馆券。请至少等待1分钟后再申请。',
      '유효한 Stripe 구매 기록이 있으면 입장권을 보내 드립니다. 다시 요청하려면 1분 이상 기다려 주세요.',
      '若有有效的 Stripe 購票紀錄，我們會寄出入館券。請至少等候1分鐘再申請。'],
    paused: ['現在、入館券の販売を休止しています。','Pass sales are currently paused.','通票暂停售卖。','현재 관람권 판매가 중단되었습니다.', '目前暫停販售入館券。'],
    wait: ['確認中です…','Checking…','正在确认…','확인 중…', '確認中…'],
    changed: ['販売状況が変わりました。画面を閉じて、もう一度ご確認ください。','Availability has changed. Close this window and check again.','销售情况已变更，请关闭窗口后重新确认。','판매 상태가 변경되었습니다. 창을 닫고 다시 확인하세요.', '販售狀態已變更。請關閉視窗後重新確認。'],
    error: ['受付に接続できません。時間をおいてお試しください。','We could not connect. Please try again later.','无法连接，请稍后再试。','연결할 수 없습니다. 잠시 후 다시 시도해 주세요.', '無法連線至售票系統，請稍後再試。']
  }

  function build(el = document.createElement('dialog'), supporter = false) {
    el.id = 'mob-pass'
    el.setAttribute('aria-labelledby', 'pass-title')
    el.innerHTML = `
      <div class="pass-content">
        <button type="button" class="pass-close" autofocus>×</button>
        <div class="pass-museum" lang="en">MUSEUM OF THE BIZARRE</div>
        <h2 id="pass-title" data-pass="title"></h2>
        <div class="pass-order">
          ${supporter ? '' : `<div class="pass-pair">
            <figure><img alt="" src="/museum-assets/aqua0.jpg"><figcaption data-pass="suizokukan"></figcaption></figure>
            <figure><img alt="" src="/museum-assets/cinema0.jpg"><figcaption data-pass="cinema"></figcaption></figure>
            <figure><img alt="" src="/museum-assets/bosses0.jpg"><figcaption data-pass="bosses"></figcaption></figure>
            <figure><img alt="" src="/museum-assets/suisosui0.jpg"><figcaption data-pass="suisosui"></figcaption></figure>
          </div>
          <div class="pass-choices" role="radiogroup"></div>`}
          <p data-pass="terms"></p><p data-pass="payment"></p>
          <button type="button" class="pass-action" data-pass="checkout"></button>
        </div>
        <p data-pass="paused" hidden></p>
        <details class="pass-resend">
          <summary data-pass="resend"></summary>
          <form>
            <label for="pass-email" data-pass="label"></label>
            <input id="pass-email" type="email" required maxlength="200" autocomplete="email" pattern="[^@ ]+@[^@ ]+[.][^@ ]+" inputmode="email">
            <button type="submit" class="pass-action" data-pass="send"></button>
          </form>
        </details>
        <p class="pass-message" role="status" aria-live="polite"></p>
        <a href="/terms/" data-pass="rules"></a>
        <a href="/tokusho/" data-pass="disclosure"></a>
        <a href="/privacy/" data-pass="privacy"></a>
      </div>`
    el.querySelector('.pass-close').onclick = () => el.close()
    el.onclick = event => { if (event.target === el) el.close() }
    if (!el.isConnected) document.body.append(el)
    return el
  }

  // 購入済みの方には差額の選択肢だけを出す。決済直前にも同じ条件で確認する。
  function available(state, language) {
    if (!state) return []
    // 簡体字の新規購入は Polar のみ。未設定・販売休止時の代替決済は出さない。
    if (language === 'zh-CN') return state.polar && !state.have
      ? [state.polar, state.polar.special, state.polar.patron].filter(Boolean) : []
    const list = state.have ? [state.upgrade].filter(Boolean) : state.products
    return state.patron?.langs.includes(language) ? [...list, state.patron] : list
  }

  // room: 来た展示（なければ受付から）。resendOnly: 再送だけ
  function open(room, resendOnly = false, options = {}) {
    const {supporter, panel, state = current, language: requested = document.documentElement.lang} = options
    const displayLanguage = languageOf(requested) || languageOf(document.documentElement.lang) || 'ja'
    const language = resendOnly ? displayLanguage : saleLanguage(state, displayLanguage)
    const simplified = language === 'zh-CN'
    if (!state || (room && !rooms.includes(room)) || dialog?.open) return
    // 別のタブで購入済みになっていたら、ゲーム内では元の画面に戻す。
    const enter = () => panel ? panel.close() : location.assign((room ? '/' + room + '/' : '/lobby') + '?lang=' + displayLanguage)
    const list = available(state, language)
    const patron = !supporter && list.find(p => p.id === 'patron')
    const upgrading = !simplified && state.have && !room && !resendOnly && !!(state.upgrade || patron)
    if (state.have && !upgrading && !resendOnly && !supporter) return enter()
    const {mail, disclosure} = state
    // 裏話からは応援入館券、または共通入館券との差額だけを案内する。
    const offer = !simplified && state.have ? state.upgrade : list.find(p => p.id === 'special')
    const sale = !resendOnly && (simplified
      ? state.sale && !!list.length && (!supporter || !!offer) && (!options.patron || !!patron)
      : supporter
      ? state.sale && !state.radio && !!offer
      : state.sale || upgrading)
    const lang = languages.indexOf(language)
    const t = (key, n) => (copy[key][lang] ?? copy[key][0]).replace('{n}', String(n))
    const el = dialog = build(panel,supporter)
    el.lang = language
    const find = selector => el.querySelector(selector)
    el.querySelectorAll('[data-pass]').forEach(node => { node.textContent = t(node.dataset.pass) })
    if (resendOnly) find('#pass-title').textContent = t('resend')
    else if (upgrading) find('#pass-title').textContent = t(patron ? 'changeTitle' : 'upgradeTitle')
    else if (supporter) find('#pass-title').textContent = t(sale ? 'supporterTitle' : 'radioTitle')
    const excluded = supporter && !!state.passSource
    if (supporter && !sale) {
      find('[data-pass="paused"]').textContent = excluded
        ? t('radioExcluded') + ' ' + t(state.passSource + 'Return')
        : t('supporterPaused')
    }
    find('.pass-close').setAttribute('aria-label', t('close'))
    for (const link of el.querySelectorAll('a[data-pass]')) {
      link.hidden = !disclosure
      link.search = '?lang=' + language
    }
    find('.pass-order').hidden = !sale
    find('[data-pass="paused"]').hidden = sale || resendOnly
    const wanted = options.patron ? 'patron' : simplified ? 'pass' : new URL(location.href).searchParams.get('pass')
    let chosen = supporter ? offer : list.find(p => p.id === wanted) || list[0]
    const choices = find('.pass-choices')
    if (upgrading && patron) {
      const note = document.createElement('p')
      note.textContent = t('difference',t(patron.from + 'Name'))
      choices.before(note)
    }
    // ウォンの値段はサーバーが返したときだけ。韓国から来た人か、韓国語で見ている人に通貨の切り替えを出す
    const offered = supporter ? [offer] : list
    const canWon = !simplified && sale && offered.every(p => Number.isInteger(p?.krw) && p.krw > 0) &&
      (state.currency === 'krw' || language === 'ko')
    let won = canWon && state.currency === 'krw'
    const priceOf = p => simplified ? p.cny : won ? p.krw : p.price
    const prices = []
    const buy = find('[data-pass="checkout"]')
    const payment = find('[data-pass="payment"]')
    let age
    const showPrice = (node, product) => { prices.push([node, product]) }
    const standard = list.find(product => product.id === 'pass')
    const benefit = document.createElement('p')
    if (sale && standard && !supporter) {
      benefit.className = 'pass-benefit-line'
      find('.pass-pair').before(benefit)
    }
    const amountLabel = product => simplified ? product.cny + ' 元'
      : t(won ? 'won' : 'yen', priceOf(product).toLocaleString('en-US'))
    const drawPrices = () => {
      if (benefit.parentElement) benefit.textContent = t('benefit', amountLabel(standard)).replace('{count}', rooms.length)
      if (sale && !simplified) buy.textContent = t(upgrading ? 'switchFor' : 'buyFor', amountLabel(chosen))
      for (const [node, product] of prices) node.textContent = simplified ? product.cny + ' 元' : won
        ? t('totalKrw', product.krw.toLocaleString('en-US')) : t('total', product.price)
      if (!simplified) payment.textContent = t(won ? 'paymentKrw' : 'payment') + ' ' + t('refund')
    }
    if (supporter && sale) {
      const amount = document.createElement('div')
      const price = document.createElement('strong')
      el.classList.add('pass-supporter')
      amount.className = 'pass-amount'
      showPrice(price, chosen)
      amount.append(t(upgrading ? 'upgradeName' : 'supporterPrice'),price)
      const benefits = document.createElement('div')
      benefits.innerHTML = `
        <div class="pass-radio">
          <img src="/museum-assets/supporter-radio.webp" alt="">
          <div><b></b><span></span></div>
        </div>
        <div class="pass-included"></div>
        <div class="pass-photos">
          <img src="/museum-assets/supporter-aqua.webp" data-room="suizokukan">
          <img src="/museum-assets/supporter-cinema.webp" data-room="cinema">
          <img src="/museum-assets/bosses-strip.webp" data-room="bosses">
          <img src="/museum-assets/suisosui-strip.webp" data-room="suisosui">
        </div>`
      benefits.querySelector('b').textContent = t('radioTitle')
      benefits.querySelector('span').textContent = t('radioBenefit')
      benefits.querySelector('.pass-included').textContent = t(upgrading ? 'keptShows' : 'includedShows')
      benefits.querySelectorAll('[data-room]').forEach(img => { img.alt = t(img.dataset.room) })
      find('.pass-order').prepend(amount,benefits)
    }
    // Stripeだけ購入時に記名する。Polarの記名は決済後の特典画面で受け付ける。
    let wall
    if (!simplified && patron) {
      wall = document.createElement('label')
      wall.className = 'pass-wall'
      wall.hidden = chosen.id !== 'patron'
      const field = document.createElement('input')
      field.type = 'text'
      field.maxLength = 20
      field.autocomplete = 'off'
      const note = document.createElement('small')
      note.textContent = t('wallNote')
      wall.append(t('wallLabel'), field, note)
      choices.after(wall)
      if (!state.have) {
        const hint = document.createElement('p')
        hint.className = 'pass-restore-first'
        hint.textContent = t('restoreFirst')
        wall.before(hint)
      }
    }
    let showPolar
    const selectPass = !supporter && (!simplified || list.length > 1)
    for (const product of selectPass ? list : []) {
      const option = document.createElement('label')
      option.className = 'pass-choice'
      if (product.id === 'special' || product.id === 'upgrade') option.classList.add('pass-with-radio')
      const input = document.createElement('input')
      input.type = 'radio'
      input.name = 'pass-product'
      input.value = product.id
      input.checked = product === chosen
      input.onchange = () => {
        chosen = product
        if (wall) wall.hidden = product.id !== 'patron'
        drawPrices()
        showPolar?.()
      }
      const name = document.createElement('span')
      name.className = 'pass-name'
      name.textContent = t(product.id === 'upgrade' && patron ? 'specialName' : product.id + 'Name')
      const price = document.createElement('strong')
      showPrice(price, product)
      const text = document.createElement('span')
      text.className = 'pass-text'
      text.textContent = simplified && product.id === 'special'
        ? '包含通票的全部权益，另可收听全部幕后电台（日语音频，附字幕）。'
        : t(product.id + 'Text')
      if (product.id === 'patron') text.append(' ', t(product.audio ? 'patronAudio' : 'patronPending'))
      option.append(input, name, price, text)
      choices.append(option)
    }
    if (canWon) {
      const box = document.createElement('fieldset')
      box.className = 'pass-currency'
      const legend = document.createElement('legend')
      legend.textContent = t('payIn')
      box.append(legend)
      for (const [value, text] of [[true,'payKrw'],[false,'payJpy']]) {
        const label = document.createElement('label')
        const input = document.createElement('input')
        input.type = 'radio'
        input.name = 'pass-currency'
        input.checked = value === won
        input.onchange = () => { won = value; drawPrices() }
        label.append(input, t(text))
        box.append(label)
      }
      find('[data-pass="terms"]').before(box)
    }
    if (simplified) {
      payment.remove()
      if (!selectPass) choices?.remove()
      else choices.setAttribute('aria-label','选择入馆券种类')
      find('[data-pass="resend"]').textContent = '旧版购票系统 · 重新发送入馆券'
      find('.pass-resend label').textContent = '仅限通过 Stripe 购票时使用的邮箱地址'
      if (sale) {
        if (!supporter && !selectPass) {
          const amount = document.createElement('div')
          amount.className = 'pass-amount'
          amount.innerHTML = '<b>通票 · 一次性付款</b><strong></strong>'
          showPrice(amount.querySelector('strong'),chosen)
          find('[data-pass="terms"]').before(amount)
        }
        find('[data-pass="terms"]').textContent = '一次性付款。美术馆运营期间可无限次参观适用展览，特别展等可能另行收费。暂不支持补差价升级。'
        const polar = document.createElement('div')
        polar.className = 'pass-polar'
        polar.innerHTML = `
          <b>通过 Polar 付款</b>
          <p class="pass-receive" aria-live="polite"></p>
          <p>限年满 18 周岁的成年人购买和使用。无需提前注册 Polar。请填写常用邮箱（Email）。可用支付方式因地区和设备而异，含税总额以结账页面为准。</p>
          <p>请保存邮件。入馆链接仅限本人使用，请勿转发或公开。账单和退款问题请联系 Polar。</p>
          <b>只有一部手机？建议选择支付宝（Alipay）</b>
          <p>如果微信提示扫码，请返回 Polar 结账页，改选支付宝。</p>
          <label><input type="checkbox" autocomplete="off">我已年满 18 周岁</label>`
        age = polar.querySelector('input')
        buy.dataset.pass = 'polar'
        showPolar = () => {
          const named = chosen.id === 'patron'
          polar.querySelector('.pass-receive').textContent = chosen.id === 'pass' && !chosen.individual
            ? '付款后，请点击购买成功页面、确认邮件或 Polar 客户门户中的「进入美术馆」，进入大厅后选择想参观的展览。本馆不补发通票。'
            : '付款后，美术馆会将本订单的专属入馆链接发送至您在 Polar 付款时填写的邮箱。如未收到，请检查垃圾邮件或联系美术馆，请勿重复购买。' +
              (named ? '入馆后可自愿填写昵称，审核通过后将展示在馆内墙上。请只将单独的邀请链接发给一位尚未持票的成年朋友。' : '')
          buy.textContent = t('checkout') + ' · ' + t(chosen.id + 'Name') + ' ' + chosen.cny + ' 元'
          age.checked = false
          buy.disabled = true
        }
        showPolar()
        age.onchange = () => { buy.disabled = !age.checked }
        buy.before(polar)
      } else buy.remove()
    }
    if (sale) {
      // 同じ購入ボタンを固定欄に移動し、受付の説明と再送フォームは別にスクロールする。
      const bar = document.createElement('div')
      bar.className = 'pass-bar'
      if (age) {
        const reminder = document.createElement('small')
        reminder.textContent = '请先勾选「我已年满 18 周岁」'
        bar.append(reminder)
      }
      bar.append(buy)
      el.append(bar)
    }
    drawPrices()
    if (!supporter) find('.pass-pair').hidden = upgrading
    const choice = room && find('[data-pass="' + room + '"]')
    if (choice && !simplified) {
      const note = document.createElement('span')
      note.textContent = t('next')
      choice.append(note)
    }
    const details = find('.pass-resend')
    details.hidden = !mail || excluded
    details.open = !sale && !details.hidden && (resendOnly || !simplified)
    const send = find('[data-pass="send"]')
    const message = find('.pass-message')
    const form = find('.pass-resend form')
    let changed = false
    const setBusy = busy => {
      buy.disabled = changed || busy || !!(age && !age.checked)
      if (age) {
        age.disabled = changed || busy
        el.querySelectorAll('.pass-choice input').forEach(input => { input.disabled = changed || busy })
      }
      send.disabled = busy
      message.textContent = busy ? t('wait') : ''
    }
    buy.onclick = async () => {
      if (buy.disabled || !sale || !chosen || (simplified && !age?.checked)) return
      setBusy(true)
      // 確認中に通貨を切り替えられても、押したときの通貨と値段で進める
      const currency = simplified ? 'cny' : won ? 'krw' : 'jpy', amount = priceOf(chosen)
      const product = chosen
      const wallName = wall && product.id === 'patron' ? wall.querySelector('input').value.trim() : ''
      const priceNow = p => currency === 'krw' ? p?.krw : p?.price
      try {
        const latest = await status()
        if (!el.open) return
        const next = latest.admission
        // 元券や支払額が変わったときは、別の差額や通常価格で決済を始めない。
        const latestProduct = available(next,language).find(p => p.id === product.id)
        const same = language === saleLanguage(next, displayLanguage) && !!latestProduct && (simplified
          ? latestProduct.url === product.url && latestProduct.cny === amount &&
            latestProduct.audio === product.audio && latestProduct.individual === product.individual
          : latestProduct.from === product.from && priceNow(latestProduct) === amount)
        if (next?.have && !upgrading) return enter()
        if (!next?.sale || !same) {
          changed = true
          display(latest)
          find('.pass-order').hidden = true
          setBusy(false)
          message.textContent = t('changed')
          return
        }
        if (simplified) {
          if (!age.checked || chosen !== product) return setBusy(false)
          location.assign(latestProduct.url)
          return
        }
        // 応答が途切れた場合や、ダイアログを閉じて再試行した場合も同じ購入試行として扱う。
        const key = product.id + ':' + (product.from || '') + ':' + room + ':' + currency + ':' + amount + ':' + language + ':' + wallName
        if (!attempts.has(key)) attempts.set(key, crypto.randomUUID())
        const result = await request('checkout', {product: product.id, room: room || '', lang: language, expectedPrice: amount,
          ...(currency === 'krw' ? {currency} : {}), ...(wallName ? {wallName} : {}), attemptId: attempts.get(key)})
        const url = new URL(result.url)
        if (url.origin !== 'https://checkout.stripe.com') throw Error('決済画面を確認できません')
        if (el.open) {
          location.assign(url.href)
          attempts.delete(key)
        }
      } catch {
        setBusy(false)
        message.textContent = t('error')
        message.scrollIntoView({block:'center'})
      }
    }
    form.onsubmit = async event => {
      event.preventDefault()
      if (send.disabled || !mail) return
      setBusy(true)
      try {
        const endpoint = resendOnly ? 'resend' : 'resend?path=' + encodeURIComponent('/' + room + '/')
        const result = await request(endpoint, {email: find('#pass-email').value.trim()})
        if (result.ok !== true) throw Error('再送を受け付けられません')
        setBusy(false)
        form.reset()
        form.hidden = true
        message.textContent = t('sent')
      } catch {
        setBusy(false)
        message.textContent = t('error')
      }
    }
    el.addEventListener('close', () => {
      if (dialog === el) dialog = null
      el.remove()
    }, {once:true})
    if (!el.open) el.showModal()
    else find('.pass-close').focus({preventScroll:true})
  }

  // ゲーム内の案内は開くたびに最新の券種を確認し、閉じた後の応答を無視する。
  async function openSupporter(panel, language) {
    const {admission} = await status()
    if (!panel.open) return
    if (!admission) throw Error('入館券を確認できません')
    if (admission.radio) return 'owned'
    open('', false, {supporter:true, panel, language, state:admission})
  }

  window.mobAdmission = {
    open: (room, resendOnly, {supporter, patron} = {}) => open(room, resendOnly, {supporter, patron}),
    openSupporter
  }
  // メールや決済画面のリンク（?reception=1／notice）で来たら、読み込んだときに1回だけ受付を開く
  function arrive() {
    const query = new URL(location.href).searchParams
    const reception = query.get('reception')
    if (!['1','notice'].includes(reception) || !current?.sale) return
    const language = languageOf(document.documentElement.lang) || languageOf(query.get('lang')) || 'ja'
    if (current.recover && query.get('pass') === 'patron') return open('', true, {language})
    const wanted = query.get('pass')
    const simplified = saleLanguage(current, language) === 'zh-CN'
    if (simplified && (current.have || wanted === 'upgrade' ||
        (['patron','special'].includes(wanted) && !current.polar?.[wanted]))) return
    if (current.have && !(wanted === 'patron' && current.patron?.langs.includes(language))) return
    open('', false, {language, supporter:simplified && wanted === 'special', patron:simplified && wanted === 'patron'})
    if (reception === 'notice')
      document.querySelector('#mob-pass .pass-polar')?.scrollIntoView({block: 'center'})
  }
  const refresh = () => status().then(display).catch(() => display(null))
  window.addEventListener('pagehide', () => dialog?.close())
  if (!document.currentScript?.hasAttribute('data-on-demand')) {
    window.addEventListener('pageshow', event => { if (event.persisted) refresh() })
    refresh().then(arrive)
  }
})()
