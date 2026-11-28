// commands/guess.js
const fetch = require('node-fetch');
const { addMoneyFromGame } = require('./bank'); 

let timeout = 60000;
let poin = 1000;

// قناة البوت - الرابط الصحيح (الثابت)
const channelJid = global.channelLink || 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';
const channelName = '⚝بـ|ـوت↯العَبـ|ـاسـي⚝';
const channelLink = 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';

// خيارات الإجابات (4 خيارات)
const optionsEmojis = ['🔴', '🟢', '🔵', '🟡'];

async function fetchGuessGameData() {
    try {
        const response = await fetch('https://gist.githubusercontent.com/Kyutaka101/98d564d49cbf9b539fee19f744de7b26/raw/f2a3e68bbcdd2b06f9dbd5f30d70b9fda42fec14/guessflag');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        console.log('✅ تم جلب بيانات لعبة الاحزر بنجاح:', data.length, 'شخصية');
        return data;
    } catch (error) {
        console.error('❌ خطأ في جلب بيانات لعبة الاحزر:', error);
        return [
            { img: "https://example.com/image1.jpg", name: "شخصية 1" },
            { img: "https://example.com/image2.jpg", name: "شخصية 2" },
            { img: "https://example.com/image3.jpg", name: "شخصية 3" }
        ];
    }
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

async function guessCommand(sock, chatId, message) {
    try {
        if (!global.guessGame) {
            global.guessGame = {};
        }
        
        if (global.guessGame[chatId]) {
            await sock.sendMessage(chatId, { 
                text: '🎮 *هناك لعبة نشطة بالفعل!*'
            }, { quoted: message });
            return;
        }

        const guessGameData = await fetchGuessGameData();
        
        if (!guessGameData || guessGameData.length === 0) {
            throw new Error('لا توجد بيانات للعبة');
        }

        const data = guessGameData[Math.floor(Math.random() * guessGameData.length)];
        
        // اختيار 3 خيارات عشوائية مع الخيار الصحيح
        let options = [data.name];
        let shuffled = shuffleArray([...guessGameData]);
        
        for (let item of shuffled) {
            if (options.length >= 4) break;
            if (item.name !== data.name && !options.includes(item.name)) {
                options.push(item.name);
            }
        }
        
        // خلط الخيارات
        options = shuffleArray(options);
        
        // إنشاء نص الخيارات
        let optionsText = '';
        options.forEach((opt, index) => {
            optionsText += `\n${optionsEmojis[index]} ${opt}`;
        });

        const caption = `━𑇍⸢🍁⸥𑇍━ *لعبة احزر الشخصية* ━𑇍⸢🍁⸥𑇍━

💰 *الجائزة:* 1000 نقطة
⏰ *الوقت:* 60 ثانية

📌 *اختر الإجابة الصحيحة:*
${optionsText}

🎮 *⚝بـ|ـوت↯العَبـ|ـاسـي⚝*
📢 *قناة البوت:* ${channelJid}`;

        await sock.sendMessage(chatId, {
            image: { url: data.img },
            caption: caption,
            contextInfo: {
                forwardingScore: 1,
                isForwarded: true,
                forwardedNewsletterMessageInfo: {
                    newsletterJid: channelJid,
                    newsletterName: channelName,
                    serverMessageId: -1
                }
            }
        }, { quoted: message });

        if (global.guessGame[chatId] && global.guessGame[chatId].timeout) {
             clearTimeout(global.guessGame[chatId].timeout);
        }

        global.guessGame[chatId] = {
            character: data,
            options: options,
            startTime: Date.now(),
            timeout: setTimeout(async () => {
                if (global.guessGame[chatId]) {
                    await sock.sendMessage(chatId, {
                        text: `━𑇍⸢🍁⸥𑇍━ *انتهى الوقت!* ━𑇍⸢🍁⸥𑇍━\n\n🎯 الإجابة: *${data.name}*\n\n💡 *.احزر* للعب مجدداً`,
                        contextInfo: {
                            forwardingScore: 1,
                            isForwarded: true,
                            forwardedNewsletterMessageInfo: {
                                newsletterJid: channelJid,
                                newsletterName: channelName,
                                serverMessageId: -1
                            }
                        }
                    });
                    delete global.guessGame[chatId];
                }
            }, timeout)
        };

    } catch (error) {
        console.error('Error in guess command:', error);
        await sock.sendMessage(chatId, {
            text: '❌ حدث خطأ في بدء لعبة الاحزر'
        }, { quoted: message });
    }
}

// دالة معالجة إجابة لعبة الاحزر
async function handleGuessAnswer(sock, chatId, senderId, userMessage, message) {
    try {
        if (global.guessGame && chatId in global.guessGame) {
            const gameData = global.guessGame[chatId];
            
            // التحقق من الإجابة (نص أو رقم)
            let userAnswer = userMessage.toLowerCase().trim();
            const correctAnswer = gameData.character.name.toLowerCase();
            
            // إذا كانت الإجابة رقم (1-4)
            const optionNumber = parseInt(userAnswer);
            if (!isNaN(optionNumber) && optionNumber >= 1 && optionNumber <= 4) {
                const selectedOption = gameData.options[optionNumber - 1];
                if (selectedOption) {
                    userAnswer = selectedOption.toLowerCase();
                }
            }
            
            if (userAnswer === 'استسلم' || userAnswer === 'استسلام') {
                await sock.sendMessage(chatId, { 
                    text: `━𑇍⸢🍁⸥𑇍━ *استسلمت!* ━𑇍⸢🍁⸥𑇍━\n\n🎯 الإجابة: *${gameData.character.name}*\n\n💡 *.احزر* للعب مجدداً`,
                    contextInfo: {
                        forwardingScore: 1,
                        isForwarded: true,
                        forwardedNewsletterMessageInfo: {
                            newsletterJid: channelJid,
                            newsletterName: channelName,
                            serverMessageId: -1
                        }
                    }
                }, { quoted: message });
                clearTimeout(gameData.timeout);
                delete global.guessGame[chatId];
                return true;
            }
            
            // التحقق من الإجابة (نص أو اختيار)
            if (userAnswer === correctAnswer || 
                gameData.options.some(opt => opt.toLowerCase() === userAnswer)) {
                
                const rewardResult = await addMoneyFromGame(senderId, 1000, 'لعبة الاحزر');
                
                const timeTaken = Math.floor((Date.now() - gameData.startTime) / 1000);
                
                let winText = `━𑇍⸢🍁⸥𑇍━ *إجابة صحيحة!* ━𑇍⸢🍁⸥𑇍━\n\n✅ *${gameData.character.name}*\n⏱️ ${timeTaken} ثانية\n💰 +1000 نقطة`;
                
                if (rewardResult && rewardResult.newBalance !== undefined) {
                    winText += `\n💎 *الرصيد الجديد:* ${rewardResult.newBalance} نقطة`;
                }

                winText += `\n\n🎮 *⚝بـ|ـوت↯العَبـ|ـاسـي⚝*
📢 *قناة البوت:* ${channelJid}`;

                await sock.sendMessage(chatId, { 
                    text: winText,
                    contextInfo: {
                        forwardingScore: 1,
                        isForwarded: true,
                        forwardedNewsletterMessageInfo: {
                            newsletterJid: channelJid,
                            newsletterName: channelName,
                            serverMessageId: -1
                        }
                    }
                }, { quoted: message });
                
                clearTimeout(gameData.timeout);
                delete global.guessGame[chatId];
                return true;

            } else {
                // إرسال رد فعل فقط
                try {
                    await sock.sendMessage(chatId, {
                        react: {
                            text: '❌',
                            key: message.key
                        }
                    });
                } catch (e) {
                    console.error('فشل في إرسال رد الفعل:', e);
                }
                return true;
            }
        }
        return false;
    } catch (error) {
        console.error('❌ خطأ في معالجة إجابة لعبة الاحزر:', error);
        return false;
    }
}

module.exports = { 
    guessCommand,
    handleGuessAnswer
};