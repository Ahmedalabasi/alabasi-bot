// File: ./commands/apk.js
const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');

// قناة البوت
const channelJid = global.channelLink || 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';
const channelName = '⚝بـ|ـوت↯العَبـ|ـاسـي⚝';
const channelLink = 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';

/**
 * أمر البحث عن تطبيقات APK وتحميلها مباشرة من Aptoide
 */
async function apkCommand(sock, chatId, senderId, userMessage, message) {

    const commandRegex = /^(\.تطبيق|\.apk|\.بحث_تطبيق)\s*/;
    const appName = userMessage.replace(commandRegex, '').trim();

    if (!appName) {
        let usage = `*📱 بحث عن تطبيقات APK*\n\n` +
                    `*الاستخدام:*\n` +
                    `• .تطبيق [اسم التطبيق]\n` +
                    `• .apk [اسم التطبيق]\n\n` +
                    `*مثال:*\n` +
                    `➤ .تطبيق Free Fire\n` +
                    `➤ .تطبيق WhatsApp\n\n` +
                    `📢 *قناة البوت:* ${channelJid}`;
        return sock.sendMessage(chatId, { text: usage }, { quoted: message });
    }

    // إضافة تفاعل إيموجي للرسالة الأصلية
    await sock.sendMessage(chatId, { 
        react: { text: "⏳", key: message.key } 
    });

    try {
        // البحث في Aptoide
        const searchUrl = `https://ws75.aptoide.com/api/7/apps/search?query=${encodeURIComponent(appName)}&limit=5`;
        const response = await fetch(searchUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Accept': 'application/json'
            },
            timeout: 15000
        });

        if (!response.ok) {
            throw new Error('فشل في الاتصال بخدمة Aptoide');
        }

        const data = await response.json();
        
        if (!data.datalist?.list?.length) {
            await sock.sendMessage(chatId, { 
                text: '❌ لم يتم العثور على التطبيق في Aptoide' 
            }, { quoted: message });
            return;
        }

        // اختيار أول نتيجة
        const app = data.datalist.list[0];
        const appData = {
            name: app.name,
            package: app.package,
            version: app.file.vername || 'غير معروف',
            size: (app.file.filesize / 1024 / 1024).toFixed(1) + ' MB',
            icon: app.icon,
            developer: app.store?.name || "Aptoide"
        };

        // الحصول على رابط التحميل المباشر
        const downloadUrl = app.file.path;
        if (!downloadUrl) {
            throw new Error('رابط التحميل غير متوفر لهذا التطبيق');
        }

        // إرسال معلومات التطبيق
        await sock.sendMessage(chatId, {
            image: { url: appData.icon },
            caption: `📱 *${appData.name}*\n\n` +
                     `📦 *الحزمة:* ${appData.package}\n` +
                     `📌 *الإصدار:* ${appData.version}\n` +
                     `📏 *الحجم:* ${appData.size}\n` +
                     `👤 *المطور:* ${appData.developer}\n\n` +
                     `⏳ جاري التحميل...`
        }, { quoted: message });

        // تغيير الإيموجي إلى التحميل
        await sock.sendMessage(chatId, { 
            react: { text: "📥", key: message.key } 
        });

        // تحميل الملف APK
        const apkResponse = await fetch(downloadUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Accept': '*/*',
                'Referer': 'https://en.aptoide.com/'
            },
            timeout: 120000
        });

        if (!apkResponse.ok) {
            throw new Error(`فشل في تحميل الملف: ${apkResponse.status}`);
        }

        const apkBuffer = await apkResponse.buffer();

        // التحقق من أن الملف صالح
        if (apkBuffer.length < 10000) {
            throw new Error('الملف المستلم تالف أو غير مكتمل');
        }

        // تغيير الإيموجي إلى الإرسال
        await sock.sendMessage(chatId, { 
            react: { text: "📤", key: message.key } 
        });

        // إرسال الملف النهائي
        const fileName = `${appData.name.replace(/[^\w\s.-]/gi, '')}_v${appData.version || 'latest'}.apk`;

        await sock.sendMessage(chatId, {
            document: apkBuffer,
            fileName: fileName,
            mimetype: 'application/vnd.android.package-archive',
            caption: `📱 *${appData.name}*\n` +
                     `📌 *الإصدار:* ${appData.version}\n` +
                     `📏 *الحجم:* ${appData.size}\n` +
                     `👤 *المطور:* ${appData.developer}\n\n` +
                     `📢 *قناة البوت:* ${channelJid}`,
            contextInfo: {
                forwardingScore: 1,
                isForwarded: true,
                forwardedNewsletterMessageInfo: {
                    newsletterJid: channelJid,
                    newsletterName: channelName,
                    serverMessageId: -1
                }
            }
        });

        // تغيير الإيموجي إلى النجاح
        await sock.sendMessage(chatId, { 
            react: { text: "✅", key: message.key } 
        });

    } catch (error) {
        console.error("❌ خطأ في تحميل التطبيق:", error);
        
        // تغيير الإيموجي إلى الخطأ
        await sock.sendMessage(chatId, { 
            react: { text: "❌", key: message.key } 
        });
        
        await sock.sendMessage(chatId, { 
            text: `❌ *فشل تحميل التطبيق*\n\n${error.message}` 
        }, { quoted: message });
    }
}

module.exports = apkCommand;