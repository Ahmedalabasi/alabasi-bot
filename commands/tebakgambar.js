// 📄 commands/tebakgambar.js: لعبة تخمين الصورة (Tebak Gambar)
const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');

let timeout = 75000; // وقت أطول لتعقيد السؤال
let poin = 1500;

// تأكد من تعريف global.games عند بداية التشغيل
if (!global.games) {
    global.games = {};
}

// ---------------------------------------------
// * دوال مساعدة (مكررة مؤقتاً لضمان تشغيل الملف)
// ---------------------------------------------

// دالة إضافة النقاط (استبدال بـ addMoneyFromGame الفعلي لديك)
async function addMoneyFromGame(userId, amount, gameName) {
    // ⚠️ يجب استبدال هذا المنطق بالدالة الفعلية المستوردة أو المعرفة في main.js
    console.log(`[TebakGambar MOCK] 💰 إضافة ${amount} نقطة لـ ${userId}`);
    return {
        success: true,
        newBalance: 1000 + amount, // قيمة وهمية
        expGained: Math.floor(amount / 10),
        level: 5 // قيمة وهمية
    };
}

// دالة حساب المسافة بين الكلمات (Levenshtein Distance)
function editDistance(s1, s2) {
    s1 = s1.toLowerCase().trim();
    s2 = s2.toLowerCase().trim();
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

// دالة لحساب تشابه الإجابات باستخدام خوارزمية Levenshtein Distance
function checkAnswerSimilarity(userAnswer, correctAnswer) {
    const longer = userAnswer.length > correctAnswer.length ? userAnswer : correctAnswer;
    const shorter = userAnswer.length > correctAnswer.length ? correctAnswer : shorter;
    
    if (longer.length === 0) return 1.0;
    
    return (longer.length - editDistance(longer, shorter)) / parseFloat(longer.length);
}

// دالة للحصول على رسالة تلميح بناءً على التشابه
function getHintMessage(similarity) {
    if (similarity >= 0.8) {
        return `🎯 *قريب جداً!* (${Math.round(similarity * 100)}% تشابه)\n💡 حاول مرة أخرى، أنت على الطريق الصحيح!`;
    } else if (similarity >= 0.6) {
        return `🔍 *قريب!* (${Math.round(similarity * 100)}% تشابه)\n✨ استمر في المحاولة!`;
    } else if (similarity >= 0.4) {
        return `🤔 *ليس بعيداً!* (${Math.round(similarity * 100)}% تشابه)\n💭 فكر مرة أخرى!`;
    } else {
        return `🚫 *إجابة خاطئة!*\n💡 اكتب *تلميح* للحصول على مساعدة إضافية.`;
    }
}

// ---------------------------------------------
// * نهاية الدوال المساعدة
// ---------------------------------------------

// 💡 قائمة مبسطة لأسئلة تخمين الصورة (نستخدم الوصف بدلاً من الصور الحقيقية)
const tebakgambarData = [
    {
        jawaban: 'ساعة رملية',
        deskripsi: 'صورة لكأسين زجاجيين متصلين يحتويان على رمل يتدفق بينهما، يرمز للوقت.'
    },
    {
        jawaban: 'طعام صحي',
        deskripsi: 'صورة طبق ملون يحتوي على خضروات وفواكه طازجة، بدون أي لحوم أو سكريات.'
    },
    {
        jawaban: 'عين النمر',
        deskripsi: 'صورة مقربة لعين حيوان بري كبير بلون أصفر حاد، مع ضوء منعكس.'
    },
    {
        jawaban: 'موجة صوتية',
        deskripsi: 'صورة تمثيل بياني لمنحنى يتأرجح بشكل منتظم، يرمز لانتشار الصوت.'
    }
];

/**
 * دالة بدء لعبة تخمين الصورة
 * @param {object} sock
 * @param {string} chatId
 * @param {object} message
 */
async function tebakgambarCommand(sock, chatId, message) {
    try {
        if (global.games.tebakgambar && global.games.tebakgambar[chatId]) {
            await sock.sendMessage(chatId, {
                text: `*╭━━━⌬❀🌸❀⌬━━━╮*\n 🚫 الـسـؤال لـم يُـجَـب عـلـيـه بـعـد! 🚫\n*╰━━━⌬❀🌸❀⌬━━━╯*`
            }, { quoted: message });
            return;
        }

        // اختيار سؤال عشوائي
        const json = tebakgambarData[Math.floor(Math.random() * tebakgambarData.length)];
        const correctAnswer = json.jawaban;

        // إخفاء الحروف ما عدا الأولى والأخيرة لكل كلمة
        const answerWords = correctAnswer.split(' ');
        const hintText = answerWords.map(word => {
            if (word.length <= 2) return word.replace(/./g, '*'); // إخفاء الكلمات القصيرة
            return word.charAt(0) + '*'.repeat(word.length - 2) + word.slice(-1);
        }).join(' ');


        let caption = `
*╭━━━━━⌬❀🌸❀⌬━━━━━╮*
🎀 *❖ الـلـعـبـة:* ❝ تـخـمـيـن الـصـورة ❞ 🖼️
💭 *❖ الـوصـف:* ${json.deskripsi}
⚠️ *❖ مـلاحـظـة:* الإجابة هي عبارة (قد تكون كلمتين أو أكثر).
 
🔑 *❖ الـتـلـمـيـح:* ${hintText}
⏳ *❖ الـوقـت:* ${(timeout / 1000).toFixed(2)} ثـوانـي
💰 *❖ الـجـائـزة:* ${poin} نقطة
🚪 *❖ إنـسـحـاب:* استخدم "انسحب" للخروج!
*╰━━━━━⌬❀🌸❀⌬━━━━━╯*
        `.trim();

        // إرسال السؤال
        const sentMessage = await sock.sendMessage(chatId, {
            text: caption
        }, { quoted: message });
        
        // حفظ حالة اللعبة
        if (!global.games.tebakgambar) {
            global.games.tebakgambar = {};
        }

        const game = {
            answer: correctAnswer.toLowerCase().trim(),
            correctAnswer: correctAnswer,
            description: json.deskripsi,
            startTime: Date.now(),
            attempts: 0,
            hintsUsed: 0,
            timestamp: Date.now(),
            timeout: setTimeout(async () => {
                if (global.games.tebakgambar && global.games.tebakgambar[chatId]) {
                    await sock.sendMessage(chatId, {
                        text: `*╭━━━⌬❀🌸❀⌬━━━╮*\n ⏳ *انــتــهــى الــوقــت!* ⏳\n 🔑 *❖ الإجــابــة الصحيحة:* 「 ${correctAnswer} 」\n*╰━━━⌬❀🌸❀⌬━━━╯*`
                    });
                    delete global.games.tebakgambar[chatId];
                }
            }, timeout),
        };
        global.games.tebakgambar[chatId] = game;

    } catch (error) {
        console.error('Error in tebakgambar command:', error);
        await sock.sendMessage(chatId, {
            text: '❌ حدث خطأ في تشغيل لعبة تخمين الصورة!'
        }, { quoted: message });
    }
}

/**
 * دالة معالجة إجابة تخمين الصورة
 * @param {object} sock
 * @param {string} chatId
 * @param {string} userId
 * @param {string} userMessage
 * @param {object} message
 * @returns {boolean}
 */
async function handleTebakgambarAnswer(sock, chatId, userId, userMessage, message) {
    try {
        if (!global.games || !global.games.tebakgambar || !global.games.tebakgambar[chatId]) {
            return false;
        }

        const game = global.games.tebakgambar[chatId];
        const userAnswer = userMessage.toLowerCase().trim();
        game.attempts++;
        
        // 1. التحقق من الإجابة الصحيحة
        const similarityThreshold = 0.85; // يتطلب تشابهاً عالياً بسبب طبيعة اللعبة
        const similarity = checkAnswerSimilarity(userAnswer, game.answer);

        if (similarity >= similarityThreshold) {
            if (game.timeout) clearTimeout(game.timeout);

            const timeTaken = Math.floor((Date.now() - game.startTime) / 1000);
            
            // مكافأة مالية للفائز
            const finalPoin = poin - (game.hintsUsed * 200); // خصم نقاط التلميحات
            const rewardResult = await addMoneyFromGame(userId, finalPoin, 'تخمين الصورة');
            
            let winText = `*╭━━━⌬❀🌸❀⌬━━━╮*\n 🎉 *إجـابـة صـحـيـحة!* 🎉\n 🏆 *❖ الـفـائـز:* ${message.pushName || 'مستخدم'}\n 🔑 *❖ الإجــابــة:* 「 ${game.correctAnswer} 」\n 💰 *❖ الـجـائـزة:* ${finalPoin} نقطة\n ⏱️ *❖ الـوقـت:* ${timeTaken} ثانية`;
            
            if (rewardResult.success) {
                winText += `\n 💎 *الرصيد الجديد:* ${rewardResult.newBalance} نقطة`;
            }
            winText += `\n*╰━━━⌬❀🌸❀⌬━━━╯*`;
            
            await sock.sendMessage(chatId, {
                text: winText
            }, { quoted: message });
            
            delete global.games.tebakgambar[chatId];
            return true;
        }

        // 2. التحقق من أمر الانسحاب
        if (userAnswer === 'انسحب') {
            if (game.timeout) clearTimeout(game.timeout);

            await sock.sendMessage(chatId, {
                text: `*╭━━━⌬❀🌸❀⌬━━━╮*\n 🚪 *تـم الـإنـسـحـاب مـن الـلـعـبـة!* 🚪\n 🔑 *❖ الإجــابــة الصحيحة:* 「 ${game.correctAnswer} 」\n*╰━━━⌬❀🌸❀⌬━━━╯*`
            }, { quoted: message });
            delete global.games.tebakgambar[chatId];
            return true;
        }

        // 3. طلب التلميح (HINT)
        if (userAnswer === 'تلميح' || userAnswer === 'hint') {
            game.hintsUsed++;
            let hint = '';
            
            if (game.hintsUsed === 1) {
                // تلميح 1: الكلمة الأولى
                const firstWord = game.correctAnswer.split(' ')[0];
                hint = `💡 *التلميح الأول (مجاني):*\n الكلمة الأولى هي: *${firstWord}*`;
            } else if (game.hintsUsed === 2) {
                // تلميح 2: عدد الحروف
                hint = `💡 *التلميح الثاني (خصم 200 نقطة):*\n الإجابة تتكون من *${game.correctAnswer.length}* حروف ومقسومة إلى *${game.correctAnswer.split(' ').length}* كلمات.`;
            } else if (game.hintsUsed === 3) {
                // تلميح 3: حرف إضافي
                const words = game.correctAnswer.split(' ');
                let newHint = words.map(word => {
                    if (word.length > 3) {
                        return word.charAt(0) + word.charAt(1) + '*'.repeat(word.length - 3) + word.slice(-1);
                    }
                    return word;
                }).join(' ');
                hint = `💡 *التلميح الثالث (خصم 200 نقطة):*\n الكلمة الآن: *${newHint}*`;
            } else {
                hint = '🚫 *لا توجد تلميحات إضافية متاحة.*';
            }
            
            await sock.sendMessage(chatId, {
                text: hint
            }, { quoted: message });
            return true;
        }

        // 4. إجابة خاطئة مع ردود فعل
        const hintMessage = getHintMessage(similarity);

        await sock.sendMessage(chatId, {
            text: `*╭━━━⌬❀🌸❀⌬━━━╮*\n ${hintMessage}\n 📊 *المحاولة:* ${game.attempts}\n*╰━━━⌬❀🌸❀⌬━━━╯*`
        }, { quoted: message });

        return true;

    } catch (error) {
        console.error('Error handling tebakgambar answer:', error);
        return false;
    }
}

module.exports = {
    tebakgambarCommand,
    handleTebakgambarAnswer
};
