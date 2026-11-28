// 📄 commands/family100.js: لعبة 100 عائلة (Family 100 / F100)
const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');

let timeout = 120000; // وقت أطول للعبة جماعية (دقيقتان)
let roundTimeout = 30000; // وقت جولة الإجابة (30 ثانية)
let poin = 200; // نقاط لكل إجابة صحيحة

// تأكد من تعريف global.games عند بداية التشغيل
if (!global.games) {
    global.games = {};
}

// ⚠️ ملاحظة: نستخدم الدوال المساعدة التي يفترض وجودها في نطاق التشغيل
// (مثل addMoneyFromGame، checkAnswerSimilarity، editDistance، getHintMessage)
// لغرض استمرار البناء، سنعيد تعريفها هنا بشكل مبسط.

// ---------------------------------------------
// * دوال مساعدة (مكررة مؤقتاً لضمان تشغيل الملف)
// ---------------------------------------------

// دالة إضافة النقاط (استبدال بـ addMoneyFromGame الفعلي لديك)
async function addMoneyFromGame(userId, amount, gameName) {
    // ⚠️ يجب استبدال هذا المنطق بالدالة الفعلية المستوردة أو المعرفة في main.js
    console.log(`[Family100 MOCK] 💰 إضافة ${amount} نقطة لـ ${userId}`);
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
// ---------------------------------------------
// * نهاية الدوال المساعدة
// ---------------------------------------------

// 💡 ملاحظة: هنا يجب جلب البيانات من ملف data/family100.json
// لغرض التشغيل، سنستخدم قائمة مبسطة بدلاً من الجلب الخارجي:
const family100Data = [
    {
        pertanyaan: 'ما هي الأشياء التي لا تُشترى بالمال؟',
        jawaban: [
            ['السعادة', 10],
            ['الصحة', 20],
            ['الحب', 15],
            ['الاحترام', 5],
            ['الصدق', 10],
        ]
    },
    {
        pertanyaan: 'ما هي الأطعمة التي يأكلها الناس في الصباح؟',
        jawaban: [
            ['الخبز', 20],
            ['البيض', 15],
            ['الفول', 10],
            ['الجبنة', 10],
            ['العسل', 5],
        ]
    }
];

/**
 * بناء رسالة عرض اللوحة الحالية
 * @param {object} game
 * @returns {string}
 */
function buildGameDisplay(game) {
    let display = `*╭━━━━━⌬❀🌸❀⌬━━━━━╮*\n`;
    display += `🎀 *❖ الـلـعـبـة:* ❝ 100 عـائـلـة ❞ 👪\n`;
    display += `💭 *❖ الـسـؤال:* ${game.question}\n\n`;
    
    let totalPoints = 0;
    
    // عرض الإجابات
    game.answers.forEach((ans, index) => {
        const isFound = game.foundAnswers.some(found => found.index === index);
        const name = isFound ? ans[0] : '...';
        const points = isFound ? ans[1] : 0;
        
        display += `[ ${index + 1}. ${name} (${points} نـقـطـة) ]\n`;
        if (isFound) {
            totalPoints += points;
        }
    });

    display += `\n🎯 *النقاط المجمعة:* ${totalPoints} / ${game.totalPossiblePoints} نقطة\n`;
    display += `⏳ *الوقت المتبقي للجولة:* ${(game.roundTimeout / 1000)} ثانية\n`;
    display += `🚪 *إنـسـحـاب:* استخدم "انسحب" للخروج! \n`;
    display += `*╰━━━━━⌬❀🌸❀⌬━━━╯*`;
    
    return display;
}

/**
 * دالة بدء لعبة Family 100
 * @param {object} sock
 * @param {string} chatId
 * @param {object} message
 */
async function family100Command(sock, chatId, message) {
    try {
        if (global.games.family100 && global.games.family100[chatId]) {
            await sock.sendMessage(chatId, { 
                text: '❌ توجد لعبة 100 عائلة نشطة بالفعل في هذه المجموعة. يرجى الانتظار حتى تنتهي الجولة الحالية.'
            }, { quoted: message });
            return;
        }

        // اختيار سؤال عشوائي
        const randomQuestion = family100Data[Math.floor(Math.random() * family100Data.length)];
        
        const totalPossiblePoints = randomQuestion.jawaban.reduce((sum, ans) => sum + ans[1], 0);

        // حفظ حالة اللعبة
        if (!global.games.family100) global.games.family100 = {};
        
        const game = {
            question: randomQuestion.pertanyaan,
            answers: randomQuestion.jawaban, // [name, point]
            foundAnswers: [],
            totalPossiblePoints: totalPossiblePoints,
            totalFoundPoints: 0,
            startTime: Date.now(),
            roundTimeout: roundTimeout,
        };
        
        global.games.family100[chatId] = game;

        // دالة للمتابعة بعد نهاية الجولة
        const endGame = async () => {
            if (global.games.family100 && global.games.family100[chatId]) {
                const finalGame = global.games.family100[chatId];
                delete global.games.family100[chatId];
                
                let finalAnswers = finalGame.answers.map(ans => `${ans[0]} (${ans[1]} نقطة)`).join('\n');
                
                await sock.sendMessage(chatId, {
                    text: `⏰ *انتهى وقت اللعبة!* 🔚\n\n` +
                          `💭 *السؤال:* ${finalGame.question}\n` +
                          `✅ *الإجابات التي لم تُكتشف:*\n${finalAnswers}\n\n` +
                          `🎯 *النتيجة النهائية:* ${finalGame.totalFoundPoints} نقطة.`,
                }, { quoted: message });
            }
        };

        // تعيين مؤقت اللعبة الكلي (لإنهاء اللعبة بالكامل بعد دقيقتين)
        game.gameTimeout = setTimeout(endGame, timeout);

        // إرسال سؤال اللعبة
        const displayMessage = buildGameDisplay(game);
        await sock.sendMessage(chatId, {
            text: displayMessage
        }, { quoted: message });

    } catch (error) {
        console.error('❌ خطأ في بدء لعبة Family 100:', error);
        await sock.sendMessage(chatId, { text: '❌ حدث خطأ في بدء لعبة 100 عائلة.' }, { quoted: message });
    }
}

/**
 * دالة التحقق من الإجابة في Family 100
 * @param {object} sock
 * @param {string} chatId
 * @param {string} userId
 * @param {string} userMessage
 * @param {object} message
 * @returns {boolean}
 */
async function handleFamily100Answer(sock, chatId, userId, userMessage, message) {
    if (!global.games || !global.games.family100 || !global.games.family100[chatId]) {
        return false;
    }

    const game = global.games.family100[chatId];
    const userAnswerClean = userMessage.trim().toLowerCase();

    // 1. التحقق من الانسحاب
    if (userAnswerClean === 'انسحب') {
        if (game.gameTimeout) {
            clearTimeout(game.gameTimeout);
        }
        delete global.games.family100[chatId];
        await sock.sendMessage(chatId, {
            text: `*🚪 تـم الـإنـسـحـاب مـن الـلـعـبـة!* \nالإجابة الصحيحة كانت:\n${game.answers.map(ans => ` - ${ans[0]}`).join('\n')}`
        }, { quoted: message });
        return true;
    }

    // 2. البحث عن الإجابة في قائمة الأجوبة الشائعة
    let foundAnswer = null;
    let foundIndex = -1;
    const similarityThreshold = 0.8; // حد التشابه المقبول

    for (let i = 0; i < game.answers.length; i++) {
        const [correctAnswerName, answerPoints] = game.answers[i];
        const correctAnswerClean = correctAnswerName.toLowerCase().trim();

        // تخطي الإجابات التي تم اكتشافها بالفعل
        if (game.foundAnswers.some(found => found.index === i)) {
            continue;
        }

        // مقارنة الإجابة
        const similarity = checkAnswerSimilarity(userAnswerClean, correctAnswerClean);
        
        if (similarity >= similarityThreshold) {
            foundAnswer = { index: i, name: correctAnswerName, points: answerPoints };
            foundIndex = i;
            break;
        }
    }

    // 3. معالجة الإجابة
    if (foundAnswer) {
        // تم إيجاد إجابة صحيحة
        game.foundAnswers.push({ 
            index: foundIndex, 
            name: foundAnswer.name, 
            points: foundAnswer.points, 
            finderId: userId 
        });
        game.totalFoundPoints += foundAnswer.points;

        // إضافة النقاط للمكتشف
        const rewardResult = await addMoneyFromGame(userId, foundAnswer.points, '100 عائلة');

        let responseText = 
            `🎉 *إجابة صحيحة!* 🏆\n` +
            `👤 المكتشف: ${message.pushName || 'مستخدم'}\n` +
            `✅ الإجابة: *${foundAnswer.name}*\n` +
            `💰 النقاط المكتسبة: ${foundAnswer.points}\n` +
            `💎 رصيدك الجديد: ${rewardResult.newBalance} نقطة\n\n`;

        // إعادة عرض اللوحة المحدثة
        responseText += buildGameDisplay(game);

        await sock.sendMessage(chatId, {
            text: responseText,
            mentions: [userId]
        }, { quoted: message });

        // التحقق من نهاية اللعبة (تم إيجاد جميع الإجابات)
        if (game.foundAnswers.length === game.answers.length) {
            if (game.gameTimeout) {
                clearTimeout(game.gameTimeout);
            }
            delete global.games.family100[chatId];
            
            const timeTaken = Math.floor((Date.now() - game.startTime) / 1000);
            
            await sock.sendMessage(chatId, {
                text: 
                    `🎉 *نهاية اللعبة! تم اكتشاف جميع الإجابات!* 🥳\n\n` +
                    `💭 *السؤال:* ${game.question}\n` +
                    `🎯 *النقاط الكلية:* ${game.totalFoundPoints} نقطة\n` +
                    `⏱️ *الوقت المستغرق:* ${timeTaken} ثانية`,
            }, { quoted: message });
        }

        return true;
    } else {
        // إجابة خاطئة (لا تفعل شيئاً سوى السماح للرسائل الأخرى بالمرور)
        // في ألعاب 100 عائلة، لا يتم إعطاء تلميحات أو إيقاف اللعبة على إجابة خاطئة
        return false;
    }
}

module.exports = {
    family100Command,
    handleFamily100Answer
};
