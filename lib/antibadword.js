const { setAntiBadword, getAntiBadword, removeAntiBadword, incrementWarningCount, resetWarningCount } = require('../lib/index');
const fs = require('fs');
const path = require('path');

// قناة البوت
const channelJid = 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';
const channelName = '⚝بـ|ـوت↯العَبـ|ـاسـي⚝';
const channelLink = 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';

// Load antibadword config
function loadAntibadwordConfig(groupId) {
    try {
        const configPath = path.join(__dirname, '../data/userGroupData.json');
        if (!fs.existsSync(configPath)) {
            return {};
        }
        const data = JSON.parse(fs.readFileSync(configPath));
        return data.antibadword?.[groupId] || {};
    } catch (error) {
        console.error('❌ Error loading antibadword config:', error.message);
        return {};
    }
}

async function handleAntiBadwordCommand(sock, chatId, senderId, userMessage, message) {
    try {
        // استخراج الأمر من الرسالة
        const parts = userMessage.split(' ');
        const match = parts.slice(1).join(' ');

        if (!match) {
            return sock.sendMessage(chatId, {
                text: `*🔞 مضاد الكلمات البذيئة*\n\n` +
                      `*.مضاد-سبام تشغيل* - تفعيل النظام\n` +
                      `*.مضاد-سبام ايقاف* - إيقاف النظام\n` +
                      `*.مضاد-سبام حذف* - حذف الرسائل فقط\n` +
                      `*.مضاد-سبام طرد* - حذف + طرد فوري\n` +
                      `*.مضاد-سبام انذار* - 3 إنذارات = طرد\n\n` +
                      `📢 *قناة البوت:* ${channelJid}`
            }, { quoted: message });
        }

        if (match === 'تشغيل' || match === 'on') {
            const existingConfig = await getAntiBadword(chatId, 'on');
            if (existingConfig?.enabled) {
                return sock.sendMessage(chatId, { 
                    text: '*⚠️ مضاد الكلمات البذيئة مفعل بالفعل*' 
                }, { quoted: message });
            }
            await setAntiBadword(chatId, 'on', 'delete');
            return sock.sendMessage(chatId, { 
                text: `*✅ تم تفعيل مضاد الكلمات البذيئة*\n\n📌 الإجراء الافتراضي: حذف\n⚙️ استخدم .مضاد-سبام [حذف/طرد/انذار] لتغيير الإجراء`
            }, { quoted: message });
        }

        if (match === 'ايقاف' || match === 'off') {
            const config = await getAntiBadword(chatId, 'on');
            if (!config?.enabled) {
                return sock.sendMessage(chatId, { 
                    text: '*⚠️ مضاد الكلمات البذيئة معطل بالفعل*' 
                }, { quoted: message });
            }
            await removeAntiBadword(chatId);
            return sock.sendMessage(chatId, { 
                text: '*❌ تم إيقاف مضاد الكلمات البذيئة*' 
            }, { quoted: message });
        }

        if (match === 'حذف' || match === 'delete') {
            await setAntiBadword(chatId, 'on', 'delete');
            return sock.sendMessage(chatId, { 
                text: `*🗑️ تم ضبط الإجراء على: حذف*\n\nسيتم حذف الرسائل التي تحتوي على كلمات بذيئة فقط.`
            }, { quoted: message });
        }

        if (match === 'طرد' || match === 'kick') {
            await setAntiBadword(chatId, 'on', 'kick');
            return sock.sendMessage(chatId, { 
                text: `*🚫 تم ضبط الإجراء على: طرد فوري*\n\nسيتم حذف الرسالة وطرد المخالف فوراً!`
            }, { quoted: message });
        }

        if (match === 'انذار' || match === 'warn') {
            await setAntiBadword(chatId, 'on', 'warn');
            return sock.sendMessage(chatId, { 
                text: `*⚠️ تم ضبط الإجراء على: إنذار*\n\n📊 3 إنذارات = طرد فوري!`
            }, { quoted: message });
        }

        return sock.sendMessage(chatId, { 
            text: '*❌ أمر غير صحيح. استخدم .مضاد-سبام لعرض المساعدة*' 
        }, { quoted: message });

    } catch (error) {
        console.error('❌ خطأ في أمر مضاد السبام:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ في معالجة الأمر'
        }, { quoted: message });
    }
}

async function handleBadwordDetection(sock, chatId, message, userMessage, senderId) {
    try {
        const config = loadAntibadwordConfig(chatId);
        if (!config.enabled) return false;

        // Skip if not group
        if (!chatId.endsWith('@g.us')) return false;

        // Skip if message is from bot
        if (message.key.fromMe) return false;

        // Get antibadword config first
        const antiBadwordConfig = await getAntiBadword(chatId, 'on');
        if (!antiBadwordConfig?.enabled) {
            return false;
        }

        // Convert message to lowercase and clean it
        const cleanMessage = userMessage.toLowerCase()
            .replace(/[^\w\s]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();

        // قائمة الكلمات الممنوعة (بالعربية والإنجليزية)
        const badWords = [
            // عربية
            'كسم', 'كس', 'زبر', 'طيز', 'قحبة', 'عاهرة', 'منيك', 'نايك',
            'شرموطة', 'متناك', 'لوطي', 'سحاق', 'خول', 'قواد', 'داعس',
            'فحل', 'عرص', 'زب', 'كسي', 'كسك', 'طيزك', 'نياكة',
            'بعبص', 'مص', 'نيك', 'متناكة', 'شرموط', 'منيوكة',
            'كلب', 'حيوان', 'قرد', 'حمار', 'خنزير', 'نجس', 'وسخ',
            
            // إنجليزية
            'fuck', 'shit', 'damn', 'hell', 'piss', 'crap', 'bastard', 
            'slut', 'whore', 'prick', 'motherfucker', 'cock', 'cunt', 
            'pussy', 'twat', 'wanker', 'douchebag', 'jackass', 'moron', 
            'retard', 'scumbag', 'skank', 'slutty', 'arse', 'bugger',
            'dick', 'bitch', 'asshole', 'nigga', 'fucker'
        ];

        // Split message into words
        const messageWords = cleanMessage.split(' ');
        let containsBadWord = false;
        let foundWord = '';

        for (const word of messageWords) {
            if (word.length < 2) continue;
            for (const badWord of badWords) {
                if (word.includes(badWord)) {
                    containsBadWord = true;
                    foundWord = badWord;
                    break;
                }
            }
            if (containsBadWord) break;
        }

        if (!containsBadWord) return false;

        // Check if bot is admin
        const groupMetadata = await sock.groupMetadata(chatId);
        const botId = sock.user.id.split(':')[0] + '@s.whatsapp.net';
        const bot = groupMetadata.participants.find(p => p.id === botId);
        if (!bot?.admin) {
            console.log('⚠️ البوت ليس أدمن، لا يمكنه اتخاذ إجراء');
            return false;
        }

        // Check if sender is admin
        const participant = groupMetadata.participants.find(p => p.id === senderId);
        if (participant?.admin) {
            console.log('👑 المرسل أدمن، يتم تخطي الإجراء');
            return false;
        }

        // Delete message immediately
        try {
            await sock.sendMessage(chatId, { 
                delete: message.key
            });
            console.log(`🗑️ تم حذف رسالة من ${senderId} بسبب كلمة: ${foundWord}`);
        } catch (err) {
            console.error('❌ خطأ في حذف الرسالة:', err);
            return false;
        }

        // Take action based on config
        const action = antiBadwordConfig.action || 'delete';

        switch (action) {
            case 'delete':
                await sock.sendMessage(chatId, {
                    text: `🚫 *ممنوع الكلمات البذيئة!*\n\n@${senderId.split('@')[0]} تم حذف رسالتك بسبب كلمة ممنوعة.`,
                    mentions: [senderId]
                });
                break;

            case 'kick':
                try {
                    await sock.groupParticipantsUpdate(chatId, [senderId], 'remove');
                    await sock.sendMessage(chatId, {
                        text: `🚫 *تم طرد المخالف!*\n\n@${senderId.split('@')[0]} تم طردك بسبب استخدام كلمات بذيئة.`,
                        mentions: [senderId]
                    });
                } catch (error) {
                    console.error('❌ خطأ في طرد المستخدم:', error);
                }
                break;

            case 'warn':
                const warningCount = await incrementWarningCount(chatId, senderId);
                if (warningCount >= 3) {
                    try {
                        await sock.groupParticipantsUpdate(chatId, [senderId], 'remove');
                        await resetWarningCount(chatId, senderId);
                        await sock.sendMessage(chatId, {
                            text: `🚫 *تم طرد المخالف بعد 3 إنذارات!*\n\n@${senderId.split('@')[0]} تم طردك لتجاوزك 3 إنذارات من الكلمات البذيئة.`,
                            mentions: [senderId]
                        });
                    } catch (error) {
                        console.error('❌ خطأ في طرد المستخدم بعد الإنذارات:', error);
                    }
                } else {
                    const remaining = 3 - warningCount;
                    await sock.sendMessage(chatId, {
                        text: `⚠️ *تحذير ${warningCount}/3*\n\n@${senderId.split('@')[0]} تم تحذيرك بسبب كلمات بذيئة.\n📌 المتبقي: ${remaining} إنذار${remaining > 1 ? 'ات' : ''} قبل الطرد.`,
                        mentions: [senderId]
                    });
                }
                break;
        }

        return true;

    } catch (error) {
        console.error('❌ خطأ في كشف الكلمات الممنوعة:', error);
        return false;
    }
}

module.exports = {
    handleAntiBadwordCommand,
    handleBadwordDetection
};