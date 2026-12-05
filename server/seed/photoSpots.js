/**
 * Curated "Instagram / Viral Photo Spots, Camera Angles & Pose Guides" for seeded
 * landmarks, UNESCO World Heritage sites, and International Airports — plus a smart
 * category-aware generator for any real place on Earth when Gemini API is offline.
 *
 * Every spot strictly uses safe, freely accessible public ground (no climbing ledges,
 * stepping into roadways, or entering airside restricted zones).
 */

import { AIRPORT_LOCATIONS, DEMO_LOCATIONS, UNESCO_LOCATIONS, WORLD_DEMO_LOCATIONS } from './landmarks.js';

export const SEED_PHOTO_SPOTS = {
  'seed:fort-canning': [
    {
      title: 'Fort Canning Tree Tunnel Spiral',
      titleZh: '福康宁网红树洞旋转阶梯',
      lens: '0.5x Ultra-Wide',
      bestLight: '08:30–10:30 Morning',
      framing: 'low-angle',
      spot: 'Bottom landing of the underground pedestrian spiral staircase near Canning Rise.',
      spotZh: 'Canning Rise 地下通道旋转楼梯底部平台，仰望圆形石墙与雨树树冠。',
      angle: ' crouch low near the bottom step, switch to 0.5x ultra-wide, and tilt 70° upward so the circular stone rim frames the sky and rain-tree canopy.',
      angleZh: '摄影师蹲在最下一级台阶，开启 0.5x 超广角向上仰拍 70°，让圆形石井完整框住绿叶与天空。',
      pose: 'Stand halfway up the curved stairs in side profile, one hand lightly resting on the inner parapet while looking up toward the canopy light.',
      poseZh: '站在弧形阶梯中段侧身，一只手轻搭石栏杆，抬头望向树冠洒下的阳光，自然显腿长。',
    },
    {
      title: 'Sang Nila Utama Javanese Split Gate',
      titleZh: '桑尼拉乌他玛花园巴厘风劈门',
      lens: '1x–2x Portrait',
      bestLight: '16:30–18:00 Golden Hour',
      framing: 'symmetry',
      spot: 'Centred 6 metres back along the brick path facing the symmetrical red-brick Candi Bentar split gate.',
      spotZh: '桑尼拉乌他玛花园中轴红砖步道后退约 6 米，正对对称劈门与水池倒影。',
      angle: 'Hold the phone at chest height with gridlines dead-centre; use 2x telephoto to compress the twin brick towers behind you.',
      angleZh: '手机置于胸口高度严格居中对称，切 2x 人像长焦压缩两侧红砖门塔与热带树影。',
      pose: 'Walk slowly between the twin brick pillars away from or toward the camera, glancing softly to the side mid-stride.',
      poseZh: '从两座红砖门柱正中间慢步走出，边走边微侧头看远方，抓拍迈步瞬间。',
    },
    {
      title: '1846 Gothic Gates Arch Frame',
      titleZh: '1846 哥特式双拱门框景',
      lens: '1x Standard',
      bestLight: 'Soft Daylight',
      framing: 'over-shoulder',
      spot: 'Just outside the whitewashed 1846 Fort Canning Gothic Gates looking into the green lawn.',
      spotZh: '1846 年白色哥特式拱门外侧步道，以拱门作为天然前景画框。',
      angle: 'Step back so the pointed plaster arch frames the subject in the lower third of the grid.',
      angleZh: '退后一步让尖拱门框住画面四周，人物落在九宫格下三分之一交点。',
      pose: 'Lean casually near one arch pillar holding your field notebook or coffee, looking past the frame.',
      poseZh: '轻靠拱门一侧柱边，手里拿着咖啡或地图，目光自然看向门洞外的绿荫。',
    },
  ],

  'seed:merlion-park': [
    {
      title: 'Classic Marina Bay Forced-Perspective Splash',
      titleZh: '鱼尾狮“接水/洗头”错位经典机位',
      lens: '1x Standard',
      bestLight: '17:30–19:15 Sunset & Blue Hour',
      framing: 'candid-walk',
      spot: 'Outer viewing pier jutting over the water just south of the main Merlion statue, with Marina Bay Sands behind.',
      spotZh: '鱼尾狮南侧延伸出水面的人行观景栈桥尽头，同框鱼尾狮水流与金沙酒店。',
      angle: 'Shoot from eye level and step left/right until the white water arc aligns cleanly with the subject’s palm or cup.',
      angleZh: '平视高度微调左右站位，让鱼尾狮喷出的白色水柱弧线刚好落入人物手心或杯口。',
      pose: 'Cup both hands toward the sky with a playful laugh, or hold an iced drink up to "catch" the water stream.',
      poseZh: '双手微捧朝向水流方向自然大笑，或举起饮料杯做“接水”趣味错位动作。',
    },
    {
      title: 'Jubilee Bridge Bayfront Silhouette',
      titleZh: '禧年桥金沙天际线剪影机位',
      lens: '2x Telephoto',
      bestLight: 'Blue Hour / Night Lights',
      framing: 'silhouette',
      spot: 'Wide pedestrian deck of Jubilee Bridge facing the lotus-shaped ArtScience Museum and Marina Bay skyline.',
      spotZh: '连接鱼尾狮的禧年桥宽阔步行桥面，面朝艺术科学博物馆与海湾天际线。',
      angle: 'Use 2x lens from 4 metres back, lowering exposure slightly (-0.3 EV) so city lights shimmer on the water.',
      angleZh: '后退 4 米用 2x 焦段，略压低曝光 -0.3 EV，突出海面波光与城市灯光。',
      pose: 'Rest both forearms on the harbour railing and turn 45° back over your shoulder toward the camera.',
      poseZh: '双臂轻搭海湾栏杆看海景，听到快门声时向后回眸 45°。',
    },
  ],

  'seed:chinatown': [
    {
      title: 'Buddha Tooth Relic Temple Rooftop & Street Axis',
      titleZh: '佛牙寺唐风红墙街角机位',
      lens: '2x Telephoto',
      bestLight: '16:00–17:45 Warm Afternoon',
      framing: 'symmetry',
      spot: 'Public sidewalk corner along South Bridge Road / Sago Street framing the Tang-style vermilion tiers.',
      spotZh: '硕莪街（Sago St）与桥南路交界人行道，以成排骑楼灯笼与朱红飞檐为背景。',
      angle: 'Switch to 2x lens at waist height to stack hanging lanterns in the foreground against the multi-tiered temple roof.',
      angleZh: '腰部高度使用 2x 长焦，利用前景灯笼串虚化衬托后方层叠的唐风飞檐。',
      pose: 'Cross along the pedestrian walkway looking at the shophouse windows while adjusting sunglasses or a camera strap.',
      poseZh: '沿斑马线或骑楼廊下自然走过，抬手整理墨镜或相机背带，营造电影街拍感。',
    },
    {
      title: 'Colorful Pastel Shophouse Five-Foot Way',
      titleZh: '牛车水彩色骑楼五脚基纵深机位',
      lens: '1x Standard',
      bestLight: 'Mid-morning Side Light',
      framing: 'low-angle',
      spot: 'Covered five-foot-way arcade along Pagoda Street or Kreta Ayer shophouses.',
      spotZh: '宝塔街或水车路彩色南洋骑楼连廊（五脚基）内，利用连续拱柱制造纵深。',
      angle: 'Align one side of the frame with the repeating painted pillars so leading lines draw straight to the subject.',
      angleZh: '贴近一侧骑楼柱列拍摄，让连续拱廊形成引导线汇聚到人物身上。',
      pose: 'Step out from behind a painted wooden shuttered window, looking sideways down the street.',
      poseZh: '站在百叶木窗旁微探出身子看向街尾，松弛又有故事感。',
    },
  ],

  'seed:botanic-gardens': [
    {
      title: 'Bandstand Gazebo Octagon Symphony',
      titleZh: '八角白色音乐亭绿茵中心机位',
      lens: '2x Portrait',
      bestLight: '08:00–09:30 or 17:00–18:15',
      framing: 'symmetry',
      spot: 'Bottom of the Ring Road lawn slope looking up at the 1930 white octagonal Bandstand ringed by yellow rain trees.',
      spotZh: '八角音乐亭草坡下方步道，仰看纯白亭身与四周环绕的古树。',
      angle: 'Shoot from knee height through foreground ferns using 2x lens for dreamy green bokeh.',
      angleZh: '膝盖高度隔着前景绿植使用 2x 人像焦段，拍出南洋庄园电影感虚化。',
      pose: 'Sit sideways on the top steps of the white gazebo or stroll across the gravel ring path holding a sunhat.',
      poseZh: '侧坐在白色凉亭台阶边缘，或在环形步道慢走轻扶帽檐。',
    },
    {
      title: 'Swan Lake Mist & Palm Reflection',
      titleZh: '天鹅湖棕榈水面倒影机位',
      lens: '1x Standard',
      bestLight: 'Early Morning Calm Water',
      framing: 'reflection',
      spot: 'Wooden lakeside viewing deck at Swan Lake where palm silhouettes mirror on still water.',
      spotZh: '天鹅湖木质亲水观景台边缘，清晨湖面如镜面般倒映棕榈树影。',
      angle: 'Invert your phone upside-down so the main lens sits inches above the deck railing for a wider water reflection.',
      angleZh: '将手机倒拿让镜头贴近栏杆低机位拍摄，最大化湖面对称倒影面积。',
      pose: 'Crouch or stand quietly in profile watching the water, hands tucked in pockets.',
      poseZh: '双手插兜侧身静看湖面，留出大面积绿意负空间。',
    },
  ],

  'seed:kampong-glam': [
    {
      title: 'Bussorah Street Palm-Framed Golden Dome',
      titleZh: '巴索拉街棕榈夹道金色穹顶对称机位',
      lens: '2x Telephoto',
      bestLight: '09:00–10:30 or 17:00–18:00',
      framing: 'symmetry',
      spot: 'Middle of pedestrianised Bussorah Street, 60 metres down from Masjid Sultan.',
      spotZh: '巴索拉步行街中段正中央，两侧彩绘骑楼与棕榈树对称夹出苏丹回教堂金顶。',
      angle: 'Use 2x or 3x telephoto at eye level — telephoto makes the golden dome loom dramatically large behind the palms!',
      angleZh: '务必切到 2x 或 3x 长焦平拍，空间压缩感会让远处金色穹顶在棕榈树间显得格外震撼！',
      pose: 'Walk briskly toward the camera down the centre of the pedestrian cobbles while looking at a shophouse balcony.',
      poseZh: '在石板步行街中央迎着镜头自然迈步，眼神看向一侧二楼彩色木窗。',
    },
    {
      title: 'Haji Lane Murals Wide-Angle Corner',
      titleZh: '哈芝巷涂鸦墙超广角潮拍机位',
      lens: '0.5x Ultra-Wide',
      bestLight: '15:30–17:30 Bright Shade',
      framing: 'low-angle',
      spot: 'Vibrant street-art alley corner on Haji Lane one block west of Arab Street.',
      spotZh: '哈芝巷转角满墙彩绘涂鸦处（避开机动车道，在步行窄巷内）。',
      angle: 'Hold phone at hip height with 0.5x ultra-wide angled slightly up from the corner.',
      angleZh: '胯部高度开启 0.5x 超广角斜向对角线构图，拉长腿部线条并收入整面涂鸦墙。',
      pose: 'Step one foot forward toward the lens, lean back slightly against the painted wall with arms crossed.',
      poseZh: '一只脚向镜头前迈半步，后背微靠涂鸦墙抱臂酷感街拍。',
    },
  ],

  'seed:colosseum': [
    {
      title: 'Via Nicola Salvi Upper Terrace Panorama',
      titleZh: '斗兽场上方悬崖矮墙全景网红机位',
      lens: '1x–2x Standard',
      bestLight: '07:30–09:00 Sunrise Gold',
      framing: 'over-shoulder',
      spot: 'Pedestrian sidewalk parapet along Via Nicola Salvi overlooking the Colosseum above Colosseo Metro.',
      spotZh: 'Colosseo 地铁站楼上 Via Nicola Salvi 人行步道石护栏旁，无遮挡俯看整座斗兽场。',
      angle: 'Shoot at 1.5x–2x along the stone wall diagonal so the travertine arches fill the entire background without street crowds.',
      angleZh: '顺着石护栏对角线用 1.5x–2x 拍摄，轻松避开底层人群，让斗兽场拱廊铺满背景。',
      pose: 'Stand beside the stone balustrade (never climb onto it), rest an elbow on the ledge with espresso or gelato, and glance back.',
      poseZh: '站在石护栏旁（勿攀爬），手肘轻搭栏面手拿冰淇淋或咖啡，微侧身回眸。',
    },
    {
      title: 'Giardinetto del Monte Oppio Olive-Tree Frame',
      titleZh: '奥皮奥山公园石柱橄榄树框景机位',
      lens: '2x Telephoto',
      bestLight: '17:00–18:30 Roman Sunset',
      framing: 'symmetry',
      spot: 'Shaded park path at Giardinetto del Monte Oppio framing the Colosseum between pines and travertine pillars.',
      spotZh: 'Monte Oppio 小公园林荫步道，透过罗马伞松与门柱框住远处的斗兽场。',
      angle: 'Step back 5 metres and zoom to 2x so the park gate columns create a natural dark border around the glowing amphitheatre.',
      angleZh: '后退 5 米用 2x 长焦，利用两侧暗调石柱形成画中画框景，突出夕阳下的暖金斗兽场。',
      pose: 'Stroll across the frame from left to right looking toward the Colosseum in clean silhouette.',
      poseZh: '从画框左侧向右侧横向漫步，目光投向斗兽场，抓拍侧影轮廓。',
    },
  ],

  'seed:sensoji': [
    {
      title: 'Under the Giant Kaminarimon Red Lantern',
      titleZh: '雷门 700 公斤大红灯笼仰拍机位',
      lens: '0.5x Ultra-Wide',
      bestLight: 'Blue Hour / Lantern Glow',
      framing: 'low-angle',
      spot: 'Directly on the public threshold pavement in front of Kaminarimon Gate, looking up at the carved dragon base.',
      spotZh: '雷门正前方公共石板地面，将巨大红灯笼与底部木雕金龙一同收入画面。',
      angle: 'Drop phone to chest/waist level on 0.5x ultra-wide tilted upward 45° so the crimson lantern dominates the upper frame.',
      angleZh: '手机降至胸腰高度开启 0.5x 仰拍 45°，避开地面人流，让大红灯笼充满上半画面。',
      pose: 'Look slightly past the camera with calm expression or hold an omikuji fortune slip at chest height.',
      poseZh: '手持浅草寺御守或签纸举在胸前微侧脸，柔和的灯笼红光非常显气色。',
    },
    {
      title: 'Five-Storey Pagoda & Hozomon Side Courtyard',
      titleZh: '五重塔与朱红廊柱错落机位',
      lens: '2x Telephoto',
      bestLight: '16:00–17:30 Late Afternoon',
      framing: 'over-shoulder',
      spot: 'Open courtyard west of Hozomon Gate where the five-storey pagoda rises cleanly above tiled eaves.',
      spotZh: '宝藏门西侧广场空地，可避开仲见世主街人潮，仰看五重塔与飞檐同框。',
      angle: 'Frame from slightly low angle at 2x so only temple roofs, sky, and subject appear in frame.',
      angleZh: '微蹲使用 2x 人像焦段，裁掉地面杂乱背景，只留人物与层叠朱红塔身。',
      pose: 'Turn 3/4 away looking up at the pagoda spire, letting wind catch your coat or sleeve.',
      poseZh: '四分之三背影抬头仰望五重塔尖，微风吹动衣角更有日系胶片感。',
    },
  ],

  'seed:montmartre': [
    {
      title: 'Rue de l’Abreuvoir Cobblestone Curve & Dome',
      titleZh: '阿布鲁瓦街粉红小屋与圣心堂穹顶机位',
      lens: '2x Telephoto',
      bestLight: '08:00–09:30 Morning Pastel',
      framing: 'candid-walk',
      spot: 'Cobblestone bend of Rue de l’Abreuvoir beside La Maison Rose, looking toward Sacré-Cœur’s dome peeking over ivy walls.',
      spotZh: '蒙马特最美鹅卵石弯道 Rue de l’Abreuvoir（粉红餐厅旁），常春藤墙后露出圣心堂白穹顶。',
      angle: 'Stand downslope on the sidewalk and shoot uphill at 2x to compress the curved cobblestones and white dome.',
      angleZh: '顺着斜坡人行道向上用 2x 拍摄，压缩弯曲石板路与远处洁白穹顶的距离。',
      pose: 'Walk leisurely down the sidewalk with a baguette or tote bag slung over one shoulder, smiling naturally.',
      poseZh: '单肩背帆布包或手拿法棍沿人行道轻松走下斜坡，抓拍法式松弛步态。',
    },
    {
      title: 'Sacré-Cœur Parvis Balustrade Over Paris',
      titleZh: '圣心堂前广场石栏俯瞰巴黎与白石立面',
      lens: '1x Standard',
      bestLight: 'Golden Hour Sunset',
      framing: 'low-angle',
      spot: 'Lower stone landing of the public parvis staircase with the blindingly white travertine domes rising behind.',
      spotZh: '圣心大教堂前广场中层石阶平台，背后是纯白石灰华三重穹顶。',
      angle: 'Low angle from three steps below the subject so the white domes tower cleanly against the blue Paris sky.',
      angleZh: '摄影师站在低三级台阶处微仰拍，让洁白教堂穹顶完整耸立在蓝天中。',
      pose: 'Sit sideways on the wide public stair edge (out of foot traffic) hugging one knee and looking over Paris.',
      poseZh: '在宽阔石阶侧边坐下（不挡行人通道），单手轻抱膝盖远眺巴黎屋顶。',
    },
  ],

  'seed:central-park': [
    {
      title: 'Bethesda Arcade Minton Ceiling Symmetry',
      titleZh: '毕士达拱廊金色花砖穹顶电影机位',
      lens: '1x or 0.5x Wide',
      bestLight: 'Anytime (Warm Interior Glow)',
      framing: 'symmetry',
      spot: 'Inside the lower sandstone passage of Bethesda Terrace looking out toward the Angel of the Waters fountain.',
      spotZh: '毕士达露台下层砂岩拱廊内部，朝向室外喷泉逆光框景。',
      angle: 'Centre the arched opening on the grid; expose for the ceiling tiles so the fountain outside glows softly.',
      angleZh: '将圆拱门洞严格居中，对焦头顶金色花砖天花板，让门外喷泉与绿树形成柔和逆光。',
      pose: 'Stand in silhouette near the arch threshold or walk inward while looking up at the Minton ceiling.',
      poseZh: '站在拱门明暗交界处抬头欣赏天花板，拍出经典纽约电影剧照感。',
    },
    {
      title: 'Bow Bridge & Lake Rowboat Frame',
      titleZh: '中央公园湖畔阶梯与喷泉全景机位',
      lens: '2x Portrait',
      bestLight: '16:00–17:30 Golden Reflection',
      framing: 'reflection',
      spot: 'Top of the grand carved sandstone staircases flanking Bethesda Terrace overlooking the fountain and lake.',
      spotZh: '毕士达两侧雕花砂岩大楼梯顶端，俯拍喷泉、湖面游船与林际线。',
      angle: 'Shoot downward along the carved balustrade diagonal at 1.5x–2x.',
      angleZh: '顺着雕花砂岩扶手由高向低俯拍 1.5x，将人物、雕花栏杆与湖面同框。',
      pose: 'Descend the stone steps slowly with one hand gliding along the sandstone railing.',
      poseZh: '一只手轻抚砂岩雕花扶手缓步下楼，眼神看向湖面。',
    },
  ],

  'seed:tower-bridge': [
    {
      title: 'Shad Thames Cobblestone Canyon Frame',
      titleZh: 'Shad Thames 红砖峡谷框景塔桥机位',
      lens: '2x Telephoto',
      bestLight: '09:00–11:00 or Blue Hour',
      framing: 'symmetry',
      spot: 'Pedestrianized Shad Thames warehouse lane where overhead iron gangways frame one Gothic tower of Tower Bridge.',
      spotZh: '南岸 Shad Thames 维多利亚红砖仓库步行窄街，空中铁栈桥刚好框住塔桥北塔。',
      angle: 'Stand mid-lane and zoom to 2x so the brick walls and overhead catwalks squeeze around the Gothic tower.',
      angleZh: '站在步行巷正中切 2x 长焦，利用两侧红砖墙与空中连廊夹出远处的哥特式桥塔。',
      pose: 'Lean against the vintage brick wall in a trench coat or jacket, looking down the lane.',
      poseZh: '微靠红砖墙侧身看向前方巷口，英伦复古氛围感拉满。',
    },
    {
      title: 'Queen’s Walk Girl-with-Dolphin Riverfront Angle',
      titleZh: '泰晤士河南岸女皇步道全景斜角机位',
      lens: '1x Standard',
      bestLight: 'Sunset & Twilight Illumination',
      framing: 'over-shoulder',
      spot: 'South Bank riverside promenade (Queen’s Walk) just east or west of the south bridge pier.',
      spotZh: '泰晤士河南岸滨河步道（Queen’s Walk），45° 斜角完整收纳双塔与蓝白悬索。',
      angle: 'Shoot at chest height placing the twin bridge towers across the upper-right two thirds of the frame.',
      angleZh: '胸口高度拍摄，让双子桥塔与蓝白铁链横跨画面右上三分之二区域。',
      pose: 'Walk briskly along the stone embankment holding a warm drink, hair catching the river breeze.',
      poseZh: '沿河岸石栏自然走动，手捧热饮借河风吹动发丝抓拍。',
    },
  ],

  'seed:giza': [
    {
      title: 'Sphinx Profile & Khafre Pyramid Alignment',
      titleZh: '狮身人面像侧颜与哈夫拉金字塔同框机位',
      lens: '1x–2x Standard',
      bestLight: '08:00–09:30 Desert Morning',
      framing: 'over-shoulder',
      spot: 'Public viewing terrace beside the Sphinx Valley Temple aligning the Sphinx’s profile with Khafre’s pyramid apex.',
      spotZh: '狮身人面像公共观景露台右侧，让狮身侧脸与后方哈夫拉金字塔尖错位重叠。',
      angle: 'Shoot at 1.5x from slightly low height so the desert horizon cuts cleanly below the monuments.',
      angleZh: '微低机位用 1.5x 焦段，压低地平线让金字塔尖与狮身人面像充满背景。',
      pose: 'Stand in 3/4 profile shading your eyes against the desert sun or adjusting a linen scarf.',
      poseZh: '戴草帽或亚麻围巾侧身远眺金字塔，抬手轻遮阳光更具探险电影感。',
    },
    {
      title: 'Panoramic Nine-Pyramids Desert Ridge',
      titleZh: '吉萨高原全景沙丘远眺机位',
      lens: '2x–3x Telephoto',
      bestLight: '16:00–17:15 Golden Dust Hour',
      framing: 'silhouette',
      spot: 'Designated Panorama Point south-west on the plateau overlooking the diagonal line of Great Pyramids.',
      spotZh: '高原西南部官方全景台（Panorama Point），一字排开远眺三座大金字塔。',
      angle: 'Zoom to 3x telephoto from 8 metres back — compression makes the pyramids rise toweringly behind you!',
      angleZh: '摄影师退后 8 米开启 3x 长焦，强烈的空间压缩感会让背后的金字塔显得无比宏伟！',
      pose: 'Walk slowly across the sandy ridge perpendicular to the lens, letting golden light rim your silhouette.',
      poseZh: '横向走过沙坡剪影线，让夕阳金光勾勒人物轮廓。',
    },
  ],

  'seed:sydney-opera': [
    {
      title: 'Monumental Steps Ceramic Chevron Close-Up',
      titleZh: '歌剧院大台阶瑞典瓷砖贝壳仰拍机位',
      lens: '0.5x Ultra-Wide',
      bestLight: '16:30–18:30 Harbour Sunset',
      framing: 'low-angle',
      spot: 'Middle landing of the public Monumental Steps right beneath the soaring white ceramic roof sails.',
      spotZh: '悉尼歌剧院前广场公共大台阶中层平台，紧贴巨大白色瓷砖帆顶下方。',
      angle: 'Drop to knee level with 0.5x ultra-wide so the geometric rib arches curve dramatically overhead against deep blue sky.',
      angleZh: '膝盖高度开启 0.5x 超广角仰拍，让百万片瑞典瓷砖拼成的人字纹帆顶在头顶展开。',
      pose: 'Pause mid-step climbing the grand stairs, looking back down toward Circular Quay.',
      poseZh: '拾级而上时停步回望环形码头海风，线条干净利落。',
    },
    {
      title: 'Mrs Macquarie’s / Overseas Passenger Terminal Classic Frame',
      titleZh: '环形码头西岸海湾全景同框机位',
      lens: '2x Telephoto',
      bestLight: 'Golden Hour & Blue Hour',
      framing: 'reflection',
      spot: 'Public waterfront promenade along Campbells Cove / Circular Quay West directly across the water.',
      spotZh: '环形码头西侧（Campbells Cove）公共滨海栈道，隔海正对整座歌剧院白色风帆。',
      angle: 'Use 2x lens resting on the harbour rail so ferry wakes shimmer in the foreground.',
      angleZh: '依靠海边栏杆使用 2x 焦段，纳入海面渡轮波光与完整歌剧院侧影。',
      pose: 'Sit on the harbour seawall bench or lean on the balustrade enjoying the sea breeze in side profile.',
      poseZh: '轻倚海滨栏杆侧脸吹海风，背景是毫无遮挡的白色风帆。',
    },
  ],

  'seed:unesco-angkor': [
    {
      title: 'Northern Reflection Pond Lotus Sunrise',
      titleZh: '吴哥窟北池睡莲五塔倒影机位',
      lens: '1x Standard',
      bestLight: '05:45–07:00 Sunrise Glow',
      framing: 'reflection',
      spot: 'Grassy public bank along the Northern Reflection Pond inside the outer enclosure, facing the five sandstone lotus towers.',
      spotZh: '西参道内侧北反射池（Northern Pond）岸边草地，五座石塔完整倒映在睡莲水面。',
      angle: 'Hold phone inches above water level (inverted phone trick) for mirror-perfect double towers.',
      angleZh: '将手机倒置贴近水面高度拍摄，拍出上下完全对称的双倍五塔奇观。',
      pose: 'Stand quietly at the pond edge in side silhouette watching the sky turn violet and gold.',
      poseZh: '在池畔侧身静立看晨光染红天际，剪影克制而神圣。',
    },
    {
      title: 'Outer Cloister Sandstone Pillar Corridor',
      titleZh: '外回廊千柱光影纵深机位',
      lens: '2x Telephoto',
      bestLight: '09:00–10:30 Slanted Sunbeams',
      framing: 'symmetry',
      spot: 'Long square-pillared sandstone gallery along the western outer cloister where sunlight slices into bars.',
      spotZh: '外层回廊方形砂岩柱长廊，晨光斜射进石柱间形成明暗交替光束。',
      angle: 'Shoot straight down the colonnade axis at 2x so dozens of stone frames recede into shadow.',
      angleZh: '沿石柱回廊中轴用 2x 拍摄，让层层叠叠的石门框向远方无限延伸。',
      pose: 'Step slowly from shadow into a shaft of sunlight without touching the ancient bas-reliefs.',
      poseZh: '从阴影迈入一道斜射阳光中（切勿触碰壁画浮雕），光影层次极佳。',
    },
  ],

  'seed:unesco-kiyomizu': [
    {
      title: 'Okunoin Walkway Overlooking the Wooden Stage & Kyoto',
      titleZh: '奥之院回望清水舞台与京都塔经典机位',
      lens: '1x–2x Standard',
      bestLight: '16:00–17:30 Sunset',
      framing: 'over-shoulder',
      spot: 'Public wooden veranda of Okunoin Hall looking directly across the maple ravine at the main 1633 Kiyomizu stage.',
      spotZh: '奥之院木质走廊观景处，隔着枫叶山谷回拍悬空的清水大舞台与远方京都市景。',
      angle: 'Hold camera slightly high at 1.5x to layer foreground maple leaves, the wooden stage, and Kyoto skyline.',
      angleZh: '略抬高手机用 1.5x 焦段，将近景枝叶、中景木造舞台与远景京都天际线叠成三层画面。',
      pose: 'Stand against the wooden railing looking toward the main hall, showing a graceful 3/4 back profile.',
      poseZh: '扶着木栏杆远望本堂舞台，拍四分之三侧背影最有古都意境。',
    },
    {
      title: 'Niōmon Vermilion Gate & Stone Steps',
      titleZh: '仁王门朱红大门石阶仰拍机位',
      lens: '2x Telephoto',
      bestLight: '07:00–08:30 Quiet Morning',
      framing: 'low-angle',
      spot: 'Foot of the wide stone steps leading up to the bright vermilion two-storey Niōmon entrance gate.',
      spotZh: '入口处朱红色仁王门宽阔石阶下方。',
      angle: 'Shoot upward at 2x from the base of the stairs to crop out side shops and highlight the vermilion timber.',
      angleZh: '从石阶下方用 2x 仰拍，干净裁掉两侧杂物，凸显朱红门楼与蓝天。',
      pose: 'Pause halfway up the steps and turn slightly back as if inviting the viewer upward.',
      poseZh: '走到石阶中段轻转身回看镜头，动感自然。',
    },
  ],

  'seed:unesco-mutianyu': [
    {
      title: 'Watchtower 14 to 20 S-Curve Ridge Panorama',
      titleZh: '慕田峪 14–20 号敌楼巨龙 S 弯脊线机位',
      lens: '2x–3x Telephoto',
      bestLight: '15:30–17:30 Golden Ridge Light',
      framing: 'over-shoulder',
      spot: 'Open platform beside Watchtower 15 looking west toward the dramatic S-curve climbing up toward Hero’s Slope.',
      spotZh: '15 号敌楼旁宽阔平台，向西远眺城墙沿山脊蜿蜒攀升的 S 形大弯道。',
      angle: 'Use 2x–3x telephoto to compress five watchtowers snaking across successive mountain peaks!',
      angleZh: '用 2x–3x 长焦拍摄，空间压缩会让五六座敌楼在群山之巅层层叠叠宛如巨龙！',
      pose: 'Stand beside the inner crenellated parapet (never sit or climb on battlements) gazing along the ridge.',
      poseZh: '站在垛口内侧石砖步道旁（切勿攀坐城垛），侧身远眺连绵山脊。',
    },
    {
      title: 'Watchtower Stone Arch Window Frame',
      titleZh: '敌楼石拱券门洞画中画机位',
      lens: '1x Standard',
      bestLight: 'Mid-morning / Late Afternoon',
      framing: 'symmetry',
      spot: 'Inside a stone watchtower chamber shooting outward through an arched brick window opening onto the wall.',
      spotZh: '敌楼内部透过砖石拱窗向外框拍蜿蜒城墙与山林。',
      angle: 'Tap to expose on the sunlit Great Wall outside so the interior brick arch forms a moody dark frame.',
      angleZh: '点击窗外阳光下的城墙测光，让室内砖拱自然压暗形成高级画框。',
      pose: 'Stand framed in the arched doorway in clean side silhouette.',
      poseZh: '侧身站在砖石拱门中央拍剪影，故事感十足。',
    },
  ],

  'seed:unesco-taj-mahal': [
    {
      title: 'Great Gate (Darwaza-i-Rauza) Dark Arch Reveal',
      titleZh: '泰姬陵红砂岩大门黑框初见机位',
      lens: '1x–2x Standard',
      bestLight: '06:15–07:30 Blush Dawn',
      framing: 'symmetry',
      spot: 'Inside the vaulted red-sandstone main gateway framing the white marble Taj Mahal dead-centre.',
      spotZh: '红砂岩正门（Great Gate）拱洞内中轴线，象牙白泰姬陵恰好嵌在深色门洞正中。',
      angle: 'Center the pointed Mughal arch symmetrically and expose for the sunlit white marble dome.',
      angleZh: '严格居中对称构图，对焦亮部洁白大理石圆顶，让门洞化作深邃暗框。',
      pose: 'Walk forward into the edge of light facing the mausoleum for a timeless silhouette.',
      poseZh: '面向泰姬陵站在门洞光影边缘拍背影剪影，无需露脸也极具大片感。',
    },
    {
      title: 'Side Mosque Red-Sandstone Archway Perspective',
      titleZh: '西侧清真寺红砂岩拱廊侧拍机位',
      lens: '1x Standard',
      bestLight: '07:30–09:00 Soft Morning',
      framing: 'over-shoulder',
      spot: 'Public courtyard beside the western red-sandstone mosque looking diagonally back at the marble plinth.',
      spotZh: '主陵西侧红砂岩建筑外廊，斜向避开中轴人群仰拍白玉陵寝。',
      angle: 'Frame one scalloped red arch on the left edge contrasting warm red sandstone with cool white Makrana marble.',
      angleZh: '利用左侧一角红色花瓣拱门作前景，红白冷暖撞色极为出片。',
      pose: 'Gaze softly across the courtyard with hands lightly clasped or adjusting a shawl.',
      poseZh: '轻拢披肩侧看洁白穹顶，柔和晨光下肤质通透。',
    },
  ],

  'seed:unesco-acropolis': [
    {
      title: 'Areopagus Hill Twilight Viewpoint',
      titleZh: '战神山礁石回望雅典卫城全景机位',
      lens: '2x Telephoto',
      bestLight: '18:00–19:30 Golden & Blue Hour',
      framing: 'over-shoulder',
      spot: 'Flat public pathway near the foot of Areopagus Hill looking straight across at the Propylaea and Parthenon.',
      spotZh: '卫城入口外战神山（Areopagus）平缓观景步道，正对山门与帕特农神庙全貌。',
      angle: 'Shoot at 2x when warm sunset light hits the Pentelic marble columns.',
      angleZh: '日落时分用 2x 焦段，捕捉夕阳将大理石柱染成蜜金色的瞬间。',
      pose: 'Stand in calm side profile with wind catching a light linen shirt against the ancient citadel.',
      poseZh: '穿浅色亚麻衬衫侧身迎风远眺卫城，干净纯粹。',
    },
  ],

  'seed:unesco-stonehenge': [
    {
      title: 'Heel Stone Axis Grass-Level Wide Shot',
      titleZh: '巨石阵夏至轴线草地低角度机位',
      lens: '2x Telephoto',
      bestLight: 'Late Afternoon Low Sun',
      framing: 'low-angle',
      spot: 'Designated north-east visitor footpath where the sarsen trilithon gaps let low sunbeams pierce through.',
      spotZh: '官方东北侧环形步道（严禁跨过护绳），低斜阳光刚好穿过三石塔缝隙。',
      angle: 'Lower the camera to waist height at 2x so green Wiltshire turf meets dramatic cloudscapes.',
      angleZh: '腰部高度用 2x 压缩草坡与巨石比例，凸显旷野苍茫感。',
      pose: 'Walk along the outer grassy path pulling your coat collar lightly against the Salisbury breeze.',
      poseZh: '沿外围步道慢走，手轻扶风衣领口逆风抓拍。',
    },
  ],

  'seed:unesco-statue-liberty': [
    {
      title: 'Flagpole Plaza Star-Fort Bastion Upward Angle',
      titleZh: '自由女神星形要塞棱角仰拍机位',
      lens: '0.5x or 1x',
      bestLight: '10:00–12:00 East Sun on Face',
      framing: 'low-angle',
      spot: 'Public waterfront promenade at the granite point of old Fort Wood southeast of the statue.',
      spotZh: '自由岛东南侧海滨步道，正对星形花岗岩古堡尖角与女神正面。',
      angle: 'Drop low on 1x or 0.5x so the sharp granite fort point leads straight up to the raised torch.',
      angleZh: '蹲低用 1x 或 0.5x 顺着星形堡垒石角向上引导至高举的火炬。',
      pose: 'Lean lightly against the harbour rail with Manhattan’s skyline across the bay, smiling over your shoulder.',
      poseZh: '倚靠海港栏杆回眸一笑，一侧是铜绿女神像，另一侧可拍曼哈顿天际线。',
    },
  ],

  'seed:unesco-machu-picchu': [
    {
      title: 'Guardian’s Hut Upper Terrace Classic Postcard',
      titleZh: '守望者小屋梯田与瓦伊纳比丘全景机位',
      lens: '1x Standard',
      bestLight: '07:30–09:00 Lifting Cloud Mist',
      framing: 'over-shoulder',
      spot: 'Designated upper agricultural terrace platform beside the thatched Guardian’s Hut on Circuit 1.',
      spotZh: '1 号游览线守望者草屋旁官方观景梯田平台（严格留在步道内）。',
      angle: 'Hold camera slightly above eye level at 1x to capture both the stone citadel below and Huayna Picchu peak.',
      angleZh: '略高于眼平线用 1x 广角，完整纳入脚下印加石城与高耸的瓦伊纳比丘峰。',
      pose: 'Sit calmly on the designated stone step edge looking out as morning clouds drift across the Urubamba gorge.',
      poseZh: '在允许停留的石阶边缘坐下远望云雾掠过山谷，拍辽阔天地间的探索背影。',
    },
  ],

  'seed:airport-sin': [
    {
      title: 'Jewel L2/L3 Canopy Bridge + Skytrain Passing Vortex',
      titleZh: '星耀樟宜雨漩涡与空中轻轨同框神仙机位',
      lens: '0.5x Ultra-Wide',
      bestLight: '11:00–15:00 Sunbeam or Evening Light Show',
      framing: 'symmetry',
      spot: 'Public landside Level 2 or Level 3 terraced viewing balcony directly opposite the elevated Skytrain track.',
      spotZh: '无需机票！星耀樟宜（Jewel）公共区 2 楼或 3 楼正对轻轨轨道的森林谷观景露台。',
      angle: 'Switch to 0.5x vertical mode, centre the 40m Rain Vortex oculus, and snap the shutter right as the Skytrain glides across!',
      angleZh: '开启 0.5x 竖屏居中对准 40 米瀑布穹顶，耐心等待每几分钟一趟的 Skytrain 列车驶过瞬间连拍！',
      pose: 'Stand at the glass balustrade in side profile looking up toward the falling mist.',
      poseZh: '贴近玻璃护栏侧身抬头望向倾泻而下的水幕，科幻森林大片感拉满。',
    },
    {
      title: 'Shiseido Forest Valley Stepped Stone Trail',
      titleZh: '森林谷层叠绿植步道仰拍机位',
      lens: '1x Standard',
      bestLight: 'Daylight',
      framing: 'low-angle',
      spot: 'Public stepped stone footpath winding through indoor palms with the glass torus grid overhead.',
      spotZh: '星耀樟宜一至二层室内热带步道石阶转角。',
      angle: 'Shoot upward from three steps below so lush ferns frame the subject and geometric glass dome.',
      angleZh: '站在低三级石阶处仰拍，让热带蕨类与钻石玻璃穹顶共同框住人物。',
      pose: 'Rest your hand on a carry-on suitcase handle or camera strap mid-step like an explorer in transit.',
      poseZh: '单手轻扶登机箱拉杆或背着双肩包回眸，完美契合旅行出发仪式感。',
    },
  ],

  'seed:airport-hnd': [
    {
      title: 'Terminal 3 Free 5F Rooftop Runway Sunset',
      titleZh: '羽田 T3 五楼免费露天观景台跑道晚霞机位',
      lens: '2x–3x Telephoto',
      bestLight: '16:30–18:00 Sunset & Apron Lights',
      framing: 'silhouette',
      spot: 'Free public 5th-floor open-air Observation Deck at Terminal 3 overlooking widebody jets and Tokyo Bay.',
      spotZh: 'T3 航站楼安检前 5 楼免费露天展望台，直面停机坪宽体客机与东京湾晚霞。',
      angle: 'Use 2x–3x telephoto through the clean cable gaps so tailfins and runway lights glow softly behind you.',
      angleZh: '用 2x–3x 长焦对焦人物，让后方一排客机垂尾与跑道助航灯化作梦幻光斑。',
      pose: 'Lean lightly on the wooden deck rail holding a warm canned coffee, watching a jet taxi past.',
      poseZh: '手拿热饮轻靠展望台木栏杆目送飞机滑行，日剧感十足。',
    },
    {
      title: '4F Edo Koji Wooden Nihonbashi Bridge',
      titleZh: '羽田四楼江户小路日本桥木构机位',
      lens: '1x Standard',
      bestLight: 'Anytime (Warm Lantern Glow)',
      framing: 'symmetry',
      spot: 'Public 4th-floor landside replica of historic cypress-wood Nihonbashi Bridge inside Terminal 3.',
      spotZh: 'T3 安检前 4 楼“江户小路”桧木复刻版日本桥上。',
      angle: 'Centre the wooden bridge rails leading up to the terminal’s modern ceiling trusses — Edo meets aviation!',
      angleZh: '在桥下对称仰拍，让桧木古桥与现代航站楼钢结构屋顶形成古今碰撞。',
      pose: 'Stand mid-bridge leaning slightly toward the cypress rail with a gentle smile.',
      poseZh: '站在木桥中央微倾身扶着桧木桥栏微笑。',
    },
  ],

  'seed:airport-pek': [
    {
      title: 'T3 Imperial Red-to-Gold Dragon Roof Spine',
      titleZh: '首都机场 T3 红金渐变龙鳞天窗中轴机位',
      lens: '0.5x Ultra-Wide',
      bestLight: '08:00–11:00 Morning Sunbeams',
      framing: 'symmetry',
      spot: 'Public 4F landside departures check-in hall aligned precisely down the central skylight axis.',
      spotZh: 'T3 公共出发大厅中央轴线，头顶是由中国红渐变为琉璃金的三角“龙鳞”天窗。',
      angle: 'Point 0.5x ultra-wide slightly upward along the central spine so the soaring red ribs converge to infinity.',
      angleZh: '开启 0.5x 超广角沿大厅中轴微仰拍，让两侧红色立柱与龙鳞天窗向远处震撼汇聚。',
      pose: 'Stride confidently forward pulling a cabin roller bag down the gleaming terrazzo floor.',
      poseZh: '拉着登机箱沿光洁地面自信大步向前走，连拍迈步瞬间。',
    },
  ],

  'seed:airport-jfk': [
    {
      title: '1962 TWA Flight Center Chili-Red Sunken Lounge',
      titleZh: 'JFK 1962 复古红丝绒下沉休息厅对称机位',
      lens: '1x or 0.5x Wide',
      bestLight: 'Bright Daylight Through Glass Curtain',
      framing: 'symmetry',
      spot: 'Publicly accessible TWA Center lobby overlooking the chili-red sunken lounge and tarmac window wall.',
      spotZh: '对公众免费开放的 TWA Flight Center 大厅，俯看标志性辣椒红弧形下沉沙发与停机坪复古客机。',
      angle: 'Stand dead-centre at the top of the red carpeted steps for a pure Wes Anderson mid-century symmetrical frame.',
      angleZh: '站在红毯台阶正中央严格对称俯拍，一秒拍出《布达佩斯大饭店》复古胶片构图！',
      pose: 'Sit relaxed on the curved chili-red banquette crossing your legs and glancing toward the vintage Connie aircraft outside.',
      poseZh: '优雅坐在红色弧形沙发上交叠双腿，侧头望向窗外 1958 年复古螺旋桨客机。',
    },
    {
      title: 'Iconic Curved White Flight Tube Corridor',
      titleZh: 'TWA 纯白流线型太空感时光走廊',
      lens: '0.5x Ultra-Wide',
      bestLight: 'Anytime',
      framing: 'candid-walk',
      spot: 'Curved white concrete-and-red-carpet tunnel originally walked by 1960s jet-set passengers.',
      spotZh: 'TWA 标志性红地毯纯白弧形混凝土通道内。',
      angle: 'Shoot low from behind along the curve so the seamless white shell wraps completely around the frame.',
      angleZh: '低角度顺着通道弧度拍摄，让毫无直角的纯白壳体包裹整个画面。',
      pose: 'Walk away down the red carpet and look back over your shoulder mid-stride.',
      poseZh: '沿红毯向前走去，在弧道转弯处回头看镜头。',
    },
  ],

  'seed:airport-cdg': [
    {
      title: 'Terminal 1 Futuristic Criss-Cross Glass Tubes',
      titleZh: '戴高乐 T1 复古科幻交叉透明扶梯管机位',
      lens: '0.5x Ultra-Wide',
      bestLight: 'Daylight Skywell',
      framing: 'low-angle',
      spot: 'Public Terminal 1 central concrete atrium ring looking across the crisscrossing Plexiglas escalator tubes.',
      spotZh: '戴高乐 T1 中央圆形天井公共环廊，背景是纵横交错的透明圆管扶梯。',
      angle: 'Use 0.5x wide from a low corner so the diagonal glass tubes slice dramatically across the circular sky.',
      angleZh: '低机位 0.5x 广角对角线仰拍，让透明扶梯管道在圆形天空下交织出赛博科幻感。',
      pose: 'Ride or stand facing the glass balustrade in sleek monochrome attire, looking upward.',
      poseZh: '穿简约纯色外套扶栏仰望圆形天空，高级冷调工业风。',
    },
  ],

  'seed:airport-lhr': [
    {
      title: 'Terminal 5 Waveform Steel Atrium Plaza',
      titleZh: '希思罗 T5 巨型单跨波浪钢构玻璃大厅机位',
      lens: '0.5x Ultra-Wide',
      bestLight: 'Late Afternoon West Sun',
      framing: 'low-angle',
      spot: 'Public landside upper departures concourse beneath Richard Rogers’s soaring bowstring steel trusses.',
      spotZh: '希思罗 T5 安检前公共出发大厅玻璃幕墙旁，西晒阳光斜穿巨型钢桁架。',
      angle: 'Shoot diagonally toward the multi-storey glass curtain wall at 0.5x to capture sky, steel trees, and movement.',
      angleZh: '对着多层通高玻璃幕墙用 0.5x 斜拍，收入天空云层与宏伟钢结构树柱。',
      pose: 'Pause with passport wallet in hand looking out through the glass facade.',
      poseZh: '手持护照夹驻足望向幕墙外的伦敦天空。',
    },
  ],

  'seed:airport-dxb': [
    {
      title: 'Terminal 3 Silver Aerofoil Arches & Palm Boulevard',
      titleZh: '迪拜 T3 银翼流线拱顶大道机位',
      lens: '1x Standard',
      bestLight: 'Golden Hour / Illuminated Dusk',
      framing: 'low-angle',
      spot: 'Public landside drop-off promenade or Metro skybridge framing DXB’s sweeping silver wing arches.',
      spotZh: '迪拜机场公共陆侧连廊或地铁天桥，同框银色机翼形拱顶与棕榈树。',
      angle: 'Shoot slightly upward at 1x along the curved silver ribs.',
      angleZh: '顺着银色流线型拱肋微仰拍 1x，凸显沙漠航空枢纽的未来感。',
      pose: 'Adjust sunglasses while walking briskly with carry-on luggage.',
      poseZh: '推着行李单手摘戴墨镜自然迈步。',
    },
  ],

  'seed:airport-syd': [
    {
      title: 'Botany Bay Foreshore Low-Flying Approach Shot',
      titleZh: '悉尼机场植物学湾沙滩飞机低空掠顶机位',
      lens: '2x Telephoto',
      bestLight: '15:30–17:30 Sunny Bay Light',
      framing: 'low-angle',
      spot: 'Public sandy foreshore along Botany Bay (Beach Rd / Shep’s Mound public viewing area) near the runway threshold.',
      spotZh: '悉尼机场旁 Botany Bay 公共海滩步道或官方观机高地（Shep’s Mound），飞机伴海景起降。',
      angle: 'Use burst mode at 2x from low beach angle as an airliner lines up above the blue bay water.',
      angleZh: '低角度开启 2x 连拍模式，抓拍客机从蔚蓝海湾上空滑翔而过的瞬间。',
      pose: 'Stand barefoot or casual on the sand looking up at the passing jet with arms open.',
      poseZh: '站在海风沙滩上抬头仰望掠过的客机，阳光活力感十足。',
    },
  ],

  'seed:airport-lcy': [
    {
      title: 'Royal Albert Dock Waterfront & Canary Wharf Frame',
      titleZh: '伦敦城市机场维多利亚船坞水面飞机同框机位',
      lens: '2x Telephoto',
      bestLight: 'Dusk Skyline Reflections',
      framing: 'reflection',
      spot: 'Free public dockside promenade across the water basin facing parked regional jets and Canary Wharf towers.',
      spotZh: '皇家船坞对岸免费公共滨水步道，隔着平静船坞水面直看停机坪支线客机与金融城摩天楼。',
      angle: 'Shoot at 2x across the dock water to stack water reflections, aircraft, and skyscrapers in one frame.',
      angleZh: '隔水开启 2x 长焦，把水面波光、客机与金丝雀码头摩天楼叠进同一画面。',
      pose: 'Walk along the historic Victorian granite quay edge with hands in coat pockets.',
      poseZh: '双手插在大衣口袋沿百年花岗岩码头慢走。',
    },
  ],

  'seed:airport-xsp': [
    {
      title: 'The Oval Colonial Rain-Tree & Heritage Terminal Lane',
      titleZh: '实里达黑白洋房雨树大道南洋复古机位',
      lens: '2x Portrait',
      bestLight: '16:30–18:00 Dappled Sunlight',
      framing: 'candid-walk',
      spot: 'Public tree-lined lane at Seletar Aerospace Park beside conserved 1930s black-and-white aviation bungalows.',
      spotZh: '实里达航空园公共雨树林荫道与 1930 年代黑白殖民风飞行员洋房外。',
      angle: 'Shoot down the canopy road at 2x for lush tropical tunnel bokeh.',
      angleZh: '顺着巨大雨树拱廊用 2x 拍摄，绿荫光斑极具南洋复古电影感。',
      pose: 'Pause beside the white garden fence glancing up toward a passing propeller plane.',
      poseZh: '停在白色花园篱笆旁抬头看螺旋桨小飞机掠过树梢。',
    },
  ],
};

/**
 * Smart category & geography fallback when a place is not in SEED_PHOTO_SPOTS
 * and Gemini API is not enabled. Tailored to the real place's category & name.
 */
const ALL_CURATED_LANDMARKS = [...DEMO_LOCATIONS, ...WORLD_DEMO_LOCATIONS, ...UNESCO_LOCATIONS, ...AIRPORT_LOCATIONS];

function approxMetres(a, b) {
  if (!Number.isFinite(a?.lat) || !Number.isFinite(a?.lng) || !Number.isFinite(b?.lat) || !Number.isFinite(b?.lng)) {
    return Infinity;
  }
  const R = 6371000;
  const p = Math.PI / 180;
  const dLat = (b.lat - a.lat) * p;
  const dLng = (b.lng - a.lng) * p;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * p) * Math.cos(b.lat * p) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function buildDefaultPhotoSpots(place = {}) {
  const seeded = SEED_PHOTO_SPOTS[place.placeId];
  if (seeded) return seeded;

  if (place.iata) {
    const byIata = SEED_PHOTO_SPOTS[`seed:airport-${String(place.iata).toLowerCase()}`];
    if (byIata) return byIata;
  }

  // Also match live Google Places markers that sit right on a curated landmark (e.g. Fort Canning Park, Merlion, Senso-ji)
  if (Number.isFinite(place.lat) && Number.isFinite(place.lng)) {
    const nearbySeed = ALL_CURATED_LANDMARKS.find(
      (s) => SEED_PHOTO_SPOTS[s.placeId] && approxMetres(s, place) <= 450
    );
    if (nearbySeed) return SEED_PHOTO_SPOTS[nearbySeed.placeId];
  }

  const name = place.name || 'this landmark';
  const cat = place.category || 'landmark';

  if (cat === 'airport' || place.iata) {
    const code = place.iata ? `${place.iata} ` : '';
    return [
      {
        title: `${code}Glass Curtain & Sky Canopy Angle`,
        titleZh: `${code}航站楼玻璃幕墙与天际线仰拍`,
        lens: '0.5x Ultra-Wide',
        bestLight: 'Morning or Golden Hour',
        framing: 'low-angle',
        spot: `Public landside departures hall or exterior drop-off canopy at ${name}.`,
        spotZh: `${name} 安检前公共出发大厅高挑玻璃幕墙或落客雨棚下。`,
        angle: 'Lower phone to waist height with 0.5x ultra-wide angled 35° upward so structural roof ribs frame the sky.',
        angleZh: '手机降至腰部开启 0.5x 超广角向上仰拍 35°，让航站楼几何钢构屋顶框住蓝天。',
        pose: 'Walk briskly alongside your carry-on bag and glance sideways toward the glass facade mid-stride.',
        poseZh: '单手推着登机箱自然迈步，边走边侧头望向窗外天空，抓拍出发松弛感。',
      },
      {
        title: 'Public Observation Deck / Departures Board Shot',
        titleZh: '航班信息屏 / 公共观景窗氛围感机位',
        lens: '2x Portrait',
        bestLight: 'Anytime',
        framing: 'over-shoulder',
        spot: `Public observation window or beneath the main flight departures board at ${name}.`,
        spotZh: `${name} 公共观景玻璃窗前或大厅航班动态大屏下方。`,
        angle: 'Step back 3 metres and shoot at 2x over the shoulder so flight rows or tailfins blur softly in the background.',
        angleZh: '后退 3 米使用 2x 人像焦段越肩拍摄，让航班信息屏或窗外机坪化作柔和背景虚化。',
        pose: 'Hold your passport or coffee at chest height, turning 45° back toward the lens with a relaxed smile.',
        poseZh: '手拿护照夹或咖啡在胸前，四分之三侧身回眸一笑。',
      },
    ];
  }

  if (cat === 'nature') {
    return [
      {
        title: 'Foreground Foliage Depth Frame',
        titleZh: '前景绿叶虚化电影感框景机位',
        lens: '2x Portrait',
        bestLight: '08:00–10:00 or 16:30–18:00',
        framing: 'over-shoulder',
        spot: `Shaded public trail bend or open lawn vista inside ${name}.`,
        spotZh: `${name} 公共林荫步道转弯处或开阔草坪边缘。`,
        angle: 'Hold one sunlit leaf or branch close to the edge of the lens at 2x to create natural golden-green foreground bokeh.',
        angleZh: '用 2x 焦段隔着近处一片透光树叶拍摄，制造自然的黄绿前景光斑。',
        pose: 'Walk slowly down the path looking up into the canopy, letting dappled light fall across your shoulder.',
        poseZh: '沿步道慢走抬头看树冠光影，让斑驳阳光自然落在肩头。',
      },
      {
        title: 'Low-Angle Canopy & Sky Horizon',
        titleZh: '低机位大树冠与天空留白机位',
        lens: '0.5x Ultra-Wide',
        bestLight: 'Golden Hour Backlight',
        framing: 'low-angle',
        spot: `Beside the oldest heritage tree, water edge, or pavilion at ${name}.`,
        spotZh: `${name} 标志性古树、亲水栈道或凉亭旁。`,
        angle: 'Flip your phone upside-down near knee height on 0.5x so tree trunks soar tall and sky fills 60% of the frame.',
        angleZh: '将手机倒拿至膝盖高度用 0.5x 仰拍，留出 60% 天空与高耸树冠，极显高挑。',
        pose: 'Stand in relaxed side profile taking a deep breath or shielding your eyes gently from sunbeams.',
        poseZh: '侧身自然舒展或抬手轻遮逆光，呼吸感拉满。',
      },
    ];
  }

  if (cat === 'sacred' || cat === 'history') {
    return [
      {
        title: 'Symmetrical Archway / Eaves Compression',
        titleZh: '中轴门廊与古建飞檐长焦对称机位',
        lens: '2x Telephoto',
        bestLight: 'Early Morning or Late Afternoon',
        framing: 'symmetry',
        spot: `Public courtyard or outer approach axis facing the main facade of ${name}.`,
        spotZh: `${name} 外广场或中轴步道，避开正门人群退后远拍。`,
        angle: 'Step back 8–10 metres and zoom to 2x at chest height — compression magnifies historic stonework and eaves behind you.',
        angleZh: '后退 8–10 米切 2x 长焦在胸口高度平拍，长焦压缩感会让古建筑立面更显庄重恢弘。',
        pose: 'Stand quietly in 3/4 profile looking up at the architectural carvings rather than staring stiffly at the lens.',
        poseZh: '不要僵硬看镜头，四分之三侧身抬头欣赏建筑雕花，安静又有故事感。',
      },
      {
        title: 'Colonnade Leading-Lines Candid Walk',
        titleZh: '外墙石柱引导线抓拍机位',
        lens: '1x Standard',
        bestLight: 'Slanted Side Light',
        framing: 'candid-walk',
        spot: `Public perimeter colonnade, stone wall, or staircase beside ${name}.`,
        spotZh: `${name} 侧边公共走廊、石墙或台阶旁，斜射光线勾勒墙面肌理。`,
        angle: 'Align one edge of the grid with the wall or pillars so perspective lines converge directly onto the subject.',
        angleZh: '贴近一侧石墙或廊柱做斜向引导线构图，把视线汇聚到人物身上。',
        pose: 'Walk unhurriedly parallel to the stonework and glance softly back when called.',
        poseZh: '顺着古墙慢步前行，听到名字时自然回头抓拍。',
      },
    ];
  }

  return [
    {
      title: `Signature Facade Low-Angle Hero Shot`,
      titleZh: `${name} 标志立面低角度全身机位`,
      lens: '0.5x–1x Wide',
      bestLight: '16:30–18:00 Golden Hour',
      framing: 'low-angle',
      spot: `Clean public sidewalk or plaza corner 6–8 metres diagonally across from ${name}.`,
      spotZh: `${name} 斜对面 6–8 米处的开阔公共人行广场转角。`,
      angle: 'Hold phone at waist height tilted 15° up, placing your feet near the bottom edge of the frame and the landmark spire in the upper third.',
      angleZh: '手机置于腰部微仰 15°，脚底贴近画面底边、地标顶部落在上三分之一线，人景同框且显腿长。',
      pose: 'Shift weight onto your back foot, extend one leg slightly forward toward the corner of the frame, and look casually off-camera.',
      poseZh: '重心放后脚、前脚向画面对角轻迈半步，眼神自然看向街景一侧。',
    },
    {
      title: 'Telephoto Street-Cinema Candid',
      titleZh: '2x 长焦电影感街拍回眸机位',
      lens: '2x Telephoto',
      bestLight: 'Soft Daylight or Blue Hour',
      framing: 'candid-walk',
      spot: `Public pedestrian promenade leading toward ${name}.`,
      spotZh: `通往 ${name} 的公共步行街区，让地标作为质感背景。`,
      angle: 'Step back 6 metres and use 2x lens with burst mode to compress street depth and blur passers-by.',
      angleZh: '摄影师退后 6 米开启 2x 长焦连拍，压缩街景纵深并自然虚化路人。',
      pose: 'Walk toward or past the camera adjusting your jacket, bag strap, or coffee cup with an unposed smile.',
      poseZh: '边走边轻理衣领、肩带或手拿饮品，抓拍不经意间的自然笑容。',
    },
  ];
}
