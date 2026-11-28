
const isAdmin = require('../lib/isAdmin');

// قناة البوت
const channelJid = global.channelLink || 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';
const channelName = '⚝بـ|ـوت↯العَبـ|ـاسـي⚝';
const channelLink = 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';

async function promoteCommand(sock, chatId, mentionedJids, message) {
    try {
        // التحقق من أن الأمر في مجموعة
        if (!chatId.endsWith('@g.us')) {
            await sock.sendMessage(chatId, { 
                text: '❌ هذا الأمر للمجموعات فقط!'
            });
            return;
        }

        const senderId = message.key.participant || message.key.remoteJid;
        
        // التحقق من صلاحيات المستخدم
        const adminStatus = await isAdmin(sock, chatId, senderId);
        
        // التحقق من أن البوت أدمن
        if (!adminStatus.isBotAdmin) {
            await sock.sendMessage(chatId, { 
                text: '❌ يرجى جعل البوت أدمن أولاً لاستخدام هذا الأمر.'
            });
            return;
        }

        // التحقق من أن المستخدم أدمن
        if (!adminStatus.isSenderAdmin) {
            await sock.sendMessage(chatId, { 
                text: '❌ فقط المشرفين يمكنهم استخدام أمر الترقية.'
            });
            return;
        }

        let userToPromote = [];
        
        // التحقق من المنشن
        if (mentionedJids && mentionedJids.length > 0) {
            userToPromote = mentionedJids;
        }
        // التحقق من الرد على رسالة
        else if (message.message?.extendedTextMessage?.contextInfo?.participant) {
            userToPromote = [message.message.extendedTextMessage.contextInfo.participant];
        }
        
        // إذا لم يتم تحديد مستخدم
        if (userToPromote.length === 0) {
            await sock.sendMessage(chatId, { 
                text: '❌ يرجى منشن المستخدم أو الرد على رسالته لترقيته!'
            });
            return;
        }

        // منع المستخدم من رفع نفسه
        if (userToPromote.includes(senderId)) {
            await sock.sendMessage(chatId, { 
                text: '❌ لا يمكنك رفع نفسك مشرفاً!'
            });
            return;
        }

        // تنفيذ الترقية
        await sock.groupParticipantsUpdate(chatId, userToPromote, "promote");
        
        // الحصول على أسماء المستخدمين المرفوعين
        const usernames = await Promise.all(userToPromote.map(async jid => {
            return `@${jid.split('@')[0]}`;
        }));

        const promotionMessage = `━𑇍⸢🍁⸥𑇍━ *ترقية مشرف* ━𑇍⸢🍁⸥𑇍━

👥 *تم ترقية:*
${usernames.map(name => `• ${name}`).join('\n')}

👑 *بواسطة:* @${senderId.split('@')[0]}

📅 *التاريخ:* ${new Date().toLocaleString()}

📢 *قناة البوت:* ${channelJid}`;
        
        await sock.sendMessage(chatId, { 
            text: promotionMessage,
            mentions: [...userToPromote, senderId],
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
    } catch (error) {
        console.error('❌ خطأ في أمر الترقية:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ فشل ترقية المستخدم. تأكد من أن البوت أدمن ولديه الصلاحيات الكافية.'
        });
    }
}

// دالة معالجة حدث الترقية التلقائي
async function handlePromotionEvent(sock, groupId, participants, author) {
    try {
        if (!Array.isArray(participants) || participants.length === 0) {
            return;
        }

        const promotedUsernames = await Promise.all(participants.map(async jid => {
            const jidString = typeof jid === 'string' ? jid : (jid.id || jid.toString());
            return `@${jidString.split('@')[0]}`;
        }));

        let promotedBy;
        let mentionList = participants.map(jid => {
            return typeof jid === 'string' ? jid : (jid.id || jid.toString());
        });

        if (author && author.length > 0) {
            const authorJid = typeof author === 'string' ? author : (author.id || author.toString());
            promotedBy = `@${authorJid.split('@')[0]}`;
            mentionList.push(authorJid);
        } else {
            promotedBy = 'النظام';
        }

        const promotionMessage = `━𑇍⸢🍁⸥𑇍━ *ترقية مشرف* ━𑇍⸢🍁⸥𑇍━

👥 *تم ترقية:*
${promotedUsernames.map(name => `• ${name}`).join('\n')}

👑 *بواسطة:* ${promotedBy}

📅 *التاريخ:* ${new Date().toLocaleString()}

📢 *قناة البوت:* ${channelJid}`;
        
        await sock.sendMessage(groupId, {
            text: promotionMessage,
            mentions: mentionList,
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
    } catch (error) {
        console.error('❌ خطأ في معالجة حدث الترقية:', error);
    }
}

module.exports = { promoteCommand, handlePromotionEvent };
