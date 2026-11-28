
const isAdmin = require('../lib/isAdmin');

// قناة البوت
const channelJid = global.channelLink || 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';
const channelName = '⚝بـ|ـوت↯العَبـ|ـاسـي⚝';
const channelLink = 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';

async function demoteCommand(sock, chatId, mentionedJids, message) {
    try {
        if (!chatId.endsWith('@g.us')) {
            await sock.sendMessage(chatId, { 
                text: '❌ هذا الأمر للمجموعات فقط!'
            });
            return;
        }

        const senderId = message.key.participant || message.key.remoteJid;
        const adminStatus = await isAdmin(sock, chatId, senderId);
        
        if (!adminStatus.isBotAdmin) {
            await sock.sendMessage(chatId, { 
                text: '❌ يرجى جعل البوت أدمن أولاً لاستخدام هذا الأمر.'
            });
            return;
        }

        if (!adminStatus.isSenderAdmin) {
            await sock.sendMessage(chatId, { 
                text: '❌ فقط المشرفين يمكنهم استخدام أمر التنزيل.'
            });
            return;
        }

        let userToDemote = [];
        
        if (mentionedJids && mentionedJids.length > 0) {
            userToDemote = mentionedJids;
        } else if (message.message?.extendedTextMessage?.contextInfo?.participant) {
            userToDemote = [message.message.extendedTextMessage.contextInfo.participant];
        }
        
        if (userToDemote.length === 0) {
            await sock.sendMessage(chatId, { 
                text: '❌ يرجى منشن المستخدم أو الرد على رسالته لتنزيله!'
            });
            return;
        }

        await sock.groupParticipantsUpdate(chatId, userToDemote, "demote");
        
        const usernames = await Promise.all(userToDemote.map(async jid => {
            return `@${jid.split('@')[0]}`;
        }));

        const demotionMessage = `━𑇍⸢🍁⸥𑇍━ *تنزيل مشرف* ━𑇍⸢🍁⸥𑇍━

👤 *تم تنزيل:*
${usernames.map(name => `• ${name}`).join('\n')}

👑 *بواسطة:* @${senderId.split('@')[0]}

📅 *التاريخ:* ${new Date().toLocaleString()}

📢 *قناة البوت:* ${channelJid}`;
        
        await sock.sendMessage(chatId, { 
            text: demotionMessage,
            mentions: [...userToDemote, senderId],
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
        console.error('❌ خطأ في أمر التنزيل:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ فشل تنزيل المستخدم. تأكد من أن البوت أدمن ولديه الصلاحيات الكافية.'
        });
    }
}

async function handleDemotionEvent(sock, groupId, participants, author) {
    try {
        if (!Array.isArray(participants) || participants.length === 0) {
            return;
        }

        const demotedUsernames = await Promise.all(participants.map(async jid => {
            const jidString = typeof jid === 'string' ? jid : (jid.id || jid.toString());
            return `@${jidString.split('@')[0]}`;
        }));

        let demotedBy;
        let mentionList = participants.map(jid => {
            return typeof jid === 'string' ? jid : (jid.id || jid.toString());
        });

        if (author && author.length > 0) {
            const authorJid = typeof author === 'string' ? author : (author.id || author.toString());
            demotedBy = `@${authorJid.split('@')[0]}`;
            mentionList.push(authorJid);
        } else {
            demotedBy = 'النظام';
        }

        const demotionMessage = `━𑇍⸢🍁⸥𑇍━ *تنزيل مشرف* ━𑇍⸢🍁⸥𑇍━

👤 *تم تنزيل:*
${demotedUsernames.map(name => `• ${name}`).join('\n')}

👑 *بواسطة:* ${demotedBy}

📅 *التاريخ:* ${new Date().toLocaleString()}

📢 *قناة البوت:* ${channelJid}`;
        
        await sock.sendMessage(groupId, {
            text: demotionMessage,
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
        console.error('❌ خطأ في معالجة حدث التنزيل:', error);
    }
}

module.exports = { demoteCommand, handleDemotionEvent };
