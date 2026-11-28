// في ملف alive.js

const settings = require("../settings");
const fs = require('fs');
const path = require('path');

// =======================================================
// ⭐ معلومات القناة الخاصة بك (⚝بـ|ـوت↯العَبـ|ـاسـي⚝)
// =======================================================
const channelJid = global.channelLink || 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';
const channelName = '⚝بـ|ـوت↯العَبـ|ـاسـي⚝';
const channelLink = 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';
const botName = '⚝بـ|ـوت↯العَبـ|ـاسـي⚝';
// =======================================================

async function aliveCommand(sock, chatId, message) {
    try {
        const botVersion = settings.version || 'غير محدد';

        // مسار صورة البوت
        const coverImagePath = path.join(__dirname, '../assets/bot_image.jpg');
        
        // بناء رسالة الحالة
        const statusMessage = `🤖 *بوت ${botName} قيد التشغيل!* ✅

✨ *الإصدار:* ${botVersion}
⚡ *الحالة:* متصل (Online)
📊 *المستخدمين:* جاهز للخدمة

📢 *قناة البوت:* ${channelJid}

📝 *اكتب .قائمة لعرض جميع الأوامر.*

🎵┌─⋆⋅☆⋅⋆─┐
  ⚝بـ|ـوت↯العَبـ|ـاسـي⚝ 🔊
🎵└─⋆⋅☆⋅⋆─┘`;

        // التحقق من وجود صورة
        if (fs.existsSync(coverImagePath)) {
            await sock.sendMessage(chatId, {
                image: fs.readFileSync(coverImagePath),
                caption: statusMessage,
                contextInfo: {
                    forwardingScore: 1,
                    isForwarded: true,
                    forwardedNewsletterMessageInfo: {
                        newsletterJid: channelJid,
                        newsletterName: channelName,
                        serverMessageId: -1
                    }
                }
            }, { quoted: message });
        } else {
            // إرسال نص فقط إذا لم توجد صورة
            await sock.sendMessage(chatId, {
                text: statusMessage,
                contextInfo: {
                    forwardingScore: 1,
                    isForwarded: true,
                    forwardedNewsletterMessageInfo: {
                        newsletterJid: channelJid,
                        newsletterName: channelName,
                        serverMessageId: -1
                    }
                }
            }, { quoted: message });
        }
        
    } catch (error) {
        console.error('❌ خطأ في أمر التحقق من الحالة (Alive):', error);
        await sock.sendMessage(chatId, { 
            text: `✅ البوت متصل ويعمل.\n📢 قناة البوت: ${channelJid}` 
        }, { quoted: message });
    }
}

module.exports = aliveCommand;