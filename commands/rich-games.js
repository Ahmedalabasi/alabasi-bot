// ⚝بـ|ـوت↯العَبـ|ـاسـي⚝ — توجيه أوامر الألعاب إلى مرسل مستقل لكل لعبة.
// كل لعبة تنشئ Rich Response وترسله بنفسها، مثل إضافات FLOW TECH.
const path = require('path');
const GAMES = {
  snake: { title: '🐍 لعبة الثعبان', sender: './senders/snake.js', aliases: ['.ثعبان', '.snake'] },
  breakout: { title: '🧱 تكسير الطوب', sender: './senders/breakout.js', aliases: ['.تكسير', '.طوب', '.breakout'] },
  flappy: { title: '🐦 فلابي بيرد', sender: './senders/flappy.js', aliases: ['.فلابي', '.طائر', '.flappy'] },
  runner: { title: '🏃 العداء', sender: './senders/runner.js', aliases: ['.عداء', '.runner'] },
  zombie: { title: '🧟 الزومبي', sender: './senders/zombie.js', aliases: ['.زومبي', '.zombie'] },
  tetris: { title: '🧩 تتريس', sender: './senders/tetris.js', aliases: ['.تتريس', '.tetris'] },
  space: { title: '🚀 حرب الفضاء', sender: './senders/space.js', aliases: ['.فضاء', '.space'] },
  racing: { title: '🏎️ سباق السيارات', sender: './senders/racing.js', aliases: ['.سباق', '.سيارات', '.racing'] },
  pong: { title: '🏓 تنس الطاولة', sender: './senders/pong.js', aliases: ['.بينج', '.تنس', '.pong'] },
  mines: { title: '💣 كاسحة الألغام', sender: './senders/mines.js', aliases: ['.الغام', '.ألغام', '.mines'] },
};

function gamesMenu() {
  return [
    '🎮 *ألعاب ⚝بـ|ـوت↯العَبـ|ـاسـي⚝ التفاعلية*', '',
    '🐍 لعبة الثعبان — *.ثعبان*',
    '🧱 تكسير الطوب — *.تكسير*',
    '🐦 فلابي بيرد — *.فلابي*',
    '🏃 العداء — *.عداء*',
    '🧟 الزومبي — *.زومبي*',
    '🧩 تتريس — *.تتريس*',
    '🚀 حرب الفضاء — *.فضاء*',
    '🏎️ سباق السيارات — *.سباق*',
    '🏓 تنس الطاولة — *.بينج*',
    '💣 كاسحة الألغام — *.الغام*',
    '', 'اختر أمر اللعبة لبدء اللعب داخل واتساب.', '👑 تطوير: ⚝بـ|ـوت↯العَبـ|ـاسـي⚝'
  ].join('\n');
}

async function handleRichGames(sock, chatId, userMessage, message) {
  const command = String(userMessage || '').trim().toLowerCase().split(/\s+/)[0];
  if (['.العاب', '.الالعاب', '.ألعاب'].includes(command)) {
    await sock.sendMessage(chatId, { text: gamesMenu() }, { quoted: message });
    return true;
  }
  for (const game of Object.values(GAMES)) {
    if (game.aliases.includes(command)) {
      try {
        // استدعاء مرسل اللعبة نفسها؛ لا يوجد إرسال مركزي موحد هنا.
        const sendGame = require(path.join(__dirname, '..', 'games', 'rich-html', 'senders', path.basename(game.sender)));
        await sendGame(sock, chatId, message);
      } catch (error) {
        console.error('[العباسي/ألعاب]', error);
        await sock.sendMessage(chatId, { text: `⚠️ تعذر إرسال ${game.title}.\n${error.message || 'خطأ غير معروف'}\nتأكد أن إصدار واتساب يدعم Rich Response.` }, { quoted: message });
      }
      return true;
    }
  }
  return false;
}

module.exports = { handleRichGames, GAMES };
