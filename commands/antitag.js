const { setAntitag, getAntitag, removeAntitag } = require('../lib/index');
const isAdmin = require('../lib/isAdmin');

async function handleAntitagCommand(sock, chatId, senderId, userMessage, message) {
    try {
        // التحقق من صلاحية المشرف
        const isSenderAdmin = await isAdmin(sock, chatId, senderId);
        if (!isSenderAdmin) {
            await sock.sendMessage(chatId, { text: '❌ للمشرفين فقط!' }, { quoted: message });
            return;
        }

        const args = userMessage.toLowerCase().trim().split(' ');
        const action = args[1]; // الأمر يأتي بعد .مضاد-تاغ

        if (!action) {
            const usage = `⚡ *أمر مضاد التاغ*\n\n` +
                         `• *.مضاد-تاغ تشغيل* - تشغيل الحماية\n` +
                         `• *.مضاد-تاغ اعداد حذف* - حذف الرسالة\n` +
                         `• *.مضاد-تاغ اعداد طرد* - طرد العضو\n` +
                         `• *.مضاد-تاغ ايقاف* - إيقاف الحماية\n` +
                         `• *.مضاد-تاغ حالة* - عرض الإعدادات`;
            await sock.sendMessage(chatId, { text: usage }, { quoted: message });
            return;
        }

        switch (action) {
            case 'تشغيل':
            case 'تفعيل':
            case 'on':
                const existingConfig = await getAntitag(chatId);
                if (existingConfig?.enabled) {
                    await sock.sendMessage(chatId, { text: '✅ مضاد التاغ مفعل بالفعل!' }, { quoted: message });
                    return;
                }
                const result = await setAntitag(chatId, { enabled: true, action: 'delete' });
                await sock.sendMessage(chatId, { 
                    text: result ? '✅ *تم تشغيل مضاد التاغ*' : '❌ فشل في تشغيل مضاد التاغ' 
                }, { quoted: message });
                break;

            case 'ايقاف':
            case 'off':
                await removeAntitag(chatId);
                await sock.sendMessage(chatId, { text: '✅ *تم إيقاف مضاد التاغ*' }, { quoted: message });
                break;

            case 'اعداد':
            case 'set':
                if (args.length < 3) {
                    await sock.sendMessage(chatId, { 
                        text: '⚙️ *الاستخدام:*\n• `.مضاد-تاغ اعداد حذف`\n• `.مضاد-تاغ اعداد طرد`' 
                    }, { quoted: message });
                    return;
                }
                const setAction = args[2];
                if (!['حذف', 'طرد', 'delete', 'kick'].includes(setAction)) {
                    await sock.sendMessage(chatId, { 
                        text: '❌ إجراء غير صحيح. اختر: حذف أو طرد' 
                    }, { quoted: message });
                    return;
                }
                
                const actionMap = {
                    'حذف': 'delete',
                    'طرد': 'kick',
                    'delete': 'delete',
                    'kick': 'kick'
                };
                
                const setResult = await setAntitag(chatId, { 
                    enabled: true, 
                    action: actionMap[setAction] 
                });
                
                const actionText = setAction === 'حذف' || setAction === 'delete' ? 'حذف الرسالة' : 'طرد العضو';
                await sock.sendMessage(chatId, { 
                    text: setResult ? `✅ *تم تعيين الإجراء إلى: ${actionText}*` : '❌ فشل في تعيين الإجراء' 
                }, { quoted: message });
                break;

            case 'حالة':
            case 'status':
            case 'get':
                const status = await getAntitag(chatId);
                let statusText = '⚡ *إعدادات مضاد التاغ:*\n\n';
                
                if (status && status.enabled) {
                    const actionText = status.action === 'delete' ? '🗑️ حذف الرسالة' : '🚫 طرد العضو';
                    statusText += `• الحالة: ✅ مفعل\n`;
                    statusText += `• الإجراء: ${actionText}\n`;
                    statusText += `• المجموعة: ${chatId}`;
                } else {
                    statusText += '• الحالة: ❌ معطل\n';
                    statusText += '• استخدم `.مضاد-تاغ تشغيل` لتفعيل الحماية';
                }
                
                await sock.sendMessage(chatId, { text: statusText }, { quoted: message });
                break;

            default:
                await sock.sendMessage(chatId, { 
                    text: '❌ أمر غير معروف. استخدم `.مضاد-تاغ` للمساعدة.' 
                }, { quoted: message });
        }
    } catch (error) {
        console.error('خطأ في أمر مضاد التاغ:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ في معالجة الأمر' 
        }, { quoted: message });
    }
}

async function handleTagDetection(sock, chatId, message, senderId) {
    try {
        const antitagSetting = await getAntitag(chatId);
        
        // إذا لم يكن مضاد التاغ مفعل، توقف
        if (!antitagSetting || !antitagSetting.enabled) return;

        // التحقق من أن المرسل ليس مشرفاً
        const isSenderAdmin = await isAdmin(sock, chatId, senderId);
        if (isSenderAdmin) return; // المشرفين مسموح لهم

        // البحث عن المنشنات في الرسالة
        let mentions = [];
        
        // المنشنات في الرسالة النصية الممتدّة
        if (message.message?.extendedTextMessage?.contextInfo?.mentionedJid) {
            mentions = message.message.extendedTextMessage.contextInfo.mentionedJid.filter(jid => jid !== senderId);
        }
        
        // البحث عن @ في النص العادي
        if (message.message?.conversation && message.message.conversation.includes('@')) {
            const textMentions = message.message.conversation.match(/@\d+/g);
            if (textMentions) {
                mentions = [...mentions, ...textMentions];
            }
        }

        // إذا كان هناك 3 منشنات أو أكثر
        if (mentions.length >= 3) {
            const groupMetadata = await sock.groupMetadata(chatId);
            const participants = groupMetadata.participants || [];
            const totalMembers = participants.length;
            
            // إذا كان عدد المنشنات أكثر من 50% من أعضاء المجموعة
            const mentionThreshold = Math.ceil(totalMembers * 0.5);
            
            if (mentions.length >= mentionThreshold || mentions.length >= 5) {
                const action = antitagSetting.action || 'delete';
                
                if (action === 'delete') {
                    // حذف الرسالة
                    try {
                        await sock.sendMessage(chatId, {
                            delete: {
                                remoteJid: chatId,
                                fromMe: false,
                                id: message.key.id,
                                participant: senderId
                            }
                        });
                    } catch (deleteError) {
                        console.log('لا يمكن حذف الرسالة:', deleteError);
                    }
                    
                    // إرسال تحذير
                    await sock.sendMessage(chatId, {
                        text: `⚠️ *تم الكشف عن تاغ جماعي!*\n\n` +
                              `تم حذف الرسالة لأنها تحتوي على ${mentions.length} منشن.`
                    });
                    
                } else if (action === 'kick') {
                    // حذف الرسالة أولاً
                    try {
                        await sock.sendMessage(chatId, {
                            delete: {
                                remoteJid: chatId,
                                fromMe: false,
                                id: message.key.id,
                                participant: senderId
                            }
                        });
                    } catch (deleteError) {
                        console.log('لا يمكن حذف الرسالة:', deleteError);
                    }

                    // طرد العضو
                    try {
                        await sock.groupParticipantsUpdate(chatId, [senderId], "remove");
                        
                        // إرسال إشعار
                        await sock.sendMessage(chatId, {
                            text: `🚫 *تم الكشف عن تاغ جماعي!*\n\n` +
                                  `تم طرد العضو لتجاهله تحذيرات مضاد التاغ.`,
                            mentions: [senderId]
                        });
                    } catch (kickError) {
                        console.log('لا يمكن طرد العضو:', kickError);
                        await sock.sendMessage(chatId, {
                            text: `⚠️ *تم الكشف عن تاغ جماعي!*\n\n` +
                                  `تعذر طرد العضو، يرجى مراجعة صلاحيات البوت.`
                        });
                    }
                }
            }
        }
    } catch (error) {
        console.error('خطأ في كشف التاغ:', error);
    }
}

module.exports = {
    handleAntitagCommand,
    handleTagDetection
};