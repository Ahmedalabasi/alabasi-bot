/**
 * لعبة حجر ورقة مقص - نسخة مبسطة
 */
async function gameCommand(sock, chatId, senderId, userMessage, message) {
    try {
        const userInput = userMessage.replace('.لعبة', '').replace('.العب', '').trim().toLowerCase();
        
        // الخيارات المتاحة
        const choices = ['حجر', 'ورقة', 'مقص'];
        const botChoice = choices[Math.floor(Math.random() * choices.length)];
        
        if (!userInput || !choices.includes(userInput)) {
            return sock.sendMessage(chatId, {
                text: `🎮 *لعبة حجر ورقة مقص*\n\n⚡ الاستخدام:\n• .لعبة حجر\n• .لعبة ورقة  \n• .لعبة مقص\n\n📝 مثال:\n.لعبة حجر`
            }, { quoted: message });
        }

        let result = '';

        // تحديد النتيجة
        if (userInput === botChoice) {
            result = '🔰 *تعادل!*';
        } else if (
            (userInput === 'حجر' && botChoice === 'مقص') ||
            (userInput === 'ورقة' && botChoice === 'حجر') ||
            (userInput === 'مقص' && botChoice === 'ورقة')
        ) {
            result = '🎉 *فزت!*';
        } else {
            result = '❌ *خسرت!*';
        }

        // إرسال النتيجة
        await sock.sendMessage(chatId, {
            text: `${result}\n\n👤 أنت: ${userInput}\n🤖 البوت: ${botChoice}\n\n🎯 جرب مرة أخرى!`
        }, { quoted: message });

    } catch (error) {
        console.error('❌ خطأ في لعبة حجر ورقة مقص:', error);
        await sock.sendMessage(chatId, {
            text: '❌ حدث خطأ في اللعبة، حاول مرة أخرى!'
        }, { quoted: message });
    }
}

module.exports = { gameCommand };