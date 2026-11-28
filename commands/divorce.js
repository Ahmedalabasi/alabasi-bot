// commands/divorce.js
let toM = a => '@' + a.split('@')[0]

async function handler(sock, chatId, message) {
    try {
        const groupMetadata = await sock.groupMetadata(chatId)
        let ps = groupMetadata.participants.map(v => v.id)
        let a = ps[Math.floor(Math.random() * ps.length)]
        let b
        do b = ps[Math.floor(Math.random() * ps.length)]
        while (b === a)
        
        // كلمات مضحكة إضافية
        const funnyPhrases = [
            "الله يعينكم على بعض 😂",
            "ما في أمل بينكم والله 🙈",
            "هذا طلاق من الدرجة الأولى 🏆",
            "مبروك الطلاق يا حلوين 🎉",
            "خلصت القصة خلاص 💔😂",
            "ما تصلحوا لبعض والله 👰‍♀️🤵‍♂️",
            "هذا طلاق بائن بينونة كبرى 📜",
            "الله يوفقكم في حياتكم الجديدة 😅",
            "ما في كلام يجمّعكم بعد اليوم 🗣️❌",
            "انتهى الحب خلاص 🌹🚮"
        ]
        
        const randomPhrase = funnyPhrases[Math.floor(Math.random() * funnyPhrases.length)]
        
        await sock.sendMessage(chatId, { 
            text: `━𑇍⸢🍁⸥𑇍━ *محكمة الطلاق* ━𑇍⸢🍁⸥𑇍━\n\n*${toM(a)}* 💔 *${toM(b)}*\n\n📢 *الحكم النهائي:*\n"انتو ما تليقو لبعض يا حلوين!"\n\n😂 *${randomPhrase}*\n\n🎭 *اللي يشوفهم مو مناسبين لبعض زيي يقول يب* 😂\n\n🎮 *⚝بـ|ـوت↯العَبـ|ـاسـي⚝*`,
            mentions: [a, b]
        }, { quoted: message })
        
    } catch (error) {
        console.error('Error in divorce command:', error)
        await sock.sendMessage(chatId, { 
            text: '━𑇍⸢🍁⸥𑇍━ *خطأ!* ━𑇍⸢🍁⸥𑇍━\n\n❌ حدث خطأ في محكمة الطلاق!\n\n🎮 *⚝بـ|ـوت↯العَبـ|ـاسـي⚝*'
        }, { quoted: message })
    }
}

handler.help = ['الطلاق']
handler.tags = ['fun']
handler.command = ['الطلاق','طلاق']
handler.group = true

module.exports = handler