// File: ./commands/stopjadibot.js
const fs = require('fs');
const path = require('path');

async function stopJadibotCommand(sock, chatId, senderId, message, userMessage) {
    
    if (typeof global.conns === 'undefined') {
        return sock.sendMessage(chatId, { text: "❌ نظام البوتات الفرعية غير مُفعل." }, { quoted: message });
    }

    const targetConn = global.conns.find(conn => conn.user?.jid === senderId);

    if (!targetConn) {
        return sock.sendMessage(chatId, { text: "✅ أنت لست متصلاً كبوت فرعي حالياً." }, { quoted: message });
    }

    try {
        if (targetConn.endJadibot) {
            targetConn.endJadibot(); 
            
            // إزالة ملفات الجلسة يدوياً
            const sessionId = senderId.split('@')[0];
            const authPath = path.join(process.cwd(), 'session', `jadibot-${sessionId}`);
            if (fs.existsSync(authPath)) fs.rmSync(authPath, { recursive: true, force: true });
            
            await sock.sendMessage(chatId, { text: "✅ تم تسجيل الخروج بنجاح من البوت الفرعي." }, { quoted: message });
        }
        
        global.conns = global.conns.filter(c => c.user?.jid !== targetConn.user?.jid); // إزالة من القائمة
    } catch (e) {
        console.error('❌ فشل إيقاف البوت الفرعي:', e);
        sock.sendMessage(chatId, { text: "❌ حدث خطأ أثناء محاولة تسجيل الخروج." }, { quoted: message });
    }
}

module.exports = stopJadibotCommand;