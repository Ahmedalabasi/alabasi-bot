const settings = require('../settings');
const { addSudo, removeSudo, getSudoList } = require('../lib/index');

function extractMentionedJid(message) {
    const mentioned = message.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
    if (mentioned.length > 0) return mentioned[0];
    const text = message.message?.conversation || message.message?.extendedTextMessage?.text || '';
    const match = text.match(/\b(\d{7,15})\b/);
    if (match) return match[1] + '@s.whatsapp.net';
    return null;
}

async function sudoCommand(sock, chatId, message, userMessage) {
    const senderJid = message.key.participant || message.key.remoteJid;
    const ownerJid = settings.ownerNumber + '@s.whatsapp.net';
    const isOwner = message.key.fromMe || senderJid === ownerJid;

    const args = userMessage.trim().split(' ').slice(1);
    const sub = (args[0] || '').toLowerCase();

    if (!sub || !['add', 'del', 'remove', 'list', 'اضف', 'حذف', 'قائمة'].includes(sub)) {
        await sock.sendMessage(chatId, { 
            text: `╔═══════════════════════╗
   🛡️ *أمر المطورين المساعدين* 🛡️
╚═══════════════════════╝

📋 *طريقة الاستخدام:*
• .سودو اضف @المستخدم
• .سودو حذف @المستخدم  
• .سودو قائمة

🔧 *الأوامر الإنجليزية:*
• .sudo add @user
• .sudo del @user
• .sudo list

🎯 *الوصف:*
إدارة المطورين المساعدين للبوت
` 
        }, { quoted: message });
        return;
    }

    if (sub === 'list' || sub === 'قائمة') {
        const list = await getSudoList();
        if (list.length === 0) {
            await sock.sendMessage(chatId, { 
                text: '📭 لا يوجد مطورين مساعدين مضافين حالياً.' 
            }, { quoted: message });
            return;
        }
        
        let text = `╔═══════════════════════╗
   👥 *قائمة المطورين المساعدين* 👥
╚═══════════════════════╝\n\n`;
        
        list.forEach((jid, index) => {
            const user = jid.split('@')[0];
            text += `${index + 1}. @${user}\n`;
        });
        
        text += `\n📊 العدد الإجمالي: ${list.length}`;
        
        await sock.sendMessage(chatId, { 
            text: text,
            mentions: list
        }, { quoted: message });
        return;
    }

    if (!isOwner) {
        await sock.sendMessage(chatId, { 
            text: '❌ *غير مسموح!*\n\nفقط المطور الرئيسي يمكنه إضافة أو حذف المطورين المساعدين.\n\nاستخدم `.سودو قائمة` لعرض القائمة.' 
        }, { quoted: message });
        return;
    }

    const targetJid = extractMentionedJid(message);
    if (!targetJid) {
        await sock.sendMessage(chatId, { 
            text: '⚠️ *يرجى تحديد المستخدم!*\n\nقم بعمل منشن @ للمستخدم أو اكتب رقمه.' 
        }, { quoted: message });
        return;
    }

    if (sub === 'add' || sub === 'اضف') {
        const ok = await addSudo(targetJid);
        const userName = targetJid.split('@')[0];
        
        if (ok) {
            await sock.sendMessage(chatId, { 
                text: `✅ *تم بنجاح!*\n\nتم إضافة @${userName} كمطور مساعد للبوت.\n\n🎯 الآن يمكنه استخدام أوامر المطورين.`,
                mentions: [targetJid]
            }, { quoted: message });
        } else {
            await sock.sendMessage(chatId, { 
                text: `❌ *فشل العملية!*\n\nتعذر إضافة @${userName} كمطور مساعد.`,
                mentions: [targetJid]
            }, { quoted: message });
        }
        return;
    }

    if (sub === 'del' || sub === 'remove' || sub === 'حذف') {
        const ownerJid = settings.ownerNumber + '@s.whatsapp.net';
        if (targetJid === ownerJid) {
            await sock.sendMessage(chatId, { 
                text: '🚫 *غير مسموح!*\n\nلا يمكن حذف المطور الرئيسي من قائمة المطورين.' 
            }, { quoted: message });
            return;
        }
        
        const ok = await removeSudo(targetJid);
        const userName = targetJid.split('@')[0];
        
        if (ok) {
            await sock.sendMessage(chatId, { 
                text: `✅ *تم بنجاح!*\n\nتم حذف @${userName} من قائمة المطورين المساعدين.\n\n🔒 لم يعد بإمكانه استخدام أوامر المطورين.`,
                mentions: [targetJid]
            }, { quoted: message });
        } else {
            await sock.sendMessage(chatId, { 
                text: `❌ *فشل العملية!*\n\nتعذر حذف @${userName} من قائمة المطورين.`,
                mentions: [targetJid]
            }, { quoted: message });
        }
        return;
    }
}

module.exports = sudoCommand;