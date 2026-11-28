// 🖼️ أمر تحويل الملصق إلى صورة (Sticker to Image)

// تم تصحيح مسار الاستيراد بناءً على رسالة الخطأ
const { downloadMedia } = require('../lib/helper'); 
const settings = require('../settings');

/**
 * * يسمح للمستخدمين بتحويل ملصق (Sticker) إلى صورة (Image) عادية.
 * يجب أن يقوم المستخدم بالرد على الملصق بكتابة الأمر.
 *
 * @param {object} sock كائن اتصال البوت.
 * @param {object} message كائن الرسالة المسلسلة.
 */
async function toimageCommand(sock, message) {
    const chatId = message.chat;
    
    // 1. التحقق من وجود رسالة للرد عليها
    if (!message.quoted) {
        await sock.sendMessage(chatId, {
            text: `❌ يجب عليك الرد على ملصق بكتابة الأمر *${settings.prefix}toimage*.`
        }, { quoted: message });
        return;
    }

    const quotedMessage = message.quoted;
    const mediaType = quotedMessage.mtype;

    // 2. التحقق من نوع الرسالة المقتبسة
    if (mediaType !== 'stickerMessage') {
        await sock.sendMessage(chatId, {
            text: `❌ الرسالة التي رددت عليها ليست ملصقاً. يرجى الرد على ملصق فقط.`
        }, { quoted: message });
        return;
    }

    try {
        await sock.sendMessage(chatId, { text: '⏳ جاري تحويل الملصق إلى صورة...' }, { quoted: message });

        // 3. تنزيل الملصق باستخدام الدالة المستوردة
        const stickerBuffer = await downloadMedia(quotedMessage);
        
        if (!stickerBuffer) {
             await sock.sendMessage(chatId, { text: '❌ فشل تنزيل الملصق. قد يكون الملف تالفاً.' }, { quoted: message });
             return;
        }

        // 4. إرسال البفر كصورة
        await sock.sendMessage(chatId, {
            image: stickerBuffer,
            caption: '✅ تم التحويل بنجاح! هذه هي الصورة الناتجة.'
        }, { quoted: message });

    } catch (error) {
        console.error('❌ خطأ في أمر toimage:', error);
        await sock.sendMessage(chatId, {
            text: '❌ حدث خطأ غير متوقع أثناء التحويل. يرجى المحاولة مرة أخرى لاحقاً.'
        }, { quoted: message });
    }
}

module.exports = {
    toimageCommand
};
