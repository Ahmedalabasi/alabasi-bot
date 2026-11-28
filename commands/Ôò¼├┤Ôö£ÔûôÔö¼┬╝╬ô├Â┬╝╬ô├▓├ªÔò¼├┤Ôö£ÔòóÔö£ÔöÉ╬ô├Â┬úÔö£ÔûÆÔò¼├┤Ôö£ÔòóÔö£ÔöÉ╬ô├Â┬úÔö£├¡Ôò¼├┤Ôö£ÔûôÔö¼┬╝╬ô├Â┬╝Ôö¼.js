// File: commands/المتصلين.js
const store = require('../lib/lightweight_store'); // يجب أن يكون لديك ملف تخزين (store)

async function onlineListCommand(sock, chatId, senderId, userMessage, message) {
    try {
        // التحقق من المتصلين يتم فقط في المجموعات، ونظامك يعالج ذلك تلقائيًا
        
        // 1. تحديد الـ ID: في نظامك هو chatId
        let id = chatId; 

        // 2. جلب المشاركين الفريدين من سجل الرسائل (messages store)
        // ملاحظة: هذا يعتمد على أن لديك نظام تخزين رسائل نشط (lightweight_store)
        const messagesInChat = store.messages[id] || [];

        // جلب المشاركين الفريدين من آخر رسائل مسجلة
        const uniqueOnline = messagesInChat
            .map(item => item.key.participant)
            .filter(participant => participant) // تأكد من أن المشارك موجود
            .filter((value, index, self) => self.indexOf(value) === index); // التصفية للفريدين
        
        // 3. ترتيبهم أبجدياً
        const sortedOnline = uniqueOnline.sort((a, b) => a.split('@')[0].localeCompare(b.split('@')[0]));

        // 4. إنشاء قائمة المتصلين
        const onlineList = sortedOnline.map((k, i) => `*${i + 1}.* @${k.split('@')[0]}`).join('\n') || 'لا يوجد مستخدمين على الإنترنت في هذا الوقت.';
        
        // 5. إرسال رد فعل (Reaction)
        await sock.sendMessage(chatId, { react: { text: '🌐', key: message.key } });

        // 6. إرسال القائمة
        await sock.sendMessage(chatId, { 
            text: `*🌐 قائمة المتصلين بالإنترنت الآن:*\n${onlineList}`,
            // لإظهار الإشارة بشكل صحيح
            contextInfo: { mentionedJid: sortedOnline } 
        }, { quoted: message });

    } catch (e) {
        console.error('Error in onlineListCommand:', e);
        // يمكنك إرسال رسالة خطأ للمستخدم إذا أردت
        await sock.sendMessage(chatId, { text: '❌ حدث خطأ داخلي أثناء جلب قائمة المتصلين.' }, { quoted: message });
    }
};

module.exports = onlineListCommand;