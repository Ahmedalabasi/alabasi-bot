const { DisconnectReason } = require('@whiskeysockets/baileys');

/**
 * 🔑 طلب كود الاقتران (8 أرقام) لبوت فرعي جديد.
 * @param {object} sock - كائن الاتصال.
 * @param {string} chatId - معرف الدردشة.
 * @param {string} senderId - معرف المرسل.
 * @param {object} message - كائن الرسالة.
 * @param {string} rawText - النص الكامل للرسالة.
 */
async function requestPairingCodeCommand(sock, chatId, senderId, message, rawText) {
    // ⚠️ التأكد من أن المستخدم قد أدخل الرقم المطلوب
    const args = rawText.split(' ');
    const phoneNumber = args[1]?.replace(/[^0-9]/g, ''); // تنظيف الرقم من أي رموز

    if (!phoneNumber || phoneNumber.length < 10) {
        await sock.sendMessage(chatId, { 
            text: '❌ *الاستخدام الخاطئ.*\n\nالرجاء إرسال الأمر متبوعًا برقم الهاتف المطلوب ربطه.\n\n*مثال:*\n`.كود 201012345678`\n(مع رمز الدولة وبدون علامة +)'
        }, { quoted: message });
        return;
    }

    await sock.sendMessage(chatId, { 
        text: `⏳ *جاري طلب كود الاقتران للرقم: ${phoneNumber}*...\n\nهذه العملية تتطلب أن يقوم المستخدم بتسجيل خروج البوت بنفسه بعد الانتهاء من الاقتران للحفاظ على الجلسة نظيفة.`
    }, { quoted: message });

    try {
        // 🔑 طلب كود الاقتران من خوادم واتساب
        const code = await sock.requestPairingCode(phoneNumber);

        const responseText = `
*🔑 كود اقتران البوت الفرعي (8 أرقام)*

*الرقم المطلوب ربطه:* ${phoneNumber}
*مدة صلاحية الكود:* حوالي 60 ثانية

\`\`\`
${code.slice(0, 4)} - ${code.slice(4)}
\`\`\`

*خطوات الاقتران (للمستخدم):*
1. افتح تطبيق واتساب على هاتفك.
2. اذهب إلى الإعدادات (Settings).
3. اختر الأجهزة المرتبطة (Linked Devices).
4. اختر ربط جهاز (Link a Device).
5. اختر "الاقتران برقم الهاتف" (Link with Phone Number).
6. أدخل الكود الموضح أعلاه.

*⚠️ تنبيه:* هذا الكود يستخدم لمرة واحدة ويجب أن يستخدمه المستخدم لربط حسابه. لا تشاركه مع أي شخص!
        `;

        // إرسال كود الاقتران للمستخدم
        await sock.sendMessage(chatId, { 
            text: responseText 
        }, { quoted: message });

    } catch (error) {
        console.error('❌ خطأ في طلب كود الاقتران:', error);
        let errorMsg = '❌ فشل في طلب كود الاقتران.';
        
        if (error.output?.statusCode === 406 || error.output?.statusCode === 400) {
            errorMsg += '\n*السبب:* الرقم قد يكون غير صالح، أو محظور، أو أنه يحاول ربط جهاز آخر بالفعل.';
        } else {
            errorMsg += '\n*السبب:* خطأ غير متوقع في الاتصال بالخادم.';
        }
        
        await sock.sendMessage(chatId, { text: errorMsg }, { quoted: message });
    }
}

module.exports = { requestPairingCodeCommand };