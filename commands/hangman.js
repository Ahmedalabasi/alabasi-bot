const fs = require('fs');
const path = require('path');

// ⭐⭐⭐ دوال نظام البنك ⭐⭐⭐
async function addMoneyFromGame(userId, amount, gameName) {
    try {
        console.log(`💰 محاولة إضافة ${amount} نقطة لـ ${userId} من ${gameName}`);
        
        const bankDataPath = './data/bank.json';
        
        const dataDir = path.dirname(bankDataPath);
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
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

// ⭐⭐⭐ متغيرات اللعبة ⭐⭐⭐
global.hangmanGames = global.hangmanGames || {};

// ⭐⭐⭐ كلمات اللعبة - 50 كلمة متنوعة ⭐⭐⭐
const hangmanWords = [
    // فواكه
    { word: "تفاح", hint: "🍎 فاكهة حمراء", missingLetter: "ح" },
    { word: "موز", hint: "🍌 فاكهة صفراء", missingLetter: "ز" },
    { word: "برتقال", hint: "🍊 فاكهة برتقالية", missingLetter: "ق" },
    { word: "فراولة", hint: "🍓 فاكهة حمراء", missingLetter: "و" },
    { word: "عنب", hint: "🍇 فاكهة عنقودية", missingLetter: "ن" },
    
    // خضروات
    { word: "جزر", hint: "🥕 خضار برتقالي", missingLetter: "ر" },
    { word: "طماطم", hint: "🍅 خضار أحمر", missingLetter: "ا" },
    { word: "خيار", hint: "🥒 خضار أخضر", missingLetter: "ي" },
    { word: "بصل", hint: "🧅 خضار له رائحة", missingLetter: "ص" },
    { word: "ثوم", hint: "🧄 خضار له رائحة قوية", missingLetter: "و" },
    
    // حيوانات
    { word: "اسد", hint: "🦁 ملك الغابة", missingLetter: "س" },
    { word: "نمر", hint: "🐯 حيوان مخطط", missingLetter: "م" },
    { word: "فيل", hint: "🐘 حيوان ضخم", missingLetter: "ي" },
    { word: "زرافة", hint: "🦒 أطول حيوان", missingLetter: "ف" },
    { word: "قرد", hint: "🐒 حيوان ذكي", missingLetter: "ر" },
    
    // طيور
    { word: "نسر", hint: "🦅 طائر جارح", missingLetter: "س" },
    { word: "ببغاء", hint: "🦜 طائر متكلم", missingLetter: "غ" },
    { word: "حمامة", hint: "🕊️ طائر السلام", missingLetter: "م" },
    { word: "عصفور", hint: "🐦 طائر صغير", missingLetter: "ف" },
    { word: "بط", hint: "🦆 طائر مائي", missingLetter: "ط" },
    
    // أدوات
    { word: "قلم", hint: "✏️ أداة للكتابة", missingLetter: "ل" },
    { word: "كتاب", hint: "📚 يحتوي على صفحات", missingLetter: "ت" },
    { word: "مقص", hint: "✂️ أداة للقص", missingLetter: "ص" },
    { word: "مسطرة", hint: "📏 أداة للقياس", missingLetter: "ط" },
    { word: "ممحاة", hint: "🧼 أداة للمسح", missingLetter: "ح" },
    
    // أثاث
    { word: "كرسي", hint: "🪑 للجلوس", missingLetter: "ر" },
    { word: "طاولة", hint: "🛋️ للأكل والعمل", missingLetter: "ا" },
    { word: "سرير", hint: "🛏️ للنوم", missingLetter: "ي" },
    { word: "خزانة", hint: "🚪 لحفظ الملابس", missingLetter: "ز" },
    { word: "مكتب", hint: "💼 للعمل", missingLetter: "ت" },
    
    // طبيعة
    { word: "شمس", hint: "☀️ تشرق في الصباح", missingLetter: "م" },
    { word: "قمر", hint: "🌙 يظهر في الليل", missingLetter: "م" },
    { word: "بحر", hint: "🌊 مياه مالحة", missingLetter: "ح" },
    { word: "نهر", hint: "🌊 مياه عذبة", missingLetter: "ه" },
    { word: "جبل", hint: "⛰️ مرتفع أرضي", missingLetter: "ب" },
    
    // ألوان
    { word: "احمر", hint: "🔴 لون الدم", missingLetter: "م" },
    { word: "ازرق", hint: "🔵 لون البحر", missingLetter: "ر" },
    { word: "اخضر", hint: "🟢 لون النبات", missingLetter: "ض" },
    { word: "اصفر", hint: "🟡 لون الشمس", missingLetter: "ف" },
    { word: "اسود", hint: "⚫ لون الليل", missingLetter: "و" },
    
    // مشروبات
    { word: "حليب", hint: "🥛 شراب أبيض", missingLetter: "ل" },
    { word: "عصير", hint: "🧃 شراب فواكه", missingLetter: "ص" },
    { word: "قهوة", hint: "☕ شراب منبه", missingLetter: "ه" },
    { word: "شاي", hint: "🍵 شراب ساخن", missingLetter: "ي" },
    { word: "ماء", hint: "💧 شراب الحياة", missingLetter: "ا" },
    
    // أطعمة
    { word: "عسل", hint: "🍯 يصنعه النحل", missingLetter: "س" },
    { word: "سكر", hint: "🍬 مادة حلوة", missingLetter: "ك" },
    { word: "ملح", hint: "🧂 يستخدم في الطعام", missingLetter: "ل" },
    { word: "رز", hint: "🍚 طعام أساسي", missingLetter: "ز" },
    { word: "خبز", hint: "🍞 طعام يومي", missingLetter: "ب" }
];

// ⭐⭐⭐ دوال مساعدة ⭐⭐⭐
function stopHangmanGame(chatId) {
    if (global.hangmanGames[chatId]) {
        clearTimeout(global.hangmanGames[chatId].timeout);
        delete global.hangmanGames[chatId];
        return true;
    }
    return false;
}

// ⭐⭐⭐ الدوال الرئيسية ⭐⭐⭐
async function startHangman(sock, chatId, message) {
    if (global.hangmanGames[chatId]) {
        await sock.sendMessage(chatId, { 
            text: "🎯 *لعبة نشطة!*" 
        }, { quoted: message });
        return;
    }

    try {
        const randomWordData = hangmanWords[Math.floor(Math.random() * hangmanWords.length)];
        const { word, hint, missingLetter } = randomWordData;

        let displayWord = '';
        for (let i = 0; i < word.length; i++) {
            if (word[i] === missingLetter) {
                displayWord += '_ ';
            } else {
                displayWord += word[i] + ' ';
            }
        }
        displayWord = displayWord.trim();

        global.hangmanGames[chatId] = {
            word: word,
            hint: hint,
            missingLetter: missingLetter,
            displayWord: displayWord,
            startTime: Date.now(),
            timestamp: Date.now(),
            attempts: 0,
            maxAttempts: 3
        };

        const game = global.hangmanGames[chatId];

        const startMessage = 
            `━𑇍⸢🍁⸥𑇍━ *لعبة املأ الفراغ* ━𑇍⸢🍁⸥𑇍━\n\n` +
            `🎮 ${game.displayWord}\n\n` +
            `💡 ${hint}\n\n` +
            `⏰ 60 ثانية | 3 محاولات\n` +
            `💰 جائزة: 200 نقطة\n\n` +
            `🎮 *⚝بـ|ـوت↯العَبـ|ـاسـي⚝*`;

        await sock.sendMessage(chatId, { text: startMessage }, { quoted: message });

        game.timeout = setTimeout(async () => {
            if (global.hangmanGames[chatId]) {
                await sock.sendMessage(chatId, { 
                    text: `━𑇍⸢🍁⸥𑇍━ *انتهى الوقت!* ━𑇍⸢🍁⸥𑇍━\n\n🎯 الإجابة: *${word}*\n\n💡 *.شنق* للعب مجدداً` 
                });
                delete global.hangmanGames[chatId];
            }
        }, 60000);

    } catch (error) {
        console.error('❌ خطأ في بدء اللعبة:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ!' 
        }, { quoted: message });
    }
}

// ⭐⭐⭐ دالة معالجة التخمين ⭐⭐⭐
async function guessLetter(sock, chatId, senderId, guessedLetter, message) {
    try {
        console.log('🔍 معالجة تخمين:', { chatId, senderId, guessedLetter });

        if (!global.hangmanGames || !global.hangmanGames[chatId]) {
            return false;
        }

        const game = global.hangmanGames[chatId];
        const letter = guessedLetter.trim();
        
        if (!letter || letter.length !== 1) {
            await sock.sendMessage(chatId, { 
                text: "❌ أدخل حرفاً واحداً فقط" 
            }, { quoted: message });
            return false;
        }

        if (!letter.match(/[أ-يء-ي]/)) {
            await sock.sendMessage(chatId, { 
                text: "❌ استخدم الأحرف العربية" 
            }, { quoted: message });
            return false;
        }

        game.attempts++;

        if (letter === game.missingLetter) {
            clearTimeout(game.timeout);
            
            const rewardResult = await addMoneyFromGame(senderId, 200, 'لعبة املأ الفراغ');
            
            const timeTaken = Math.floor((Date.now() - game.startTime) / 1000);
            
            let winMessage = 
                `━𑇍⸢🍁⸥𑇍━ *إجابة صحيحة!* ━𑇍⸢🍁⸥𑇍━\n\n` +
                `✅ *${game.word}*\n` +
                `⏱️ ${timeTaken} ثانية\n` +
                `💰 +200 نقطة`;
            
            if (rewardResult.success) {
                winMessage += `\n💎 ${rewardResult.newBalance} نقطة`;
            }
            
            winMessage += `\n\n🎮 *⚝بـ|ـوت↯العَبـ|ـاسـي⚝*`;
            
            await sock.sendMessage(chatId, { 
                text: winMessage 
            }, { quoted: message });
            delete global.hangmanGames[chatId];
            return true;
        }

        if (game.attempts >= game.maxAttempts) {
            clearTimeout(game.timeout);
            await sock.sendMessage(chatId, { 
                text: `━𑇍⸢🍁⸥𑇍━ *انتهت المحاولات!* ━𑇍⸢🍁⸥𑇍━\n\n🎯 الإجابة: *${game.word}*\n\n💡 *.شنق* للعب مجدداً` 
            }, { quoted: message });
            delete global.hangmanGames[chatId];
            return false;
        }

        const attemptsLeft = game.maxAttempts - game.attempts;
        await sock.sendMessage(chatId, { 
            text: `❌ *إجابة خاطئة!*\n\n🎯 ${attemptsLeft} محاولة متبقية` 
        }, { quoted: message });
        
        return false;

    } catch (error) {
        console.error('❌ خطأ في المعالجة:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ!' 
        }, { quoted: message });
        return false;
    }
}

// ⭐⭐⭐ التصديرات ⭐⭐⭐
module.exports = {
    startHangman,
    guessLetter,
    stopHangmanGame
};