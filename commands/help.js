// commands/menu.js - القائمة الرئيسية الكاملة للبوت
const fs = require('fs');
const path = require('path');

// قناة البوت
const channelJid = global.channelLink || 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';
const channelName = '⚝بـ|ـوت↯العَبـ|ـاسـي⚝';
const channelLink = 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';

async function menuCommand(sock, chatId, message) {
    try {
        // مسار وسائط الواجهة
        const coverVideoPath = path.join(__dirname, '../assets/bot.mp4');
        const coverGifPath = path.join(__dirname, '../assets/bot.gif');
        const coverImagePath = path.join(__dirname, '../assets/bot_image.jpg');
        
        const menuText = `
🎵┌─⋆⋅☆⋅⋆─┐
   *⚝بـ|ـوت↯العَبـ|ـاسـي⚝* 🔊
🎵└─⋆⋅☆⋅⋆─┘

🎶 *ـ الأوامر المتاحة ـ* 🎶

🎵 *🛡️ حماية و أمان* 🔊
│ • .مضاد-لينك 🚫
│ • .مضاد-تاغ 📵
│ • .مضاد-سبام ⚠️
│ • .مضاد-حذف 🗑️
│ • .مضاد-كول 📞
│ • .منع-خاص 🔒

🎵 *👑 إدارة المجموعة* 🔊
│ • .طرد 🚶
│ • .قفل 🔐
│ • .فتح 🔓
│ • .ترقية ⬆️
│ • .نزل ⬇️
│ • .ترحيب 🎉
│ • .توديع 👋
│ • .حظر ⛔
│ • .الغاء-حظر ✅
│ • .انذار ⚠️
│ • .انذارات 📋
│ • .حذف 🗑️
│ • .مخفي 🎭
│ • .منشن 📢
│ • .المجموعة 👥
│ • .الادمين 🛡️
│ • .تغيير-اللينك 🔗
│ • .تغيير-الاسم 📝
│ • .تغيير-الوصف 📄
│ • .تغيير-الصورة 🖼️
│ • .ازرف 🧹

🎵 *💰 اقتصاد و بنك* 🔊
│ • .بنك 🏦
│ • .إيداع 💳
│ • .سحب 💰
│ • .محفظة 👛
│ • .مستوى 📊
│ • .توب-فلوس 🏆
│ • .عمل 💼
│ • .يومي 📅
│ • .هدية 🎁

🎵 *🎮 ألعاب و تحديات* 🔊
│ • .خمن 🤔
│ • .تفكيك 🧩
│ • .ترتيب 🔄
│ • .ايموجي 😊
│ • .رياضه 🏃
│ • .سؤال ❓
│ • .لعبة 🎲
│ • .احزر 🧠
│ • .عين 👁️
│ • .تاج 👑
│ • .علم 🚩
│ • .اكس او ❌⭕
│ • .لو 🎰
│ • .شنق ⛏️
│ • .ثقافة 📚
│ • .تحدي ⚔️
│ • .صراحة 💬
│ • .اصلاح-العاب 🔧
│ • .اديت 🎯

🎵 *🎭 ترفيه و تسلية* 🔊
│ • .اوصف 🎭
│ • .غباء 🤪
│ • .توب 🏅
│ • .شعر 📜
│ • .بطاقة 🎴
│ • .خلفيات 🖼️
│ • .نكتة 😂
│ • .حكمة 💡
│ • .معلومة ℹ️
│ • .مدح 🌟
│ • .قمع 🎭
│ • .مغازلة 💘
│ • .زواج 💍
│ • .طلاق 💔
│ • .هل ❓
│ • .غبي 🤦
│ • .تصبح-عخير 🌙
│ • .ورد 🌹
│ • .مات 🎨
│ • .بلدان 🥧
│ • .المتصلين 📞
│ • .حب 💖

🎵 *🎌 أنمي و رياكشن* 🔊
│ • .انمي 🎎
│ • .اكل 🍜
│ • .وخز 💉
│ • .بكاء 😢
│ • .قبلة 💞
│ • .تربيت 👋
│ • .عناق 🤗
│ • .غمزة 😉
│ • .صفع 👋
│ • .صفع-جبين 🤦
│ • .اقتباس 💬
│ • .صور-انمي 🖼️
│ • .لولي 🍭
│ • .تخيل 🎨
│ • .راس-طفل 👶
│ • .كوتي 🐱

🎵 *🎨 وسائط و تحويل* 🔊
│ • .جودة 🎨
│ • .لملصق 🏷️
│ • .ملصق 📌
│ • .لصورة 🖼️
│ • .قل 💬
│ • .ستيكر-تيليجرام 📲
│ • .قص-ستيكر ✂️
│ • .نص-ملون 🎨
│ • .ازالة-خلفية 🎭
│ • .تحسين ✨
│ • .عرض-مرة 👁️
│ • .تغيير-pp 👤
│ • .ضبابي 🌫️

🎵 *🎵 تحميل ميديا* 🔊
│ • .فيديو 🎥
│ • .شغل 🎵
│ • .اغنية 🎶
│ • .سبوتيفاي 🎧
│ • .ساوند 🔊
│ • .يوتيوب 📺
│ • .تطبيق 📱
│ • .انستا 📸
│ • .تيك 🎵
│ • .بين 📌
│ • .انستا-ستوري 📱

🎵 *🌐 إنترنت و معلومات* 🔊
│ • .الطقس 🌤️
│ • .الاخبار 📰
│ • .كلمات 🔤
│ • .جيثب 💻
│ • .انستجرام 📷
│ • .فيسبوك 👥
│ • .سكرين-شوت 📸
│ • .تخفيض-رابط 🔗
│ • .ترجم 🌐

🎵 *🤖 ذكاء اصطناعي* 🔊
│ • .ذكاء 🧠
│ • .شات 💬
│ • .تخيل 🎨

🎵 *⚙️ نظام و إعدادات* 🔊
│ • .رياكشن ⚡
│ • .تايب ⌨️
│ • .قراءة 👁️
│ • .ستاتس 📊
│ • .مطور 👑
│ • .تحديث 🔄
│ • .اعدادات ⚙️
│ • .مسح 🗑️
│ • .مسح-مؤقت ⏰
│ • .مسح-سيشن 🔄

🎵 *📱 معلومات البوت* 🔊
│ • .مساعدة ❓
│ • .اوامر 📋
│ • .المطور 👨💻
│ • .سرعه ⚡
│ • .حول ℹ️

📞 *المطور* : +967739020737
📢 *قناة البوت* : {https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g}

🎵┌─⋆⋅☆⋅⋆─┐
  *⚝بـ|ـوت↯العَبـ|ـاسـي⚝* 🔊
🎵└─⋆⋅☆⋅⋆─┘
        `.trim();

        let messageContent = {};

        // التحقق من وجود وسائط الواجهة
        if (fs.existsSync(coverVideoPath)) {
            messageContent = { 
                video: { url: coverVideoPath }, 
                caption: menuText,
                contextInfo: {
                    forwardingScore: 1,
                    isForwarded: true,
                    forwardedNewsletterMessageInfo: {
                        newsletterJid: channelJid,
                        newsletterName: channelName,
                        serverMessageId: -1
                    }
                }
            };
        }
        else if (fs.existsSync(coverGifPath)) {
            messageContent = { 
                video: { url: coverGifPath }, 
                caption: menuText,
                contextInfo: {
                    forwardingScore: 1,
                    isForwarded: true,
                    forwardedNewsletterMessageInfo: {
                        newsletterJid: channelJid,
                        newsletterName: channelName,
                        serverMessageId: -1
                    }
                }
            };
        }
        else if (fs.existsSync(coverImagePath)) {
            messageContent = { 
                image: { url: coverImagePath }, 
                caption: menuText,
                contextInfo: {
                    forwardingScore: 1,
                    isForwarded: true,
                    forwardedNewsletterMessageInfo: {
                        newsletterJid: channelJid,
                        newsletterName: channelName,
                        serverMessageId: -1
                    }
                }
            };
        }
        else {
            messageContent = { 
                text: menuText,
                contextInfo: {
                    forwardingScore: 1,
                    isForwarded: true,
                    forwardedNewsletterMessageInfo: {
                        newsletterJid: channelJid,
                        newsletterName: channelName,
                        serverMessageId: -1
                    }
                }
            };
        }

        await sock.sendMessage(chatId, messageContent, { quoted: message });

    } catch (error) {
        console.error('Error in menu command:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ في عرض القائمة!'
        }, { quoted: message });
    }
}

module.exports = menuCommand;