// File: ./commands/listjadibot.js
const ws = require('ws');

// قراءة المتغيرات العامة التي سنعرفها في index.js
const wm = global.wm || 'MIKO BOT'; 
const redes = global.redes || { getRandom: () => 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g' };
const img = global.img || { getRandom: () => Buffer.alloc(0) };

async function listjadibotCommand(sock, chatId, senderId, message, userMessage) {

    if (typeof global.conns === 'undefined' || !Array.isArray(global.conns)) {
        return sock.sendMessage(chatId, { text: "❌ ميزة البوتات الفرعية غير مُفعلة أو غير مُهيأة في هذا البوت." }, { quoted: message });
    }
    
    const users = [...new Set([...global.conns.filter((conn) => conn.user && conn.ws.socket && conn.ws.socket.readyState !== ws.CLOSED).map((conn) => conn)])];

    function convertirMsADiasHorasMinutosSegundos(ms) {
        var segundos = Math.floor(ms / 1000);
        var minutos = Math.floor(segundos / 60);
        var horas = Math.floor(minutos / 60);
        var días = Math.floor(horas / 24);
        segundos %= 60;
        minutos %= 60;
        horas %= 24;
        var resultado = "";
        if (días !== 0) resultado += días + " أيام, ";
        if (horas !== 0) resultado += horas + " ساعات, ";
        if (minutos !== 0) resultado += minutos + " دقائق, ";
        if (segundos !== 0) resultado += segundos + " ثواني";
        return resultado.trim().replace(/,$/, '');
    }

    const msgTxt = "✅ *متاح للانضمام*";
    const msgTxt2 = "الوقت النشط";
    const msgTxt3 = "*لا توجد بوتات فرعية متصلة، يرجى التحقق لاحقًا.*";
    const msgTxt4 = "اسم المستخدم";

    const messageContent = users.map((v) => {
        const botConfig = global.db?.data?.users?.[v.user.jid] || {}; 
        const usedPrefix = userMessage.charAt(0) || '.';
        
        const botNumber = botConfig.privacy 
            ? `${msgTxt4}: ` 
            : `wa.me/${v.user.jid.replace(/[^0-9]/g, '')}?text=${usedPrefix}estado`;
        
        const prestarStatus = botConfig.privacy ? '' : (botConfig.prestar ? msgTxt : ''); 
        const uptimeDisplay = v.uptime ? convertirMsADiasHorasMinutosSegundos(Date.now() - v.uptime) : "غير معروف";
        
        return `👉🏻 ${botNumber} (${v.user.name || '-'}):\n*🔰 ${msgTxt2} :* ${uptimeDisplay}\n${prestarStatus}`;
    }).join('\n\n');

    const replyMessage = messageContent.length === 0 ? msgTxt3 : messageContent;
    const totalUsers = users.length;
    
    const responseMessage = `╮••─๋︩︪──๋︩︪─═⊐‹🤖›⊏═─๋︩︪──๋︩︪─┈☇\n` +
        `╿↵ *🤖 إليك قائمة بعض البوتات الفرعية (jadibot/serbot)*\n` +
        `── • ◈ • ──\n` +
        `*🤖 البوتات الفرعية المتصلة:* ${totalUsers || '0'}\n\n${replyMessage.trim()}`.trim();

    await sock.sendMessage(chatId, {
        text: responseMessage,
        contextInfo: {
            mentionedJids: [], 
            externalAdReply: {
                mediaUrl: null,
                mediaType: 1,
                description: null,
                title: wm,
                body: '𝐒𝐮𝐩𝐞𝐫 𝐁𝐨𝐭 𝐃𝐞 𝐖𝐡𝐚𝐭𝐬𝐀𝐩𝐩',
                previewType: 0,
                thumbnail: typeof img.getRandom() === 'function' ? img.getRandom() : Buffer.alloc(0),
                sourceUrl: redes.getRandom()
            }
        }
    }, { quoted: message });
}

module.exports = listjadibotCommand;