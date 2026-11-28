const gTTS = require('gtts');
const fs = require('fs');
const path = require('path');

/**
 * دالة تحويل النص إلى كلام (TTS) وإرسال الملف الصوتي.
 *
 * @param {Object} sock - كائن الاتصال (socket) لإرسال الرسائل.
 * @param {string} chatId - مُعرّف الدردشة.
 * @param {string} text - النص المراد تحويله إلى صوت.
 * @param {Object} message - كائن الرسالة الأصلية.
 * @param {string} language - رمز اللغة المراد استخدامها. تم تعيينها افتراضياً على 'ar' (العربية).
 */
async function ttsCommand(sock, chatId, text, message, language = 'ar') {
    // التحقق من وجود النص المراد تحويله
    if (!text) {
        await sock.sendMessage(chatId, { text: 'الرجاء توفير النص لتحويله إلى كلام. 🎤' });
        return;
    }

    // إعداد مسارات الملف المؤقت
    const fileName = `tts-${Date.now()}.mp3`;
    // نستخدم مساراً مؤقتاً خارج المسارات الخاصة بالأوامر
    const tempDir = path.join(process.cwd(), 'temp'); 
    if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir);
    }
    const filePath = path.join(tempDir, fileName);

    // إنشاء كائن gTTS باستخدام النص واللغة الافتراضية 'ar'
    const gtts = new gTTS(text, language);
    
    // حفظ الملف الصوتي مؤقتاً
    gtts.save(filePath, async function (err) {
        if (err) {
            console.error('TTS Error:', err);
            await sock.sendMessage(chatId, { text: '❌ حدث خطأ أثناء توليد الملف الصوتي. حاول مجدداً.' });
            return;
        }

        try {
            // إرسال الملف الصوتي كرسالة (مع الإشارة إلى الرسالة الأصلية)
            await sock.sendMessage(chatId, {
                audio: { url: filePath },
                mimetype: 'audio/mpeg',
                // لإرسال الصوت كـ 'مقطع صوتي' بدلاً من 'ملف'
                ptt: true 
            }, { quoted: message });
            
        } catch (sendError) {
             console.error('Error sending audio:', sendError);
             await sock.sendMessage(chatId, { text: '⚠️ تم توليد الملف، لكن حدث خطأ أثناء إرساله.' });
        } finally {
            // حذف الملف المؤقت بعد الإرسال
            try {
                if (fs.existsSync(filePath)) {
                    fs.unlinkSync(filePath);
                }
            } catch (unlinkError) {
                console.error('Error deleting temp file:', unlinkError);
            }
        }
    });
}

module.exports = ttsCommand;
