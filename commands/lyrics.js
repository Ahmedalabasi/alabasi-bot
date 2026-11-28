const fetch = require('node-fetch');

async function handler(sock, chatId, songTitle, message) {
    if (!songTitle) {
        await sock.sendMessage(chatId, { 
            text: '🎵 *يرجى إدخال اسم الأغنية!*\n\n📝 الاستخدام: *.كلمات اغنية <اسم الأغنية>*\n\nمثال:\n.كلمات اغنية Fair Trade'
        }, { quoted: message });
        return;
    }

    try {
        await sock.sendMessage(chatId, { 
            text: '⏳ جاري البحث عن كلمات الأغنية...'
        }, { quoted: message });

        // استخدام مصدر عربي لكلمات الأغاني
        const apiUrl = `https://api.lyrics.ovh/v1/${encodeURIComponent(songTitle)}`;
        const res = await fetch(apiUrl);
        
        if (!res.ok) {
            throw new Error('لم يتم العثور على كلمات الأغنية');
        }
        
        const data = await res.json();

        if (!data.lyrics) {
            await sock.sendMessage(chatId, {
                text: `❌ *لم أتمكن من العثور على كلمات للأغنية:*\n"${songTitle}"\n\n⚠️ حاول البحث باسم آخر أو تأكد من كتابة اسم الأغنية بشكل صحيح`
            }, { quoted: message });
            return;
        }

        const maxChars = 4000;
        let lyrics = data.lyrics;
        
        if (lyrics.length > maxChars) {
            lyrics = lyrics.slice(0, maxChars - 100) + '\n\n... ⏬ الكلمات طويلة جداً، تم عرض الجزء الأول فقط';
        }

        await sock.sendMessage(chatId, { 
            text: `🎵 *كلمات أغنية: ${songTitle}*\n\n${lyrics}\n\n📝 المصدر: lyrics.ovh`
        }, { quoted: message });
        
    } catch (error) {
        console.error('Error in lyrics command:', error);
        await sock.sendMessage(chatId, { 
            text: `❌ *حدث خطأ في البحث عن كلمات الأغنية:*\n"${songTitle}"\n\n🔍 حاول مرة أخرى أو جرب اسم أغنية أخرى`
        }, { quoted: message });
    }
}

handler.help = ['كلمات اغنية']
handler.tags = ['tools']
handler.command = /^(كلماتاغنية|كلمات)$/i

module.exports = handler