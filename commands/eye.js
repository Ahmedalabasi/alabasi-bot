const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');

// --- Channel Info Configuration ---
const channelInfo = {
    contextInfo: {
        forwardingScore: 1,
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
                        newsletterName: '⚝بـ|ـوت↯العَبـ|ـاسـي⚝',
            serverMessageId: -1
        }
    }
};

// --- دالة إضافة النقاط (المساعدة) ---
async function addMoneyFromGame(userId, amount, gameName) {
    try {
        console.log(`💰 محاولة إضافة ${amount} نقطة لـ ${userId} من ${gameName}`);
        
        const bankDataPath = './data/bank.json';
        
        if (!fs.existsSync(path.dirname(bankDataPath))) {
            fs.mkdirSync(path.dirname(bankDataPath), { recursive: true });
        }

        if (!fs.existsSync(bankDataPath)) {
            fs.writeFileSync(bankDataPath, JSON.stringify({}));
        }

        const bankData = JSON.parse(fs.readFileSync(bankDataPath, 'utf8'));
        
        if (!bankData[userId]) {
            bankData[userId] = {
                money: 0,
                level: 1,
                exp: 0,
                gamesPlayed: 0,
                gamesWon: 0
            };
        }

        bankData[userId].gamesPlayed = (bankData[userId].gamesPlayed || 0) + 1;
        bankData[userId].gamesWon = (bankData[userId].gamesWon || 0) + 1;
        bankData[userId].money += amount;
        
        const expGained = Math.floor(amount / 10);
        bankData[userId].exp += expGained;
        
        const newLevel = Math.floor(bankData[userId].exp / 100) + 1;
        if (newLevel > bankData[userId].level) {
            bankData[userId].level = newLevel;
        }

        fs.writeFileSync(bankDataPath, JSON.stringify(bankData, null, 2));
        
        console.log(`✅ ${amount} نقطة مضافة لـ ${userId} من ${gameName}`);
        return {
            success: true,
            newBalance: bankData[userId].money,
            expGained: expGained,
            level: bankData[userId].level
        };
        
    } catch (error) {
        console.error('❌ خطأ في إضافة النقاط:', error);
        return { success: false, error: error.message };
    }
}

// --- دالة جلب البيانات من الرابط (لعبة العين) ---
async function fetchEyeGameData() {
    try {
        const response = await fetch('https://raw.githubusercontent.com/Raedxx1/-/main/Src/%D8%B9%D9%8A%D9%86.json');
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('✅ تم جلب بيانات لعبة العين بنجاح:', data.length, 'شخصية');
        return data;
    } catch (error) {
        console.error('❌ خطأ في جلب بيانات لعبة العين:', error);
        throw new Error('فشل في جلب بيانات اللعبة');
    }
}

// --- دالة بدء لعبة العين (eyeCommand) ---
async function eyeCommand(sock, chatId, message) {
    try {
        console.log('🎯 بدء لعبة العين في:', chatId);
        
        const eyeGameCharacters = await fetchEyeGameData();
        
        if (!eyeGameCharacters || eyeGameCharacters.length === 0) {
            throw new Error('لا توجد بيانات للعبة');
        }
        
        const randomCharacter = eyeGameCharacters[Math.floor(Math.random() * eyeGameCharacters.length)];
        
        if (!global.eyeGame) global.eyeGame = {};
        
        // إذا كانت هناك لعبة جارية بالفعل، قم بإنهاء المهلة القديمة
        if (global.eyeGame[chatId] && global.eyeGame[chatId].timeout) {
             clearTimeout(global.eyeGame[chatId].timeout);
        }
        
        global.eyeGame[chatId] = {
            character: randomCharacter.name,
            image: randomCharacter.img,
            startTime: Date.now(),
            timestamp: Date.now(),
            timeout: setTimeout(async () => {
                if (global.eyeGame && global.eyeGame[chatId]) {
                    const game = global.eyeGame[chatId];
                    delete global.eyeGame[chatId];
                    await sock.sendMessage(chatId, {
                        text: `━𑇍⸢🍁⸥𑇍━ *انتهى الوقت!* ━𑇍⸢🍁⸥𑇍━\n\n🎯 الإجابة: *${game.character}*\n\n💡 *.عين* للعب مجدداً`,
                        ...channelInfo
                    });
                }
            }, 60000)
        };

        await sock.sendMessage(chatId, {
            image: { url: randomCharacter.img },
            caption: `━𑇍⸢🍁⸥𑇍━ *لعبة العين* ━𑇍⸢🍁⸥𑇍━\n\n👁️ *خمن اسم الشخصية!*\n\n⏰ *الوقت:* 60 ثانية\n💰 *الجائزة:* 800 نقطة\n\n🎮 *⚝بـ|ـوت↯العَبـ|ـاسـي⚝*`,
            ...channelInfo
        }, { quoted: message });

        console.log('✅ لعبة العين بدأت مع الشخصية:', randomCharacter.name);

    } catch (error) {
        console.error('❌ خطأ في بدء لعبة العين:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ في بدء لعبة العين' 
        }, { quoted: message });
    }
}

// --- دالة التحقق من إجابة لعبة العين (handleEyeAnswer) (محدثة للإيموجي) ---
async function handleEyeAnswer(sock, chatId, message, userAnswer) {
    try {
        if (!global.eyeGame || !global.eyeGame[chatId]) {
            return false;
        }

        const game = global.eyeGame[chatId];
        const userAnswerClean = userAnswer.trim().toLowerCase();
        const correctAnswerClean = game.character.toLowerCase();

        if (userAnswerClean === 'استسلم' || userAnswerClean === 'انسحب') {
            if (game.timeout) {
                clearTimeout(game.timeout);
            }
            await sock.sendMessage(chatId, {
                text: `━𑇍⸢🍁⸥𑇍━ *استسلمت!* ━𑇍⸢🍁⸥𑇍━\n\n🎯 الإجابة: *${game.character}*\n\n💡 *.عين* للعب مجدداً`,
                ...channelInfo
            }, { quoted: message });
            delete global.eyeGame[chatId];
            return true;
        }

        if (userAnswerClean === correctAnswerClean) {
            if (game.timeout) {
                clearTimeout(game.timeout);
            }
            
            const timeTaken = Math.floor((Date.now() - game.startTime) / 1000);
            const senderId = message.key.participant || message.key.remoteJid;
            
            const rewardResult = await addMoneyFromGame(senderId, 800, 'لعبة العين');
            
            let rewardText = `━𑇍⸢🍁⸥𑇍━ *إجابة صحيحة!* ━𑇍⸢🍁⸥𑇍━\n\n✅ *${game.character}*\n⏱️ ${timeTaken} ثانية\n💰 +800 نقطة`;
            
            if (rewardResult.success) {
                rewardText += `\n💎 *رصيدك الجديد:* ${rewardResult.newBalance} نقطة`;
            }
            
            rewardText += `\n\n🎮 *⚝بـ|ـوت↯العَبـ|ـاسـي⚝*`;
            
            await sock.sendMessage(chatId, {
                text: rewardText,
                ...channelInfo
            }, { quoted: message });

            delete global.eyeGame[chatId];
            return true;
            
        } else {
            // **الرد بإيموجي ❌ على رسالة المستخدم الأصلية**
            try {
                await sock.sendMessage(chatId, {
                    react: {
                        text: '❌',
                        key: message.key
                    }
                });
            } catch (reactionError) {
                console.error('❌ فشل في إضافة رد فعل (Reaction):', reactionError);
            }
            return true;
        }
    } catch (error) {
        console.error('❌ خطأ في معالجة إجابة لعبة العين:', error);
        return false;
    }
}


module.exports = {
    eyeCommand,
    handleEyeAnswer,
    // (إذا كانت هناك دوال أخرى مثل addMoneyFromGame تستخدمها في ملفات أخرى،
    // فيجب عليك تصديرها هنا أيضاً أو نقلها إلى ملف مساعدة منفصل)
};