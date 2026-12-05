/**
 * Full Chinese localization for all curated landmarks, UNESCO World Heritage sites,
 * and International Airports — matching server/seed/quests.json 1-to-1 in task order
 * and answerIndex so players can toggle 中文 / EN seamlessly even mid-quest.
 */

export const PLACE_NAMES_ZH = {
  'seed:fort-canning': { nameZh: '福康宁公园', areaZh: '市政区', cityZh: '新加坡', countryZh: '新加坡' },
  'seed:merlion-park': { nameZh: '鱼尾狮公园', areaZh: '滨海湾', cityZh: '新加坡', countryZh: '新加坡' },
  'seed:chinatown': { nameZh: '牛车水（水车路）', areaZh: '欧南园', cityZh: '新加坡', countryZh: '新加坡' },
  'seed:botanic-gardens': { nameZh: '新加坡植物园', areaZh: '东陵', cityZh: '新加坡', countryZh: '新加坡' },
  'seed:kampong-glam': { nameZh: '甘榜格南', areaZh: '梧槽', cityZh: '新加坡', countryZh: '新加坡' },

  'seed:colosseum': { nameZh: '罗马斗兽场与古罗马广场', areaZh: '切利奥', cityZh: '罗马', countryZh: '意大利' },
  'seed:sensoji': { nameZh: '浅草寺（雷门）', areaZh: '浅草', cityZh: '东京', countryZh: '日本' },
  'seed:montmartre': { nameZh: '圣心大教堂与蒙马特高地', areaZh: '蒙马特', cityZh: '巴黎', countryZh: '法国' },
  'seed:central-park': { nameZh: '中央公园毕士达露台', areaZh: '曼哈顿', cityZh: '纽约', countryZh: '美国' },
  'seed:tower-bridge': { nameZh: '伦敦塔桥与泰晤士南岸', areaZh: '南华克', cityZh: '伦敦', countryZh: '英国' },
  'seed:giza': { nameZh: '狮身人面像与吉萨高原', areaZh: '哈拉姆', cityZh: '吉萨', countryZh: '埃及' },
  'seed:sydney-opera': { nameZh: '悉尼歌剧院与贝尼朗角', areaZh: '环形码头', cityZh: '悉尼', countryZh: '澳大利亚' },

  'seed:unesco-angkor': { nameZh: '吴哥窟', areaZh: '吴哥古迹公园', cityZh: '暹粒', countryZh: '柬埔寨' },
  'seed:unesco-kiyomizu': { nameZh: '清水寺（古都京都文化财）', areaZh: '东山区', cityZh: '京都', countryZh: '日本' },
  'seed:unesco-mutianyu': { nameZh: '慕田峪长城', areaZh: '怀柔区', cityZh: '北京', countryZh: '中国' },
  'seed:unesco-taj-mahal': { nameZh: '泰姬陵', areaZh: '泰姬甘吉', cityZh: '阿格拉', countryZh: '印度' },
  'seed:unesco-acropolis': { nameZh: '雅典卫城', areaZh: '普拉卡', cityZh: '雅典', countryZh: '希腊' },
  'seed:unesco-stonehenge': { nameZh: '巨石阵', areaZh: '索尔兹伯里平原', cityZh: '索尔兹伯里', countryZh: '英国' },
  'seed:unesco-statue-liberty': { nameZh: '自由女神像', areaZh: '自由岛', cityZh: '纽约', countryZh: '美国' },
  'seed:unesco-machu-picchu': { nameZh: '马丘比丘历史保护区', areaZh: '乌鲁班巴河谷', cityZh: '库斯科', countryZh: '秘鲁' },

  'seed:airport-sin': { nameZh: '新加坡樟宜国际机场', areaZh: '樟宜', cityZh: '新加坡', countryZh: '新加坡' },
  'seed:airport-hnd': { nameZh: '东京羽田国际机场', areaZh: '大田区', cityZh: '东京', countryZh: '日本' },
  'seed:airport-nrt': { nameZh: '东京成田国际机场', areaZh: '成田市', cityZh: '东京', countryZh: '日本' },
  'seed:airport-pek': { nameZh: '北京首都国际机场', areaZh: '顺义区', cityZh: '北京', countryZh: '中国' },
  'seed:airport-pkx': { nameZh: '北京大兴国际机场', areaZh: '大兴区', cityZh: '北京', countryZh: '中国' },
  'seed:airport-pvg': { nameZh: '上海浦东国际机场', areaZh: '浦东新区', cityZh: '上海', countryZh: '中国' },
  'seed:airport-hkg': { nameZh: '香港国际机场', areaZh: '赤鱲角', cityZh: '香港', countryZh: '中国' },
  'seed:airport-icn': { nameZh: '首尔仁川国际机场', areaZh: '永宗岛', cityZh: '首尔', countryZh: '韩国' },
  'seed:airport-dxb': { nameZh: '迪拜国际机场', areaZh: '加尔胡德', cityZh: '迪拜', countryZh: '阿联酋' },
  'seed:airport-lhr': { nameZh: '伦敦希思罗国际机场', areaZh: '希灵登', cityZh: '伦敦', countryZh: '英国' },
  'seed:airport-lgw': { nameZh: '伦敦盖特威克国际机场', areaZh: '克劳利', cityZh: '伦敦', countryZh: '英国' },
  'seed:airport-cdg': { nameZh: '巴黎戴高乐国际机场', areaZh: '鲁瓦西', cityZh: '巴黎', countryZh: '法国' },
  'seed:airport-jfk': { nameZh: '纽约肯尼迪国际机场', areaZh: '皇后区', cityZh: '纽约', countryZh: '美国' },
  'seed:airport-syd': { nameZh: '悉尼金斯福德·史密斯国际机场', areaZh: '马斯科特', cityZh: '悉尼', countryZh: '澳大利亚' },

  'seed:reflections-bukit-chandu': { nameZh: '鸦片山岗战役纪念馆', areaZh: '巴西班让', cityZh: '新加坡', countryZh: '新加坡' },
  'seed:labrador': { nameZh: '拉柏多自然保护区', areaZh: '巴西班让', cityZh: '新加坡', countryZh: '新加坡' },
  'seed:gillman-barracks': { nameZh: '吉尔曼军营艺术区', areaZh: '亚历山大', cityZh: '新加坡', countryZh: '新加坡' },
  'seed:haw-par-villa': { nameZh: '虎豹别墅', areaZh: '巴西班让', cityZh: '新加坡', countryZh: '新加坡' },
  'seed:mount-faber': { nameZh: '花柏山公园', areaZh: '直落布兰雅', cityZh: '新加坡', countryZh: '新加坡' },
  'seed:kent-ridge': { nameZh: '肯特岗公园', areaZh: '巴西班让', cityZh: '新加坡', countryZh: '新加坡' },
};

export const QUESTS_ZH = {
  'seed:fort-canning': {
    story:
      '1942年2月15日，在这座山丘地下九米深处的一间无窗暗室里，白思华中将作出了向日军投降的决定。那座地下指挥堡至今仍在——而在英国人筑堡设防之前的数百年间，马来人一直称这里为“Bukit Larangan”（禁山）。\n\n十四世纪古新加坡拉王国的君王曾在此居住与安葬，山坡旁的圣墓（Keramat）至今仍有人前来瞻仰。1822年莱佛士在山顶建起自己的宅邸，并在旁开辟肉豆蔻与丁香试验园；1861年英军以查尔斯·坎宁子爵之名将此山改称福康宁，并建成要塞。\n\n沿着旧基督教墓园的哥特式双拱门往上走，留心观察拱门旁的砖墙：昔日的墓碑被起出后直接砌进了墙体，逝者的铭文如今就嵌在你身旁的砖石之中。',
    quest: {
      title: '六百年的禁山层叠',
      intro: '你正站在新加坡唯一一座曾对平民封禁六百年的山丘上。这里的每一层建筑都叠在更古老的遗迹之上——低头细看，秘密仍在原地。',
      difficulty: 'standard',
      minutes: 35,
      tasks: [
        { title: '登上禁山高地', description: '抵达福康宁公园高地范围并完成定位打卡。', type: 'gps', criteria: '玩家处于福康宁公园到达半径内。', required: true },
        { title: '阅读田野考据', description: '阅读或收听1942年2月这座山丘地下发生的历史，再出发寻访。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '寻找嵌满墓碑的砖墙', description: '在旧墓园哥特式拱门旁，拍摄将古老墓碑砌入砖石中的围墙。', type: 'photo', criteria: '照片摄于户外公园环境，清晰展示嵌有矩形石碑或墓志铭石板的砖石围墙。', required: true },
        { title: '这座山丘的英文名源自何人？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '福康宁（Fort Canning）是以哪位历史人物命名的？', options: ['查尔斯·坎宁子爵 (Viscount Charles Canning)', '斯坦福·莱佛士 (Stamford Raffles)', '依斯干达沙苏丹 (Sultan Iskandar Shah)', '阿瑟·白思华中将 (Arthur Percival)'], answerIndex: 0, required: false },
        { title: '寻访昔日香料园', description: '找到香料园（Spice Garden），观察并留意一种当年殖民地经济作物试验种植的香料植物。', type: 'observe', criteria: '玩家已找到香料园并观察其中植物。', required: false },
      ],
    },
  },
  'seed:merlion-park': {
    story:
      '海湾边这尊狮首鱼身像最初只存在于纸面上：1964年弗雷泽·布伦纳为旅游局设计了这枚徽标，雕塑家林浪新随后用8.6米高的混凝土将它变为现实，并于1972年9月在新加坡河口揭幕。\n\n它的上下半身讲述着两段截然不同的记忆：狮首源自传说中登陆此地、误认瑞兽为狮而将海岛命名为“新加坡拉”（狮城）的巨港王子桑尼拉乌他玛；鱼尾则纪念更古老的名字“淡马锡”（海城）与昔日渔村。2002年，由于新建的滨海艺术中心大桥正好挡在它面前，整尊雕像被整体吊起迁移了约120米。\n\n走近细看混凝土接缝，再看看大鱼尾狮身后那尊两米高的小鱼尾狮——父女俩皆为手工浇筑，鱼鳞肌理其实是由一片片瓷盘拼嵌而成。',
    quest: {
      title: '从未存在过的海湾瑞兽',
      intro: '几乎所有游客都只拍鱼尾狮的正面，但正面恰恰藏起了它的秘密。绕到它身后，去寻找手工瓷片鱼鳞与那尊小鱼尾狮。',
      difficulty: 'easy',
      minutes: 20,
      tasks: [
        { title: '抵达滨海湾水岸', description: '前往滨海湾畔的鱼尾狮公园并完成定位打卡。', type: 'gps', criteria: '玩家处于鱼尾狮公园到达半径内。', required: true },
        { title: '阅读田野考据', description: '了解这尊瑞兽由谁设计，以及为何朝向大海。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄身后的小鱼尾狮', description: '找到大鱼尾狮身后那尊较小的鱼尾狮宝宝并拍下它。', type: 'photo', criteria: '照片摄于户外滨水步道旁，清晰展示体型明显较小的小鱼尾狮雕像。', required: true },
        { title: '2002年鱼尾狮为何搬迁？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '2002年鱼尾狮雕像为何向海湾方向平移了约120米？', options: ['新建的滨海大桥挡在了它正前方', '原址填海改建住宅区', '河岸地基发生沉降', '原雕像曾遭雷击受损'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:chinatown': {
    story:
      '直落亚逸街（Telok Ayer）在马来语中意为“水湾”——因为它曾经就是真正的海岸线。早年漂洋过海的华人移民在此登岸，因此在1839年面向大海建起天福宫，叩谢妈祖庇佑平安渡海。\n\n此后的填海造陆将大海推向远方，只留下古庙面朝一排排骑楼店屋。这片街区的另一个名字“Kreta Ayer”（水车路），源自昔日运送淡水的牛车。短短几百米内，1827年的马里安曼兴都庙、詹美回教堂与华人庙宇并肩立在同一条桥南路上，见证各族移民聚居在同一片街格。\n\n站在天福宫门前石阶向正前方望去——你所凝视的方向，正是早已消失的旧日海岸。',
    quest: {
      title: '大海曾经拍岸的街道',
      intro: '你脚下的街道曾经就是浪花拍岸的沙滩，庙宇大门依旧朝着百年前帆船驶来的方向。顺着消失的海岸线走进街巷吧。',
      difficulty: 'standard',
      minutes: 30,
      tasks: [
        { title: '抵达昔日海岸街区', description: '进入牛车水水车路街区并完成定位打卡。', type: 'gps', criteria: '玩家处于牛车水到达半径内。', required: true },
        { title: '阅读田野考据', description: '了解为何昔日面海而建的古庙如今正对着骑楼街景。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '一条街上的多元信仰', description: '在公共人行道上拍摄桥南路任一庙宇或清真寺的外立面（请勿入内打扰或近拍礼拜者）。', type: 'photo', criteria: '从街道公共位置拍摄庙宇或清真寺建筑外观，不含任何可识别人物特写。', required: true },
        { title: 'Kreta Ayer 的原意是什么？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '牛车水的马来名称“Kreta Ayer”指的是什么？', options: ['昔日运送饮用水的牛车（水车）', '殖民政府开凿的运河', '帆船停靠的海湾', '市集地下的古井'], answerIndex: 0, required: false },
        { title: '采集市井声景', description: '站在牛车水街巷中，录制20秒周边的市井环境声。', type: 'soundscape', criteria: '录音包含户外街道或市集真实环境音，如人声、推车、档口声响等。', required: false },
      ],
    },
  },
  'seed:botanic-gardens': {
    story:
      '当年本地人称亨利·尼古拉斯·里德利为“疯子里德利”——他总在口袋里揣满橡胶种子，逢人便劝种植园主试种。1888年他出任植物园园长后发明了“鱼骨形割胶法”，让橡胶树得以反复采割乳胶而不致枯死。\n\n这一刀改写了整个马来半岛的经济命运。植物园本身比里德利来得更早：1859年农业园艺协会在此辟园，劳伦斯·尼文勾勒出的草坪、湖泊与山脊至今仍是园林骨架；2015年，新加坡植物园正式列入联合国教科文组织世界遗产名录。\n\n去里德利厅附近寻找老橡胶树吧，树皮上斜向交错的割痕，正是支撑这座城市半个世纪繁荣的印记。',
    quest: {
      title: '疯子里德利的那一刀',
      intro: '一位固执的植物学家与树干上的一道斜切口，改变了整片东南亚的经济版图。走进世界遗产园林，去寻找树皮上的历史刻痕。',
      difficulty: 'standard',
      minutes: 40,
      tasks: [
        { title: '步入植物园', description: '进入新加坡植物园范围并完成定位打卡。', type: 'gps', criteria: '玩家处于新加坡植物园到达半径内。', required: true },
        { title: '阅读田野考据', description: '了解里德利口袋里装着什么种子，以及鱼骨割胶法的奥秘。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄树干割痕或古树肌理', description: '寻找橡胶树或园内标志古树，拍下树皮上的斜向纹理或特征细节。', type: 'photo', criteria: '户外拍摄树干近景，清晰展示树皮斜向割痕或独特纹理。', required: true },
        { title: '鱼骨形割胶法解决了什么难题？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '里德利发明的鱼骨形割胶法实现了什么突破？', options: ['反复割取乳胶而不伤及树木性命', '用枝条扦插快速繁殖橡胶树', '让乳胶长途海运不凝固', '使单株种子产量翻倍'], answerIndex: 0, required: false },
        { title: '聆听热带林间虫鸟鸣', description: '离开喧闹主路，录制20秒植物园里的鸟鸣与虫声。', type: 'soundscape', criteria: '录音包含户外自然鸟鸣、虫鸣或风吹树叶声。', required: false },
      ],
    },
  },
  'seed:kampong-glam': {
    story:
      '仔细看苏丹回教堂金色穹顶底座下方那圈深色饰带——它其实是由成百上千只玻璃瓶底拼成的。1920年代重建回教堂时，贫困家庭买不起大理石，便捐出家中的玻璃瓶；建筑师将瓶底镶嵌进穹顶基座，让每一户普通人家的心意都真正融进了建筑里。\n\n这里最早的回教堂建于1824年，由胡先沙苏丹与聚居周边的马来、武吉士及阿拉伯社群兴建；如今的建筑由丹尼斯·桑特里设计，1928年落成。不远处1840年代的苏丹王宫如今已成为马来传统文化馆，而“甘榜格南”之名正源于昔日生长于此的格南树。\n\n站在回教堂外的公共步行街仰望穹顶与鼓座交界处，阳光下那圈玻璃瓶底的折光与周围瓷砖截然不同。',
    quest: {
      title: '玻璃瓶底托起的金色穹顶',
      intro: '所有人都在拍耀眼的金顶，而你要找的是金顶正下方那圈不起眼的深色环带——那是百年前普通街坊亲手嵌进建筑的印记。',
      difficulty: 'standard',
      minutes: 30,
      tasks: [
        { title: '抵达甘榜格南', description: '前往苏丹回教堂周边步行街并完成定位打卡。', type: 'gps', criteria: '玩家处于甘榜格南到达半径内。', required: true },
        { title: '阅读田野考据', description: '先了解金色穹顶底座那圈深色环带究竟由什么制成。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '仰拍穹顶基座玻璃环带', description: '在寺外公共街道上，仰拍金色穹顶底部镶嵌深色玻璃瓶底的基座细节。', type: 'photo', criteria: '摄于建筑外部公共区域，展示金色穹顶及其底座深色环带，不含礼拜者近景。', required: true },
        { title: '穹顶底座镶嵌着什么特殊材料？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '当年无力捐赠大理石的贫困居民捐出了什么镶嵌在穹顶底部？', options: ['玻璃瓶底', '手绘彩瓷砖', '海峡殖民地铜币', '造船厂柚木边角料'], answerIndex: 0, required: false },
        { title: '寻访百年老字号手艺', description: '走过一条支巷，留意一家早在游客涌入前便扎根于此的传统店铺（如香水坊、织物店或地毯铺）。', type: 'observe', criteria: '玩家已走访支巷并观察当地传统行业店面。', required: false },
      ],
    },
  },
  'seed:colosseum': {
    story:
      '贴近观察斗兽场外墙的石灰华石柱，你会看见成百上千个深陷的矩形孔洞。数百年来罗马人一直以为那是蛮族入侵破坏的痕迹，直到史学家查明真相：中世纪采石者撬走了原本用来无砂浆锁紧石块的整整三百吨铁锔钉。\n\n公元70年前后，韦斯芗皇帝抽干暴君尼禄私人“金宫”的人工湖，将帝王私苑归还罗马市民，兴建弗拉维圆形剧场；公元80年由提图斯主持落成，可按阶层容纳约五万名观众。此后它曾先后化作民居、作坊、贵族堡垒与文艺复兴宫殿的采石场。\n\n沿着北侧高耸四层的外墙公共广场漫步，抬头寻找底层拱门上方的罗马数字——那是十九个世纪前保留至今的原始检票口编号。',
    quest: {
      title: '消失的三百吨古罗马铁锔',
      intro: '眼前的石墙布满孔洞，却与角斗士毫无关系。绕着斗兽场外围公共广场走一圈，像读账本一样读懂石块上的凿痕与门牌。',
      difficulty: 'standard',
      minutes: 35,
      tasks: [
        { title: '抵达斗兽场广场', description: '到达罗马斗兽场外围公共广场并完成定位打卡。', type: 'gps', criteria: '玩家处于罗马斗兽场到达半径内。', required: true },
        { title: '阅读田野考据', description: '了解为何石灰华石壁上布满矩形凹槽。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄石壁铁锔孔或罗马数字门号', description: '在室外公共广场拍摄外墙拱门上的古罗马数字编号，或石柱上撬走铁锔留下的孔洞。', type: 'photo', criteria: '户外拍摄斗兽场石灰华拱廊或石柱，可见石墙凹孔或拱门上方罗马数字。', required: true },
        { title: '公元70年前这里原本是什么？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '韦斯芗兴建斗兽场之前，这片谷地原本是什么场所？', options: ['尼禄“金宫”的人工湖', '恺撒的骑兵营房', '木构弗拉米尼乌斯竞技场', '台伯河盐仓'], answerIndex: 0, required: false },
        { title: '细数三层古典柱式', description: '由下往上仰望保存完好的北侧外墙，观察每一层半露柱柱式的变化（多立克/塔司干、爱奥尼、科林斯）。', type: 'observe', criteria: '玩家已现场观察外立面层叠柱式。', required: false },
      ],
    },
  },
  'seed:sensoji': {
    story:
      '据寺志记载，推古天皇三十六年（628年）3月18日，桧前滨成与竹成两兄弟在隅田川撒网捕鱼时捞起一尊小巧的观音金像——无论怎样放回河里，金像总又回到网中。里长土师中知遂将自宅改建为寺供奉，成就了东京最古老的寺院浅草寺。\n\n江户时代德川家康定浅草寺为幕府祈愿所，香火带动浅草繁华市井。1945年3月10日东京大空袭将古建筑群化为灰烬，如今所见的大殿与五重塔多为1950年代由全日本捐资以钢筋混凝土重建——唯独东侧建于1618年的“二天门”奇迹般幸存。\n\n站在雷门或宝藏门的大红灯笼正下方抬头往上看：灯笼木质底座上精雕着一尊呼雨镇火的蟠龙。',
    quest: {
      title: '雷门大灯笼底下的镇火龙雕',
      intro: '每天数以万计的游人从大红灯笼下匆匆穿过直奔本堂。停在灯笼正下方抬头往上看，去发现极少有人留意的镇火木雕。',
      difficulty: 'easy',
      minutes: 30,
      tasks: [
        { title: '抵达浅草寺境内', description: '到达东京浅草寺公共区域并完成定位打卡。', type: 'gps', criteria: '玩家处于浅草寺到达半径内。', required: true },
        { title: '阅读田野考据', description: '了解渔夫兄弟建寺的渊源，以及哪座古门熬过了1945年战火。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '仰拍大红灯笼底座龙雕', description: '在公共步道向上仰拍雷门或宝藏门巨型红灯笼底部的木雕蟠龙纹饰。', type: 'photo', criteria: '仰角拍摄日式巨型红纸灯笼底部，清晰展示底座木雕细节。', required: true },
        { title: '哪座古建筑在1945年空袭中幸存？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '1945年3月空袭中，浅草寺哪座历史建筑得以幸存？', options: ['建于1618年的东门“二天门”', '五重塔', '初代雷门', '德川家康钟楼'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:montmartre': {
    story:
      '为什么巴黎市区的大多数石灰岩建筑都被岁月染成烟灰色，唯独蒙马特山顶的圣心大教堂白得耀眼？建筑师特意选用了塞纳-马恩省出产的朗东堡石灰华：每逢雨水冲刷，这种石材都会析出方解石微晶，越淋雨反而越洁白。\n\n在1860年并入巴黎之前，蒙马特高地位于城市税墙之外，免税的廉价葡萄酒吸引了风车磨坊、酒馆、采石工与贫穷画家。你脚下纵横交错的石膏矿洞让英语诞生了“巴黎灰泥（Plaster of Paris）”一词；1871年3月山顶的大炮更点燃了巴黎公社起义。\n\n漫步教堂前方的公共观景露台，对比门廊如粉笔般洁白的朗东堡石材与下方台阶深沉的巴黎普通石灰岩。',
    quest: {
      title: '越淋雨越洁白的山顶石头',
      intro: '你正站在空心的地下石膏矿洞与昔日免税边界之上。仰望眼前的白色穹顶，看看它为何从不被巴黎烟尘染灰。',
      difficulty: 'standard',
      minutes: 30,
      tasks: [
        { title: '登上蒙马特高地', description: '抵达圣心大教堂前公共广场并完成定位打卡。', type: 'gps', criteria: '玩家处于蒙马特高地到达半径内。', required: true },
        { title: '阅读田野考据', description: '了解山丘地下开采的矿物，以及大教堂越淋雨越洁白的原因。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄洁白的石灰华外立面', description: '在教堂外公共广场拍摄圣心大教堂洁白石拱、穹顶或石雕细部。', type: 'photo', criteria: '户外公共区域拍摄圣心大教堂白色石拱、圆顶或雕刻细节。', required: true },
        { title: '蒙马特地下开采的哪种矿物闻名世界？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '蒙马特山下的矿洞盛产哪种享誉世界的建筑材料原料？', options: ['制造“巴黎石膏”的石膏矿', '卡拉拉大理石', '孟莎屋顶蓝板岩', '火山灰水泥'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:central-park': {
    story:
      '纽约中央公园里几乎没有一样东西是纯天然的——无论是湖泊、草甸，甚至连土壤都是1858年奥姆斯特德与沃克斯赢得“绿茵方案”竞赛后，用数万车马车从新泽西运来的；唯有刺破草皮的深色曼哈顿片岩基岩比城市更古老。\n\n建于1860年代的毕士达露台是公园的社交心脏。走进马路下方的下层拱廊抬头看：天花板上竟然倒挂着近一万六千块英国斯托克城明顿公司烧制的彩釉地砖——这是全世界唯一一座用地砖铺在头顶的拱廊！前方的1873年“水之天使”喷泉则纪念克罗顿引水渠首次为纽约送来洁净水源。\n\n步入公共地下拱廊正中抬头仰望，寻找固定那些明顿彩砖板的黄铜吊杆。',
    quest: {
      title: '倒挂在天花板上的英国地砖',
      intro: '四周的湖泊与草坪全是由火药与独轮车造出的人工风景。走下72街气派的砂岩阶梯，在隧道里抬头寻找本该铺在脚下的东西。',
      difficulty: 'easy',
      minutes: 30,
      tasks: [
        { title: '抵达毕士达露台', description: '到达中央公园毕士达露台并完成定位打卡。', type: 'gps', criteria: '玩家处于毕士达露台到达半径内。', required: true },
        { title: '阅读田野考据', description: '了解喷泉雕塑的寓意，以及地砖为何被挂上天花板。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄彩砖天花板或砂岩浮雕', description: '拍摄下层公共拱廊内的几何花砖天花板，或楼梯两侧精美的砂岩雕刻扶手。', type: 'photo', criteria: '照片清晰展示毕士达露台拱廊几何彩砖穹顶或砂岩雕花栏杆细节。', required: true },
        { title: '“水之天使”喷泉纪念哪项城市工程？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '艾玛·斯特宾斯1873年的喷泉雕塑是为了庆祝什么建成通水？', options: ['为纽约输送洁净水源的克罗顿引水渠', '伊利运河', '布鲁克林大桥', '曼哈顿首班蒸汽渡轮'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:tower-bridge': {
    story:
      '许多初访者误把这座桥叫作“伦敦桥”，还以为两座哥特式石塔是中世纪古迹。事实上伦敦塔桥1894年才落成，外层的花岗岩与波特兰石只是一件为配合隔壁伦敦塔风貌而披上的“装饰风衣”，真正承重的是里面超过一万一千吨的维多利亚钢铁骨架。\n\n设计师霍勒斯·琼斯与约翰·沃尔夫·巴里打造了双叶立转开启桥，两片各重千吨的配重桥叶只需六十秒便可高高扬起让高桅帆船驶入伦敦池。直到1976年以前，驱动桥叶升降的动力一直来自南桥墩下烧煤的蒸汽液压蓄能机。\n\n走上泰晤士河南岸滨河步道或人行桥面，寻找铆接钢桁架与蓝白悬索嵌入花岗岩塔身的连接处。',
    quest: {
      title: '披着古堡石衣的钢铁骨架',
      intro: '眼前的“中世纪古堡桥塔”其实不到一百三十五岁，外墙石块更不承担半分拉力。去找出真正扛起整座大桥的维多利亚钢铁结构。',
      difficulty: 'easy',
      minutes: 25,
      tasks: [
        { title: '抵达泰晤士河伦敦池畔', description: '到达伦敦塔桥旁河岸或桥面公共区并完成定位打卡。', type: 'gps', criteria: '玩家处于伦敦塔桥到达半径内。', required: true },
        { title: '阅读田野考据', description: '了解哥特式石塔内部藏着什么，以及1976年前大桥靠什么动力开启。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄钢铁与石塔交接处', description: '从公共步道拍摄蓝白涂装的钢铁悬索或桁架与哥特式石塔相接的细部。', type: 'photo', criteria: '户外拍摄伦敦塔桥蓝白钢结构悬索/梁架与石塔结合处。', required: true },
        { title: '1976年以前塔桥靠什么动力抬升桥面？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '伦敦塔桥最初采用什么动力装置驱动桥叶开合？', options: ['燃煤蒸汽驱动的液压蓄能器', '桥墩下的潮汐水车', '装满泰晤士河砾石的配重箱', '手摇铸铁绞盘'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:giza': {
    story:
      '大狮身人面像并非像身后的金字塔那样由石块向上垒筑而成——公元前2500年左右古王国工匠开采哈夫拉金字塔石料后，直接向下在裸露的穆卡塔姆天然石灰岩母岩上“减法凿刻”出了整尊巨像。正因坐落在采石坑洼中，沙漠风沙一次次将它掩埋至脖颈。\n\n在它两只前爪之间立着图特摩斯四世的花岗岩“记梦碑”：公元前1400年年轻王子在只露出沙面的狮首阴影下入睡，清走黄沙后如愿继承王位。仔细端详巨爪与侧腹，你能读出跨越四千年的修补痕迹。\n\n站在公共观景露台上，对比狮身躯干天然的风化水平岩层与前爪上整齐砌补的小块修缮石砖。',
    quest: {
      title: '向母岩深处凿出的沙漠守护者',
      intro: '身后的金字塔是一块块向上堆砌的，而眼前的守护者是从采石场整块基岩向下雕出来的。去寻找横贯狮身胸前的天然地质岩层。',
      difficulty: 'expedition',
      minutes: 40,
      tasks: [
        { title: '抵达吉萨高原观景区', description: '到达狮身人面像公共观景区域并完成定位打卡。', type: 'gps', criteria: '玩家处于狮身人面像到达半径内。', required: true },
        { title: '阅读田野考据', description: '了解狮身人面像为何在漫长历史中常被黄沙埋到下巴。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄天然岩层与前爪修补石砖', description: '从公共观景台拍摄狮身人面像躯干的水平风化岩层或前爪砌筑的修补石块。', type: 'photo', criteria: '户外实拍吉萨狮身人面像，可见天然水平石灰岩层或前爪石砖细节。', required: true },
        { title: '前爪之间的记梦碑由哪位法老竖立？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '哪位古埃及法老在清理掩埋狮身的流沙后立下了前爪间的记梦碑？', options: ['图特摩斯四世 (Thutmose IV)', '拉美西斯二世 (Ramesses II)', '图坦卡蒙 (Tutankhamun)', '托勒密一世 (Ptolemy I)'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:sydney-opera': {
    story:
      '1957年丹麦建筑师约恩·乌松凭几张洒脱的炭笔草图赢下设计竞赛后，整整四年里工程师都算不出该如何建造那些鼓风白帆屋顶。直到1961年乌松突然灵光乍现：所有曲率各异的帆壳，都可以从同一个半径75.2米的假想球面上切出三角形肋拱预制拼装！\n\n在混凝土基座筑起之前，原住民盖迪格尔人称这片海岬为“Tubowgule”（知识之水交汇处）。走近细看屋顶：它根本不是刷成白色的，而是铺满了超过一百万片瑞典定制瓷砖，由亮光白与哑光奶油色交错拼成V字纹，既温润发光又不会晃花海湾水手的眼睛。\n\n走上贝尼朗角公共前广场大台阶，近距离观察帆壳表面交错双色瑞典瓷砖的人字纹细节。',
    quest: {
      title: '切自同一个球面的百万白瓷帆',
      intro: '隔海远望它像一排纯白帆布；走上贝尼朗角贴近仰望，你会看见解开世纪工程难题的球面几何与瑞典双色瓷砖。',
      difficulty: 'standard',
      minutes: 30,
      tasks: [
        { title: '踏上贝尼朗角海岬', description: '抵达悉尼歌剧院公共前广场并完成定位打卡。', type: 'gps', criteria: '玩家处于悉尼歌剧院到达半径内。', required: true },
        { title: '阅读田野考据', description: '了解1961年的球面几何突破，以及帆顶为何并非纯白油漆。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '近拍瑞典瓷砖人字纹帆壳', description: '从公共基座步道近拍歌剧院弧形帆壳表面拼贴的陶瓷砖人字纹理。', type: 'photo', criteria: '户外拍摄悉尼歌剧院曲面帆顶，可见几何排列的瓷砖肌理。', required: true },
        { title: '1961年乌松用什么几何灵感解决了建造难题？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '哪一种几何构想让歌剧院所有屋顶帆壳得以共用预制肋拱模具？', options: ['从同一个假想球面上切出各个扇面', '倒置悬链线拱', '双曲抛物面马鞍壳', '椭球船体肋骨'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:unesco-angkor': {
    story:
      '柬埔寨几乎所有印度教神庙都朝向东方的初升朝阳，唯独吴哥窟面向西方日落与毗湿奴之方——190米宽的护城河与五座莲花蓓蕾石塔在地面拼出了印度教宇宙的模型。\n\n十二世纪初苏利耶跋摩二世动用从四十公里外荔枝山顺水漂运而来的砂岩兴建此城；工匠用水与细沙反复研磨石块表面，整座神庙不施一滴灰浆便严丝合缝。即便后来王都南迁，吴哥窟也从未真正荒废，十六世纪起佛教僧侣一直在此守护香火。\n\n走上西侧公共跨河参道，近看外侧那伽七头蛇石栏严丝合缝的无灰浆砂岩拼缝。',
    quest: {
      title: '朝向日落的砂岩宇宙',
      intro: '周遭万庙皆迎朝阳，唯有这座五百万吨砂岩筑成的宇宙独自面向日落。踏上西参道，去看看不靠一滴灰浆咬合千年的石头。',
      difficulty: 'expedition',
      minutes: 45,
      tasks: [
        { title: '踏上西护城河参道', description: '抵达吴哥窟西侧护城河参道并完成定位打卡。', type: 'gps', criteria: '玩家处于吴哥窟到达半径内。', required: true },
        { title: '阅读田野考据', description: '了解吴哥窟为何面朝西方，以及巨量砂岩采自何处。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄莲花五塔或无灰浆石雕栏杆', description: '拍摄护城河映衬的五座莲花石塔，或西参道两侧干砌拼接的砂岩那伽栏杆。', type: 'photo', criteria: '户外实拍吴哥窟石塔、护城河参道或砂岩雕刻栏杆。', required: true },
        { title: '吴哥窟的砂岩采自四十公里外的哪里？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '建造吴哥窟的砂岩石块是从四十公里外哪座采石源顺水运来的？', options: ['荔枝山 (Mount Kulen)', '洞里萨湖河床', '湄公河三角洲崖壁', '豆蔻山脉花岗岩矿'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:unesco-kiyomizu': {
    story:
      '日语古谚“从清水舞台跳下去”形容破釜沉舟的决心。站在悬挑于音羽山溪谷上方十三米高的本堂大舞台下仰望，你会发现整整139根巨大的榉木立柱纵横咬合，竟然没有使用哪怕一颗铁钉。\n\n寺院始建于778年音羽瀑布清泉旁，现存本堂由德川家光于1633年重建，采用传统“悬造（Kakezukuri）”木构技艺——纯靠木楔榫卯精密锁合，在京都地震来袭时借柔韧形变卸去冲击。\n\n在公共参拜步道或奥之院观景走廊回望，仔细观察支撑悬空舞台的榉木纵横梁架。',
    quest: {
      title: '百根巨柱不施一钉的悬空舞台',
      intro: '枫叶深谷之上悬挑着一座1633年建成的木造大舞台，通体未用一颗铁钉。顺着山腰走廊去读懂古代木匠的悬造智慧。',
      difficulty: 'standard',
      minutes: 35,
      tasks: [
        { title: '登上东山音羽山腰', description: '抵达京都清水寺门前或境内并完成定位打卡。', type: 'gps', criteria: '玩家处于清水寺到达半径内。', required: true },
        { title: '阅读田野考据', description: '了解1633年悬空舞台选用的木材与无钉榫卯结构。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄悬造木柱架或朱红仁王门', description: '拍摄清水舞台下方纵横交错的木构立柱，或入口处鲜亮的朱红色仁王门。', type: 'photo', criteria: '户外拍摄清水寺木构悬造立柱或朱红山门建筑。', required: true },
        { title: '支撑清水舞台的139根巨柱用的是什么木材？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '清水寺悬空舞台底部的巨型立柱由哪种树材制成？', options: ['榉木 (Keyaki)', '孟宗竹', '赤松', '银杏木'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:unesco-mutianyu': {
    story:
      '仔细观察慕田峪长城的城墙垛口，你会发现一处罕见构造：不仅朝北的外侧有射孔垛口，连朝南的内侧也同样筑有垛口——一旦敌骑绕过关口潜入后方，明军守卒在城墙上两面皆可迎敌。\n\n此段始筑于北齐，明隆庆三年（1569年）由名将戚继光督造包砖加固，在短短两公里险峻山脊上密集排布了二十二座敌楼，拱卫京师东北门户与皇陵。\n\n沿着公共城墙步道前行，近看紧贴刀背山脊的花岗岩条石基座与明代青砖双面垛口。',
    quest: {
      title: '南北双面迎敌的山脊青砖',
      intro: '绝大多数城墙只防备一侧来敌；而在1569年的怀柔刀背山脊上，戚继光筑起了南北双面皆设垛口的奇特防线。',
      difficulty: 'expedition',
      minutes: 45,
      tasks: [
        { title: '抵达慕田峪长城', description: '到达怀柔慕田峪长城景区并完成定位打卡。', type: 'gps', criteria: '玩家处于慕田峪长城到达半径内。', required: true },
        { title: '阅读田野考据', description: '了解慕田峪城墙为何在南北两侧同时修筑垛口。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄双面垛口与山脊敌楼', description: '拍摄沿山脊蜿蜒的明砖双面垛口或戚继光督建的敌楼。', type: 'photo', criteria: '户外拍摄群山脊线上的长城砖石垛口与敌楼。', required: true },
        { title: '1569年主持重修包砖慕田峪的明代将领是谁？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '明隆庆三年（1569年）督造加固慕田峪长城的将领是哪一位？', options: ['戚继光', '郑和', '岳飞', '张居正'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:unesco-taj-mahal': {
    story:
      '留心观察环绕泰姬陵大理石台基四角的那四座纤细宣礼塔：每一座塔在建造时都刻意朝外侧微倾，一旦遭遇强震倒塌，塔身只会倒向四周花园，绝不会砸伤中央陵寝。\n\n1631年莫卧儿皇帝沙贾汗为纪念爱妃姬蔓·芭奴，由首席建筑师乌斯塔德·艾哈迈德·拉合里主持营建；洁白的马克拉纳大理石运自拉贾斯坦邦，表面以青金石、翡翠、红玉髓与绿松石手工嵌出繁复花卉。\n\n站在四分花园公共步道仰望正门高拱：门框越往高处的《古兰经》铭文字号被刻得越大，使得地面仰视时字字大小匀称如一。',
    quest: {
      title: '刻意朝外微倾的四座白玉塔',
      intro: '眼前的一切看似笔直绝对对称，但十七世纪莫卧儿匠人暗中让四塔外倾、让高处铭文放大，用几何巧思战胜了透视与地震。',
      difficulty: 'standard',
      minutes: 35,
      tasks: [
        { title: '抵达泰姬陵园区', description: '到达阿格拉泰姬陵公共园区或观景轴线并完成定位打卡。', type: 'gps', criteria: '玩家处于泰姬陵到达半径内。', required: true },
        { title: '阅读田野考据', description: '了解建筑师在宣礼塔与拱门书法里埋藏的抗震与视觉巧思。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄白玉穹顶与四角宣礼塔', description: '在公共花园步道或河畔观景处拍摄洁白大理石圆顶与四角宣礼塔的对称构图。', type: 'photo', criteria: '户外拍摄泰姬陵白色大理石圆顶与宣礼塔或红砂岩大门。', required: true },
        { title: '四角宣礼塔为何刻意朝外微倾？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '莫卧儿工匠为何让四座宣礼塔略微背离中央陵寝向外倾斜？', options: ['万一发生地震时向外倒塌以保护主陵', '为了对准夏至日出方位', '河岸泥沙沉降所致', '为了引导季风气流'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:unesco-acropolis': {
    story:
      '帕特农神庙上下几乎找不到一条真正笔直的水平线或垂直线：它的大理石台基向中央微微拱起11厘米，每一根多立克石柱都略向内倾且中段微鼓（视觉矫正法 Entasis），只为抵消人眼远观时的下凹错觉。\n\n公元前440年代建筑师伊克蒂诺斯与卡利克拉特在雕刻家菲迪亚斯督导下筑起这座雅典娜神殿。此后两千年间它历经金库、教堂与清真寺依然完好，直到1687年威尼斯军队的一发迫击炮弹引爆了奥斯曼守军存放在殿内的火药库。\n\n在卫城脚下步行街或山顶步道仰望，追寻从陡峭石灰岩山体拔地而起的彭特利库斯大理石柱列。',
    quest: {
      title: '没有一条绝对直线的完美神殿',
      intro: '为了让大理石在爱琴海蓝天下显得笔直挺拔，公元前五世纪的建筑师特意把地板做成微拱、让每根石柱悄悄内倾。',
      difficulty: 'standard',
      minutes: 35,
      tasks: [
        { title: '抵达雅典卫城山麓', description: '到达雅典卫城或山脚公共步行大道并完成定位打卡。', type: 'gps', criteria: '玩家处于雅典卫城到达半径内。', required: true },
        { title: '阅读田野考据', description: '了解帕特农神庙的视觉矫正曲线，以及1687年屋顶炸毁的始末。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄多立克石柱与卫城岩壁', description: '从公共区域拍摄帕特农大理石柱列或高耸的卫城石灰岩城垣。', type: 'photo', criteria: '户外拍摄雅典卫城岩石山体与古希腊大理石柱遗迹。', required: true },
        { title: '完好矗立两千年的帕特农神庙在1687年因何炸毁？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '1687年是什么事件炸毁了帕特农神庙的屋顶与柱廊？', options: ['威尼斯炮弹引爆了存放在殿内的火药', '圣托里尼火山喷发震塌', '雷电击中青铜神像', '为修建奥运场馆采石拆除'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:unesco-stonehenge': {
    story:
      '约公元前2500年建成的巨石阵由两种截然不同、从相反方向运来的岩石拼成：重达二十五吨的萨森砂岩拖自威尔特郡西林，而较小的“蓝石”竟从220多公里外威尔士普雷塞利山脉跨越海陆运抵此地。\n\n新石器时代的建造者竟用精细木工的手法雕琢巨石：在横梁底部凿出卯眼，严丝合缝地扣在立石顶端的石榫凸起上，外圈横梁彼此还以企口榫槽咬合，精准对准夏至日出与冬至日落轴线。\n\n站在外围公共环形步道上，寻找至今仍稳稳扣在石榫之上的水平横梁。',
    quest: {
      title: '二十五吨巨石上的木工榫卯',
      intro: '四千五百年前的先民不仅把威尔士蓝石运过半个不列颠，还在巨石顶端凿出木匠般的榫头锁住横梁。',
      difficulty: 'standard',
      minutes: 30,
      tasks: [
        { title: '抵达索尔兹伯里平原', description: '到达巨石阵外围公共参访步道并完成定位打卡。', type: 'gps', criteria: '玩家处于巨石阵到达半径内。', required: true },
        { title: '阅读田野考据', description: '了解蓝石来自220公里外的何处，以及横梁靠什么结构锁在立石顶端。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄三石塔立石与横梁', description: '在公共步道护绳外侧拍摄直立巨石与顶部水平横梁（切勿跨越护绳）。', type: 'photo', criteria: '户外草地拍摄巨石阵立石与水平横梁。', required: true },
        { title: '巨石阵的“蓝石”采自220多公里外的哪里？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '巨石阵内圈较小的蓝石是从哪座山脉远道运来的？', options: ['威尔士普雷塞利山脉 (Preseli Hills)', '多佛白崖', '德文郡达特穆尔高原', '苏格兰高地'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:unesco-statue-liberty': {
    story:
      '自由女神像的铜绿色外皮其实薄如两枚叠放的硬币——仅由2.4毫米厚的手工锤揲纯铜板拼成；她之所以能在纽约港狂风中稳然微摆，全靠居斯塔夫·埃菲尔在建造巴黎铁塔之前为她设计的弹性熟铁内骨架。\n\n雕像由巴托尔迪创作、法国民众赠予美国，1886年10月矗立在旧伍德堡十一角星形花岗岩要塞基座之上。最初二十年里她通体闪耀着红铜光泽，直到海风盐雾氧化生成这层天然铜绿保护膜。\n\n沿着自由岛公共海滨步道漫步，观察雕像基座下方十九世纪伍德堡的十一角星形花岗岩棱堡。',
    quest: {
      title: '薄铜衣里的埃菲尔铁骨',
      intro: '在居斯塔夫·埃菲尔建起巴黎铁塔之前，他先把一副富有弹性的铁骨藏进了纽约港星形古堡之上的薄铜衣里。',
      difficulty: 'standard',
      minutes: 30,
      tasks: [
        { title: '登上自由岛海滨步道', description: '抵达自由岛公共海滨环道并完成定位打卡。', type: 'gps', criteria: '玩家处于自由女神像到达半径内。', required: true },
        { title: '阅读田野考据', description: '了解铜皮的真实厚度，以及雕像脚下星形古堡的来历。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄星形要塞基座与铜绿女神像', description: '从岛上公共步道拍摄耸立在伍德堡星形花岗岩城墙上的自由女神像。', type: 'photo', criteria: '户外拍摄自由女神像及其花岗岩基座或星形要塞石墙。', required: true },
        { title: '谁设计了雕像内部的弹性铁骨架？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '哪位工程师设计了支撑巴托尔迪薄铜板的内部铁塔骨架？', options: ['居斯塔夫·埃菲尔 (Gustave Eiffel)', '约翰·罗布林 (John Roebling)', '布鲁内尔 (Brunel)', '奥斯马·阿曼 (Othmar Ammann)'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:unesco-machu-picchu': {
    story:
      '马丘比丘超过一半的工程心血其实深埋在你看不见的地下：十五世纪印加工匠在广场与梯田下方分层填筑了厚达数米的巨石碎块、砾石与细沙盲沟，让云雾林倾盆暴雨迅速下渗排走，才使整座山脊古城六百年未曾滑入乌鲁班巴峡谷。\n\n古城约建于1450年印加皇帝帕查库蒂时期，核心神殿采用河卵石锤琢的无灰浆花岗岩砌筑，严密到连刀片都插不进，安第斯地震来袭时石块能随之微跳复位而不倒。\n\n沿着官方指定参访步道前行，对比梯田粗石挡墙与神圣区枕形精密干砌花岗岩墙面。',
    quest: {
      title: '云端石城脚下的隐形排水网',
      intro: '悬于多雨云雾林山脊之巅，帕查库蒂的花岗岩王城之所以六百年不坍，是因为大半座工程都藏在绿草地底。',
      difficulty: 'expedition',
      minutes: 45,
      tasks: [
        { title: '抵达马丘比丘山脊步道', description: '到达马丘比丘指定参访线路并完成定位打卡。', type: 'gps', criteria: '玩家处于马丘比丘到达半径内。', required: true },
        { title: '阅读田野考据', description: '了解印加地下多层排水系统与抗震干砌花岗岩原理。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄印加梯田与干砌石墙', description: '严格留在官方步道内，拍摄层叠农业梯田与安第斯群峰间的花岗岩遗迹。', type: 'photo', criteria: '户外拍摄马丘比丘层叠石砌梯田、印加石墙与陡峭翠绿山峰。', required: true },
        { title: '马丘比丘约于1450年为哪位印加君王建造？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '公元1450年前后，马丘比丘是作为哪位印加皇帝的高山行宫兴建的？', options: ['帕查库蒂 (Pachacuti)', '阿塔瓦尔帕 (Atahualpa)', '曼科·卡帕克 (Manco Capac)', '图帕克·阿马鲁 (Tupac Amaru)'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:airport-sin': {
    story:
      '站在无需登机牌即可自由进入的星耀樟宜（Jewel）陆侧核心大厅，你正看着收集来的热带雷雨雨水从玻璃环形穹顶中央圆孔倾泻四十米，而航站楼空中轻轨列车正贴着水幕呼啸穿行。\n\n1981年樟宜机场在填海海岸落成以取代拥挤的巴耶利峇机场；2019年摩西·萨夫迪设计的星耀樟宜以三角形钢网壳玻璃圆环罩住五层室内森林谷，把过境航站楼变成了市民与旅人共享的奇境。\n\n在星耀樟宜公共观景露台抬头仰望，追踪向内收拢成雨漩涡漏斗的三角形玻璃钢构网格。',
    quest: {
      title: 'SIN · 玻璃圆环里的四十米雨漩涡',
      intro: '无需机票与安检：在樟宜公共玻璃圆环穹顶之下，热带雨水从七层楼高处直坠森林谷，轻轨列车正从水幕旁驶过。',
      difficulty: 'easy',
      minutes: 25,
      tasks: [
        { title: '降落 SIN（公共陆侧大厅）', description: '抵达樟宜机场 / 星耀樟宜公共陆侧中庭并完成定位打卡。', type: 'gps', criteria: '玩家处于新加坡樟宜机场到达半径内。', required: true },
        { title: '阅读航空志', description: '了解樟宜1981年取代了哪座旧机场，以及谁设计了这座玻璃圆环穹顶。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄雨漩涡瀑布与钢网玻璃穹顶', description: '在星耀樟宜公共观景露台或天桥拍摄雨漩涡瀑布、室内森林谷或三角形玻璃网壳屋顶。', type: 'photo', criteria: '在公共区域拍摄星耀樟宜室内瀑布、层叠绿植或几何玻璃穹顶。', required: true },
        { title: '哪位建筑师设计了星耀樟宜的玻璃环形穹顶？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '星耀樟宜（Jewel）的环形网格玻璃穹顶出自哪位建筑师之手？', options: ['摩西·萨夫迪 (Moshe Safdie)', '伦佐·皮亚诺 (Renzo Piano)', '黑川纪章 (Kisho Kurokawa)', '西萨·佩里 (César Pelli)'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:airport-hnd': {
    story:
      '早在宽体客机排满东京湾之前，羽田于1931年8月作为“东京飞行场”在神社小岛旁启航——首航飞往大连的小型邮政机舱里装载的货物竟然是鸣虫与鲜花。\n\n如今羽田 T3 航站楼在安检前的公共区域把两个时代叠在同一屋檐下：四楼是由桧木复刻十七世纪江户街景与日本桥的“江户小路”，再乘扶梯上一层则是五楼免费露天展望台，直面C跑道起降的客机与川崎海湾。\n\n走上五楼免费公共露天展望台吹吹东京湾海风，或漫步四楼陆侧桧木日本桥。',
    quest: {
      title: 'HND · C跑道旁的江户木桥',
      intro: '不用过任何安检闸机，在羽田三号航站楼里先跨过一座桧木江户古桥，再推门走上直面东京湾跑道的露天屋顶。',
      difficulty: 'easy',
      minutes: 25,
      tasks: [
        { title: '抵达 HND 公共陆侧区', description: '到达东京羽田机场公共大厅或5楼免费展望台并完成定位打卡。', type: 'gps', criteria: '玩家处于羽田机场到达半径内。', required: true },
        { title: '阅读航空志', description: '了解东京飞行场启航年份，以及T3安检前四楼与五楼的特色空间。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄露天展望台机坪或江户小路', description: '在5楼免费展望台拍摄停机坪客机，或在4楼陆侧拍摄木构江户小路/日本桥。', type: 'photo', criteria: '拍摄机场观景台机坪飞机或羽田T3内江户风格木构街景/木桥。', required: true },
        { title: '羽田最初于哪一年作为东京飞行场启用？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '羽田机场最早于哪一年在东京湾畔开启民航飞行？', options: ['1931年', '1964年', '1978年', '1952年'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:airport-pek': {
    story:
      '走进北京首都国际机场 T3 航站楼公共值机大厅抬头仰望：长达3.2公里的流线型屋顶从空中俯瞰宛若腾龙，室内天花板格栅色调从帝国红一路渐变为琉璃金。\n\n这座由福斯特建筑事务所设计、赶在2008年北京奥运会前仅用四年建成的巨型航站楼，在屋面布满了朝向东南方的三角形“龙鳞”天窗——清晨可将柔和朝阳引入大厅，午后又能遮挡刺眼西晒。\n\n站在安检前公共出发大厅中轴线上，顺着由红转金的钢柱与三角形龙鳞天窗望向远方。',
    quest: {
      title: 'PEK · 朝向晨光的红金龙鳞天窗',
      intro: '四年建成的奥运空中门户，屋顶肋条从中国红一路渐变为琉璃金，头顶每一片三角形龙鳞天窗都在精准捕捉晨光。',
      difficulty: 'easy',
      minutes: 25,
      tasks: [
        { title: '抵达 PEK 三号航站楼', description: '到达北京首都机场公共陆侧出发或到达大厅并完成定位打卡。', type: 'gps', criteria: '玩家处于首都国际机场到达半径内。', required: true },
        { title: '阅读航空志', description: '了解T3屋顶三角形龙鳞天窗如何调节采光与色彩。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '仰拍红金渐变屋顶与龙鳞天窗', description: '在公共出发大厅或落客前广场，拍摄高耸的红金渐变条板吊顶与三角形天窗。', type: 'photo', criteria: '拍摄首都机场T3红金渐变吊顶格栅、三角形天窗或流线型雨棚。', required: true },
        { title: 'T3 屋顶的三角形天窗为何统一朝向东南？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '首都机场T3屋顶倾斜的“龙鳞”天窗主要起到什么光学与节能作用？', options: ['引入清晨柔光并遮挡午后酷热阳光', '利用尾气融化冬季积雪', '反射放大航站楼广播声学', '为飞行员指示长城方位'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:airport-dxb': {
    story:
      '1960年9月迪拜第一座机场在加尔胡德启用时，整座机场只有一条由压实沙漠细沙铺成的1800米跑道，仅供道格拉斯DC-3螺旋桨飞机起降。\n\n短短半个世纪里，那条压沙跑道蜕变为全球最繁忙的洲际航空十字路口；保罗·安德鲁设计的地下式三号航站楼以银色机翼剖面拱肋破土而出，将欧亚非三大洲航线汇于一堂。\n\n在迪拜机场公共陆侧落客长廊或地铁连廊驻足，追寻勾勒航站楼入口的银色流线型机翼拱架。',
    quest: {
      title: 'DXB · 从压实沙道到银翼穹顶',
      intro: '六十五年前飞机在这里压实的沙漠细沙上降落；如今站在公共前广场，看银色机翼拱顶连起三大洲的天空。',
      difficulty: 'easy',
      minutes: 20,
      tasks: [
        { title: '抵达 DXB 公共陆侧区', description: '到达迪拜国际机场公共航站楼入口或地铁连廊并完成定位打卡。', type: 'gps', criteria: '玩家处于迪拜国际机场到达半径内。', required: true },
        { title: '阅读航空志', description: '了解1960年迪拜机场首条跑道是用什么材料铺成的。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄银翼弧形拱架与玻璃立面', description: '在公共陆侧步道或地铁大厅拍摄迪拜机场标志性的弧形金属拱架或玻璃幕墙。', type: 'photo', criteria: '在公共陆侧区域拍摄迪拜机场弧形金属或玻璃航站楼建筑结构。', required: true },
        { title: '1960年迪拜机场启用时的首条跑道是什么材质？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '1960年DXB刚建成时，那条1800米长的跑道由什么铺成？', options: ['压实的沙漠细沙', '拼接穿孔钢板', '碾碎的珊瑚礁石', '现浇混凝土板'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:airport-lhr': {
    story:
      '希思罗在1929年诞生时并非国际枢纽，而只是飞机制造商理查德·费尔雷在米德尔塞克斯菜园小村“Heath Row”旁开辟的一片草地试飞场（大西部飞行场）。\n\n1944年被征用扩建后，1946年希思罗竟然是用一排军用旧帆布大帐篷迎来了首批民航旅客！而在西端于2008年落成的理查德·罗杰斯五号航站楼，则是全英国最大的独立单跨无柱建筑，波浪形钢屋顶轻盈浮在周边树形支座上。\n\n站在公共前广场或T5陆侧高层大厅，寻找托起整座透明玻璃盒子的巨型外露弓弦钢桁架。',
    quest: {
      title: 'LHR · 从军用帆布帐篷到单跨钢浪',
      intro: '1946年的伦敦旅客曾在菜园边的军用帆布帐篷里办理值机；抬头看看如今无一根内柱遮挡视野的波浪钢构屋顶。',
      difficulty: 'easy',
      minutes: 25,
      tasks: [
        { title: '降落 LHR 公共陆侧区', description: '抵达伦敦希思罗机场公共前广场或陆侧大厅并完成定位打卡。', type: 'gps', criteria: '玩家处于伦敦希思罗机场到达半径内。', required: true },
        { title: '阅读航空志', description: '了解1929年草地机场的创立者，以及1946年首批民航旅客的值机场所。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄外露钢桁架与通高玻璃幕墙', description: '在公共陆侧大厅或广场拍摄希思罗现代外露结构钢桁架与玻璃立面。', type: 'photo', criteria: '在公共区域拍摄现代机场外露钢桁架与大面积玻璃幕墙建筑。', required: true },
        { title: '1946年希思罗首批民航旅客在哪里办理值机？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '1946年希思罗刚向民航开放时，充当首批候机楼的是什么设施？', options: ['退役军用帆布大帐篷', '改装的泰晤士河驳船', '维多利亚火车棚厂', '地下砖砌掩体'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:airport-cdg': {
    story:
      '年仅二十九岁的法国建筑师保罗·安德鲁在鲁瓦西农田上画出了巴黎的新未来主义门户：一座中空的混凝土圆筒，四周环绕卫星厅，露天中央天井里斜向交错着一条条透明有机玻璃自动扶梯管道，仿佛直接从1974年的科幻电影里搬进现实。\n\n1974年3月启用的戴高乐一号航站楼专为协和超音速客机全天候起降而建，把旅客动线本身变成了一件动态雕塑。\n\n在公共 CDGVAL 轻轨站或 T1 陆侧环廊驻足，向中央圆形天井张望那些斜穿天际的透明扶梯管。',
    quest: {
      title: 'CDG · 混凝土圆筒里的科幻透明管道',
      intro: '为超音速时代而生的1974年圆形航站楼，把一条条透明扶梯圆管直接斜挂在露天天井半空。',
      difficulty: 'easy',
      minutes: 25,
      tasks: [
        { title: '抵达 CDG 公共陆侧区', description: '到达巴黎戴高乐机场公共大厅或 CDGVAL 站厅并完成定位打卡。', type: 'gps', criteria: '玩家处于戴高乐机场到达半径内。', required: true },
        { title: '阅读航空志', description: '了解哪位29岁青年建筑师设计了T1圆筒，以及鲁瓦西1974年启用的背景。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄圆形混凝土几何或拱形玻璃大厅', description: '在戴高乐公共陆侧区拍摄T1标志性圆形混凝土与透明扶梯管，或T2拱形玻璃屋顶。', type: 'photo', criteria: '在公共空间拍摄CDG圆形混凝土建筑、透明管道或拱形玻璃航站楼屋顶。', required: true },
        { title: '谁在29岁时设计了戴高乐T1圆形航站楼？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '哪位法国建筑师在29岁时主持设计了戴高乐机场标志性的圆形一号航站楼？', options: ['保罗·安德鲁 (Paul Andreu)', '让·努维尔 (Jean Nouvel)', '勒·柯布西耶 (Le Corbusier)', '多米尼克·佩罗 (Dominique Perrault)'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:airport-jfk': {
    story:
      '在安检长龙尚未改变飞行体验的黄金年代，埃罗·沙里宁于1962年在纽约肯尼迪机场用四片薄壳混凝土拱顶与四根Y形支墩雕出了一只展翅欲飞的巨鸟——这就是环球航空飞行中心（TWA Flight Center），室内辣椒红下沉休息厅里找不到哪怕一个生硬的直角。\n\n如今这座免遭拆除的建筑地标对公众免费开放，大厅内的意大利 Solari 机械翻页航班牌仍在咔嗒作响，窗外停机坪还静静停放着一架1958年洛克希德“星座号”螺旋桨客机。\n\n自由步入对公众开放的 TWA 大厅，聆听机械翻页屏在纯白混凝土流线壳体下的清脆翻动声。',
    quest: {
      title: 'JFK · 四片混凝土羽翼雕成的1962年飞鸟',
      intro: '免费走进沙里宁1962年留下的混凝土飞鸟大厅——这里没有一道墙是九十度直角，复古红丝绒与翻页时刻表仍停在喷气时代黎明。',
      difficulty: 'easy',
      minutes: 25,
      tasks: [
        { title: '抵达 JFK（TWA 历史大厅 / T5）', description: '到达对公众开放的 TWA 飞行中心大厅或 AirTrain 站前广场并完成定位打卡。', type: 'gps', criteria: '玩家处于肯尼迪机场/TWA中心到达半径内。', required: true },
        { title: '阅读航空志', description: '了解埃罗·沙里宁1962年如何用四根支墩撑起四片薄壳混凝土屋顶。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄纯白流线壳体或辣椒红下沉大厅', description: '在免费开放的 TWA 大厅或外广场，拍摄流线型白色混凝土曲线、红毯休息区或机械翻页航班牌。', type: 'photo', criteria: '拍摄TWA标志性白色流线型混凝土建筑、红色下沉沙发、复古飞机或翻页航班牌。', required: true },
        { title: '哪位建筑大师设计了1962年的 TWA 飞行中心？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '肯尼迪机场薄壳混凝土结构 TWA Flight Center 的设计师是谁？', options: ['埃罗·沙里宁 (Eero Saarinen)', '弗兰克·劳埃德·赖特 (Frank Lloyd Wright)', '贝聿铭 (I. M. Pei)', '山崎实 (Minoru Yamasaki)'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:airport-syd': {
    story:
      '1919年11月，澳洲航空先驱奈杰尔·洛夫在马斯科特租下一片牧牛草场作起降道，只因这里的围栏能防止牛群啃咬他阿夫罗双翼机涂了清漆的亚麻布机翼——无意间开创了全世界持续运营历史最悠久的商业机场之一。\n\n1953年机场为纪念横跨太平洋飞行先驱查尔斯·金斯福德·史密斯爵士正式更名；此后两条平行跑道借数百万吨疏浚海沙直接伸进了植物学湾碧蓝的海水之中。\n\n在公共航站楼前广场或植物学湾公共沙滩步道远眺，看客机贴着海湾波浪对准跑道下滑。',
    quest: {
      title: 'SYD · 从牧牛草场伸进海湾的百年跑道',
      intro: '1919年从一片防牛啃机翼的牧场起步，悉尼机场已成为全球最古老的不间断运营商业机场之一，跑道笔直探入植物学湾海中。',
      difficulty: 'easy',
      minutes: 20,
      tasks: [
        { title: '抵达马斯科特（SYD）', description: '到达悉尼机场公共航站楼广场或植物学湾公共观机海滩并完成定位打卡。', type: 'gps', criteria: '玩家处于悉尼机场到达半径内。', required: true },
        { title: '阅读航空志', description: '了解1919年双翼机飞行员选址牧场的趣事与机场命名由来。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄航站楼公共区或植物学湾进近客机', description: '在公共区域拍摄悉尼机场航站楼外观，或从植物学湾海畔拍下飞越水面的客机。', type: 'photo', criteria: '在公共地面拍摄悉尼机场航站楼标识/建筑或植物学湾上空进近飞机。', required: true },
        { title: '马斯科特牧场最早于哪一年开启商业飞行？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '奈杰尔·洛夫于哪一年开始在马斯科特草场驾驶阿夫罗双翼机开展商业飞行？', options: ['1919年', '1938年', '1953年', '1928年'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:airport-nrt': {
    story:
      '1978年5月在千叶县三里塚皇室御料牧场旧址启用的成田国际机场，与东京湾畔的羽田机场共同构成了首都圈仅有的两大民用国际航空门户——跨太平洋与洲际远程宽体机队自此飞向全球。\n\n一号航站楼五楼设有对所有访客免费开放的户外全景展望台：站在4000米长的A跑道正侧方，你可以近距离目睹世界各地的涂装巨无霸客机呼啸接地，远处天气晴朗时甚至能瞥见筑波山轮廓。\n\n登上成田T1或T2免费开放的5楼展望台，在防护摄影孔旁定格一架洲际客机滑行的瞬间。',
    quest: {
      title: 'NRT · 御料牧场上的4000米洲际门户',
      intro: '与东京湾内的羽田遥相呼应，成田承载着东京飞往大洋彼岸的远程航线。登上无需机票的五楼露天展望台，直面4000米主跑道。',
      difficulty: 'easy',
      minutes: 25,
      tasks: [
        { title: '抵达东京成田国际机场（NRT）', description: '到达成田机场公共航站大厅或五楼免费露天展望台并完成定位打卡。', type: 'gps', criteria: '玩家处于东京成田国际机场到达半径内。', required: true },
        { title: '阅读航空志', description: '了解成田机场1978年启用前这片土地曾是什么场所。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '在展望台拍摄A跑道与洲际客机', description: '在免费开放的航站楼展望台或公共大厅，拍摄停机坪客机或4000米主跑道景观。', type: 'photo', criteria: '在成田机场公共展望台或陆侧大厅拍摄跑道、停机坪客机或航站楼标识。', required: true },
        { title: '成田机场A跑道全长约多少米？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '供远程洲际重型宽体客机满载起降的成田机场A跑道全长是多少米？', options: ['4000米', '1800米', '2200米', '5500米'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:airport-pkx': {
    story:
      '从高空俯瞰永定河北岸，2019年9月投运的北京大兴国际机场宛如一朵古铜金色的六芒海星——扎哈·哈迪德建筑事务所与巴黎机场工程公司用8根巨型C形支撑柱托起了世界最大的单体无接缝隔震航站楼钢网壳穹顶。\n\n尽管体量恢弘，从航站楼正中心放射状核心区步行至最远端登机口却不超过600米，五条指廊末端还分别嵌入了丝园、茶园、瓷园、田园与中国园五座江南庭院。\n\n站在公共四层值机大厅中央仰望C形柱托举的流线型采光天窗，看阳光如何顺着双曲面钢梁倾泻而下。',
    quest: {
      title: 'PKX · 八根C形柱托起的金色凤凰穹顶',
      intro: '置身世界最大的单体航站楼中央，抬头仰望没有一根多余立柱阻挡视线的流线型C形采光天窗。',
      difficulty: 'easy',
      minutes: 25,
      tasks: [
        { title: '抵达北京大兴国际机场（PKX）', description: '到达大兴机场公共陆侧值机大厅或轨道交通换乘厅并完成定位打卡。', type: 'gps', criteria: '玩家处于北京大兴国际机场到达半径内。', required: true },
        { title: '阅读航空志', description: '了解支撑起大兴机场核心穹顶的C形柱数量与建筑师。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '仰拍C形柱与流线型中央天窗', description: '在公共四层出发大厅拍摄标志性的流线型C形支撑柱与屋顶采光天窗。', type: 'photo', criteria: '在大兴机场公共大厅拍摄白色/古铜色流线型C形柱或放射状天窗钢网壳。', required: true },
        { title: '共有多少根巨型C形柱支撑大兴机场核心区屋顶？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '大兴国际机场中央核心区屋顶由几根巨型C形柱主结构托起？', options: ['8根', '4根', '16根', '24根'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:airport-pvg': {
    story:
      '东海之滨长江入海口南岸的潮滩芦苇荡上，法国建筑师保罗·安德鲁于1999年绘出了上海浦东国际机场一号航站楼：一排银白色的波浪形钢结构屋顶恰似展翅掠过海面的海鸥机翼。\n\n而在T1与T2两座巨翼航站楼正中央，还坐落着全球首条投入商业运营的高速磁浮列车终点站，最高时速曾达430公里，短短数分钟便将东海海岸线与浦东城区紧密相连。\n\n步入T1或T2公共陆侧出发大厅或两楼连廊，观察拉索悬吊起的轻盈波浪形鸥翼钢屋盖。',
    quest: {
      title: 'PVG · 东海潮滩上升起的银色鸥翼',
      intro: '脚下曾是长江口的芦苇潮滩，头顶则是拉索悬吊的银白海鸥双翼与世界首条商业高速磁浮走廊。',
      difficulty: 'easy',
      minutes: 20,
      tasks: [
        { title: '抵达上海浦东国际机场（PVG）', description: '到达浦东机场公共出发大厅或磁浮交通中心连廊并完成定位打卡。', type: 'gps', criteria: '玩家处于上海浦东国际机场到达半径内。', required: true },
        { title: '阅读航空志', description: '了解浦东机场波浪形“海鸥机翼”屋顶的设计师与两楼之间交通枢纽特色。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄波浪形鸥翼钢结构穹顶', description: '在公共陆侧大厅或交通连廊仰拍浦东机场标志性的梭形钢桁架与波浪屋顶。', type: 'photo', criteria: '在浦东机场公共区域拍摄波浪形钢桁架屋顶、拉索玻璃幕墙或交通中心大厅。', required: true },
        { title: '浦东机场T1与T2之间坐落着哪种独特的轨道交通车站？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '连接浦东机场两座航站楼的交通中心设有全球首条商业运营的什么线路？', options: ['高速磁浮列车线', '齿轨登山铁路', '悬空单轨缆车', '海底蒸汽火车'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:airport-hkg': {
    story:
      '1998年7月5日深夜，当最后一班飞机告别紧贴九龙闹市屋顶降落的启德机场，车队连夜将整座城市的民航家当搬向大屿山以北由赤鱲角与榄洲削平填海造出的全新人工岛——翌日清晨，诺曼·福斯特设计的香港国际机场正式启用。\n\n一号客运大楼绵延1.2公里，以一连串轻盈的36米跨度弧形钢拱壳引导旅客视线一路望向南海与大屿山青翠群峰，成为现代高技派机场建筑的典范。\n\n在无需安检的一号客运大楼公共接机与离港大堂驻足，顺着连续圆弧拱顶感受通透的自然天光。',
    quest: {
      title: 'HKG · 一夜之间从启德迁往赤鱲角海岛',
      intro: '1998年7月那个通宵，整座国际枢纽从九龙闹市搬上了赤鱲角人工岛。抬头细看诺曼·福斯特绵延一公里的轻盈银色钢拱。',
      difficulty: 'easy',
      minutes: 20,
      tasks: [
        { title: '抵达赤鱲角香港国际机场（HKG）', description: '到达香港国际机场公共离港或接机大堂并完成定位打卡。', type: 'gps', criteria: '玩家处于香港国际机场到达半径内。', required: true },
        { title: '阅读航空志', description: '了解1998年7月从启德迁往赤鱲角人工岛的传奇一夜。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄连续弧形钢拱屋顶', description: '在公共客运大堂拍摄诺曼·福斯特设计的标志性连续圆弧钢壳天幕。', type: 'photo', criteria: '在香港国际机场公共大厅拍摄标志性的连续弧形银白屋顶结构与天窗。', required: true },
        { title: '香港国际机场于哪一年从启德迁至赤鱲角？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '启德机场谢幕并连夜转场至赤鱲角香港国际机场发生在哪一年？', options: ['1998年', '1984年', '2008年', '1972年'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:airport-icn': {
    story:
      '在仁川外海永宗岛与龙游岛之间的浅滩潮间带上筑堤围海，2001年3月启用的首尔仁川国际机场将韩国传统古建筑飞扬的“韩屋屋檐”弧线融入了现代大跨度悬索钢屋顶之中。\n\n二号航站楼顶层设有对公众免费开放的室内观景展望台与航空体验展区，透过整面落地玻璃可直接俯瞰宽体客机在黄海海风中整齐停靠与推出。\n\n前往仁川机场公共出发大厅或T2免费观景层，寻找呼应韩国传统飞檐与船帆意象的屋顶曲线。',
    quest: {
      title: 'ICN · 永宗岛海风里的现代韩屋飞檐',
      intro: '两座海岛连成一片新陆地，屋顶曲线藏着传统韩屋飞檐的韵律。登上公共观景层俯瞰黄海畔的机群。',
      difficulty: 'easy',
      minutes: 20,
      tasks: [
        { title: '抵达首尔仁川国际机场（ICN）', description: '到达仁川机场公共陆侧大厅或T2公共观景层并完成定位打卡。', type: 'gps', criteria: '玩家处于仁川国际机场到达半径内。', required: true },
        { title: '阅读航空志', description: '了解永宗岛与龙游岛围海工程以及航站楼屋顶曲线的文化灵感。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄飞檐弧形屋顶或T2公共展望窗景', description: '在公共陆侧大厅或T2免费展望层拍摄弧形钢屋顶或窗外停机坪机队。', type: 'photo', criteria: '在仁川机场公共区域拍摄弧形航站楼大跨度屋顶或观景窗外停机坪。', required: true },
        { title: '仁川国际机场由哪两座海岛之间的浅滩连接建成？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '仁川机场选址于哪两座岛屿之间的潮滩围海而建？', options: ['永宗岛与龙游岛', '济州岛与牛岛', '江华岛与郁陵岛', '巨济岛与南海岛'], answerIndex: 0, required: false },
      ],
    },
  },
  'seed:airport-lgw': {
    story:
      '1936年在伦敦以南克劳利启用时，盖特威克曾诞生过世界上最早的圆形“蜂巢式”（The Beehive）航站楼——旅客直接从火车站台穿过地下通道步入圆形候机厅，再径直登机，开创了全球铁路与民航无缝衔接的先河。\n\n1958年伊丽莎白二世女王主持揭幕重建后的现代盖特威克机场，使之成为世界首个将主线火车站直接并入航站楼核心的大型国际民用枢纽，与西侧的希思罗并肩守护伦敦天空。\n\n在南航站楼火车站连廊或两楼免费穿梭捷运站驻足，体验延续近九十年的铁空联运脉搏。',
    quest: {
      title: 'LGW · 1936年圆形“蜂巢”开创的铁空枢纽',
      intro: '早在1936年，盖特威克就让旅客从火车月台直通圆形蜂巢候机楼，如今它仍是全球最繁忙的单跑道大型民用国际枢纽之一。',
      difficulty: 'easy',
      minutes: 20,
      tasks: [
        { title: '抵达伦敦盖特威克机场（LGW）', description: '到达盖特威克南北航站楼公共陆侧大厅或铁路连廊并完成定位打卡。', type: 'gps', criteria: '玩家处于伦敦盖特威克机场到达半径内。', required: true },
        { title: '阅读航空志', description: '了解1936年“蜂巢”圆形航站楼如何开创铁路与民航联运历史。', type: 'history', criteria: '玩家已阅读或收听地点考据故事。', required: true },
        { title: '拍摄航站楼公共大厅或穿梭捷运景观', description: '在公共陆侧大厅、跨铁道天桥或南北楼免费穿梭列车上拍摄机场建筑景观。', type: 'photo', criteria: '在盖特威克机场公共陆侧区域拍摄航站楼大厅、标识或铁空联运连廊。', required: true },
        { title: '1936年盖特威克初代圆形航站楼被昵称为什么？', description: '根据田野考据作答。', type: 'quiz', criteria: '选择正确选项。', question: '1936年盖特威克建成的世界早期圆形铁空联运航站楼叫什么名字？', options: ['蜂巢 (The Beehive)', '水晶宫 (Crystal Palace)', '飞碟 (Flying Saucer)', '灯塔 (The Lighthouse)'], answerIndex: 0, required: false },
      ],
    },
  },
};
