const { startJadibot, stopJadibot } = require('../lib/jadibot/JadibotEngine');
const { getJid } = require('../lib/index');
const { WA_DEFAULT_EPHEMERAL } = require('@whiskeysockets/baileys');

/**
 * دالة أمر بدء البوت الثانوي (Jadibot).
 * * @param {import('@whiskeysockets/baileys').WASocket} sock
 * @param {string} chatId
 * @param {string} senderId
 * @param {any} userMessage
 * @param {import('@whiskeysockets/baileys').WAMessage} message
 */
async function jadibotCommand(sock, chatId, senderId, userMessage, message) {
    
    // 💡 الإصلاح لخطأ "TypeError: userMessage.trim is not a function"
    if (typeof userMessage !== 'string') {
        userMessage = ''; 
    }

    // التحقق من أن الأمر لم ينفذ في خاص البوت
    if (!chatId.endsWith('@g.us')) {
        await sock.sendMessage(chatId, { text: '❌ لا يمكن استخدام هذا الأمر إلا في المجموعات.' }, { quoted: message });
        return;
    }
    
    // تم حذف قيد المطورين لجعل الأمر عاماً.

    // 1. استخراج الأمر والنص
    const args = userMessage.split(' ').slice(1);
    const command = userMessage.split(' ')[0].toLowerCase().replace('.', '');
    const isCodeCommand = command === 'كود' || command === 'تنصيب' || command === 'ربط';

    const text = args.join(' ').trim();
    const isBindCode = text.length > 0 && /^[0-9]+$/.test(text);

    // 2. التحقق من وجود بوت ثانوي نشط للمستخدم
    if (global.jadibots && global.jadibots[senderId]) {
        await sock.sendMessage(chatId, { text: '⚠️ لديك بالفعل بوت ثانوي نشط!\nلإيقافه استخدم الأمر: *.توقف-بوت*' }, { quoted: message });
        return;
    }
    
    // 3. تحديد نوع الربط المطلوب
    // ✅ التعديل الرئيسي هنا: نجعل الربط هو رمز اقتران (8 أرقام) دائماً.
    let isPairingCode = true; 

    // 4. إعدادات الجلسة
    const sessionId = senderId.split('@')[0];
    const config = {
        id: senderId,
        sessionId: sessionId,
        isBot: true,
        chatId: chatId,
        message: message,
        isPairingCode: isPairingCode
    };

    // 5. بدء تشغيل البوت الثانوي
    const result = await startJadibot(sock, config);

    if (result.status === 'ALREADY_RUNNING') {
        await sock.sendMessage(chatId, { text: result.data }, { quoted: message });
    } else if (result.status === 'CODE_SENT') {
        const code = result.data.code;
        
        // ✅ التعديل لفصل الرمز:
        const instructionMessage = `📱 *رمز الربط (8 أرقام)*\n\n*الخطوات:*\n1. اذهب إلى الإعدادات.\n2. اختر *الأجهزة المرتبطة*.\n3. اختر *ربط جهاز*.\n4. اختر *ربط برقم الهاتف بدلاً من ذلك*.\n5. أدخل الرمز في الرسالة اللاحقة.\n\n*يرجى الإسراع قبل انتهاء صلاحية الرمز.*`;
        
        // إرسال رسالة الشرح
        await sock.sendMessage(chatId, { text: instructionMessage }, { quoted: message });

        // إرسال رسالة الرمز المنفصلة (سهلة النسخ)
        const codeOnlyMessage = `\`\`\`${code}\`\`\``;
        
        await sock.sendMessage(chatId, { text: codeOnlyMessage }, { quoted: message });
        
    } else if (result.status === 'STARTED') {
        // سيقوم JadibotEngine الآن ببدء عملية رمز الربط وإرسال الرمز مباشرة
        await sock.sendMessage(chatId, { text: '🔄 يتم تهيئة البوت الثانوي... انتظر رسالة رمز الربط.' }, { quoted: message });
    } else {
         await sock.sendMessage(chatId, { text: `❌ فشل بدء تشغيل البوت الثانوي: ${result.data}` }, { quoted: message });
    }
}

module.exports = jadibotCommand;