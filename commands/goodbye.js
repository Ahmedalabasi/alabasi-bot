const { handleGoodbye } = require('../lib/welcome');
const { isGoodByeOn, getGoodbye } = require('../lib/index');
const fetch = require('node-fetch');

// قناة البوت
const channelLink = 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';
const channelJid = global.channelLink || 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';

async function goodbyeCommand(sock, chatId, message, match) {
    try {
        if (!chatId.endsWith('@g.us')) {
            await sock.sendMessage(chatId, { text: '❌ هذا الأمر للمجموعات فقط!' }, { quoted: message });
            return;
        }

        const text = message.message?.conversation || 
                    message.message?.extendedTextMessage?.text || '';
        const matchText = text.split(' ').slice(1).join(' ');

        await handleGoodbye(sock, chatId, message, matchText);
        
    } catch (error) {
        console.error('❌ خطأ في أمر التوديع:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ في معالجة الأمر' 
        }, { quoted: message });
    }
}

async function handleLeaveEvent(sock, id, participants) {
    try {
        const isGoodbyeEnabled = await isGoodByeOn(id);
        if (!isGoodbyeEnabled) return;

        const customMessage = await getGoodbye(id);
        const groupMetadata = await sock.groupMetadata(id);
        const groupName = groupMetadata.subject;
        const remainingMembers = groupMetadata.participants.length;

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
                    console.log('❌ لا يمكن جلب اسم المستخدم، استخدام الرقم');
                }
                
                let finalMessage;
                if (customMessage) {
                    finalMessage = customMessage
                        .replace(/{user}/g, `@${displayName}`)
                        .replace(/{group}/g, groupName);
                } else {
                    const now = new Date();
                    const timeString = now.toLocaleString('ar-EG', {
                        month: '2-digit',
                        day: '2-digit', 
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true
                    });
                    
                    finalMessage = `╔═══════════════════════╗
   🍎💀『 ⚝بـ|ـوت↯العَبـ|ـاسـي⚝ 』💀🍎
╚═══════════════════════╝

👋 *وداعاً يا صديقي!*

👤 *المستخدم:* @${displayName}
🏷️ *المجموعة:* ${groupName}
👥 *الأعضاء المتبقين:* ${remainingMembers}
⏰ *الوقت:* ${timeString}

📢 *قناة البوت:* ${channelLink}

🕊️ *نتمنى لك حظاً ساعداً في رحلتك القادمة!*
🌟 *لا تنسَ زيارتنا مرة أخرى* 🌟
                    `;
                }
                
                // محاولة الإرسال مع الصورة أولاً
                try {
                    let profilePicUrl = `https://i.imgur.com/xr2m6u.jpg`;
                    try {
                        const profilePic = await sock.profilePictureUrl(participantString, 'image');
                        if (profilePic) {
                            profilePicUrl = profilePic;
                        }
                    } catch (profileError) {
                        console.log('❌ لا يمكن جلب صورة البروفايل، استخدام الصورة الافتراضية');
                    }
                    
                    const apiUrl = `https://api.some-random-api.com/welcome/img/2/gaming1?type=leave&textcolor=red&username=${encodeURIComponent(displayName)}&guildName=${encodeURIComponent(groupName)}&memberCount=${remainingMembers}&avatar=${encodeURIComponent(profilePicUrl)}`;
                    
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
                        console.log(`✅ تم إرسال توديع بصورة لـ ${displayName}`);
                        continue;
                    }
                } catch (imageError) {
                    console.log('❌ فشل إنشاء الصورة، استخدام النص فقط');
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
                console.log(`✅ تم إرسال توديع نصي لـ ${displayName}`);
                
            } catch (error) {
                console.error('❌ خطأ في إرسال رسالة التوديع:', error);
                
                const participantString = typeof participant === 'string' ? participant : (participant.id || participant.toString());
                const user = participantString.split('@')[0];
                
                let fallbackMessage;
                if (customMessage) {
                    fallbackMessage = customMessage
                        .replace(/{user}/g, `@${user}`)
                        .replace(/{group}/g, groupName);
                } else {
                    fallbackMessage = `👋 وداعاً @${user}!

🏷️ ${groupName}
📢 قناة البوت: ${channelLink}

🍎💀 ⚝بـ|ـوت↯العَبـ|ـاسـي⚝ بوت 💀🍎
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
    } catch (error) {
        console.error('❌ خطأ عام في معالجة المغادرة:', error);
    }
}

module.exports = { goodbyeCommand, handleLeaveEvent };