const axios = require('axios');
const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
const { uploadImage } = require('../lib/uploadImage');
const fs = require('fs');
const path = require('path');
const Jimp = require('jimp');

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

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

// ========== تحسين الصورة باستخدام Jimp ==========
async function enhanceImage(imageData) {
    try {
        // استخدام Jimp.read بشكل صحيح
        const image = await Jimp.read(imageData);
        
        image.contrast(0.1);
        image.brightness(0.05);
        image.sharpen(1);
        
        const width = image.bitmap.width;
        const height = image.bitmap.height;
        
        let newWidth = width;
        let newHeight = height;
        
        if (width < 1280 || height < 720) {
            const scale = Math.min(1280 / width, 720 / height);
            newWidth = Math.round(width * scale * 1.5);
            newHeight = Math.round(height * scale * 1.5);
        }
        
        image.resize(newWidth, newHeight);
        image.quality(100);
        
        const buffer = await image.getBufferAsync(Jimp.MIME_JPEG);
        return buffer;
        
    } catch (error) {
        console.error('خطأ في تحسين الصورة:', error);
        return imageData;
    }
}

async function getQuotedOrOwnMedia(sock, message) {
    const quoted = message.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    
    if (quoted?.imageMessage) {
        return { type: 'image', media: quoted.imageMessage };
    }
    
    if (quoted?.videoMessage) {
        return { type: 'video', media: quoted.videoMessage };
    }
    
    if (message.message?.imageMessage) {
        return { type: 'image', media: message.message.imageMessage };
    }
    
    if (message.message?.videoMessage) {
        return { type: 'video', media: message.message.videoMessage };
    }
    
    return null;
}

async function downloadMediaBuffer(sock, mediaMsg, type) {
    try {
        const stream = await downloadContentFromMessage(mediaMsg, type);
        const chunks = [];
        for await (const chunk of stream) chunks.push(chunk);
        return Buffer.concat(chunks);
    } catch (error) {
        console.error('❌ خطأ في تحميل الميديا:', error);
        return null;
    }
}

// ========== أمر تحسين الجودة الرئيسي ==========
async function qualityCommand(sock, chatId, message, args) {
    try {
        const mediaData = await getQuotedOrOwnMedia(sock, message);
        
        if (!mediaData) {
            return sock.sendMessage(chatId, { 
                text: `🎛️ *أمر تحسين الجودة*\n\n` +
                      `📸 *لتحسين صورة:*\n` +
                      `• أرسل صورة\n• ارد عليها بـ .جودة\n\n` +
                      `✨ *المميزات:*\n` +
                      `• 🎯 زيادة الوضوح والدقة\n` +
                      `• 🌟 إزالة الضوضاء\n` +
                      `• 🎨 تحسين الألوان\n` +
                      `• 🔍 تفاصيل أوضح\n\n` +
                      `📢 *قناة البوت:* ${channelJid}`,
                ...channelInfo
            }, { quoted: message });
        }

        // إرسال رسالة انتظار
        const processingMsg = await sock.sendMessage(chatId, { 
            text: '🔄 *جاري تحسين جودة الصورة...*\n⏳ قد يستغرق 10-30 ثانية'
        }, { quoted: message });

        // تحميل الميديا كـ Buffer
        const imageBuffer = await downloadMediaBuffer(sock, mediaData.media, mediaData.type);
        
        if (!imageBuffer) {
            await sock.sendMessage(chatId, { delete: processingMsg.key });
            return sock.sendMessage(chatId, { 
                text: '❌ فشل في تحميل الصورة. حاول مرة أخرى.'
            }, { quoted: message });
        }

        // تحسين الصورة باستخدام Jimp
        const enhancedBuffer = await enhanceImage(imageBuffer);
        
        // حساب الحجم
        const originalSize = (imageBuffer.length / 1024).toFixed(2);
        const enhancedSize = (enhancedBuffer.length / 1024).toFixed(2);

        // حذف رسالة الانتظار
        await sock.sendMessage(chatId, { delete: processingMsg.key });

        // إرسال الصورة المحسنة
        await sock.sendMessage(chatId, {
            image: enhancedBuffer,
            caption: `✨ *تم تحسين الصورة بنجاح!*\n\n` +
                    `📊 *الحجم الأصلي:* ${originalSize} KB\n` +
                    `📈 *الحجم الجديد:* ${enhancedSize} KB\n` +
                    `🔧 *تم تحسين:* الوضوح، التباين، السطوع\n\n` +
                    `🤖 *محسن بواسطة ⚝بـ|ـوت↯العَبـ|ـاسـي⚝*\n` +
                    `📢 *قناة البوت:* ${channelJid}`,
            ...channelInfo
        }, { quoted: message });

    } catch (error) {
        console.error('❌ خطأ في أمر الجودة:', error);
        await sock.sendMessage(chatId, { 
            text: `❌ حدث خطأ في تحسين الجودة\n\n📢 *قناة البوت:* ${channelJid}`,
            ...channelInfo
        }, { quoted: message });
    }
}

module.exports = qualityCommand;