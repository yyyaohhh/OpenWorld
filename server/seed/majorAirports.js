/**
 * Verified registry of Major Civil Commercial Airports worldwide (IATA scheduled passenger hubs),
 * plus strict rejection rules so small general-aviation airfields, private airstrips, heliports,
 * flight schools, and military airbases are NEVER classified or displayed as civil airports.
 *
 * Example: Greater Tokyo only surfaces its two major civil airports — Haneda (HND) & Narita (NRT) —
 * excluding Chofu Airfield (調布飛行場), Tokyo Heliport (東京ヘリポート), Yokota/Atsugi bases, etc.
 */

export const MAJOR_CIVIL_AIRPORTS = [
  // Japan — Major Civil Passenger Airports ONLY
  { iata: 'HND', name: 'Tokyo Haneda International Airport', nameZh: '东京羽田国际机场', city: 'Tokyo', cityZh: '东京', country: 'Japan', countryZh: '日本', countryCode: 'JP', lat: 35.5494, lng: 139.7798 },
  { iata: 'NRT', name: 'Tokyo Narita International Airport', nameZh: '东京成田国际机场', city: 'Tokyo', cityZh: '东京', country: 'Japan', countryZh: '日本', countryCode: 'JP', lat: 35.7720, lng: 140.3929 },
  { iata: 'KIX', name: 'Kansai International Airport', nameZh: '大阪关西国际机场', city: 'Osaka', cityZh: '大阪', country: 'Japan', countryZh: '日本', countryCode: 'JP', lat: 34.4320, lng: 135.2304 },
  { iata: 'ITM', name: 'Osaka Itami International Airport', nameZh: '大阪伊丹机场', city: 'Osaka', cityZh: '大阪', country: 'Japan', countryZh: '日本', countryCode: 'JP', lat: 34.7855, lng: 135.4380 },
  { iata: 'NGO', name: 'Chubu Centrair International Airport', nameZh: '名古屋中部国际机场', city: 'Nagoya', cityZh: '名古屋', country: 'Japan', countryZh: '日本', countryCode: 'JP', lat: 34.8584, lng: 136.8054 },
  { iata: 'CTS', name: 'New Chitose Airport', nameZh: '札幌新千岁机场', city: 'Sapporo', cityZh: '札幌', country: 'Japan', countryZh: '日本', countryCode: 'JP', lat: 42.7752, lng: 141.6923 },
  { iata: 'FUK', name: 'Fukuoka Airport', nameZh: '福冈机场', city: 'Fukuoka', cityZh: '福冈', country: 'Japan', countryZh: '日本', countryCode: 'JP', lat: 33.5859, lng: 130.4507 },
  { iata: 'OKA', name: 'Naha Airport', nameZh: '冲绳那霸机场', city: 'Okinawa', cityZh: '冲绳', country: 'Japan', countryZh: '日本', countryCode: 'JP', lat: 26.1958, lng: 127.6459 },

  // China (Mainland, HK, Macau, Taiwan) — Major Civil Commercial Hubs
  { iata: 'PEK', name: 'Beijing Capital International Airport', nameZh: '北京首都国际机场', city: 'Beijing', cityZh: '北京', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 40.0799, lng: 116.6031 },
  { iata: 'PKX', name: 'Beijing Daxing International Airport', nameZh: '北京大兴国际机场', city: 'Beijing', cityZh: '北京', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 39.5098, lng: 116.4105 },
  { iata: 'PVG', name: 'Shanghai Pudong International Airport', nameZh: '上海浦东国际机场', city: 'Shanghai', cityZh: '上海', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 31.1443, lng: 121.8083 },
  { iata: 'SHA', name: 'Shanghai Hongqiao International Airport', nameZh: '上海虹桥国际机场', city: 'Shanghai', cityZh: '上海', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 31.1979, lng: 121.3363 },
  { iata: 'CAN', name: 'Guangzhou Baiyun International Airport', nameZh: '广州白云国际机场', city: 'Guangzhou', cityZh: '广州', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 23.3924, lng: 113.2988 },
  { iata: 'SZX', name: 'Shenzhen Baoan International Airport', nameZh: '深圳宝安国际机场', city: 'Shenzhen', cityZh: '深圳', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 22.6393, lng: 113.8107 },
  { iata: 'CTU', name: 'Chengdu Shuangliu International Airport', nameZh: '成都双流国际机场', city: 'Chengdu', cityZh: '成都', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 30.5785, lng: 103.9471 },
  { iata: 'TFU', name: 'Chengdu Tianfu International Airport', nameZh: '成都天府国际机场', city: 'Chengdu', cityZh: '成都', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 30.3192, lng: 104.4450 },
  { iata: 'CKG', name: 'Chongqing Jiangbei International Airport', nameZh: '重庆江北国际机场', city: 'Chongqing', cityZh: '重庆', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 29.7192, lng: 106.6417 },
  { iata: 'HGH', name: 'Hangzhou Xiaoshan International Airport', nameZh: '杭州萧山国际机场', city: 'Hangzhou', cityZh: '杭州', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 30.2295, lng: 120.4344 },
  { iata: 'XIY', name: "Xi'an咸阳 International Airport", nameZh: '西安咸阳国际机场', city: "Xi'an", cityZh: '西安', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 34.4471, lng: 108.7516 },
  { iata: 'WUH', name: 'Wuhan Tianhe International Airport', nameZh: '武汉天河国际机场', city: 'Wuhan', cityZh: '武汉', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 30.7838, lng: 114.2081 },
  { iata: 'NKG', name: 'Nanjing Lukou International Airport', nameZh: '南京禄口国际机场', city: 'Nanjing', cityZh: '南京', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 31.7420, lng: 118.8620 },
  { iata: 'TAO', name: 'Qingdao Jiaodong International Airport', nameZh: '青岛胶东国际机场', city: 'Qingdao', cityZh: '青岛', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 36.3667, lng: 120.0950 },
  { iata: 'WEH', name: 'Weihai Dashuibo International Airport', nameZh: '威海大水泊国际机场', city: 'Weihai', cityZh: '威海', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 37.1871, lng: 122.2290 },
  { iata: 'YNT', name: 'Yantai Penglai International Airport', nameZh: '烟台蓬莱国际机场', city: 'Yantai', cityZh: '烟台', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 37.6597, lng: 120.9786 },
  { iata: 'TNA', name: 'Jinan Yaoqiang International Airport', nameZh: '济南遥墙国际机场', city: 'Jinan', cityZh: '济南', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 36.8572, lng: 117.2160 },
  { iata: 'XMN', name: 'Xiamen Gaoqi International Airport', nameZh: '厦门高崎国际机场', city: 'Xiamen', cityZh: '厦门', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 24.5440, lng: 118.1277 },
  { iata: 'CSX', name: 'Changsha Huanghua International Airport', nameZh: '长沙黄花国际机场', city: 'Changsha', cityZh: '长沙', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 28.1892, lng: 113.2196 },
  { iata: 'KMG', name: 'Kunming Changshui International Airport', nameZh: '昆明长水国际机场', city: 'Kunming', cityZh: '昆明', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 25.1019, lng: 102.9292 },
  { iata: 'TSN', name: 'Tianjin Binhai International Airport', nameZh: '天津滨海国际机场', city: 'Tianjin', cityZh: '天津', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 39.1244, lng: 117.3462 },
  { iata: 'DLC', name: 'Dalian Zhoushuizi International Airport', nameZh: '大连周水子国际机场', city: 'Dalian', cityZh: '大连', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 38.9657, lng: 121.5386 },
  { iata: 'SHE', name: 'Shenyang Taoxian International Airport', nameZh: '沈阳桃仙国际机场', city: 'Shenyang', cityZh: '沈阳', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 41.6398, lng: 123.4834 },
  { iata: 'HRB', name: 'Harbin Taiping International Airport', nameZh: '哈尔滨太平国际机场', city: 'Harbin', cityZh: '哈尔滨', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 45.6234, lng: 126.2503 },
  { iata: 'SYX', name: 'Sanya Phoenix International Airport', nameZh: '三亚凤凰国际机场', city: 'Sanya', cityZh: '三亚', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 18.3029, lng: 109.4123 },
  { iata: 'HAK', name: 'Haikou Meilan International Airport', nameZh: '海口美兰国际机场', city: 'Haikou', cityZh: '海口', country: 'China', countryZh: '中国', countryCode: 'CN', lat: 19.9349, lng: 110.4590 },
  { iata: 'HKG', name: 'Hong Kong International Airport', nameZh: '香港国际机场', city: 'Hong Kong', cityZh: '香港', country: 'China', countryZh: '中国', countryCode: 'HK', lat: 22.3080, lng: 113.9185 },
  { iata: 'TPE', name: 'Taiwan Taoyuan International Airport', nameZh: '台北桃园国际机场', city: 'Taipei', cityZh: '台北', country: 'Taiwan', countryZh: '中国台湾', countryCode: 'TW', lat: 25.0797, lng: 121.2342 },

  // Singapore, Korea, SE Asia & Middle East
  { iata: 'SIN', name: 'Singapore Changi Airport', nameZh: '新加坡樟宜国际机场', city: 'Singapore', cityZh: '新加坡', country: 'Singapore', countryZh: '新加坡', countryCode: 'SG', lat: 1.3602, lng: 103.9898 },
  { iata: 'ICN', name: 'Seoul Incheon International Airport', nameZh: '首尔仁川国际机场', city: 'Seoul', cityZh: '首尔', country: 'South Korea', countryZh: '韩国', countryCode: 'KR', lat: 37.4602, lng: 126.4407 },
  { iata: 'GMP', name: 'Seoul Gimpo International Airport', nameZh: '首尔金浦国际机场', city: 'Seoul', cityZh: '首尔', country: 'South Korea', countryZh: '韩国', countryCode: 'KR', lat: 37.5583, lng: 126.7906 },
  { iata: 'BKK', name: 'Bangkok Suvarnabhumi Airport', nameZh: '曼谷素万那普国际机场', city: 'Bangkok', cityZh: '曼谷', country: 'Thailand', countryZh: '泰国', countryCode: 'TH', lat: 13.6900, lng: 100.7501 },
  { iata: 'DMK', name: 'Bangkok Don Mueang International Airport', nameZh: '曼谷廊曼国际机场', city: 'Bangkok', cityZh: '曼谷', country: 'Thailand', countryZh: '泰国', countryCode: 'TH', lat: 13.9126, lng: 100.6068 },
  { iata: 'KUL', name: 'Kuala Lumpur International Airport', nameZh: '吉隆坡国际机场', city: 'Kuala Lumpur', cityZh: '吉隆坡', country: 'Malaysia', countryZh: '马来西亚', countryCode: 'MY', lat: 2.7456, lng: 101.7099 },
  { iata: 'CGK', name: 'Soekarno–Hatta International Airport', nameZh: '雅加达苏加诺-哈达国际机场', city: 'Jakarta', cityZh: '雅加达', country: 'Indonesia', countryZh: '印度尼西亚', countryCode: 'ID', lat: -6.1256, lng: 106.6559 },
  { iata: 'DPS', name: 'Ngurah Rai International Airport', nameZh: '巴厘岛伍拉·赖国际机场', city: 'Bali', cityZh: '巴厘岛', country: 'Indonesia', countryZh: '印度尼西亚', countryCode: 'ID', lat: -8.7482, lng: 115.1672 },
  { iata: 'DXB', name: 'Dubai International Airport', nameZh: '迪拜国际机场', city: 'Dubai', cityZh: '迪拜', country: 'United Arab Emirates', countryZh: '阿联酋', countryCode: 'AE', lat: 25.2532, lng: 55.3657 },
  { iata: 'DOH', name: 'Hamad International Airport', nameZh: '多哈哈马德国际机场', city: 'Doha', cityZh: '多哈', country: 'Qatar', countryZh: '卡塔尔', countryCode: 'QA', lat: 25.2731, lng: 51.6081 },
  { iata: 'IST', name: 'Istanbul Airport', nameZh: '伊斯坦布尔国际机场', city: 'Istanbul', cityZh: '伊斯坦布尔', country: 'Turkey', countryZh: '土耳其', countryCode: 'TR', lat: 41.2753, lng: 28.7519 },
  { iata: 'DEL', name: 'Indira Gandhi International Airport', nameZh: '新德里英迪拉·甘地国际机场', city: 'New Delhi', cityZh: '新德里', country: 'India', countryZh: '印度', countryCode: 'IN', lat: 28.5562, lng: 77.1000 },

  // Europe — Major Civil Commercial Hubs
  { iata: 'LHR', name: 'London Heathrow Airport', nameZh: '伦敦希思罗国际机场', city: 'London', cityZh: '伦敦', country: 'United Kingdom', countryZh: '英国', countryCode: 'GB', lat: 51.4700, lng: -0.4543 },
  { iata: 'LGW', name: 'London Gatwick Airport', nameZh: '伦敦盖特威克国际机场', city: 'London', cityZh: '伦敦', country: 'United Kingdom', countryZh: '英国', countryCode: 'GB', lat: 51.1537, lng: -0.1821 },
  { iata: 'CDG', name: 'Paris Charles de Gaulle Airport', nameZh: '巴黎戴高乐国际机场', city: 'Paris', cityZh: '巴黎', country: 'France', countryZh: '法国', countryCode: 'FR', lat: 49.0097, lng: 2.5479 },
  { iata: 'ORY', name: 'Paris Orly Airport', nameZh: '巴黎奥利机场', city: 'Paris', cityZh: '巴黎', country: 'France', countryZh: '法国', countryCode: 'FR', lat: 48.7262, lng: 2.3652 },
  { iata: 'FRA', name: 'Frankfurt Airport', nameZh: '法兰克福国际机场', city: 'Frankfurt', cityZh: '法兰克福', country: 'Germany', countryZh: '德国', countryCode: 'DE', lat: 50.0379, lng: 8.5622 },
  { iata: 'MUC', name: 'Munich Airport', nameZh: '慕尼黑国际机场', city: 'Munich', cityZh: '慕尼黑', country: 'Germany', countryZh: '德国', countryCode: 'DE', lat: 48.3537, lng: 11.7750 },
  { iata: 'AMS', name: 'Amsterdam Airport Schiphol', nameZh: '阿姆斯特丹史基浦机场', city: 'Amsterdam', cityZh: '阿姆斯特丹', country: 'Netherlands', countryZh: '荷兰', countryCode: 'NL', lat: 52.3105, lng: 4.7683 },
  { iata: 'MAD', name: 'Adolfo Suárez Madrid–Barajas Airport', nameZh: '马德里巴拉哈斯国际机场', city: 'Madrid', cityZh: '马德里', country: 'Spain', countryZh: '西班牙', countryCode: 'ES', lat: 40.4983, lng: -3.5676 },
  { iata: 'BCN', name: ' Josep Tarradellas Barcelona–El Prat Airport', nameZh: '巴塞罗那埃尔普拉特机场', city: 'Barcelona', cityZh: '巴塞罗那', country: 'Spain', countryZh: '西班牙', countryCode: 'ES', lat: 41.2974, lng: 2.0833 },
  { iata: 'FCO', name: 'Rome Leonardo da Vinci–Fiumicino Airport', nameZh: '罗马菲乌米奇诺国际机场', city: 'Rome', cityZh: '罗马', country: 'Italy', countryZh: '意大利', countryCode: 'IT', lat: 41.8003, lng: 12.2389 },
  { iata: 'MXP', name: 'Milan Malpensa Airport', nameZh: '米兰马尔彭萨国际机场', city: 'Milan', cityZh: '米兰', country: 'Italy', countryZh: '意大利', countryCode: 'IT', lat: 45.6301, lng: 8.7255 },
  { iata: 'ZRH', name: 'Zurich Airport', nameZh: '苏黎世国际机场', city: 'Zurich', cityZh: '苏黎世', country: 'Switzerland', countryZh: '瑞士', countryCode: 'CH', lat: 47.4582, lng: 8.5555 },
  { iata: 'ATH', name: 'Athens International Airport', nameZh: '雅典国际机场', city: 'Athens', cityZh: '雅典', country: 'Greece', countryZh: '希腊', countryCode: 'GR', lat: 37.9364, lng: 23.9445 },

  // Americas, Oceania & Africa — Major Civil Commercial Hubs
  { iata: 'JFK', name: 'New York John F. Kennedy International Airport', nameZh: '纽约肯尼迪国际机场', city: 'New York', cityZh: '纽约', country: 'United States', countryZh: '美国', countryCode: 'US', lat: 40.6413, lng: -73.7781 },
  { iata: 'EWR', name: 'Newark Liberty International Airport', nameZh: '纽瓦克自由国际机场', city: 'New York', cityZh: '纽约', country: 'United States', countryZh: '美国', countryCode: 'US', lat: 40.6895, lng: -74.1745 },
  { iata: 'LGA', name: 'LaGuardia Airport', nameZh: '纽约拉瓜迪亚机场', city: 'New York', cityZh: '纽约', country: 'United States', countryZh: '美国', countryCode: 'US', lat: 40.7769, lng: -73.8740 },
  { iata: 'LAX', name: 'Los Angeles International Airport', nameZh: '洛杉矶国际机场', city: 'Los Angeles', cityZh: '洛杉矶', country: 'United States', countryZh: '美国', countryCode: 'US', lat: 33.9416, lng: -118.4085 },
  { iata: 'SFO', name: 'San Francisco International Airport', nameZh: '旧金山国际机场', city: 'San Francisco', cityZh: '旧金山', country: 'United States', countryZh: '美国', countryCode: 'US', lat: 37.6213, lng: -122.3790 },
  { iata: 'ORD', name: "Chicago O'Hare International Airport", nameZh: '芝加哥奥黑尔国际机场', city: 'Chicago', cityZh: '芝加哥', country: 'United States', countryZh: '美国', countryCode: 'US', lat: 41.9742, lng: -87.9073 },
  { iata: 'ATL', name: 'Hartsfield–Jackson Atlanta International Airport', nameZh: '亚特兰大哈兹菲尔德-杰克逊国际机场', city: 'Atlanta', cityZh: '亚特兰大', country: 'United States', countryZh: '美国', countryCode: 'US', lat: 33.6407, lng: -84.4277 },
  { iata: 'SEA', name: 'Seattle–Tacoma International Airport', nameZh: '西雅图-塔科马国际机场', city: 'Seattle', cityZh: '西雅图', country: 'United States', countryZh: '美国', countryCode: 'US', lat: 47.4502, lng: -122.3088 },
  { iata: 'YYZ', name: 'Toronto Pearson International Airport', nameZh: '多伦多皮尔逊国际机场', city: 'Toronto', cityZh: '多伦多', country: 'Canada', countryZh: '加拿大', countryCode: 'CA', lat: 43.6777, lng: -79.6248 },
  { iata: 'YVR', name: 'Vancouver International Airport', nameZh: '温哥华国际机场', city: 'Vancouver', cityZh: '温哥华', country: 'Canada', countryZh: '加拿大', countryCode: 'CA', lat: 49.1967, lng: -123.1815 },
  { iata: 'MEX', name: 'Mexico City International Airport', nameZh: '墨西哥城国际机场', city: 'Mexico City', cityZh: '墨西哥城', country: 'Mexico', countryZh: '墨西哥', countryCode: 'MX', lat: 19.4361, lng: -99.0719 },
  { iata: 'GRU', name: 'São Paulo/Guarulhos International Airport', nameZh: '圣保罗瓜鲁柳斯国际机场', city: 'São Paulo', cityZh: '圣保罗', country: 'Brazil', countryZh: '巴西', countryCode: 'BR', lat: -23.4356, lng: -46.4731 },
  { iata: 'LIM', name: 'Jorge Chávez International Airport', nameZh: '利马豪尔赫·查韦斯国际机场', city: 'Lima', cityZh: '利马', country: 'Peru', countryZh: '秘鲁', countryCode: 'PE', lat: -12.0219, lng: -77.1143 },
  { iata: 'SYD', name: 'Sydney Kingsford Smith International Airport', nameZh: '悉尼金斯福德·史密斯国际机场', city: 'Sydney', cityZh: '悉尼', country: 'Australia', countryZh: '澳大利亚', countryCode: 'AU', lat: -33.9399, lng: 151.1753 },
  { iata: 'MEL', name: 'Melbourne Airport', nameZh: '墨尔本国际机场', city: 'Melbourne', cityZh: '墨尔本', country: 'Australia', countryZh: '澳大利亚', countryCode: 'AU', lat: -37.6690, lng: 144.8410 },
  { iata: 'AKL', name: 'Auckland Airport', nameZh: '奥克兰国际机场', city: 'Auckland', cityZh: '奥克兰', country: 'New Zealand', countryZh: '新西兰', countryCode: 'NZ', lat: -37.0082, lng: 174.7850 },
  { iata: 'CAI', name: 'Cairo International Airport', nameZh: '开罗国际机场', city: 'Cairo', cityZh: '开罗', country: 'Egypt', countryZh: '埃及', countryCode: 'EG', lat: 30.1219, lng: 31.4056 },
  { iata: 'JNB', name: 'O. R. Tambo International Airport', nameZh: '约翰内斯堡坦博国际机场', city: 'Johannesburg', cityZh: '约翰内斯堡', country: 'South Africa', countryZh: '南非', countryCode: 'ZA', lat: -26.1367, lng: 28.2411 },
];

/**
 * Metropolitan zones where ONLY the explicitly listed major civil airports exist.
 * Prevents small commuter strips, general-aviation airfields, military bases, or heliports
 * (e.g. Chofu Airfield / Tokyo Heliport / Yokota Base in Tokyo; Seletar / Paya Lebar in Singapore;
 * Nanyuan / Shahe / Liangxiang in Beijing; Le Bourget in Paris; Teterboro in NY) from ever appearing.
 */
export const METRO_EXCLUSIVE_ZONES = [
  { name: 'Greater Tokyo', centre: { lat: 35.68, lng: 139.77 }, radiusM: 75000, allowedIata: ['HND', 'NRT'] },
  { name: 'Singapore', centre: { lat: 1.3521, lng: 103.8198 }, radiusM: 42000, allowedIata: ['SIN'] },
  { name: 'Beijing', centre: { lat: 39.9042, lng: 116.4074 }, radiusM: 80000, allowedIata: ['PEK', 'PKX'] },
  { name: 'Shanghai', centre: { lat: 31.2304, lng: 121.4737 }, radiusM: 68000, allowedIata: ['PVG', 'SHA'] },
  { name: 'Paris', centre: { lat: 48.8566, lng: 2.3522 }, radiusM: 55000, allowedIata: ['CDG', 'ORY'] },
  { name: 'London', centre: { lat: 51.5074, lng: -0.1278 }, radiusM: 58000, allowedIata: ['LHR', 'LGW'] },
  { name: 'New York', centre: { lat: 40.7128, lng: -74.0060 }, radiusM: 52000, allowedIata: ['JFK', 'EWR', 'LGA'] },
  { name: 'Seoul', centre: { lat: 37.5665, lng: 126.9780 }, radiusM: 60000, allowedIata: ['ICN', 'GMP'] },
  { name: 'Osaka', centre: { lat: 34.6937, lng: 135.5023 }, radiusM: 55000, allowedIata: ['KIX', 'ITM'] },
  { name: 'Hong Kong', centre: { lat: 22.3193, lng: 114.1694 }, radiusM: 42000, allowedIata: ['HKG'] },
];

/** Small, private, general-aviation, military, heliport or sub-premise terms that are NEVER major civil airports. */
export const SMALL_OR_PRIVATE_AIRPORT_RE =
  /\b(heliport|helipad|airfield|airstrip|aerodrome|seaplane|glider|ultralight|flying club|flight school|aviation academy|flight training|general aviation|private|executive|business aviation|municipal airport|county airport|regional airfield|commuter|air force|air base|airbase|naval air|military|raf |afb\b|jasdf|usaf|army airfield|chofu|seletar|paya lebar|tengah|sembawang|yokota|atsugi|iruma|tachikawa|hyakuri|komaki|yao airport|kobeheli|le bourget|teterboro|van nuys|santa monica airport|biggin hill|farnborough|london city airport)\b|(直升机|停机坪|飞行场|飛行場|通用航空|通航|私人|小型|飞行俱乐部|航校|航空学校|试飞|军用|空军|海军航空|基地|自卫队|自衛隊|调布|調布|横田|厚木|入间|立川|实里达|巴耶利峇|登加|三巴旺|南苑|沙河|良乡|龙华)/i;
