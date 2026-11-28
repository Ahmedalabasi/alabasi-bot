// 📄 commands/tebakbendera.js: لعبة تخمين العلم (Tebak Bendera)
const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');

let timeout = 60000;
let poin = 1500;

// تأكد من تعريف global.games عند بداية التشغيل
if (!global.games) {
    global.games = {};
}

// دالة إضافة النقاط (بديل مؤقت)
async function addMoneyFromGame(userId, amount, gameName) {
    try {
        console.log(`💰 محاولة إضافة ${amount} نقطة لـ ${userId} من ${gameName}`);
        
        const bankDataPath = './data/bank.json';
        
        // تأكد من وجود مجلد data
        const dataDir = path.dirname(bankDataPath);
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }

        // تأكد من وجود ملف البنك
        if (!fs.existsSync(bankDataPath)) {
            const initialData = {};
            fs.writeFileSync(bankDataPath, JSON.stringify(initialData, null, 2));
            console.log('📁 تم إنشاء ملف البنك الجديد');
        }

        // قراءة البيانات الحالية
        const bankData = JSON.parse(fs.readFileSync(bankDataPath, 'utf8'));
        
        // تهيئة المستخدم إذا لم يكن موجوداً
        if (!bankData[userId]) {
            bankData[userId] = {
                money: 0,
                level: 1,
                exp: 0,
                gamesPlayed: 0,
                gamesWon: 0
            };
        }

        // زيادة عدد الألعاب التي لعبها
        bankData[userId].gamesPlayed = (bankData[userId].gamesPlayed || 0) + 1;
        bankData[userId].gamesWon = (bankData[userId].gamesWon || 0) + 1;

        // إضافة النقاط
        bankData[userId].money += amount;
        
        // إضافة خبرة
        const expGained = Math.floor(amount / 10);
        bankData[userId].exp += expGained;
        
        // تحديث المستوى
        const newLevel = Math.floor(bankData[userId].exp / 100) + 1;
        if (newLevel > bankData[userId].level) {
            console.log(`🎉 ${userId} ارتفع للمستوى ${newLevel}!`);
            bankData[userId].level = newLevel;
        }

        // حفظ البيانات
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

// دالة لحساب تشابه الإجابات باستخدام خوارزمية Levenshtein Distance
function checkAnswerSimilarity(userAnswer, correctAnswer) {
    const longer = userAnswer.length > correctAnswer.length ? userAnswer : correctAnswer;
    const shorter = userAnswer.length > correctAnswer.length ? correctAnswer : userAnswer;
    
    if (longer.length === 0) return 1.0;
    
    return (longer.length - editDistance(longer, shorter)) / parseFloat(longer.length);
}

// دالة حساب المسافة بين الكلمات (Levenshtein Distance)
function editDistance(s1, s2) {
    s1 = s1.toLowerCase();
    s2 = s2.toLowerCase();
    
    const costs = [];
    for (let i = 0; i <= s1.length; i++) {
        let lastValue = i;
        for (let j = 0; j <= s2.length; j++) {
            if (i === 0) {
                costs[j] = j;
            } else {
                if (j > 0) {
                    let newValue = costs[j - 1];
                    if (s1.charAt(i - 1) !== s2.charAt(j - 1)) {
                        newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
                    }
                    costs[j - 1] = lastValue;
                    lastValue = newValue;
                }
            }
        }
        if (i > 0) costs[s2.length] = lastValue;
    }
    return costs[s2.length];
}

// تم إلغاء استخدام هذه الدالة واستبدالها بالـ Reaction
/*
function getHintMessage(similarity, userAnswer, correctAnswer) {
    if (similarity >= 0.8) {
        return `🎯 *قريب جداً!* (${Math.round(similarity * 100)}% تشابه)\n💡 حاول مرة أخرى، أنت على الطريق الصحيح!`;
    } else if (similarity >= 0.6) {
        return `🔍 *قريب!* (${Math.round(similarity * 100)}% تشابه)\n✨ استمر في المحاولة!`;
    } else if (similarity >= 0.4) {
        return `🤔 *ليس بعيداً!* (${Math.round(similarity * 100)}% تشابه)\n💭 فكر مرة أخرى!`;
    } else if (similarity >= 0.2) {
        return `❌ *بعيد قليلاً!* (${Math.round(similarity * 100)}% تشابه)\n🔎 ركز أكثر في الإجابة!`;
    } else {
        return `🚫 *إجابة خاطئة!*\n💡 حاول مرة أخرى أو اكتب *انسحب* للخروج`;
    }
}
*/

async function tebakbenderaCommand(sock, chatId, message) {
    try {
        // التحقق إذا كانت اللعبة نشطة بالفعل
        if (global.games.tebakbendera && global.games.tebakbendera[chatId]) {
            await sock.sendMessage(chatId, {
                text: `*╭━━━⌬❀🌸❀⌬━━━╮*\n 🚫 الـسـؤال لـم يُـجَـب عـلـيـه بـعـد! 🚫\n*╰━━━⌬❀🌸❀⌬━━━╯*`
            }, { quoted: message });
            return;
        }

        // جلب البيانات من المصدر
        let src = await (await fetch('https://gist.githubusercontent.com/Kyutaka101/799d5646ceed992bf862026847473852/raw/dcbecff259b1d94615d7c48079ed1396ed42ef67/gistfile1.txt')).json();
        let json = src[Math.floor(Math.random() * src.length)];

        let caption = `
*╭━━━━━⌬❀🍁❀⌬━━━━━╮* 🎀 *❖ الـلـعـبـة:* ❝ احـزر الـعـلـم ❞ 🏳️  
⏳ *❖ الـوقـت:* ${(timeout / 1000).toFixed(2)} ثـوانـي  
💰 *❖ الـجـائـزة:* ${poin} نقطة   
🚪 *❖ إنـسـحـاب:* استخدم "انسحب" للخروج!  
💡 *❖ تـلـمـيـح:* سيتم إعطاؤك ردود فعل (Reaction) حسب قربك من الإجابة!
    *⚝بـ|ـوت↯العَبـ|ـاسـي⚝ بوت*
*╰━━━━━⌬❀🍁❀⌬━━━━━╯*
        `.trim();

        // إرسال الصورة والسؤال
        await sock.sendMessage(chatId, {
            image: { url: json.img },
            caption: caption
        }, { quoted: message });

        // حفظ حالة اللعبة
        if (!global.games.tebakbendera) {
            global.games.tebakbendera = {};
        }
        
        global.games.tebakbendera[chatId] = {
            answer: json.name.toLowerCase(),
            correctAnswer: json.name, // حفظ الإجابة الصحيحة للعرض
            startTime: Date.now(),
            timestamp: Date.now(), // إضافة timestamp لنظام التنظيف
            timeout: setTimeout(async () => {
                if (global.games.tebakbendera && global.games.tebakbendera[chatId]) {
                    await sock.sendMessage(chatId, {
                        text: `*╭━━━⌬❀🌸❀⌬━━━╮*\n ⏳ *انــتــهــى الــوقــت!* ⏳\n 🎌 *❖ الإجــابــة الصحيحة:* 「 ${json.name} 」\n*╰━━━⌬❀🌸❀⌬━━━╯*`
                    });
                    delete global.games.tebakbendera[chatId];
                }
            }, timeout),
            attempts: 0, // عداد المحاولات
            hintsGiven: [] // قائمة التلميحات المعطاة
        };

    } catch (error) {
        console.error('Error in tebakbendera command:', error);
        await sock.sendMessage(chatId, {
            text: '❌ حدث خطأ في تشغيل اللعبة!'
        }, { quoted: message });
    }
}

// دالة معالجة الإجابات (المعدلة)
async function handleTebakbenderaAnswer(sock, chatId, userId, userMessage, message) {
    try {
        // تحقق آمن من وجود اللعبة
        if (!global.games || !global.games.tebakbendera) {
            return false;
        }
        
        const game = global.games.tebakbendera[chatId];
        if (!game) {
            return false;
        }

        const userAnswer = userMessage.toLowerCase().trim();
        game.attempts++; // زيادة عداد المحاولات

        // التحقق من إجابة المستخدم
        if (userAnswer === game.answer.toLowerCase()) {
            // الإجابة صحيحة
            if (game.timeout) {
                clearTimeout(game.timeout);
            }
            
            const timeTaken = Math.floor((Date.now() - game.startTime) / 1000);
            
            // ⭐⭐⭐ مكافأة مالية للفائز ⭐⭐⭐
            const rewardResult = await addMoneyFromGame(userId, 1500, 'لعبة العلم');
            
            let winText = `*╭━━━⌬❀🌸❀⌬━━━╮*\n 🎉 *إجـابـة صـحـيـحة!* 🎉\n 🏆 *❖ الـفـائـز:* ${message.pushName || 'مستخدم'}\n 💰 *❖ الـجـائـزة:* ${poin} نقطة\n ⏱️ *❖ الـوقـت:* ${timeTaken} ثانية\n 📊 *❖ الـمـحـاولات:* ${game.attempts}`;
            
            if (rewardResult.success) {
                winText += `\n 💎 *الرصيد الجديد:* ${rewardResult.newBalance} نقطة`;
                if (rewardResult.level > 1) {
                    winText += `\n ⭐ *المستوى:* ${rewardResult.level}`;
                }
            }
            
            winText += `\n*╰━━━⌬❀🌸❀⌬━━━╯*`;
            
            await sock.sendMessage(chatId, {
                text: winText
            }, { quoted: message });
            
            delete global.games.tebakbendera[chatId];
            return true;
        }

        // التحقق من أمر الانسحاب
        if (userMessage === 'انسحب') {
            if (game.timeout) {
                clearTimeout(game.timeout);
            }
            await sock.sendMessage(chatId, {
                text: `*╭━━━⌬❀🌸❀⌬━━━╮*\n 🚪 *تـم الـإنـسـحـاب مـن الـلـعـبـة!* 🚪\n 🎌 *❖ الإجــابــة الصحيحة:* 「 ${game.correctAnswer} 」\n 📊 *❖ الـمـحـاولات:* ${game.attempts}\n*╰━━━⌬❀🌸❀⌬━━━╯*`
            }, { quoted: message });
            delete global.games.tebakbendera[chatId];
            return true;
        }

        // 🛑 التعديل هنا: الرد برد فعل (Reaction) بدلاً من رسالة نصية طويلة
        const similarity = checkAnswerSimilarity(userAnswer, game.answer);
        let reactionEmoji = '❌'; // افتراضي للخطأ

        if (similarity >= 0.8) {
            reactionEmoji = '🎯'; // قريب جداً
        } else if (similarity >= 0.6) {
            reactionEmoji = '🔍'; // قريب
        } else if (similarity >= 0.4) {
            reactionEmoji = '🤔'; // ليس بعيداً
        } else if (similarity >= 0.2) {
            reactionEmoji = '⚠️'; // بعيد قليلاً
        }
        
        // إرسال رد الفعل (Reaction) على رسالة المستخدم الأصلية
        await sock.sendMessage(chatId, {
            react: {
                text: reactionEmoji,
                key: message.key
            }
        });
        
        // إرسال رسالة التلميح الإضافية (بشكل منفصل لضمان ظهورها)
        let extraHintText = '';
        let hintGiven = false;

        if (game.attempts >= 3 && similarity < 0.6) {
            if (!game.hintsGiven.includes('firstLetter')) {
                extraHintText += `\n💡 *تلميح:* الحرف الأول من الإجابة هو: *${game.correctAnswer.charAt(0)}*`;
                game.hintsGiven.push('firstLetter');
                hintGiven = true;
            }
        }
        
        if (game.attempts >= 5 && similarity < 0.4) {
            if (!game.hintsGiven.includes('length')) {
                extraHintText += `\n💡 *تلميح:* عدد أحرف الإجابة هو: *${game.correctAnswer.length}* حرف`;
                game.hintsGiven.push('length');
                hintGiven = true;
            }
        }
        
        // إذا تم إعطاء تلميح إضافي، أرسله برسالة نصية
        if (hintGiven) {
            await sock.sendMessage(chatId, {
                text: `*╭━━━⌬❀🍁❀⌬━━━╮*\n 💡 *تلميح جديد:*${extraHintText}\n 📊 *المحاولة:* ${game.attempts}\n*╰━━━⌬❀🍁❀⌬━━━╯*`
            });
        }

        return true;

    } catch (error) {
        console.error('Error handling tebakbendera answer:', error);
        return false;
    }
}

// دالة لإيقاف اللعبة يدوياً
async function stopTebakbenderaGame(sock, chatId) {
    try {
        if (global.games.tebakbendera && global.games.tebakbendera[chatId]) {
            const game = global.games.tebakbendera[chatId];
            if (game.timeout) {
                clearTimeout(game.timeout);
            }
            await sock.sendMessage(chatId, {
                text: `*╭━━━⌬❀🍁❀⌬━━━╮*\n ⏹️ *تـم إيـقـاف الـلـعـبـة!* ⏹️\n 🎌 *❖ الإجــابــة الصحيحة:* 「 ${game.correctAnswer} 」\n*╰━━━⌬❀🍁❀⌬━━━╯*`
            });
            delete global.games.tebakbendera[chatId];
            return true;
        }
        return false;
    } catch (error) {
        console.error('❌ خطأ في إيقاف لعبة العلم:', error);
        return false;
    }
}

module.exports = {
    tebakbenderaCommand,
    handleTebakbenderaAnswer,
    stopTebakbenderaGame
};