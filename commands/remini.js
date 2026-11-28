const axios = require('axios');
const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
const { uploadImage } = require('../lib/uploadImage');

// قناة البوت
const channelJid = global.channelLink || 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';
const channelName = '⚝بـ|ـوت↯العَبـ|ـاسـي⚝';
const channelLink = 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';

const channelInfo = {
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

async function getQuotedOrOwnImageUrl(sock, message) {
    const quoted = message.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    if (quoted?.imageMessage) {
        const stream = await downloadContentFromMessage(quoted.imageMessage, 'image');
        const chunks = [];
        for await (const chunk of stream) chunks.push(chunk);
        const buffer = Buffer.concat(chunks);
        return await uploadImage(buffer);
    }

    if (message.message?.imageMessage) {
        const stream = await downloadContentFromMessage(message.message.imageMessage, 'image');
        const chunks = [];
        for await (const chunk of stream) chunks.push(chunk);
        const buffer = Buffer.concat(chunks);
        return await uploadImage(buffer);
    }

    return null;
}

async function reminiCommand(sock, chatId, message, args) {
    try {
        let imageUrl = null;
        
        const processingMsg = await sock.sendMessage(chatId, { 
            text: '🔄 *جاري تحسين الجودة بواسطة الذكاء الاصطناعي...*\n⏳ قد يستغرق 10-30 ثانية'
        }, { quoted: message });

        if (args.length > 0) {
            const url = args.join(' ');
            if (isValidUrl(url)) {
                imageUrl = url;
            } else {
                await sock.sendMessage(chatId, { delete: processingMsg.key });
                return sock.sendMessage(chatId, { 
                    text: `❌ *رابط غير صحيح!*\n\n` +
                          `📸 *الاستخدام:*\n` +
                          `• .ريميني [رابط الصورة]\n` +
                          `• رد على صورة بـ .ريميني\n` +
                          `• أرسل صورة مع .ريميني\n\n` +
                          `*مثال:* .ريميني https://example.com/image.jpg\n\n` +
                          `📢 *قناة البوت:* ${channelJid}`,
                    ...channelInfo
                }, { quoted: message });
            }
        } else {
            imageUrl = await getQuotedOrOwnImageUrl(sock, message);
            
            if (!imageUrl) {
                await sock.sendMessage(chatId, { delete: processingMsg.key });
                return sock.sendMessage(chatId, { 
                    text: `🎨 *أمر تحسين الصور بالذكاء الاصطناعي*\n\n` +
                          `✨ *الطرق المتاحة:*\n` +
                          `1. .ريميني رد على صورة\n` +
                          `2. .ريميني [رابط] مع رابط الصورة\n` +
                          `3. .ريميني مع صورة مرفوعة\n\n` +
                          `⚡ *المميزات:*\n` +
                          `• 🎯 زيادة الوضوح والدقة\n` +
                          `• 🌟 إزالة الضوضاء\n` +
                          `• 🎨 تحسين الألوان\n` +
                          `• 🔍 تفاصيل أوضح\n\n` +
                          `📢 *قناة البوت:* ${channelJid}`,
                    ...channelInfo
                }, { quoted: message });
            }
        }

        const apiUrl = `https://api.princetechn.com/api/tools/remini?apikey=prince_tech_api_azfsbshfb&url=${encodeURIComponent(imageUrl)}`;
        
        const response = await axios.get(apiUrl, {
            timeout: 60000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        });

        if (response.data && response.data.success && response.data.result) {
            const result = response.data.result;
            
            if (result.image_url) {
                const imageResponse = await axios.get(result.image_url, {
                    responseType: 'arraybuffer',
                    timeout: 30000
                });
                
                if (imageResponse.status === 200 && imageResponse.data) {
                    await sock.sendMessage(chatId, { delete: processingMsg.key });
                    
                    await sock.sendMessage(chatId, {
                        image: imageResponse.data,
                        caption: `✨ *تم تحسين الصورة بنجاح!*\n\n` +
                                `🎯 *المميزات المضافة:*\n` +
                                `• 🔍 وضوح أعلى\n` +
                                `• 🌟 إزالة الضوضاء\n` +
                                `• 🎨 ألوان محسنة\n` +
                                `• ⚡ دقة محسنة\n\n` +
                                `🤖 *محسن بواسطة ⚝بـ|ـوت↯العَبـ|ـاسـي⚝*\n` +
                                `📢 *قناة البوت:* ${channelJid}`,
                        ...channelInfo
                    }, { quoted: message });
                } else {
                    throw new Error('فشل تحميل الصورة المحسنة');
                }
            } else {
                throw new Error(result.message || 'فشل في تحسين الصورة');
            }
        } else {
            throw new Error('استجابة غير صالحة من API');
        }

    } catch (error) {
        console.error('❌ خطأ في Remini:', error.message);
        
        try {
            await sock.sendMessage(chatId, { delete: processingMsg.key });
        } catch (e) {}
        
        let errorMessage = '❌ فشل في تحسين الصورة.';
        
        if (error.response?.status === 429) {
            errorMessage = '⏰ تجاوز الحد المسموح. حاول مرة أخرى لاحقاً.';
        } else if (error.response?.status === 400) {
            errorMessage = '❌ رابط الصورة غير صالح أو التنسيق غير مدعوم.';
        } else if (error.response?.status === 500) {
            errorMessage = '🔧 خطأ في السيرفر. حاول مرة أخرى لاحقاً.';
        } else if (error.code === 'ECONNABORTED') {
            errorMessage = '⏰ انتهت مهلة الطلب. حاول مرة أخرى.';
        } else if (error.message.includes('ENOTFOUND') || error.message.includes('ECONNREFUSED')) {
            errorMessage = '🌐 خطأ في الشبكة. تحقق من اتصالك.';
        } else if (error.message.includes('Error processing image')) {
            errorMessage = '❌ فشل معالجة الصورة. جرب صورة مختلفة.';
        }
        
        await sock.sendMessage(chatId, { 
            text: `${errorMessage}\n\n📢 *قناة البوت:* ${channelJid}`,
            ...channelInfo
        }, { quoted: message });
    }
}

function isValidUrl(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
}

module.exports = { reminiCommand };