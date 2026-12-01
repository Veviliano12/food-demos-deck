// Preview-only sample food for the OC web preview, which has no phone food
// service and whose CSP admits only same-origin images (photos in sample-photos.js). It answers only on preview hosts and only when no native
// foodBridge exists, so a phone always uses its own service. It is not part of
// the production app: scripts/strip-preview-food.mjs deletes this file and its
// <script> tag in index.html before delivery, and the app is unchanged without it.
(function () {
  var host = location.hostname;
  if (!/(^|\.)preview\.ucd-deepdiver\.cn$|^127\.0\.0\.1$|^localhost$|\.github\.io$/.test(host)) return;
  var SAMPLE = {"resultCode": 0, "data": [{"type": "eat", "items": [{"allergens": "麸质", "categoryL1": "粉面类", "description": "担担面是川渝菜系的粉面类，口味麻辣，主料肉末、芽菜、面条，宜午餐、晚餐，中辣，趁热食用，荤菜，主食面/粉，价格15到30元，适合日常饮食，中度饱腹，含麸质，价格便宜。", "flavorTags": "麻辣", "imageDownloadUrl": "sample/0056_dan_dan_noodles.jpg", "mainIngredients": "肉末、芽菜、面条", "name": "担担面"}, {"allergens": "麸质", "categoryL1": "粉面类", "description": "擀面皮是中式菜系的粉面类，口味咸鲜，主料蔬菜/综合，宜午餐、晚餐、夜宵，不辣，冷食即可，素菜，主食面/粉，价格15到30元，适合日常饮食，中度饱腹，含麸质，价格便宜。", "flavorTags": "咸鲜", "imageDownloadUrl": "sample/0273_rolled_noodle_skin.jpg", "mainIngredients": "蔬菜/综合", "name": "擀面皮"}, {"allergens": "无明确标签", "categoryL1": "粉面类", "description": "酸汤米线是中式菜系的粉面类，口味酸辣，主料米线、牛肉、蔬菜，宜午餐、晚餐，微辣，趁热食用，荤菜，主食面/粉，价格15到30元，适合清淡可选饮食，轻度饱腹，无特殊忌口，价格便宜。", "flavorTags": "酸辣", "imageDownloadUrl": "sample/0081_sour_soup_mixian.jpg", "mainIngredients": "米线、牛肉、蔬菜", "name": "酸汤米线"}, {"allergens": "麸质", "categoryL1": "粉面类", "description": "炸酱面是中式菜系的粉面类，口味咸鲜，主料肉末、酱料、面条，宜午餐、晚餐，不辣，趁热食用，荤菜，主食面/粉，价格15到30元，适合日常饮食，中度饱腹，含麸质，价格便宜。", "flavorTags": "咸鲜", "imageDownloadUrl": "sample/0059_zhajiangmian.jpg", "mainIngredients": "肉末、酱料、面条", "name": "炸酱面"}]}, {"type": "drink", "items": [{"allergens": "乳制品", "categoryL1": "茶饮", "description": "茉莉鲜奶茶是综合菜系的茶饮，口味茶香、奶香，主料茉莉绿茶、牛奶，宜下午茶、夜宵，不辣，冷热皆可，素菜，主食其他，价格10到25元，适合日常饮食，轻度饱腹，含乳制品，价格便宜。", "flavorTags": "茶香、奶香", "imageDownloadUrl": "sample/0903_jasmine_milk_tea.jpg", "mainIngredients": "茉莉绿茶、牛奶", "name": "茉莉鲜奶茶"}, {"allergens": "乳制品", "categoryL1": "茶饮", "description": "港式奶茶是粤式菜系的茶饮，口味茶香、奶香，主料红茶、淡奶、糖（可选），宜早餐、下午茶，不辣，冷热皆可，素菜，主食其他，价格12到25元，适合日常饮食，轻度饱腹，含乳制品，价格便宜。", "flavorTags": "茶香、奶香", "imageDownloadUrl": "sample/1111_hong_kong_milk_tea.jpg", "mainIngredients": "红茶、淡奶、糖（可选）", "name": "港式奶茶"}, {"allergens": "麸质需按配方复核", "categoryL1": "咖啡", "description": "燕麦拿铁是西式菜系的咖啡，口味咖啡、奶香，主料咖啡、燕麦奶，宜早餐、下午茶，不辣，冷热皆可，素菜，主食其他，价格15到30元，适合日常饮食，轻度饱腹，含麸质，需按配方复核，价格适中。", "flavorTags": "咖啡、奶香", "imageDownloadUrl": "sample/0882_oat_latte.jpg", "mainIngredients": "咖啡、燕麦奶", "name": "燕麦拿铁"}, {"allergens": "无明确标签", "categoryL1": "茶饮", "description": "乌龙茶是综合菜系的茶饮，口味醇香、茶香，主料乌龙茶、水，宜下午茶、夜宵，不辣，冷热皆可，素菜，主食其他，价格10到25元，适合日常饮食，轻度饱腹，无特殊忌口，价格便宜。", "flavorTags": "醇香、茶香", "imageDownloadUrl": "sample/0933_oolong_tea.jpg", "mainIngredients": "乌龙茶、水", "name": "乌龙茶"}]}]};
  // Installed at once: a busy page delays timers past the app's bridge grace.
  // A native bridge that is already present is left alone.
  try {
    if (globalThis.foodBridge && typeof globalThis.foodBridge.queryFoodBlindBox === 'function') return;
  } catch (e) { return; }
  // Sample photo URLs sit next to this file, so they follow wherever the app is
  // served; their bytes come from sample-photos.js (see the fetch below).
  var here = (document.currentScript && document.currentScript.src) || location.href;
  SAMPLE.data.forEach(function (group) {
    group.items.forEach(function (item) { item.imageDownloadUrl = new URL(item.imageDownloadUrl, here).href; });
  });
  // Photo requests for the samples (direct or through the app's proxy path) are
  // answered in the page from sample-photos.js: no network, so the CSP allows it.
  var photos = globalThis.__ddbPreviewPhotos || {}, realFetch = globalThis.fetch;
  var sampleName = function (url) {
    try {
      var u = new URL(url, location.href), target = u.searchParams.get('u');
      var path = target ? new URL(decodeURIComponent(target), location.href).pathname : u.pathname;
      var name = path.split('/food-demos-deck/demos/base-blindbox/bridges/sample/')[1];
      return name && Object.prototype.hasOwnProperty.call(photos, name) ? name : null;
    } catch (e) { return null; }
  };
  globalThis.fetch = function (input, init) {
    var name = sampleName(typeof input === 'string' ? input : input && input.url);
    if (!name) return realFetch.apply(this, arguments);
    var raw = atob(photos[name]), bytes = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    return Promise.resolve(new Response(bytes, { status: 200, headers: { 'content-type': 'image/jpeg' } }));
  };
  globalThis.foodBridge = { queryFoodBlindBox: function () { return JSON.stringify(SAMPLE); } };
})();
