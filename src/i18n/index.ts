import { ref } from 'vue';

export type Locale = 'zh' | 'en';

const zh = {
  'app.title': '雪橇快遞 Sleigh Rush',
  'app.description': '平安夜駕著雪橇出發，一戶一戶送禮去',
  'update.message': '網頁有新的內容，重新整理取得新版本',
  'update.action': '重新整理',
  'home.titleLabel': '雪橇快遞',
  'home.subtitle': 'Sleigh Rush',
  'home.unsupported': '此瀏覽器不支援 WebGL2，請更新系統或改用其他瀏覽器',
  'home.tagline': '呵呵呵～坐穩胖雪橇，送禮去囉！',
  'home.start': '出發送禮',
  'home.switchLang': 'EN',
  'sleigh.title': '選擇你的雪橇',
  'sleigh.red': '紅色雪橇',
  'sleigh.green': '綠色雪橇',
  'sleigh.go': '出發！',
  'sleigh.back': '‹ 返回',
  'game.bells': '剩餘容錯次數',
  'game.loading': '載入中…',
  'game.pickGift': '選擇{name}禮物',
  'game.qualityToast': '偵測到效能不足，已自動降低畫質（{tier}）',
  'game.webglError': '此裝置無法啟動 3D 繪圖（需要 WebGL2），請更新瀏覽器後再試。',
  'quality.high': '高',
  'quality.mid': '中',
  'quality.low': '低',
  'meter.distance': '行駛距離 {value} 公里',
  'meter.speed': '時速 {value} 公里',
  'tutorial.skip': '略過 ›',
  'tutorial.ready': '準備好了嗎',
  'tutorial.start': '開始送禮',
  'tutorial.pick': '點同款禮物',
  'tutorial.rules': '失誤5次結束',
  'tutorial.lookLeft': '看要什麼禮物',
  'tutorial.lookRight': '換右邊試試',
  'tutorial.throwLeft': '往左滑丟出',
  'tutorial.throwRight': '往右滑丟出',
  'result.skip': '略過動畫，直接看結果',
  'result.headline': '平安夜任務結束',
  'result.score': '分數',
  'result.delivered': '答對禮物',
  'result.distance': '距離',
  'result.speed': '時速',
  'result.home': '回首頁',
  'result.retry': '再玩一次',
  'result.share': '分享',
  'result.sleighRun': '讓雪橇跑起來',
  'result.shareScore': '我在雪橇快遞拿到 {score} 分！',
  'result.shareDistanceGoal': '🏅 達成距離成就：平安夜我{lead}{name}（{km} 公里）',
  'result.shareSpeedGoal': '🏅 達成速度成就：最高時速 {speed} km/h，比{name}還快',
  'result.shareDistance': '🛷 平安夜飛了 {km} 公里',
  'result.shareSpeed': '⚡ 最高時速 {speed} km/h',
  'result.shareInvite': '歡迎一起來玩，看你能達到什麼成就 🎅',
  'result.moreGames': '更多遊戲',
  'result.awesome': '太厲害了',
  'egg.distanceLead': '平安夜你',
  'egg.speedLead': '你的雪橇比',
  'egg.speedTail': '還快',
  'egg.topSpeed': '最高時速 {value} km/h',
  'egg.fasterBefore': '比',
  'egg.fasterAfter': '還快',
  'rotate.hint': '請轉成直的玩',
  'notFound.message': '找不到這一頁，雪橇迷路了…',
  'notFound.home': '回首頁',
};

export type MessageKey = keyof typeof zh;

const en: Record<MessageKey, string> = {
  'app.title': 'Sleigh Rush',
  'app.description': 'Ride the sleigh on Christmas Eve and deliver gifts house by house',
  'update.message': 'A new version is available. Refresh to update.',
  'update.action': 'Refresh',
  'home.titleLabel': 'Sleigh Rush',
  'home.subtitle': 'Christmas Eve Express',
  'home.unsupported':
    "This browser doesn't support WebGL2. Please update your system or try another browser.",
  'home.tagline': 'Ho ho ho! Hop on the sleigh, gifts to deliver!',
  'home.start': 'START',
  'home.switchLang': '中文',
  'sleigh.title': 'Pick Your Ride',
  'sleigh.red': 'Red',
  'sleigh.green': 'Green',
  'sleigh.go': 'GO!',
  'sleigh.back': '‹ Back',
  'game.bells': 'Mistakes left',
  'game.loading': 'Loading…',
  'game.pickGift': 'Select {name}',
  'game.qualityToast': 'Low performance detected. Graphics quality lowered ({tier}).',
  'game.webglError':
    "This device can't start 3D graphics (WebGL2 required). Please update your browser and try again.",
  'quality.high': 'High',
  'quality.mid': 'Medium',
  'quality.low': 'Low',
  'meter.distance': 'Distance {value} km',
  'meter.speed': 'Speed {value} km/h',
  'tutorial.skip': 'Skip ›',
  'tutorial.ready': 'Ready?',
  'tutorial.start': "LET'S GO",
  'tutorial.pick': 'Tap that gift',
  'tutorial.rules': '5 misses = over',
  'tutorial.lookLeft': 'What do they want?',
  'tutorial.lookRight': 'Now the right side',
  'tutorial.throwLeft': 'Swipe left',
  'tutorial.throwRight': 'Swipe right',
  'result.skip': 'Skip the animation and see results',
  'result.headline': 'Mission Complete',
  'result.score': 'SCORE',
  'result.delivered': 'Gifts',
  'result.distance': 'Distance',
  'result.speed': 'Speed',
  'result.home': 'Home',
  'result.retry': 'Play Again',
  'result.share': 'Share',
  'result.sleighRun': 'Make the sleigh run',
  'result.shareScore': 'I scored {score} in Sleigh Rush!',
  'result.shareDistanceGoal': '🏅 Distance achievement: on Christmas Eve I {lead} {name} ({km} km)',
  'result.shareSpeedGoal': '🏅 Speed achievement: top speed {speed} km/h, faster than {name}',
  'result.shareDistance': '🛷 Flew {km} km on Christmas Eve',
  'result.shareSpeed': '⚡ Top speed {speed} km/h',
  'result.shareInvite': 'Come play and see what you can achieve 🎅',
  'result.moreGames': 'More Games',
  'result.awesome': 'Awesome!',
  'egg.distanceLead': 'On Christmas Eve, you ',
  'egg.speedLead': 'Your sleigh is faster than',
  'egg.speedTail': '',
  'egg.topSpeed': 'Top speed {value} km/h',
  'egg.fasterBefore': 'Faster than ',
  'egg.fasterAfter': '',
  'rotate.hint': 'Please turn to portrait',
  'notFound.message': 'Page not found. The sleigh got lost…',
  'notFound.home': 'Home',
};

const MESSAGES: Record<Locale, Record<MessageKey, string>> = { zh, en };

export const locale = ref<Locale>('zh');

export function localeFromPath(path: string): Locale {
  return /^\/en(\/|$)/.test(path) ? 'en' : 'zh';
}

export function setLocale(next: Locale) {
  locale.value = next;
  document.documentElement.lang = next === 'en' ? 'en' : 'zh-Hant-TW';
  document.title = MESSAGES[next]['app.title'];
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute('content', MESSAGES[next]['app.description']);
}

export function t(key: MessageKey, vars: Record<string, string | number> = {}) {
  return MESSAGES[locale.value][key].replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
}

export function homePath() {
  return locale.value === 'en' ? '/en/' : '/';
}
