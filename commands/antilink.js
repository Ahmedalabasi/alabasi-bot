const fs = require('fs');
const path = require('path');

// دالة للحصول على إعدادات مضاد الروابط
function getAntilinkSetting(chatId) {
    try {
        const filePath = path.join(__dirname, '../lib/antilink.json');
        if (!fs.existsSync(filePath)) {
            return { enabled: false, action: 'warn' };
        }
        
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        return data[chatId] || { enabled: false, action: 'warn' };
    } catch (error) {
        return { enabled: false, action: 'warn' };
    }
}

// دالة لحفظ إعدادات مضاد الروابط
function setAntilinkSetting(chatId, settings) {
    try {
        const filePath = path.join(__dirname, '../lib/antilink.json');
        let data = {};
        
        if (fs.existsSync(filePath)) {
            data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        }
        
        data[chatId] = settings;
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        return false;
    }
}

// دالة للتحقق مما إذا كانت الرسالة تحتوي على جهة اتصال
function isContactMessage(message) {
    try {
        const messageText = message.message?.conversation || 
                           message.message?.extendedTextMessage?.text || 
                           message.message?.imageMessage?.caption ||
                           '';

        // التحقق من وجود VCARD أو جهة اتصال
        const contactRegex = /BEGIN:VCARD|vcard|contact|phone|tel:/i;
        const hasContact = contactRegex.test(messageText);

        // التحقق من وجود رسالة جهة اتصال مباشرة
        const hasContactMessage = !!(message.message?.contactMessage || 
                                     message.message?.vcardMessage || 
                                     message.message?.contactArrayMessage);

        return hasContact || hasContactMessage;
    } catch (error) {
        return false;
    }
}

// دالة للتحقق من الروابط المحظورة
function hasBlockedLink(text) {
    const blockedLinks = [
        'chat.whatsapp.com',
        'whatsapp.com/channel',
        'whatsapp.com/invite',
        'whatsapp.com/group',
        'whatsapp.com/c',
        'youtube.com',
        'youtu.be',
        'tiktok.com',
        'instagram.com',
        'facebook.com',
        'twitter.com',
        'x.com',
        'telegram.org',
        't.me',
        'discord.gg',
        'discord.com/invite',
        'snapchat.com'
    ];

    return blockedLinks.some(link => 
        text.toLowerCase().includes(link.toLowerCase())
    );
}

// كشف الروابط وجهات الاتصال
async function handleLinkDetection(sock, chatId, message, senderId) {
    try {
        const antilinkSetting = getAntilinkSetting(chatId);
        
        // إذا كان مضاد الروابط معطل، لا تفعل شيء
        if (!antilinkSetting.enabled) return false;

        const messageText = message.message?.conversation || 
                           message.message?.extendedTextMessage?.text || 
                           message.message?.imageMessage?.caption ||
                           '';

        // التحقق من وجود رابط محظور أو جهة اتصال
        const hasLink = hasBlockedLink(messageText);
        const hasContact = isContactMessage(message);

        // إذا لم يكن هناك رابط أو جهة اتصال، ارجع
        if (!hasLink && !hasContact) return false;

        // تحديد نوع المخالفة
        let violationType = '';
        let emoji = '';
        if (hasContact) {
            violationType = 'جهة اتصال';
            emoji = '📇';
        } else if (hasLink) {
            violationType = 'رابط ممنوع';
            emoji = '📎';
        }

        // استخدام دالة isAdmin الخاصة بك
        const isAdmin = require('../lib/isAdmin');
        const { isSenderAdmin, isBotAdmin } = await isAdmin(sock, chatId, senderId);
        
        // إذا كان المرسل أدمن، اتركه
        if (isSenderAdmin) {
            await sock.sendMessage(chatId, { 
                text: `⚠️ *أنت مشرف، لن يتم طردك حتى لو شاركت ${violationType}.*`
            }, { quoted: message });
            return false;
        }

        // إذا كان البوت ليس أدمن، لا يمكنه حذف الرسائل أو طرد
        if (!isBotAdmin) {
            await sock.sendMessage(chatId, { 
                text: '⚠️ *لا يمكنني حذف الرسائل أو طرد الأعضاء!*\nأحتاج إلى صلاحية أدمن.'
            });
            return false;
        }

        // 🔥 الطرد بسرعة البرق 🔥
        try {
            // 1. حذف الرسالة فوراً
            await sock.sendMessage(chatId, { 
                delete: message.key 
            });

            // 2. طرد المستخدم فوراً
            await sock.groupParticipantsUpdate(chatId, [senderId], 'remove');

            // 3. إرسال رسالة الطرد مع منشن المستخدم
            const kickMessage = `${emoji} *⚡ طرد فوري!*\n\n` +
                               `@${senderId.split('@')[0]} *تم طردك فوراً!*\n` +
                               `📌 السبب: مشاركة ${violationType}\n` +
                               `🛡️ *مضاد الروابط وجهات الاتصال*`;

            await sock.sendMessage(chatId, { 
                text: kickMessage,
                mentions: [senderId]
            });

            console.log(`✅ تم طرد ${senderId} بسبب: ${violationType}`);

        } catch (error) {
            console.error('❌ خطأ في الطرد:', error);
            
            // إذا فشل الطرد، حاول مرة واحدة فقط
            try {
                await sock.groupParticipantsUpdate(chatId, [senderId], 'remove');
            } catch (retryError) {
                console.error('❌ فشل الطرد مرة أخرى:', retryError);
            }
        }

        return true;

    } catch (error) {
        console.error('❌ خطأ في كشف الروابط:', error);
        return false;
    }
}

// أمر التحكم في مضاد الروابط
async function handleAntilinkCommand(sock, chatId, senderId, userMessage, message) {
    try {
        // استخدام دالة isAdmin الخاصة بك
        const isAdmin = require('../lib/isAdmin');
        const { isSenderAdmin, isBotAdmin } = await isAdmin(sock, chatId, senderId);
        
        if (!isSenderAdmin) {
            await sock.sendMessage(chatId, { 
                text: '❌ هذا الأمر للمشرفين فقط!' 
            }, { quoted: message });
            return;
        }

        const parts = userMessage.split(' ');
        const action = parts[1];

        const currentSettings = getAntilinkSetting(chatId);

        if (!action || action === 'الحالة' || action === 'status') {
            const status = currentSettings.enabled ? '✅ مفعل' : '❌ معطل';
            const actionType = currentSettings.action === 'warn' ? 'تحذير' : 'حذف فوري';
            
            await sock.sendMessage(chatId, { 
                text: `🔗 *إعدادات مضاد الروابط وجهات الاتصال*\n\n` +
                      `• الحالة: ${status}\n` +
                      `• الإجراء: ${actionType}\n\n` +
                      `*الأوامر:*\n` +
                      `• .مضاد-لينك تشغيل\n` +
                      `• .مضاد-لينك ايقاف\n` +
                      `• .مضاد-لينك تحذير\n` +
                      `• .مضاد-لينك حذف\n\n` +
                      `⚠️ *ملاحظة:* عند التفعيل، سيتم طرد أي شخص يرسل رابطاً أو جهة اتصال فوراً!`
            }, { quoted: message });
            return;
        }

        let newSettings = { ...currentSettings };

        switch (action) {
            case 'تشغيل':
            case 'on':
            case 'enable':
                newSettings.enabled = true;
                newSettings.action = 'delete'; // افتراضي: حذف وطرد
                await sock.sendMessage(chatId, { 
                    text: `✅ *تم تفعيل مضاد الروابط وجهات الاتصال*\n\n⚠️ *سيتم طرد أي شخص يرسل رابطاً أو جهة اتصال فوراً!*`
                }, { quoted: message });
                break;
                
            case 'ايقاف':
            case 'off':
            case 'disable':
                newSettings.enabled = false;
                await sock.sendMessage(chatId, { 
                    text: '❌ *تم إيقاف مضاد الروابط وجهات الاتصال*'
                }, { quoted: message });
                break;
                
            case 'تحذير':
            case 'warn':
                newSettings.action = 'warn';
                newSettings.enabled = true;
                await sock.sendMessage(chatId, { 
                    text: '⚠️ *وضع التحذير مفعل*\nسيتم تحذير المخالفين بدلاً من طردهم.'
                }, { quoted: message });
                break;
                
            case 'حذف':
            case 'delete':
                newSettings.action = 'delete';
                newSettings.enabled = true;
                await sock.sendMessage(chatId, { 
                    text: '🗑️ *وضع الحذف والطرد مفعل*\nسيتم حذف الرسائل وطرد المخالفين فوراً!'
                }, { quoted: message });
                break;
                
            default:
                await sock.sendMessage(chatId, { 
                    text: '❌ *استخدام خاطئ!*\n' +
                          'استخدم: .مضاد-لينك [تشغيل/ايقاف/تحذير/حذف]'
                }, { quoted: message });
                return;
        }

        setAntilinkSetting(chatId, newSettings);

    } catch (error) {
        console.error('❌ خطأ في أمر مضاد الروابط:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ في تعديل الإعدادات' 
        }, { quoted: message });
    }
}

module.exports = {
    handleAntilinkCommand,
    handleLinkDetection,
    getAntilinkSetting,
    setAntilinkSetting,
    isContactMessage,
    hasBlockedLink
};