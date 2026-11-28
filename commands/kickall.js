// File: ./commands/kickall.js

const isAdmin = require('../lib/isAdmin');

/**
 * 💥 أمر الطرد الجماعي لجميع الأعضاء العاديين في المجموعة.
 * يتطلب أن يكون المُرسِل والمُرسَل إليه مشرفين.
 */
async function kickallCommand(sock, chatId, senderId, message) {

    // 1. التحقق من المجموعة
    if (!chatId.endsWith('@g.us')) {
        return sock.sendMessage(chatId, { text: `*✳️ هذا الأمر للمجموعات فقط.*` }, { quoted: message });
    }
    
    // 2. التحقق من صلاحيات المُرسِل والبوت
    const { isSenderAdmin, isBotAdmin } = await isAdmin(sock, chatId, senderId);
    
    if (!isSenderAdmin) {
        return sock.sendMessage(chatId, { text: '❌ هذا الأمر مخصص فقط لمشرفي المجموعة.' }, { quoted: message });
    }

    if (!isBotAdmin) {
        return sock.sendMessage(chatId, { text: '❌ لا أملك صلاحية المشرف لطرد الأعضاء.' }, { quoted: message });
    }

    try {
        const groupMetadata = await sock.groupMetadata(chatId);
        const owner = groupMetadata.owner;
        const botId = sock.user.id.split(':')[0] + '@s.whatsapp.net';
        
        const participants = groupMetadata.participants;

        // 3. التصفية: استبعاد المالك والبوت والمشرفين (بما أن p.admin = null للأعضاء العاديين)
        let participantsToKick = participants.filter(participant => 
            // استبعاد المالك
            participant.id !== owner &&
            // استبعاد البوت
            participant.id !== botId &&
            // استبعاد أي شخص لديه حالة مشرف (مثل 'admin', 'superadmin')
            // بما أن العاديين لديهم 'null'، فإن !null = true
            !participant.admin 
        );

        const jidsToKick = participantsToKick
            .filter(p => p.id.endsWith('@s.whatsapp.net')) 
            .map(p => p.id);

        if (jidsToKick.length === 0) {
             return sock.sendMessage(chatId, { text: '✅ لا يوجد أعضاء عاديين لطردهم. (المجموعة تحتوي فقط على مشرفين والمالك).' }, { quoted: message });
        }

        // 4. 🚀 التنفيذ: الطرد الفردي المتكرر (الخيار الأكثر موثوقية)
        let successfullyKicked = 0;
        let failedToKick = 0;
        
        await sock.sendMessage(chatId, { text: `*⏳ جارٍ محاولة طرد ${jidsToKick.length} عضو...*` }, { quoted: message });

        for (const jid of jidsToKick) {
            try {
                // تأخير بسيط لتجنب الحظر
                await new Promise(r => setTimeout(r, 100)); 
                await sock.groupParticipantsUpdate(chatId, [jid], 'remove');
                successfullyKicked++;
            } catch (error) {
                failedToKick++;
                console.error(`❌ فشل طرد ${jid}:`, error.message);
            }
        }
        
        // 5. رسالة النجاح النهائية
        sock.sendMessage(chatId, { 
            text: `*✅ تم إنهاء عملية الازرف.*\n\n*🟢 نجح طرد:* ${successfullyKicked} عضو.\n*🔴 فشل طرد:* ${failedToKick} عضو (عادةً بسبب أنهم مشرفون).` 
        }, { quoted: message });

    } catch (globalError) {
        console.error('❌ خطأ عام في أمر kickallCommand:', globalError);
        sock.sendMessage(chatId, { text: '❌ حدث خطأ داخلي غير متوقع.' }, { quoted: message });
    }
}

module.exports = kickallCommand;