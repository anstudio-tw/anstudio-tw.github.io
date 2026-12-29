/* 網站內容：新增作品、影片、公司標誌只要改這個檔案 */


// Rich Media 影片名稱（順序對應 v/0.mp4、v/1.mp4 …）
site.videos=["Häagen-Dazs Spoon Crush", "The Balvenie 單一麥芽", "PUMA Teveris Nitro", "母親節代言人廣告", "小美人魚 電影廣告", "蟻人與黃蜂女：量子狂熱", "穿搭互動廣告", "PUMA T7 Blazer", "BMW X5 鉑金版", "BMW X6 鉑金版", "豪神娛樂城 鎮瀾宮聯名", "Range Rover", "Land Rover Defender", "LINE GO", "Nicorette 尼古清", "魔靈召喚 12週年", "光泉好物", "北海鱈魚絲", "豪神精品魚機", "有春娛樂城", "空之軌跡 the 2nd", "動物迷城 Back to the Dawn", "SKECHERS 舒適革命", "SKECHERS SportActive", "Mercedes-Benz AMG", "暴戾夜 2 電影廣告", "野獸之心 電影廣告"];

// 作品：[檔名, 標題, 類型, [內頁圖片]]
site.works={
  gfx:[
    // 平面設計的順序就是圓環排列：前半在上環，後半在下環（第一件開場時在正中間）
    ["infuse", "PUMA INFUSE 主視覺", "海報與主視覺", ["w/mobile2.webp"]],
    ["moon", "中秋主視覺", "節慶主視覺", ["w/moon0.webp"]],
    ["champ", "冠軍生醫 廣告系列", "社群廣告", ["w/champ0.webp", "w/champ1.webp", "w/champ2.webp"]],
    ["forum", "未來行銷分享會", "活動主視覺", ["w/forum0.webp"]],
    ["horse", "2026 馬年賀圖", "節慶主視覺", ["w/horse0.webp"]],
    ["tdf", "環法百年主視覺", "活動主視覺", ["w/tdf0.webp", "w/tdf1.webp", "w/tdf2.webp", "w/tdf3.webp"]],
    ["hilti", "HILTI 產品主視覺", "平面廣告", ["w/hilti0.webp"]],
    ["camping", "露營手冊 Banner", "Banner 設計", ["w/camping0.webp"]],
    ["aimedia", "AI 自媒體原創星浪計劃", "活動主視覺", ["w/aimedia0.webp"]],
    ["promessa", "點睛品 PROMESSA", "Banner 設計", ["w/promessa0.webp", "w/promessa1.webp", "w/promessa2.webp", "w/promessa3.webp"]],
    ["womensday", "女王節主視覺", "節慶主視覺", ["w/womensday0.webp"]],
    ["invite", "活動邀請卡", "邀請卡設計", ["w/invite0.webp"]],
    ["card", "2019 新年賀卡", "賀卡設計", ["w/card0.webp", "w/card1.webp"]],
    ["poster", "廣告海報精選", "海報與主視覺", ["w/poster0.webp", "w/poster1.webp", "w/poster2.webp"]],
    ["lighting", "空間與燈具摺頁", "印刷設計", ["w/lighting0.webp", "w/lighting1.webp"]],
    ["avivid", "禾多移動 廣告系列", "社群廣告", ["w/avivid0.webp", "w/avivid1.webp", "w/avivid2.webp", "w/avivid3.webp", "w/avivid4.webp", "w/avivid5.webp", "w/avivid6.webp"]],
    ["festival", "Innity 節慶主視覺", "節慶主視覺", ["w/festival0.webp", "w/festival1.webp", "w/festival2.webp"]]
  ],
  brand:[
    ["muses", "MUSES MARKETING 名片", "名片設計", ["w/muses0.webp"]],
    ["jiunian", "久年 橒画", "建案品牌視覺", ["w/jiunian0.webp", "w/jiunian1.webp"]],
    ["caffeloop", "Caffè Loop", "LOGO 設計", ["w/caffeloop0.webp"]],
    ["timetraveler", "The Time Traveler", "LOGO 提案", ["w/timetraveler0.webp", "w/timetraveler1.webp"]],
  ],
  web:[
    ["innodisk", "Innodisk 虛擬展覽", "互動網站", ["w/innodisk0.webp", "w/innodisk1.webp", "w/innodisk2.webp", "w/innodisk3.webp", "w/innodisk4.webp", "w/innodisk5.webp", "w/innodisk6.webp", "w/innodisk7.webp", "w/innodisk8.webp", "w/innodisk9.webp"]],
    ["tap", "Tap Marché", "手機版網站", ["w/tap0.webp", "w/tap1.webp", "w/tap2.webp", "w/tap3.webp"]],
    ["beingmate", "貝因美官方網站", "官網設計", ["w/beingmate0.webp", "w/beingmate1.webp", "w/beingmate2.webp", "w/beingmate3.webp", "w/beingmate4.webp", "w/beingmate5.webp"]],
    ["unionpay", "中國銀聯官方網站", "官網設計", ["w/unionpay0.webp"]],
    ["remy", "REMY MARTIN CLUB", "活動網頁", ["w/remy0.webp", "w/remy1.webp"]],
    ["philips", "PHILIPS 活動頁", "活動網頁", ["w/philips0.webp", "w/philips1.webp"]],
    ["onstar", "OnStar 安吉星", "活動頁與 Banner", ["w/onstar0.webp", "w/onstar1.webp", "w/onstar2.webp", "w/onstar3.webp"]],
    ["oakley", "OAKLEY Beyond Reason", "官網設計", ["w/oakley0.webp"]],
    ["disney", "Disney baby", "官網設計", ["w/disney0.webp"]],
    ["campaign", "活動與電商頁面", "網頁設計", ["w/campaign0.webp", "w/campaign1.webp", "w/campaign2.webp", "w/campaign3.webp", "w/campaign4.webp"]],
    ["cla", "Mercedes-Benz CLA", "行動廣告設計", ["w/mobile0.webp"]],
    ["climachill", "adidas CLIMACHILL", "行動廣告設計", ["w/mobile1.webp"]],
    ["olay", "OLAY CC 霜活動頁", "活動網頁", ["w/olay0.webp"]],
    ["taishin", "台新公益活動頁", "活動網頁", ["w/taishin0.webp"]],
    ["sinopac", "永豐金證券 大戶投", "行動廣告設計", ["w/sinopac0.webp"]],
    ["prasia", "波拉西亞戰記", "行動廣告設計", ["w/prasia0.webp"]]
  ],
  ill:[
    ["hanfu", "旗袍少女", "人物插畫", ["w/hanfu0.webp"]],
    ["fanart", "龍與雀斑公主", "同人創作", ["w/fanart0.webp"]],
    ["double11", "雙 11 主視覺插畫", "角色插畫", ["w/double110.webp", "w/double111.webp", "w/double112.webp", "w/double113.webp"]],
    ["sticker", "原創角色貼圖", "角色插畫", ["w/sticker0.webp", "w/sticker1.webp"]],
    ["profile", "側臉素描", "人物插畫", ["w/profile0.webp"]],
    ["comic", "手繪漫畫插畫", "插畫", ["w/comic0.webp"]],
    ["girl", "人物情境插畫", "插畫", ["w/girl0.webp"]],
    ["pets", "貓狗插畫", "角色插畫", ["w/pets0.webp"]],
    ["robot", "機器人角色設定", "角色設定", ["w/robot0.webp"]],
  ],
};

// 時間軸公司標誌：索引對應第幾筆經歷（0 起算）
site.logos={1:{h:76,src:'img/logo/1.webp'},2:{h:82,src:'img/logo/2.webp'},7:{h:74,src:'img/logo/7.webp'},3:{h:80,src:'img/logo/3.webp'},4:{h:58,src:'img/logo/4.webp'},5:{h:72,src:'img/logo/5.webp'},6:{h:46,src:'img/logo/6.webp'},8:{h:78,src:'img/logo/8.webp'},9:{h:76,src:'img/logo/9.webp'}};
