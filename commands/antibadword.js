const { handleAntiBadwordCommand, handleBadwordDetection } = require('../lib/antibadword');
const isAdminHelper = require('../lib/isAdmin');

async function antibadwordCommand(sock, chatId, senderId, userMessage, message) {
    try {
        // التحقق من أن الأمر في مجموعة
        if (!chatId.endsWith('@g.us')) {
            await sock.sendMessage(chatId, { 
                text: '❌ هذا الأمر للمجموعات فقط!'
            });
            return;
        }

        // التحقق من صلاحيات المستخدم
        const { isSenderAdmin } = await isAdminHelper(sock, chatId, senderId);
        
        if (!isSenderAdmin) {
            await sock.sendMessage(chatId, { 
                text: '❌ فقط المشرفين يمكنهم استخدام هذا الأمر!'
            }, { quoted: message });
            return;
        }
        
        // تنفيذ الأمر - تمرير المعاملات الصحيحة
        await handleAntiBadwordCommand(sock, chatId, senderId, userMessage, message);
        
    } catch (error) {
        console.error('❌ خطأ في أمر مضاد السبام:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ في معالجة الأمر'
        }, { quoted: message });
    }
}

// تصدير الدالة مباشرة
module.exports = antibadwordCommand;