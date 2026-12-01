// All copy and wiring for the deck. One case per page; each case page has 4 steps:
// 现状 → 新体验（四化）→ 泛化 → 个性化 · 生成能力.
const A = 'demos/a/';
const C = 'demos/c/';
const D = 'demos/d/';
const E = 'demos/e/';
const TH = (id) => `assets/thumbs/${id}.webp`;

const live = (url, extra = {}) => ({ url, kind: 'live', ...extra });
const before = (url, extra = {}) => ({ url, kind: 'before', ...extra });
const concept = (image, extra = {}) => ({ image, kind: 'concept', ...extra });
const say = (s) => live(`${A}?say=${encodeURIComponent(s)}`, { settle: 1400 });

const NIGHT = { lead: '今 晚 来 个', word: '夜 宵', sub: '翻一翻烤串，盲盒就在炭火里' };
const wallCell = (id, label, sub) => ({ label, sub, thumb: TH(`a-${id}`), phone: live(`${A}?wall=${id}`, { settle: 1400 }) });
const styleCell = (id, label, sub, who) => ({
  label, sub, thumb: `assets/wall-style/${id}-th.webp`, tier: 'realtime',
  phone: concept(`assets/wall-style/${id}.webp`, { tag: `场景概念 · ${who}`, headline: NIGHT }),
});

/* ───────────────────────── 00 封面 ───────────────────────── */
const cover = {
  id: 'cover', theme: 'cover', no: '00', navTitle: '封面', chromeInk: '#8a8172',
  glows: [{ left: '-120px', top: '-160px', width: '620px', height: '520px', background: '#f1c9a0' }, { right: '120px', bottom: '-220px', width: '700px', height: '520px', background: '#d6cdf6' }],
  render(ctx, h) {
    const tile = (i, img, t, s) => h('button.tile', { onclick: () => ctx.goPage(i) }, h('img', { src: img, alt: '' }),
      h('div.tt', null, h('i', null, String(i).padStart(2, '0')), h('b', null, t), h('span', null, s)));
    ctx.el.append(h('div.cover', null,
      h('div.cover-l', null,
        h('div.cover-kicker', null, '体验设计提案 · 2026.12'),
        h('h1', null, '吃之前，', h('span', null, '玩一下'), '；', h('br'), '吃过了，', h('span', null, '留一张'), '。'),
        h('p.sub', null, '美食盲盒和美食地图的四个新体验。每一页都能直接上手玩，也讲清它怎样做到智慧化、空间化、个性化、互动化，以及个性化背后依赖的图形生成能力。'),
        h('div.four-mini', null, [['智慧化', '听懂你说的、看懂你拍的'], ['空间化', '分层、有厚度、能摆放'], ['个性化', '你的口味、照片、足迹生成你的那一份'], ['互动化', '戳、捏、翻、拖，玩出来']].map(([k, t]) =>
          h('div', { class: k === '个性化' ? 'hl' : null }, h('b', null, k), h('span', null, t))))),
      h('div.cover-r', null,
        h('div.cover-group', null, h('b', null, '吃之前'), '美食盲盒 · 决定吃什么'),
        h('div.cover-tiles', null,
          tile(1, 'assets/cover/wall.webp', '入口变成一张能玩的壁纸', '说一句想吃的，画风也随你的口味'),
          tile(2, 'assets/cover/squish.webp', '盲盒是个会回应你的小家伙', '戳一戳、捏一捏，它会看你、跳起来')),
        h('div.cover-group', null, h('b', null, '吃过了'), '美食地图 · 记住吃过的'),
        h('div.cover-tiles', null,
          tile(3, 'assets/cover/card.webp', '每一餐，收成一张卡', '你拍的照片，生成这张卡的画面'),
          tile(4, 'assets/cover/magnet.webp', '吃货身份，贴在冰箱上', '跨过 10 家、20 家，AI 为你铸一枚')),
        h('button.cover-sys', { onclick: () => ctx.goPage(5) },
          h('div', null, h('b', null, '四化总览：个性化靠哪些图形生成能力'), h('br'), h('span', null, '你提供什么 · 我们理解什么 · 生成什么 · 什么时候值得实时生成')),
          h('i', null, '05 →')))));
  },
};

/* ───────────────────────── 01 互动壁纸 ───────────────────────── */
const wall = {
  id: 'wallpaper', theme: 'wall', no: '01', group: '吃之前 · 美食盲盒', chromeInk: '#8a84ad',
  navTitle: '盲盒入口变成互动壁纸',
  title: '盲盒入口，变成一张能玩的壁纸',
  idea: '你说想吃什么，首页就变成那种味道的场景；你是什么口味的人，场景和玩法就为你单独创作。玩着玩着，盲盒「嘣」地冒出来。',
  style: { colors: ['#9b8cf2', '#ef9fc0', '#ffd3a8', '#3b3170'], words: ['晨昏渐变', '分层视差', '手绘质感'], thumbs: ['assets/style/a1.webp', 'assets/wall-style/papercut-th.webp', 'assets/wall-style/spicy-th.webp'] },
  glows: [{ right: '-160px', top: '-120px', width: '640px', height: '520px', background: '#f3c2dc' }, { left: '-200px', bottom: '-200px', width: '640px', height: '520px', background: '#cfc4fb' }],
  steps: [
    {
      tab: '现状', type: 'before', phone: before(`demos/base-blindbox/`, { settle: 1600 }),
      headline: '现在：打开就是一个袋子和一个按钮',
      points: [
        ['和你想吃什么无关', '不管说的是「夜宵」还是「奶茶」，首页都是同一个袋子，你说的话只变成一行标题。'],
        ['开盒前没有铺垫', '唯一的动作是点「拆开盲盒」。盲盒的乐趣在开之前，这一段现在是空的。'],
        ['人人都一样', '爱吃辣的和爱吃甜的、早上和深夜，看到的都是同一张图。'],
      ],
      note: '左边是线上盲盒首页（rc.23），真实代码运行',
    },
    {
      tab: '新体验', type: 'four', phone: say('今晚想撸串'),
      headline: '说「今晚想撸串」，首页变成深夜烧烤摊',
      four: [
        ['智慧化', '听懂一句话', '意图理解抽出口味词和时段：「撸串」→ 夜宵，「今晚」→ 夜里。没说话，就按当前时间推荐。'],
        ['空间化', '分层的景', '天空、小摊、烤架、烤串、前景分层，手机一斜就有纵深，盲盒落在景里。'],
        ['个性化', '为你的口味创作', '爱吃辣的往红油锅里撒辣椒、扇火；爱吃甜的画圈卷棉花糖；喜欢剪纸的沿线剪开窗花。画面和玩法都单独创作，不是换个颜色。'],
        ['互动化', '玩出盲盒', '翻串、扇火、戳泡泡、端碗接料。玩到高潮「嘣」出盲盒，接回原来的开盒流程。'],
      ],
      tryit: [['tap', '点烤串翻面'], ['drag', '划一下扇火'], ['tap', '金色那串会飞起来']],
      extra: {
        type: 'layers', title: '空间化：一张画拆成五层', note: '拆成层，才能视差、能点、能把盲盒夹在景里',
        layers: [
          { name: '天空', note: '随时段换色', src: 'assets/a-layers/sky.webp', cls: 'sky' },
          { name: '小摊', note: '随倾斜视差', src: 'assets/a-layers/stall.webp', style: { bottom: '22%' } },
          { name: '烤架', note: '玩法的舞台', src: 'assets/a-layers/grill.webp', style: { bottom: '14%' } },
          { name: '烤串 × 5', note: '每根能点、能翻', imgs: [
            { src: 'assets/a-layers/meat.webp', style: { width: '15%', left: '8%', bottom: '30%' } },
            { src: 'assets/a-layers/wing.webp', style: { width: '15%', left: '25%', bottom: '30%' } },
            { src: 'assets/a-layers/corn.webp', style: { width: '15%', left: '43%', bottom: '30%' } },
            { src: 'assets/a-layers/mushroom.webp', style: { width: '15%', left: '60%', bottom: '30%' } },
            { src: 'assets/a-layers/rice.webp', style: { width: '15%', left: '77%', bottom: '30%' } }] },
          { name: '前景', note: '把盲盒夹在景里', src: 'assets/a-layers/front.webp' },
        ],
        result: { name: '能玩的壁纸', note: '代码拼装 + 互动', src: TH('a-yexiao') },
      },
    },
    {
      tab: '泛化', type: 'matrix', small: true, phone: say('今晚想撸串'),
      headline: '说什么、什么时候、你是谁，决定你看到哪一张',
      rows: [
        { label: '你说的话', rule: '口味词 → 场景和玩法', cells: [
          { label: '「今晚想撸串」', quote: true, sub: '深夜烧烤 · 翻串', thumb: TH('a-yexiao'), phone: say('今晚想撸串') },
          { label: '「来点辣的」', quote: true, sub: '烧烤辣味版', thumb: TH('a-la'), phone: say('来点辣的') },
          { label: '「想喝奶茶」', quote: true, sub: '香芋波波 · 戳泡泡', thumb: TH('a-tian'), phone: say('下午想喝奶茶') },
          { label: '「想喝碗热汤」', quote: true, sub: '接住好味 · 接料', thumb: TH('a-teng'), phone: say('降温了想喝碗热汤') },
          { label: '「追剧零嘴」', quote: true, sub: '爆米花 · 按住加热', thumb: TH('a-ling'), phone: say('追剧来点零嘴') },
        ] },
        { label: '什么都没说', rule: '按当前时间推荐', cells: [
          { label: '早上 8 点', sub: '早上来杯甜的', thumb: TH('a-h8'), phone: live(`${A}?hour=8`) },
          { label: '中午 12 点', sub: '来碗热气腾腾的', thumb: TH('a-h12'), phone: live(`${A}?hour=12`) },
          { label: '晚上 11 点', sub: '今晚来个夜宵', thumb: TH('a-h23'), phone: live(`${A}?hour=23`) },
        ] },
        { label: '你的口味画像', rule: '每种口味一个单独创作的场景：材料不同，手势不同，揭晓盲盒的方式也不同。', note: '创作规则：材料 → 动词 → 看得见的进度 → 用材料自己的方式揭晓。点一台，左边直接玩到开盒。', hl: true, cells: [
          wallCell('papercut', '剪纸 · 绿', '沿虚线剪三刀，展开窗花'),
          wallCell('spicy', '辣 · 红油锅', '撒辣椒、扇火，锅顶出盲盒'),
          wallCell('sweet', '甜 · 棉花糖', '画圈卷，泡泡啵地爆开'),
          wallCell('batik', '蜡染 · 蓝', '点蜡、浸染三遍，揭布出盒'),
        ] },
        { label: '长尾口味', rule: '生成新场景，玩法复用现有模板', cells: [
          { label: '「想喝豆浆」', quote: true, sub: '早餐摊 · 按住加热', thumb: 'assets/wall-gen/breakfast-th.webp', tier: 'realtime',
            phone: concept('assets/wall-gen/breakfast.webp', { tag: '生成示意 · 新场景', headline: { lead: '早 上 来 碗', word: '豆 浆', sub: '按住炉火，等豆浆滚起来' } }) },
          { label: '「下雨想吃火锅」', quote: true, sub: '雨夜火锅 · 接料', thumb: 'assets/wall-gen/hotpot-th.webp', tier: 'realtime',
            phone: concept('assets/wall-gen/hotpot.webp', { tag: '生成示意 · 新场景', headline: { lead: '今 晚 来 锅', word: '热 辣 的', sub: '端起漏勺，接住落进锅里的好料' } }) },
          { label: '「加班想吃甜的」', quote: true, sub: '深夜甜品 · 戳泡泡', thumb: 'assets/wall-gen/dessert-th.webp', tier: 'realtime',
            phone: concept('assets/wall-gen/dessert.webp', { tag: '生成示意 · 新场景', headline: { lead: '加 班 辛 苦 了', word: '来 点 甜', sub: '戳破可可上的棉花糖' } }) },
        ] },
      ],
    },
    {
      tab: '个性化 · 生成能力', type: 'flow', phone: live(`${A}?wall=spicy`, { settle: 1400 }),
      headline: '你的一句话和口味画像，决定为你创作哪一个场景',
      input: [['一句话', '「今晚想撸串」'], ['口味画像', '常点川湘 → 爱吃辣'], ['画风偏好', '可选：剪纸、蜡染…'], ['时间、天气', '没说话时用来推荐']],
      understand: [['意图理解', '口味词 → 夜宵场景'], ['画像 → 材料', '爱吃辣 → 红油、辣椒、火'], ['时段 → 天色和标题', '「今晚来个夜宵」']],
      generate: [['口味 → 材料 → 动词', '辣 → 红油、辣椒 → 撒、扇；动词库：剪、染、撒、卷、翻、戳…', 'rule'], ['分层文生图', '每个场景一张概念图，拆成可动、可点的层', 'library'], ['长尾口味的新场景', '实时生成画面，配上最接近的动词', 'realtime']],
      output: [['你的壁纸', '你的话做标题，你的口味定场景和玩法'], ['玩出盲盒', '接回原开盒流程']],
      extra: {
        type: 'fan', title: '四种口味画像，四个不同的场景和玩法', note: '每个场景按「材料 → 动词 → 进度 → 揭晓」单独创作。点一张，左边直接玩',
        source: { src: 'assets/wall-style/source-th.webp', label: '原版', sub: '素材库', phone: say('今晚想撸串') },
        items: [
          { src: 'assets/wall-style/papercut-th.webp', label: '剪纸 · 绿', sub: '剪开、展开', phone: live(`${A}?wall=papercut`, { settle: 1400 }) },
          { src: 'assets/wall-style/spicy-th.webp', label: '辣 · 红油锅', sub: '撒辣椒、扇火', phone: live(`${A}?wall=spicy`, { settle: 1400 }) },
          { src: 'assets/wall-style/sweet-th.webp', label: '甜 · 棉花糖', sub: '画圈卷', phone: live(`${A}?wall=sweet`, { settle: 1400 }) },
          { src: 'assets/wall-style/batik-th.webp', label: '蜡染 · 蓝', sub: '点蜡、浸染', phone: live(`${A}?wall=batik`, { settle: 1400 }) },
        ],
      },
    },
  ],
};

/* ───────────────────────── 02 捏一捏 ───────────────────────── */
const skin = (img, tag) => concept(img, { tag, fit: 'contain', bg: '#2e5d78' });
const squish = {
  id: 'squishy', theme: 'squish', no: '02', group: '吃之前 · 美食盲盒', chromeInk: '#7f9a93',
  navTitle: '盲盒可以捏',
  title: '盲盒，是个会回应你的小家伙',
  idea: '开盒前的几秒也要好玩。戳它，它先看你再跳起来；捏它，外皮先弹回来，里面的馅晚半拍才停。',
  style: { colors: ['#f2c879', '#d38a22', '#9fd3c4', '#2e5a52'], words: ['半透明软皮', '琥珀内馅', '柔光布景'], thumbs: ['assets/style/c1.webp', 'assets/skin/cup-mango.webp'] },
  glows: [{ right: '-140px', top: '-160px', width: '620px', height: '520px', background: '#f6dca8' }, { left: '-220px', bottom: '-220px', width: '640px', height: '520px', background: '#bfe3d8' }],
  steps: [
    {
      tab: '现状', type: 'before', phone: before(`demos/base-blindbox/`, { settle: 1600 }),
      headline: '现在：盲盒是一张静止的商品图',
      points: [
        ['看得到，摸不着', '袋子在 3D 里，但手指碰到它没有触感，没有软硬，也没有重量。'],
        ['没有性格', '它不会注意到你。开盒前用户只是在等，没有在玩。'],
        ['每一次都一样', '吃的、喝的都装在同一个袋子里，看不出今天开出来的是什么。'],
      ],
      note: '左边是线上盲盒首页（rc.23），真实代码运行',
    },
    {
      tab: '新体验', type: 'four', phone: live(`${C}?embed=1&form=bun&auto=1`),
      headline: '桂花水晶包：会看你、会躲、会跳的盲盒',
      four: [
        ['智慧化', '开什么像什么', '品类决定容器：吃的是包子、纸袋，喝的是杯、瓶。口味决定颜色和配料。'],
        ['空间化', '真 3D 的软体', '有厚度、有重心。斜拖看得到侧面，上抛离地，落地有接触阴影。'],
        ['个性化', '今天限定的外观', '同一个角色，按今天开出的那一杯重绘印花和配料：芒果西柚、荔枝玫瑰、青提。'],
        ['互动化', '会回应的角色', '轻点它先看你、转身、蹲一下再跳；按住超过 0.2 秒才皱脸；落地外皮先压、内馅晚一拍晃；连戳 16 下自己开盒。'],
      ],
      tryit: [['tap', '轻点脸颊'], ['hold', '按住不放'], ['drag', '斜着拖'], ['up', '上滑松手'], ['pinch', '双指捏']],
      compare: { before: 'assets/before/blindbox.webp', text: '同一个首页：从「看一个袋子」变成「逗一个角色」' },
    },
    {
      tab: '泛化', type: 'matrix', phone: live(`${C}?embed=1&form=bun`),
      headline: '开出什么，就是什么造型；什么材质，就是什么手感',
      rows: [
        { label: '造型 × 材质', rule: '吃的装进软皮和纸袋，喝的装进杯和瓶。同一套手势在四种材质上得到不同的回应。', note: '轻点：看你、转身、小跳 · 按住：陷下去、对侧鼓起 · 斜拖：整只弯过去 · 上滑松手：外皮先压、内馅后晃 · 连戳 16 下：自己开盒', cells: [
          { label: '桂花水晶包', sub: '软 Q，内馅晚一拍晃', thumb: TH('c-bun'), phone: live(`${C}?embed=1&form=bun`) },
          { label: '草莓野餐袋', sub: '软而慢，提手拖在后面', thumb: TH('c-bag'), phone: live(`${C}?embed=1&form=bag`) },
          { label: '小熊奶茶杯', sub: '硬而快，杯停了奶茶还晃', thumb: TH('c-cup'), phone: live(`${C}?embed=1&form=cup`) },
          { label: '蜜桃奶茶瓶', sub: '更弹，瓶盖一直扣着', thumb: TH('c-bottle'), phone: live(`${C}?embed=1&form=bottle`) },
        ] },
        { label: '今天开出的那一杯', rule: '同一个角色，外观按今天的饮品生成', hl: true, cells: [
          { label: '芒果西柚', sub: '小熊杯换芒果黄', thumb: 'assets/skin/cup-mango.webp', tier: 'realtime', phone: skin('assets/skin/cup-mango.webp', '生成示意 · 芒果西柚') },
          { label: '荔枝玫瑰', sub: '奶茶瓶换玫瑰粉', thumb: 'assets/skin/bottle-lychee.webp', tier: 'realtime', phone: skin('assets/skin/bottle-lychee.webp', '生成示意 · 荔枝玫瑰') },
          { label: '青提', sub: '野餐袋换青提印花', thumb: 'assets/skin/bag-grape.webp', tier: 'realtime', phone: skin('assets/skin/bag-grape.webp', '生成示意 · 青提') },
        ] },
      ],
    },
    {
      tab: '个性化 · 生成能力', type: 'flow', phone: skin('assets/skin/cup-mango.webp', '生成示意 · 芒果西柚'),
      headline: '造型和手感来自模板，外观按今天这一杯生成',
      input: [['今天开出的那一道', '例如「芒果西柚」'], ['你的口味画像', '偏爱果茶、少糖…'], ['吃还是喝', '首页的吃喝切换']],
      understand: [['品类 → 容器', '吃 → 包子、纸袋；喝 → 杯、瓶'], ['口味 → 主色和配料', '芒果黄、西柚粒']],
      generate: [['角色模型和表情', '4 款基础造型', 'library'], ['局部重绘 · 印花和配料', '保留造型、表情和接缝，只换外观', 'realtime'], ['材质手感参数', '软皮 / 纸 / 硬壳 + 液体', 'rule']],
      output: [['今天限定的盲盒角色', '造型熟悉，外观每天不同']],
      extra: {
        type: 'pairs', title: '同一个角色，按开出来的饮品换一身', note: 'GPT 图像生成示意：保留造型和表情，只重绘印花、颜色和配料',
        items: [
          { from: 'assets/skin/cup-from.webp', to: 'assets/skin/cup-mango.webp', caption: '小熊奶茶 → 芒果西柚', phone: skin('assets/skin/cup-mango.webp', '生成示意 · 芒果西柚') },
          { from: 'assets/skin/bottle-from.webp', to: 'assets/skin/bottle-lychee.webp', caption: '蜜桃乌龙 → 荔枝玫瑰', phone: skin('assets/skin/bottle-lychee.webp', '生成示意 · 荔枝玫瑰') },
          { from: 'assets/skin/bag-from.webp', to: 'assets/skin/bag-grape.webp', caption: '草莓野餐 → 青提', phone: skin('assets/skin/bag-grape.webp', '生成示意 · 青提') },
        ],
      },
    },
  ],
};

/* ───────────────────────── 03 打卡纪念卡 ───────────────────────── */
const card = {
  id: 'cards', theme: 'card', no: '03', group: '吃过了 · 美食地图', chromeInk: '#9a8a6c',
  navTitle: '每一餐收成一张卡',
  title: '每一餐，都收成一张只属于它的卡',
  idea: '卡片记录「这一餐」。你拍了什么、这是第几家、在哪个时段，都会长在卡面上，让每张卡都不一样。',
  style: { colors: ['#d4ab5e', '#8c6a32', '#7d9d8c', '#1a1510'], words: ['墨釉旧铜', '炉火余烬', '浮雕与箔光'], thumbs: ['assets/style/e1.webp', 'assets/style/e2.webp'] },
  glows: [{ right: '-120px', top: '-180px', width: '620px', height: '520px', background: '#6b4a1f' }, { left: '-240px', bottom: '-240px', width: '640px', height: '520px', background: '#2c3d34' }],
  steps: [
    {
      tab: '现状', type: 'before', phone: before(`${E}?embed=1&cards=original&auto=1`),
      headline: '现在：打卡后弹出一张地图切片卡',
      points: [
        ['每张卡都差不多', '地图切片加「我来过 · 第 N 家」印章。早茶、烧烤、第 1 家、第 100 家，长得几乎一样。'],
        ['照片在背后', '你拍的那一餐只出现在背面，卡面上看不到吃了什么。'],
        ['里程碑没有分量', '第 10 家、第 100 家只是印章里的数字变了。'],
      ],
      note: '左边是线上美食地图（rc.149）的打卡流程，真实代码运行',
    },
    {
      tab: '新体验', type: 'four', phone: live(`${E}?embed=1&auto=1&n=1&photo=food`),
      headline: '同一个「打卡」按钮，弹出一张能拿在手里转的卡',
      four: [
        ['智慧化', '看懂你拍的照片', '识别照片里是美食、人还是门店，抠出食物主体；按门店的菜系和城市选卡款。'],
        ['空间化', '拿在手里的卡', '有厚度、浮雕和箔光。拖动时光随角度走，翻面看背后的那一餐。'],
        ['个性化', '卡面就是这一餐', '你的照片按卡面画风重绘成主视觉；有人时转成插画人物，不贴脸。第几家、几点去，也长在卡上。'],
        ['互动化', '倾斜、翻面、收下', '拖动看光泽，点一下翻面，收下进收藏。第 100 家的背面能展开足迹清单。'],
      ],
      tryit: [['drag', '拖动看光泽'], ['flip', '点一下翻面'], ['tap', '收下这张卡']],
      compare: { before: 'assets/before/atlas-card.webp', text: '同一条打卡流程：从「地图切片」变成「这一餐的卡」' },
    },
    {
      tab: '泛化', type: 'matrix', small: true, phone: live(`${E}?embed=1&at=card&n=1&photo=food`),
      headline: '四个变量，各管卡片的一层',
      rows: [
        { label: '拍了什么', rule: '照片决定卡面主视觉：识别出美食、人还是门店，再按卡面画风重绘。有人时画成背影，不画五官，背面原照默认隐藏。', hl: true, cells: [
          { label: '有美食', sub: '食物主体做主视觉', thumb: TH('e-photo-food'), phone: live(`${E}?embed=1&at=card&n=1&photo=food`) },
          { label: '有人', sub: '不贴脸，转成插画人物', thumb: TH('e-photo-person'), phone: live(`${E}?embed=1&at=card&n=1&photo=person`) },
          { label: '只拍门店', sub: '门头转成版画立面', thumb: TH('e-photo-store'), phone: live(`${E}?embed=1&at=card&n=1&photo=store`) },
          { label: '没拍照', sub: '餐时印 + 地图切片', thumb: TH('e-photo-none'), phone: live(`${E}?embed=1&at=card&n=1&photo=none`) },
        ] },
        { label: '第几家', rule: '按不同门店累计计数，同店复访不算。第 10 / 20 / 100 家升级为传说卡，卡框、光泽和背面都不同；第 100 家背面能展开足迹清单。', cells: [
          { label: '普通打卡', sub: '按店铺选款', thumb: TH('e-n1'), phone: live(`${E}?embed=1&at=card&n=1`) },
          { label: '第 10 家', sub: '初金', thumb: TH('e-n10'), phone: live(`${E}?embed=1&at=card&n=10`) },
          { label: '第 20 家', sub: '流金', thumb: TH('e-n20'), phone: live(`${E}?embed=1&at=card&n=20`) },
          { label: '第 100 家', sub: '百味典藏', thumb: TH('e-n100'), phone: live(`${E}?embed=1&at=card&n=100`) },
        ] },
        { label: '哪家店', rule: '只看店铺资料里已有的品类和地址：早茶、点心 → 05 早茶票根；粤菜、烧腊、火锅这类炉火系 → 02 墨釉旧铜；开在商场里 → 01 街图银箔；其余街边小馆 → 04 城市邮票。', cells: [
          { label: '街图银箔', sub: '01', thumb: TH('e-ed01'), phone: live(`${E}?embed=1&at=card&n=1&edition=01`) },
          { label: '墨釉旧铜', sub: '02', thumb: TH('e-ed02'), phone: live(`${E}?embed=1&at=card&n=1&edition=02`) },
          { label: '城市邮票', sub: '04', thumb: TH('e-ed04'), phone: live(`${E}?embed=1&at=card&n=1&edition=04`) },
          { label: '早茶票根', sub: '05', thumb: TH('e-ed05'), phone: live(`${E}?embed=1&at=card&n=1&edition=05`) },
        ] },
        { label: '什么时段', rule: '到店时间决定餐时印：早上是晨光，中午是日光，晚上卡面更暗、炉火更亮。', cells: [
          { label: '早', sub: '晨光印', thumb: TH('e-dawn'), phone: live(`${E}?embed=1&at=card&n=1&sample=dawn`) },
          { label: '午', sub: '日光印', thumb: TH('e-day'), phone: live(`${E}?embed=1&at=card&n=1&sample=day`) },
          { label: '晚', sub: '夜色印', thumb: TH('e-night'), phone: live(`${E}?embed=1&at=card&n=1&sample=night`) },
        ] },
      ],
    },
    {
      tab: '个性化 · 生成能力', type: 'flow', phone: live(`${E}?embed=1&at=card&n=1&photo=food`),
      headline: '你拍的照片，生成这一张卡的画面',
      input: [['这一餐的照片', '可选，没有也能出卡'], ['店铺、城市、到店时间', '打卡自带'], ['第几家', '按不同门店计']],
      understand: [['图像理解', '美食 / 人 / 门店 / 无'], ['主体分割', '抠出那一笼、那一碗'], ['人脸检测', '有人 → 走插画，不贴脸']],
      generate: [['图生图 · 卡面画风重绘', '照片 → 卡面主视觉', 'realtime'], ['人像插画化', '保留姿态和场景，去掉身份', 'realtime'], ['卡框、款式、餐时印', '按店铺和时段挑', 'library'], ['门槛 → 稀有度', '10 / 20 / 100 家', 'rule']],
      output: [['一张只属于这一餐的卡', '正面是画，背面是原照片']],
      extra: {
        type: 'pairs', title: '原图 → 生成的主视觉', note: '点一下，手机切到对应的卡',
        items: [
          { from: 'assets/photo/food-in.webp', to: 'assets/photo/food-out.webp', caption: '有美食', phone: live(`${E}?embed=1&at=card&n=1&photo=food`) },
          { from: 'assets/photo/person-in.webp', to: 'assets/photo/person-out.webp', caption: '有人（不贴脸）', phone: live(`${E}?embed=1&at=card&n=1&photo=person`) },
          { from: 'assets/photo/store-in.webp', to: 'assets/photo/store-out.webp', caption: '只拍门店', phone: live(`${E}?embed=1&at=card&n=1&photo=store`) },
        ],
      },
    },
  ],
};

/* ───────────────────────── 04 冰箱贴 ───────────────────────── */
const magnet = {
  id: 'magnets', theme: 'magnet', no: '04', group: '吃过了 · 美食地图', chromeInk: '#7d9188',
  navTitle: '吃货身份贴在冰箱上',
  title: '攒出来的吃货身份，贴在冰箱上',
  idea: '卡片记的是一餐，冰箱贴记的是「你是怎样的吃货」。打卡跨过 10 家、20 家时，AI 读懂你的口味和足迹，为你铸一枚冰箱贴，贴进你自己的冰箱贴墙。',
  style: { colors: ['#2f6450', '#b98a3c', '#e9dcc0', '#9c3b2e'], words: ['金属浮雕', '珐琅彩', '奶油色冰箱门'], thumbs: ['assets/magnets/flavor.webp', 'assets/magnets/sculpture.webp'] },
  glows: [{ right: '-140px', top: '-180px', width: '620px', height: '520px', background: '#e8d6a8' }, { left: '-220px', bottom: '-220px', width: '640px', height: '520px', background: '#b9d3c4' }],
  steps: [
    {
      tab: '现状', type: 'before', phone: before(`${D}?embed=1&badge=october&auto=1`, { caption: '10 月方案 · 设计过、未上线' }),
      headline: '现在：第 10 家和第 1 家没有区别',
      points: [
        ['线上没有里程碑', '打卡第 10 家，弹出的还是同样的卡，只有印章里的数字变了。'],
        ['10 月方案：仪式很好，内容是模板', '左边是 10 月设计的金属勋章仪式，名字是「粤菜探店专家」这类固定模板，人人一样。'],
        ['收下以后没地方放', '勋章收下后缩成右上角一个小图标，不会再被看见。'],
      ],
      note: '左边是 10 月方案的原始代码，从当时的会话记录里找回并接回 rc.149',
    },
    {
      tab: '新体验', type: 'four', phone: live(`${D}?embed=1&flow=award&n=10&sample=tea&auto=1`),
      headline: '第 10 家：地图暗下来，十家店的光汇成一枚冰箱贴',
      four: [
        ['智慧化', '读懂你是怎样的吃货', '从十家店的足迹里算口味偏好（同菜系 ≥3 家且 ≥40%），认出城市地貌，提取手记里的关键词。'],
        ['空间化', '地图上汇聚，冰箱上摆放', '图钉的光在地图上汇成一枚有厚度的金属浮雕；冰箱贴墙是你自己的收藏空间。'],
        ['个性化', '只属于你的徽记', '徽记是你最常吃的那道，底景是你走过的城市，名字和一句话按你的足迹写。'],
        ['互动化', '收下、拖动、翻面', '点「收下」飞上冰箱，拖动摆放有磁吸，翻面看背后的足迹。'],
      ],
      tryit: [['tap', '收下冰箱贴'], ['drag', '在冰箱上拖动'], ['flip', '翻到背面']],
      compare: { before: 'assets/before/atlas-card.webp', text: '先收下第 10 家的传说卡（上一页），再颁发冰箱贴' },
    },
    {
      tab: '泛化', type: 'magnets', phone: live(`${D}?embed=1&flow=award&sample=morning-tea&at=landed`),
      headline: '同样是第 10 家，每个人铸出来的都不一样',
      sub: '口味、城市和手记不同，徽记、名字和一句话就不同。点一枚，左边看它铸成的样子。',
      items: [
        { id: 'tea', img: 'assets/magnets/flavor.webp', name: '一笼晨光', why: '广州 · 10 家里 7 家是早茶', small: '徽记 = 最常吃的那一笼虾饺', phone: live(`${D}?embed=1&flow=award&sample=morning-tea&at=landed`) },
        { id: 'street', img: 'assets/magnets/atlas.webp', name: '街巷拾味', why: '厦门 · 口味很杂，没有明显偏好', small: '徽记 = 十家店连成的寻味路线', phone: live(`${D}?embed=1&flow=award&sample=street&at=landed`) },
        { id: 'map', img: 'assets/magnets/enamel.webp', name: '口袋里的地图', why: '深圳 · 10 家跨 5 个片区，沿河分布', small: '三折珐琅，合起是章，打开是城', phone: live(`${D}?embed=1&flow=award&sample=pocket-map&at=landed`) },
        { id: 'hills', img: 'assets/magnets/sculpture.webp', name: '一碗山城', why: '重庆 · 手记里有「三百级梯坎」', small: '徽记 = 小面 + 山城梯坎', phone: live(`${D}?embed=1&flow=award&sample=mountain-city&at=landed`) },
        { id: 'bbq', img: 'assets/magnets/night-bbq.webp', name: '一串烟火', why: '长沙 · 烧烤和小龙虾，凌晨一点的手记', small: '徽记 = 炭火上的一把串', phone: live(`${D}?embed=1&flow=award&sample=night-bbq&at=landed`) },
        { id: 'sweet', img: 'assets/magnets/sweet-tea.webp', name: '半糖时光', why: '上海 · 甜品和奶茶各 3 家', small: '徽记 = 石库门 + 蛋糕和奶茶', phone: live(`${D}?embed=1&flow=award&sample=sweet-tea&at=landed`) },
      ],
      tiers: [
        { label: '第 10 家', sub: '珐琅金边 · 颁发仪式', phone: live(`${D}?embed=1&flow=award&n=10&sample=morning-tea&auto=1`) },
        { label: '第 20 家', sub: '同一枚升级 · 双层鎏金', phone: live(`${D}?embed=1&flow=award&n=20&sample=morning-tea&at=landed`) },
        { label: '冰箱贴墙', sub: '拖动摆放 · 磁吸', phone: live(`${D}?embed=1&view=fridge&sample=morning-tea`) },
      ],
    },
    {
      tab: '个性化 · 生成能力', type: 'flow', phone: live(`${D}?embed=1&flow=award&n=10&sample=tea&at=landed`),
      headline: '里程碑很少发生，值得为你实时生成一枚',
      input: [['10 家店的打卡足迹', '菜系、城市、顺序'], ['打卡时写的手记', '可选，例如「雨后」'], ['DIY 选择', '可选：材质、形状']],
      understand: [['口味偏好统计', '同菜系 ≥3 家且占比 ≥40%'], ['城市地貌', '骑楼、山城石梯、渡口'], ['手记关键词', '「雨后」→ 水滴']],
      generate: [['文生图 + 文案', '徽记 = 最常吃的那道 + 城市地貌；名字和一句话', 'realtime'], ['2D → 金属浮雕', '深度估计，挤出成型', 'realtime'], ['金属、珐琅、绶带工艺', '门槛决定等级：10 家珐琅金边，20 家双层鎏金', 'library']],
      output: [['一枚只属于你的冰箱贴', '正面徽记，背面足迹'], ['冰箱贴墙', '收下后可以摆放']],
      extra: { type: 'anatomy', title: '等待正好是仪式', note: '实时生成需要几秒，用颁发仪式把等待变成期待',
        items: [
          { k: '0–1s', t: '地图暗下来', d: '同时把足迹发给生成服务', tier: 'rule' },
          { k: '1–3s', t: '十家店的光汇聚', d: '生成徽记主体、名字和一句话', tier: 'realtime' },
          { k: '3–4s', t: '冰箱贴成形落定', d: '徽记套进金属底座，挤出浮雕', tier: 'library' },
          { k: '兜底', t: '生成没回来', d: '先用素材库里同口味的徽记，生成好了再替换', tier: 'library' },
        ] },
    },
  ],
};

/* ───────────────────────── 05 四化总览 ───────────────────────── */
const FOUR_GRID = [
  [1, '互动壁纸', '01 · 盲盒入口', ['听懂一句话，按时间推荐', '分层视差，盲盒落在景里', '按你的口味创作场景和玩法', '剪、染、撒、卷，玩出盲盒']],
  [2, '捏一捏', '02 · 盲盒本体', ['开什么像什么', '真 3D 软体，有重心', '外观按今天这一杯重绘', '轻点、按住、上抛、连戳']],
  [3, '打卡纪念卡', '03 · 每一餐', ['看懂照片：美食 / 人 / 门店', '厚度、浮雕、箔光', '你的照片生成卡面主视觉', '倾斜、翻面、收下']],
  [4, '冰箱贴', '04 · 里程碑', ['算出口味偏好和城市', '地图上汇聚，冰箱上摆放', '你的足迹生成徽记和文案', '收下、拖动、翻面']],
];
const INPUTS = [
  ['一句话', '「今晚想撸串」', [1]],
  ['口味画像', '常点辣、爱吃甜', [1, 2]],
  ['当下', '时间、天气、今天开出的那一道', [1, 2, 3]],
  ['照片', '这一餐拍的：美食、人、门店', [3]],
  ['足迹', '第几家、哪些店、哪座城', [3, 4]],
  ['手记和 DIY', '「雨后」、材质、形状', [4]],
];
const CAPS = [
  ['分层文生图', '一个场景拆成可动、可点的层', 'library', [1]],
  ['图生图 · 风格重绘', '照片按卡面画风重画', 'realtime', [3]],
  ['局部重绘', '保留造型和表情，只换印花和配料', 'realtime', [2]],
  ['图像理解 + 主体分割', '认出照片内容，抠出那一道菜', 'realtime', [3]],
  ['人像插画化', '保留姿态，去掉身份', 'realtime', [3]],
  ['2D → 浮雕', '深度估计，挤出金属浮雕', 'realtime', [3, 4]],
  ['文案生成', '名字、一句话、标题用你的原话', 'realtime', [1, 4]],
];
const system = {
  id: 'system', theme: 'system', no: '05', group: '四化 · 图形生成能力', chromeInk: '#8a8172', navTitle: '四化总览与生成能力',
  glows: [{ right: '-120px', top: '-160px', width: '620px', height: '520px', background: '#f1c9a0' }, { left: '-200px', bottom: '-260px', width: '700px', height: '520px', background: '#d6cdf6' }],
  steps: [{ tab: '四化总览' }, { tab: '个性化：两个人' }, { tab: '输入 × 生成能力' }, { tab: '三档策略' }, { tab: '设计原则' }],
  render(ctx, h) {
    const { tier } = ctx;
    const tabs = h('div.tabs');
    const body = h('div.body');
    const dot = (on) => h('i.cdot', { class: on ? 'on' : null });
    const steps = [
      () => [h('div.fourgrid', null,
        h('div.fg-h', null, ''), ['智慧化', '空间化', '个性化', '互动化'].map(k => h('div.fg-h', { class: k === '个性化' ? 'hl' : null }, k)),
        FOUR_GRID.map(([i, name, sub, cells]) => [
          h('button.fg-name', { onclick: () => ctx.goPage(i) }, h('img', { src: ['', 'assets/cover/wall.webp', 'assets/cover/squish.webp', 'assets/cover/card.webp', 'assets/cover/magnet.webp'][i], alt: '' }), h('div', null, h('b', null, name), h('small', null, sub))),
          cells.map((c, k) => h('div.fg-c', { class: k === 2 ? 'hl' : null }, c))])),
        h('p.lead', { style: { marginTop: '16px', fontSize: '14px', color: 'var(--muted)' } }, '点左边的体验名，回到对应页。')],
      () => {
        const P = 'assets/persona/';
        const cellImg = (src, cap, shape) => h('figure.pc', { class: shape }, h('div.pc-img', null, h('img', { src, alt: cap, onerror: (e) => { e.target.parentNode.classList.add('missing'); e.target.remove(); } })), h('figcaption', null, cap));
        const row = (who, desc, tag, items) => [
          h('div.pr', null, h('span.pr-tag', null, tag), h('b', null, who), h('small', null, desc)),
          items.map(([src, cap, shape]) => cellImg(src, cap, shape))];
        return [h('div.persona', null,
          h('div.ph', null, ''), ['互动壁纸', '捏一捏', '打卡纪念卡', '冰箱贴'].map((t, i) => h('button.ph', { onclick: () => ctx.goPage(i + 1) }, t)),
          row('爱吃辣的人', '常点川湘、火锅、夜宵烧烤', '口味画像 · 辣', [
            ['assets/wall-style/spicy-th.webp', '红油锅：撒辣椒、扇火', 'tall'], [P + 'bag-chili.webp', '辣椒印花的野餐袋', 'sq'],
            [P + 'card-spicy.webp', '卡面是那锅红油', 'tall'], [P + 'magnet-spicy.webp', '夜宵烧烤冰箱贴', 'mag']]),
          row('爱吃甜的人', '常点奶茶、甜品、下午茶', '口味画像 · 甜', [
            ['assets/wall-style/sweet-th.webp', '棉花糖机：画圈卷', 'tall'], ['assets/skin/bottle-lychee.webp', '荔枝玫瑰奶茶瓶', 'sq'],
            [P + 'card-sweet.webp', '卡面是那块草莓蛋糕', 'tall'], [P + 'magnet-sweet.webp', '甜品奶茶冰箱贴', 'mag']])),
          h('p.lead', { style: { marginTop: '14px', fontSize: '14px', color: 'var(--muted)' } }, '同一个功能，两个人看到的画面和玩法都不一样。差别全部来自他们自己的口味、照片和足迹。以上均为 GPT 图像生成示意。')];
      },
      () => {
        const head = () => h('div.ix-head', null, h('span'), [1, 2, 3, 4].map(i => h('span', null, ['', '壁纸', '捏捏', '纪念卡', '冰箱贴'][i])));
        return [h('div.ix', null,
          h('div.ix-col', null, h('h4', null, '你提供的个性化输入'), head(),
            INPUTS.map(([t, d, on]) => h('div.ix-row', null, h('div', null, h('b', null, t), h('small', null, d)), [1, 2, 3, 4].map(i => dot(on.includes(i)))))),
          h('div.ix-col', null, h('h4', null, '依赖的图形生成能力'), head(),
            CAPS.map(([t, d, k, on]) => h('div.ix-row', null, h('div', null, h('b', null, t, ' ', tier(k)), h('small', null, d)), [1, 2, 3, 4].map(i => dot(on.includes(i)))))))];
      },
      () => {
        const pin = (x, y, t, page) => h('div.pin', { style: { left: x + '%', top: y + '%', cursor: 'pointer' }, onclick: () => ctx.goPage(page) }, h('i'), t);
        const quad = h('div.quad', null,
          h('div.zone', { style: { left: '2%', top: '3%', width: '44%', background: 'color-mix(in srgb, var(--accent2) 14%, transparent)' } }, h('b', null, '高频 · 生成少'), '素材库为主：质量稳、零等待'),
          h('div.zone', { style: { right: '2%', top: '3%', width: '46%', background: 'color-mix(in srgb, var(--accent) 10%, transparent)' } }, h('b', null, '高频 · 为你生成'), '先出结果，生成的部分随后「显影」'),
          h('div.zone', { style: { right: '2%', bottom: '4%', width: '46%', background: 'color-mix(in srgb, var(--accent) 18%, transparent)' } }, h('b', null, '低频 · 为你生成'), '值得实时生成，用仪式消化等待'),
          pin(20, 36, '捏一捏', 2), pin(40, 26, '互动壁纸', 1), pin(74, 40, '打卡纪念卡', 3), pin(80, 76, '冰箱贴', 4),
          h('span.ax.y', null, '↑ 触发频率'), h('span.ax.x', null, '为你一个人生成的程度 →'));
        const strat = (k, title, text, eg) => h('div.strategy', null, h('header', null, tier(k), h('b', null, title)), h('p', null, text), h('div.eg', null, eg));
        return [h('div.quad-wrap', null, quad, h('div.strategies', null,
          strat('rule', '规则拼装', '毫秒级、结果确定、可以解释。凡是能用规则说清的，不交给生成。', '门槛判定 · 选卡款 · 餐时印 · 口味选场景和玩法'),
          strat('library', '预生成素材库', '离线批量生成，人工把关后上架。质量上限高，用的时候零等待。', '壁纸分层插画 · 卡框和印章 · 金属珐琅工艺 · 角色模型'),
          strat('realtime', '实时生成', '只为你这一次生成。个性化最强，也最需要设计：要等待，可能失败。', '长尾口味的新场景 · 盲盒外观 · 卡面主视觉 · 冰箱贴徽记和文案')))];
      },
      () => {
        const tenet = (n, t, p, eg) => h('div.tenet', null, h('span.n', null, n), h('b', null, t), h('p', null, p), h('div.eg', null, eg));
        return [h('div.tenets', null,
          tenet('01', '等待即仪式', '实时生成要几秒，就把这几秒设计成值得看的过程，而不是一个转圈。', '冰箱贴：地图暗场、光汇聚、铸造落定，正好盖住生成时间。纪念卡：先出卡框，主视觉随后像照片一样显影。'),
          tenet('02', '生成有边界', '生成的是内容，守住的是品牌和手感。玩法从动词库里选，造型和交互由模板保证。', '有人的照片不画五官，转成背影插画。壁纸的玩法来自动词库，捏捏只换外观不换造型。'),
          tenet('03', '失败也好看', '每一处实时生成，背后都有一条规则兜底，用户永远不会看到空白。', '没拍照：餐时印 + 地图切片。生成没回来：先用素材库里同口味的徽记。没听懂口味：按时间推荐场景。'))];
      },
    ];
    ctx.page.steps.forEach((s, si) => {
      const tab = h('button.tab', { onclick: () => ctx.go(si) }, h('b', null, String(si + 1).padStart(2, '0')), s.tab);
      tabs.append(tab); ctx.tabs.push(tab);
      const el = h('div.step', null, steps[si]());
      body.append(el); ctx.stepEls.push(el);
    });
    ctx.el.append(h('div.sys', null,
      h('div.kicker', null, h('b', null, '05'), h('i'), '四化 · 图形生成能力'),
      h('h1.title', null, '智慧化、空间化、个性化、互动化'),
      h('div.idea', null, h('span.lab', null, '设计想法'), h('p', null, '四个体验共用一套能力。个性化是重点：你提供一句话、口味、照片、足迹，我们用图形生成能力把它变成只属于你的画面；什么时候用规则、素材库还是实时生成，按频率和等待成本来定。')),
      tabs, body));
  },
};

export const PAGES = [cover, wall, squish, card, magnet, system];
export { live, before, concept, TH };
