// 📄 commands/tebakkata.js: لعبة تخمين الكلمة (Tebak Kata)
const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');

let timeout = 60000;
let poin = 1000;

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
    console.log(`[TebakKata MOCK] 💰 إضافة ${amount} نقطة لـ ${userId}`);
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
    const shorter = userAnswer.length > correctAnswer.length ? correctAnswer : userAnswer;
    
    if (longer.length === 0) return 1.0;
    
    return (longer.length - editDistance(longer, shorter)) / parseFloat(longer.length);
}

// دالة للحصول على تلميحات بناءً على التشابه
function getHintMessage(similarity) {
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
// ---------------------------------------------
// * نهاية الدوال المساعدة
// ---------------------------------------------

// 💡 قائمة مبسطة للأسئلة والأجوبة (يفضل جلبها من ملف خارجي)
const tebakkataData = [
    {
        jawaban: 'المحيط',
        deskripsi: 'أكبر مسطح مائي مالح يغطي ثلثي الكرة الأرضية.'
    },
    {
        jawaban: 'الرياضيات',
        deskripsi: 'تخصص يدرس الكمية والبنية والفضاء والتغير.'
    },
    {
        jawaban: 'القمر',
        deskripsi: 'الجسم الفلكي الوحيد الذي يدور حول الأرض طبيعياً.'
    },
    {
        jawaban: 'النمل',
        deskripsi: 'حشرة اجتماعية صغيرة تعيش في مستعمرات ضخمة.'
    }
];

/**
 * دالة بدء لعبة تخمين الكلمة
 * @param {object} sock
 * @param {string} chatId
 * @param {object} message
 */
async function tebakkataCommand(sock, chatId, message) {
    try {
        if (global.games.tebakkata && global.games.tebakkata[chatId]) {
            await sock.sendMessage(chatId, {
                text: `*╭━━━⌬❀🌸❀⌬━━━╮*\n 🚫 الـسـؤال لـم يُـجَـب عـلـيـه بـعـد! 🚫\n*╰━━━⌬❀🌸❀⌬━━━╯*`
            }, { quoted: message });
            return;
        }

        // اختيار سؤال عشوائي
        const json = tebakkataData[Math.floor(Math.random() * tebakkataData.length)];
        const correctAnswer = json.jawaban;
        const hintText = correctAnswer.charAt(0) + ' ' + '*'.repeat(correctAnswer.length - 1); // تلميح مبدئي

        let caption = `
*╭━━━━━⌬❀🌸❀⌬━━━━━╮*  
🎀 *❖ الـلـعـبـة:* ❝ تـخـمـيـن الـكـلـمـة ❞ 🧩  
💭 *❖ الـتـعـريـف:* ${json.deskripsi}\n
🔑 *❖ الـكـلـمـة:* ${hintText} 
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
        if (!global.games.tebakkata) {
            global.games.tebakkata = {};
        }

        const game = {
            answer: correctAnswer.toLowerCase().trim(),
            correctAnswer: correctAnswer, // لحفظ الكلمة الأصلية
            description: json.deskripsi,
            startTime: Date.now(),
            attempts: 0,
            hintsGiven: 0,
            timestamp: Date.now(),
            timeout: setTimeout(async () => {
                if (global.games.tebakkata && global.games.tebakkata[chatId]) {
                    await sock.sendMessage(chatId, {
                        text: `*╭━━━⌬❀🌸❀⌬━━━╮*\n ⏳ *انــتــهــى الــوقــت!* ⏳\n 🔑 *❖ الإجــابــة الصحيحة:* 「 ${correctAnswer} 」\n*╰━━━⌬❀🌸❀⌬━━━╯*`
                    });
                    delete global.games.tebakkata[chatId];
                }
            }, timeout),
        };
        global.games.tebakkata[chatId] = game;

        // تعيين مؤقت للتلميح (بعد 20 ثانية)
        game.hintTimeout = setTimeout(async () => {
             if (global.games.tebakkata && global.games.tebakkata[chatId]) {
                 if (game.hintsGiven === 0) {
                     game.hintsGiven = 1;
                     // عرض حرف إضافي
                     const currentAnswer = game.correctAnswer;
                     let newHint = currentAnswer.charAt(0);
                     for (let i = 1; i < currentAnswer.length; i++) {
                         newHint += (i < 3) ? currentAnswer.charAt(i) : '*';
                     }
                     
                     await sock.sendMessage(chatId, {
                         text: `💡 *تـلـمـيـح جـديـد!* 💡\n\n*الـكـلـمـة الآن:* ${newHint}\n\nحاول مجدداً!`
                     }, { quoted: sentMessage });
                 }
             }
         }, 20000); // 20 ثانية للحصول على أول تلميح

    } catch (error) {
        console.error('Error in tebakkata command:', error);
        await sock.sendMessage(chatId, {
            text: '❌ حدث خطأ في تشغيل لعبة تخمين الكلمة!'
        }, { quoted: message });
    }
}

/**
 * دالة معالجة إجابة تخمين الكلمة
 * @param {object} sock
 * @param {string} chatId
 * @param {string} userId
 * @param {string} userMessage
 * @param {object} message
 * @returns {boolean}
 */
async function handleTebakkataAnswer(sock, chatId, userId, userMessage, message) {
    try {
        if (!global.games || !global.games.tebakkata || !global.games.tebakkata[chatId]) {
            return false;
        }

        const game = global.games.tebakkata[chatId];
        const userAnswer = userMessage.toLowerCase().trim();
        game.attempts++;

        // 1. التحقق من الإجابة الصحيحة
        if (userAnswer === game.answer) {
            if (game.timeout) clearTimeout(game.timeout);
            if (game.hintTimeout) clearTimeout(game.hintTimeout);

            const timeTaken = Math.floor((Date.now() - game.startTime) / 1000);
            
            // مكافأة مالية للفائز
            const rewardResult = await addMoneyFromGame(userId, poin, 'تخمين الكلمة');
            
            let winText = `*╭━━━⌬❀🌸❀⌬━━━╮*\n 🎉 *إجـابـة صـحـيـحة!* 🎉\n 🏆 *❖ الـفـائـز:* ${message.pushName || 'مستخدم'}\n 🔑 *❖ الـكـلـمـة:* 「 ${game.correctAnswer} 」\n 💰 *❖ الـجـائـزة:* ${poin} نقطة\n ⏱️ *❖ الـوقـت:* ${timeTaken} ثانية\n 📊 *❖ الـمـحـاولات:* ${game.attempts}`;
            
            if (rewardResult.success) {
                winText += `\n 💎 *الرصيد الجديد:* ${rewardResult.newBalance} نقطة`;
            }
            winText += `\n*╰━━━⌬❀🌸❀⌬━━━╯*`;
            
            await sock.sendMessage(chatId, {
                text: winText
            }, { quoted: message });
            
            delete global.games.tebakkata[chatId];
            return true;
        }

        // 2. التحقق من أمر الانسحاب
        if (userAnswer === 'انسحب') {
            if (game.timeout) clearTimeout(game.timeout);
            if (game.hintTimeout) clearTimeout(game.hintTimeout);

            await sock.sendMessage(chatId, {
                text: `*╭━━━⌬❀🌸❀⌬━━━╮*\n 🚪 *تـم الـإنـسـحـاب مـن الـلـعـبـة!* 🚪\n 🔑 *❖ الإجــابــة الصحيحة:* 「 ${game.correctAnswer} 」\n 📊 *❖ الـمـحـاولات:* ${game.attempts}\n*╰━━━⌬❀🌸❀⌬━━━╯*`
            }, { quoted: message });
            delete global.games.tebakkata[chatId];
            return true;
        }

        // 3. التحقق من التشابه وإعطاء تلميحات
        const similarity = checkAnswerSimilarity(userAnswer, game.answer);
        const hintMessage = getHintMessage(similarity);

        // إرسال رد تفاعلي
        await sock.sendMessage(chatId, {
            text: `*╭━━━⌬❀🌸❀⌬━━━╮*\n ${hintMessage}\n 📊 *المحاولة:* ${game.attempts}\n*╰━━━⌬❀🌸❀⌬━━━╯*`
        }, { quoted: message });

        return true;

    } catch (error) {
        console.error('Error handling tebakkata answer:', error);
        return false;
    }
}

module.exports = {
    tebakkataCommand,
    handleTebakkataAnswer
};
