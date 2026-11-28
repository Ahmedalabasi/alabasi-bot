const { handleWelcome } = require('../lib/welcome');
const { isWelcomeOn, getWelcome } = require('../lib/index');
const fetch = require('node-fetch');

// قناة البوت
const channelLink = 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';
const channelJid = global.channelLink || 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';

async function welcomeCommand(sock, chatId, message, match) {
    if (!chatId.endsWith('@g.us')) {
        await sock.sendMessage(chatId, { text: '❌ هذا الأمر للمجموعات فقط!' }, { quoted: message });
        return;
    }

    const text = message.message?.conversation || 
                message.message?.extendedTextMessage?.text || '';
    const matchText = text.split(' ').slice(1).join(' ');

    await handleWelcome(sock, chatId, message, matchText);
}

async function handleJoinEvent(sock, id, participants) {
    const isWelcomeEnabled = await isWelcomeOn(id);
    if (!isWelcomeEnabled) return;

    const customMessage = await getWelcome(id);
    const groupMetadata = await sock.groupMetadata(id);
    const groupName = groupMetadata.subject;
    const groupDesc = groupMetadata.desc || 'لا يوجد وصف متاح';

    for (const participant of participants) {
        try {
            const participantString = typeof participant === 'string' ? participant : (participant.id || participant.toString());
            const user = participantString.split('@')[0];
            
            let displayName = user;
            try {
                const contact = await sock.getBusinessProfile(participantString);
                if (contact && contact.name) {
                    displayName = contact.name;
                } else {
                    const groupParticipants = groupMetadata.participants;
                    const userParticipant = groupParticipants.find(p => p.id === participantString);
                    if (userParticipant && userParticipant.name) {
                        displayName = userParticipant.name;
                    }
                }
            } catch (nameError) {
                console.log('تعذر جلب اسم العرض، استخدام رقم الهاتف');
            }
            
            let finalMessage;
            if (customMessage) {
                finalMessage = customMessage
                    .replace(/{user}/g, `@${displayName}`)
                    .replace(/{group}/g, groupName)
                    .replace(/{description}/g, groupDesc)
                    .replace(/{channel}/g, channelLink);
            } else {
                const now = new Date();
                const timeString = now.toLocaleString('ar-EG', {
                    month: '2-digit',
                    day: '2-digit', 
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: true
                });
                
                finalMessage = `╔═══════════════════════╗
   🍎💀『 ⚝بـ|ـوت↯العَبـ|ـاسـي⚝ 』💀🍎
╚═══════════════════════╝

🎉 *مرحباً بك في مجموعتنا!*

👤 *المستخدم:* @${displayName}
🏷️ *المجموعة:* ${groupName}
👥 *عدد الأعضاء:* ${groupMetadata.participants.length}
⏰ *الوقت:* ${timeString}

📝 *وصف المجموعة:*
${groupDesc}

📢 *القناة الرسمية:* ${channelLink}

🎌 *نتمنى لك وقتاً ممتعاً معنا!* 🎌
                `;
            }
            
            // محاولة الإرسال مع صورة
            try {
                let profilePicUrl = `https://i.imgur.com/xr2m6u.jpg`;
                try {
                    const profilePic = await sock.profilePictureUrl(participantString, 'image');
                    if (profilePic) {
                        profilePicUrl = profilePic;
                    }
                } catch (profileError) {
                    console.log('تعذر جلب صورة الملف الشخصي، استخدام الصورة الافتراضية');
                }
                
                const apiUrl = `https://api.some-random-api.com/welcome/img/2/gaming3?type=join&textcolor=green&username=${encodeURIComponent(displayName)}&guildName=${encodeURIComponent(groupName)}&memberCount=${groupMetadata.participants.length}&avatar=${encodeURIComponent(profilePicUrl)}`;
                
                const response = await fetch(apiUrl);
                if (response.ok) {
                    const imageBuffer = await response.buffer();
                    
                    await sock.sendMessage(id, {
                        image: imageBuffer,
                        caption: finalMessage,
                        mentions: [participantString],
                        contextInfo: {
                            forwardingScore: 1,
                            isForwarded: true,
                            forwardedNewsletterMessageInfo: {
                                newsletterJid: channelJid,
                                newsletterName: '⚝بـ|ـوت↯العَبـ|ـاسـي⚝',
                                serverMessageId: -1
                            }
                        }
                    });
                    continue;
                }
            } catch (imageError) {
                console.log('فشل إنشاء الصورة، العودة إلى النص');
            }
            
            await sock.sendMessage(id, {
                text: finalMessage,
                mentions: [participantString],
                contextInfo: {
                    forwardingScore: 1,
                    isForwarded: true,
                    forwardedNewsletterMessageInfo: {
                        newsletterJid: channelJid,
                        newsletterName: '⚝بـ|ـوت↯العَبـ|ـاسـي⚝',
                        serverMessageId: -1
                    }
                }
            });
        } catch (error) {
            console.error('خطأ في إرسال رسالة الترحيب:', error);
            const participantString = typeof participant === 'string' ? participant : (participant.id || participant.toString());
            const user = participantString.split('@')[0];
            
            let fallbackMessage;
            if (customMessage) {
                fallbackMessage = customMessage
                    .replace(/{user}/g, `@${user}`)
                    .replace(/{group}/g, groupName)
                    .replace(/{description}/g, groupDesc)
                    .replace(/{channel}/g, channelLink);
            } else {
                fallbackMessage = `🎉 مرحباً بك @${user} في ${groupName}!

📢 *القناة الرسمية:* ${channelLink}

🍎💀 *⚝بـ|ـوت↯العَبـ|ـاسـي⚝ بوت* 💀🍎
                `;
            }
            
            await sock.sendMessage(id, {
                text: fallbackMessage,
                mentions: [participantString],
                contextInfo: {
                    forwardingScore: 1,
                    isForwarded: true,
                    forwardedNewsletterMessageInfo: {
                        newsletterJid: channelJid,
                        newsletterName: '⚝بـ|ـوت↯العَبـ|ـاسـي⚝',
                        serverMessageId: -1
                    }
                }
            });
        }
    }
}

module.exports = { welcomeCommand, handleJoinEvent };