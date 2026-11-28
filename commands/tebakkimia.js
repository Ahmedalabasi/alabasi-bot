// 📄 commands/tebakkimia.js: لعبة تخمين العنصر الكيميائي (Tebak Kimia)
const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');

let timeout = 60000;
let poin = 1200;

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
    console.log(`[TebakKimia MOCK] 💰 إضافة ${amount} نقطة لـ ${userId}`);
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
    } else {
        return `🚫 *إجابة خاطئة!*\n💡 اكتب *انسحب* للخروج أو *تلميح* لمزيد من المساعدة.`;
    }
}
// ---------------------------------------------
// * نهاية الدوال المساعدة
// ---------------------------------------------

// 💡 قائمة بسيطة لأسئلة الكيمياء
const tebakkimiaData = [
    {
        jawaban: 'الهيدروجين',
        simbol: 'H',
        deskripsi: 'أخف العناصر وأكثرها وفرة في الكون، ويُستخدم كوقود نظيف.'
    },
    {
        jawaban: 'الأوكسجين',
        simbol: 'O',
        deskripsi: 'عنصر ضروري للحياة وعملية الاحتراق، ويمثل حوالي 21% من الغلاف الجوي.'
    },
    {
        jawaban: 'الذهب',
        simbol: 'Au',
        deskripsi: 'معدن ثمين لا يصدأ، يتميز بلونه الأصفر اللامع ويستخدم في المجوهرات والاستثمار.'
    },
    {
        jawaban: 'الحديد',
        simbol: 'Fe',
        deskripsi: 'معدن قوي يستخدم في البناء والصناعات الثقيلة، ووجوده ضروري في الهيموجلوبين.'
    }
];

/**
 * دالة بدء لعبة تخمين العنصر الكيميائي
 * @param {object} sock
 * @param {string} chatId
 * @param {object} message
 */
async function tebakkimiaCommand(sock, chatId, message) {
    try {
        if (global.games.tebakkimia && global.games.tebakkimia[chatId]) {
            await sock.sendMessage(chatId, {
                text: `*╭━━━⌬❀🌸❀⌬━━━╮*\n 🚫 الـسـؤال لـم يُـجَـب عـلـيـه بـعـد! 🚫\n*╰━━━⌬❀🌸❀⌬━━━╯*`
            }, { quoted: message });
            return;
        }

        // اختيار سؤال عشوائي
        const json = tebakkimiaData[Math.floor(Math.random() * tebakkimiaData.length)];
        const correctAnswer = json.jawaban;

        let caption = `
*╭━━━━━⌬❀🌸❀⌬━━━━━╮*
🎀 *❖ الـلـعـبـة:* ❝ تـخـمـيـن الـعـنـصـر ❞ ⚛️
💭 *❖ الـتـعـريـف:* ${json.deskripsi}
 
🔑 *❖ الـتـلـمـيـح:* يـتـكـون مـن *${correctAnswer.length}* أحـرف.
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
        if (!global.games.tebakkimia) {
            global.games.tebakkimia = {};
        }

        const game = {
            answer: correctAnswer.toLowerCase().trim(),
            correctAnswer: correctAnswer,
            simbol: json.simbol,
            startTime: Date.now(),
            attempts: 0,
            hintsUsed: 0,
            timestamp: Date.now(),
            timeout: setTimeout(async () => {
                if (global.games.tebakkimia && global.games.tebakkimia[chatId]) {
                    await sock.sendMessage(chatId, {
                        text: `*╭━━━⌬❀🌸❀⌬━━━╮*\n ⏳ *انــتــهــى الــوقــت!* ⏳\n 🔑 *❖ الإجــابــة الصحيحة:* 「 ${correctAnswer} (${json.simbol}) 」\n*╰━━━━━⌬❀🌸❀⌬━━━╯*`
                    });
                    delete global.games.tebakkimia[chatId];
                }
            }, timeout),
        };
        global.games.tebakkimia[chatId] = game;

    } catch (error) {
        console.error('Error in tebakkimia command:', error);
        await sock.sendMessage(chatId, {
            text: '❌ حدث خطأ في تشغيل لعبة تخمين العنصر الكيميائي!'
        }, { quoted: message });
    }
}

/**
 * دالة معالجة إجابة تخمين العنصر الكيميائي
 * @param {object} sock
 * @param {string} chatId
 * @param {string} userId
 * @param {string} userMessage
 * @param {object} message
 * @returns {boolean}
 */
async function handleTebakkimiaAnswer(sock, chatId, userId, userMessage, message) {
    try {
        if (!global.games || !global.games.tebakkimia || !global.games.tebakkimia[chatId]) {
            return false;
        }

        const game = global.games.tebakkimia[chatId];
        const userAnswer = userMessage.toLowerCase().trim();
        game.attempts++;

        // 1. التحقق من الإجابة الصحيحة (بالاسم أو الرمز)
        const similarity = checkAnswerSimilarity(userAnswer, game.answer);
        const symbolAnswer = game.simbol.toLowerCase().trim();

        if (similarity >= 0.85 || userAnswer === symbolAnswer) {
            if (game.timeout) clearTimeout(game.timeout);

            const timeTaken = Math.floor((Date.now() - game.startTime) / 1000);
            
            // مكافأة مالية للفائز
            const finalPoin = poin - (game.hintsUsed * 100); 
            const rewardResult = await addMoneyFromGame(userId, finalPoin, 'تخمين العنصر الكيميائي');
            
            let winText = `*╭━━━⌬❀🌸❀⌬━━━╮*\n 🎉 *إجـابـة صـحـيـحة!* 🎉\n 🏆 *❖ الـفـائـز:* ${message.pushName || 'مستخدم'}\n 🔑 *❖ الإجــابــة:* 「 ${game.correctAnswer} (${game.simbol}) 」\n 💰 *❖ الـجـائـزة:* ${finalPoin} نقطة\n ⏱️ *❖ الـوقـت:* ${timeTaken} ثانية`;
            
            if (rewardResult.success) {
                winText += `\n 💎 *الرصيد الجديد:* ${rewardResult.newBalance} نقطة`;
            }
            winText += `\n*╰━━━⌬❀🌸❀⌬━━━╯*`;
            
            await sock.sendMessage(chatId, {
                text: winText
            }, { quoted: message });
            
            delete global.games.tebakkimia[chatId];
            return true;
        }

        // 2. التحقق من أمر الانسحاب
        if (userAnswer === 'انسحب') {
            if (game.timeout) clearTimeout(game.timeout);

            await sock.sendMessage(chatId, {
                text: `*╭━━━⌬❀🌸❀⌬━━━╮*\n 🚪 *تـم الـإنـسـحـاب مـن الـلـعـبـة!* 🚪\n 🔑 *❖ الإجــابــة الصحيحة:* 「 ${game.correctAnswer} (${game.simbol}) 」\n*╰━━━⌬❀🌸❀⌬━━━╯*`
            }, { quoted: message });
            delete global.games.tebakkimia[chatId];
            return true;
        }

        // 3. طلب التلميح (HINT)
        if (userAnswer === 'تلميح' || userAnswer === 'hint') {
            game.hintsUsed++;
            let hint = '';
            
            if (game.hintsUsed === 1) {
                hint = `💡 *التلميح الأول (خصم 100 نقطة):*\n الرمز الكيميائي هو: *${game.simbol}*`;
            } else if (game.hintsUsed === 2) {
                hint = `💡 *التلميح الثاني (خصم 100 نقطة):*\n الحرف الأول من الاسم هو: *${game.correctAnswer.charAt(0)}*`;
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
        console.error('Error handling tebakkimia answer:', error);
        return false;
    }
}

module.exports = {
    tebakkimiaCommand,
    handleTebakkimiaAnswer
};
