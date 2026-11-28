const fs = require('fs');
const path = require('path');

let timeout = 60000;
let poin = 500;

// ⭐⭐⭐ الأسئلة مدمجة مباشرة في الكود ⭐⭐⭐
const emojiQuestions = [
    {
        "question": "👊🏻👨🏻‍🦲🦸🏻‍♂️",
        "response": "سايتما"
    },
    {
        "question": "🍎✍🏻📓",
        "response": "لايت"
    },
    {
        "question": "🫎🧑🏻‍⚕️❄️",
        "response": "تشوبر"
    },
    {
        "question": "🔥👱🏻‍♂️❄️",
        "response": "تودوروكي"
    },
    {
        "question": "🧑‍🍳🦵🏻🚬",
        "response": "سانجي"
    },
    {
        "question": "🐗⚔️👦🏻",
        "response": "اينوسكي"
    },
    {
        "question": "💀🎸👑",
        "response": "بروك"
    },
    {
        "question": "🔥🧑🏻‍🚒🚒",
        "response": "شينزا"
    },
    {
        "question": "💇🏻‍♀️🌸🙍🏻‍♀️",
        "response": "ساكورا"
    },
    {
        "question": "👨🏻‍🦰🏜️🏺",
        "response": "غارا"
    },
    {
        "question": "🦊🍜🍥",
        "response": "ناروتو"
    },
    {
        "question": "🍀📖👿",
        "response": "استا"
    },
    {
        "question": "☀️🗡️😮‍💨",
        "response": "يوريتشي"
    },
    {
        "question": "🐍😛🔬",
        "response": "اوروتشيماو"
    },
    {
        "question": "⚫⚪☁️",
        "response": "زيتسو"
    },
    {
        "question": "🤡🃏👦🏻",
        "response": "هيسوكا"
    },
    {
        "question": "🧑🏻🔙🧑",
        "response": "تاكيميتشي"
    },
    {
        "question": "👒🍖🏴‍☠",
        "response": "لوفي"
    },
    {
        "question": "🥪👦🏻👊🏻",
        "response": "ماش"
    },
    {
        "question": "🧛🏻‍♂️☀️👿",
        "response": "موزان"
    },
    {
        "question": "⛓️👀🧑",
        "response": "كورابيكا"
    },
    {
        "question": "🏴‍☠️⚓︎🤥",
        "response": "يوسوب"
    },
    {
        "question": "⚔️🌊🧑🏻",
        "response": "غيو"
    },
    {
        "question": "⚔️🔥🧑",
        "response": "رينغوكو"
    },
    {
        "question": "⚔️💨🧑🏻",
        "response": "سانيمي"
    },
    {
        "question": "⚔️🧑🏻☁️",
        "response": "توكيتو"
    },
    {
        "question": "⚔️👩🏻🦋",
        "response": "شينوبو"
    },
    {
        "question": "⚔️👩🏻🩷",
        "response": "ميتسوري"
    },
    {
        "question": "🧑🏻🪨⚔️",
        "response": "جيومي"
    },
    {
        "question": "⚔️🧑🏻🎇🎆",
        "response": "تينغن"
    },
    {
        "question": "🧑🎩🔥",
        "response": "سابو"
    },
    {
        "question": "🐜👑💪🏻",
        "response": "ميريوم"
    },
    {
        "question": "😈🏺",
        "response": "جيوكو"
    },
    {
        "question": "🎭👩🏻👁️",
        "response": "الوكا"
    },
    {
        "question": "😈🎻👩🏻",
        "response": "ناكيمي"
    },
    {
        "question": "😎🥶❄️👁️",
        "response": "غوجو"
    },
    {
        "question": "😊👩🏻💰",
        "response": "نامي"
    },
    {
        "question": "💰☠️👑🏴‍☠️",
        "response": "روجر"
    },
    {
        "question": "👦🏻🛹⚡",
        "response": "كيلوا"
    },
    {
        "question": "🌙🦑🧑🏻‍🏫",
        "response": "كورو"
    },
    {
        "question": "🐸🍻🔞",
        "response": "جيرايا"
    },
    {
        "question": "🎤🦑⚔️",
        "response": "كيلر بي"
    },
    {
        "question": "🕵🏻‍♂️💊🛹",
        "response": "كونان"
    },
    // ⭐⭐⭐ إضافات جديدة ⭐⭐⭐
    {
        "question": "👁️🗨️👦🏻🔴",
        "response": "ساسكي"
    },
    {
        "question": "👨🏻‍🦳⚔️👁️",
        "response": "مادارا"
    },
    {
        "question": "🎭👨🏻🦊",
        "response": "ايتاتشي"
    },
    {
        "question": "👨🏻‍🦲👁️⚫",
        "response": "كاكاشي"
    },
    {
        "question": "👩🏻💜👁️",
        "response": "هيناتا"
    },
    {
        "question": "👦🏻🔵🍃",
        "response": "غون"
    },
    {
        "question": "👨🏻💥🧨",
        "response": "باكوغو"
    },
    {
        "question": "👦🏻🟢💪🏻",
        "response": "ميدوريا"
    },
    {
        "question": "👨🏻⚡🔵",
        "response": "كيلوا"
    },
    {
        "question": "👨🏻🎩🎲",
        "response": "هيسوكا"
    },
    {
        "question": "👦🏻🧡👊🏻",
        "response": "ايتشيغو"
    },
    {
        "question": "👨🏻👒⚔️",
        "response": "زورو"
    },
    {
        "question": "👨🏻🍖👑",
        "response": "لوفي"
    },
    {
        "question": "👨🏻‍🍳🚬🦵🏻",
        "response": "سانجي"
    },
    {
        "question": "👩🏻🍊🧭",
        "response": "نامي"
    },
    {
        "question": "💀🎸🎶",
        "response": "بروك"
    },
    {
        "question": "👩🏻🌹📚",
        "response": "روبن"
    },
    {
        "question": "🤖🔩💪🏻",
        "response": "فرانكي"
    },
    {
        "question": "🦌👨🏻‍⚕️❄️",
        "response": "تشوبر"
    },
    {
        "question": "👑🐉🔥",
        "response": "اكاينو"
    },
    {
        "question": "👩🏻🐍🔪",
        "response": "بوا هانكوك"
    },
    {
        "question": "👨🏻⚓️👑",
        "response": "وايت بيرد"
    },
    {
        "question": "👨🏻🌪️👁️",
        "response": "دراغون"
    },
    {
        "question": "👦🏻🔴👊🏻",
        "response": "ناروتو"
    },
    {
        "question": "👨🏻🔵❄️",
        "response": "هاكو"
    },
    {
        "question": "👩🏻🌸💊",
        "response": "تسونادي"
    },
    {
        "question": "👨🏻🟡⚡",
        "response": "ميناتو"
    },
    {
        "question": "👩🏻🔴💃",
        "response": "ميراي"
    },
    {
        "question": "👨🏻🟣🌙",
        "response": "ايتاتشي"
    },
    {
        "question": "👦🏻🟢🐉",
        "response": "غوكو"
    },
    {
        "question": "👨🏻🔵👑",
        "response": "فيجيتا"
    },
    {
        "question": "👨🏻🟡🍚",
        "response": "غوهان"
    },
    {
        "question": "👨🏻🟣💀",
        "response": "بيكولو"
    },
    {
        "question": "👩🏻🔵👽",
        "response": "بولما"
    },
    {
        "question": "👨🏻🟠🐱",
        "response": "كيرو"
    },
    {
        "question": "👦🏻⚫👁️",
        "response": "ساسكي"
    },
    {
        "question": "👩🏻🟡💫",
        "response": "هيناتا"
    },
    {
        "question": "👨🏻🟢🍃",
        "response": "ياماتو"
    },
    {
        "question": "👩🏻🔴🎭",
        "response": "كونان"
    },
    {
        "question": "👨🏻🟣🗡️",
        "response": "اينوسكي"
    },
    {
        "question": "👩🏻🟢🐍",
        "response": "ميتسوري"
    },
    {
        "question": "👨🏻🔵💧",
        "response": "غيو"
    },
    {
        "question": "👩🏻🟣🦋",
        "response": "شينوبو"
    },
    {
        "question": "👨🏻🟡🔥",
        "response": "رينغوكو"
    },
    {
        "question": "👩🏻🟠💨",
        "response": "سانيمي"
    },
    {
        "question": "👨🏻⚪☁️",
        "response": "توكيتو"
    },
    {
        "question": "👨🏻🟤🪨",
        "response": "جيومي"
    },
    {
        "question": "👨🏻🎇🎆",
        "response": "تينغن"
    },
    {
        "question": "👩🏻👁️🎭",
        "response": "الوكا"
    },
    {
        "question": "👨🏻🥶❄️",
        "response": "غوجو"
    },
    {
        "question": "👩🏻💰🧭",
        "response": "نامي"
    },
    {
        "question": "👑💀🏴‍☠️",
        "response": "روجر"
    },
    {
        "question": "👨🏻🛹⚡",
        "response": "كيلوا"
    },
    {
        "question": "👨🏻‍🏫🦑🌙",
        "response": "كورو"
    },
    {
        "question": "👨🏻🍻🐸",
        "response": "جيرايا"
    },
    {
        "question": "👨🏻🎤🦑",
        "response": "كيلر بي"
    },
    {
        "question": "👦🏻💊🕵️",
        "response": "كونان"
    },
    {
        "question": "👨🏻👊🏻🦲",
        "response": "سايتما"
    },
    {
        "question": "👦🏻📓🍎",
        "response": "لايت"
    },
    {
        "question": "👨🏻❄️🫎",
        "response": "تشوبر"
    },
    {
        "question": "👱🏻‍♂️❄️🔥",
        "response": "تودوروكي"
    }
];

// ⭐⭐ دوال إدارة البيانات المضمنة ⭐⭐
async function getUserDataSimple(userId) {
    const dataPath = path.join(__dirname, '../data/userData.json');
    
    try {
        if (!fs.existsSync(dataPath)) {
            return { exp: 0, level: 1, gamesPlayed: 0, gamesWon: 0 };
        }
        
        const rawData = fs.readFileSync(dataPath, 'utf8');
        const cleanedData = rawData.replace(/\/\/.*$/gm, '').trim();
        
        if (!cleanedData) {
            return { exp: 0, level: 1, gamesPlayed: 0, gamesWon: 0 };
        }
        
        const data = JSON.parse(cleanedData);
        return data[userId] || { exp: 0, level: 1, gamesPlayed: 0, gamesWon: 0 };
    } catch (error) {
        console.error('❌ خطأ في قراءة بيانات المستخدم:', error);
        return { exp: 0, level: 1, gamesPlayed: 0, gamesWon: 0 };
    }
}

async function updateUserDataSimple(userId, newData) {
    const dataPath = path.join(__dirname, '../data/userData.json');
    const dataDir = path.dirname(dataPath);
    
    try {
        let allData = {};
        
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }
        
        if (fs.existsSync(dataPath)) {
            const rawData = fs.readFileSync(dataPath, 'utf8');
            const cleanedData = rawData.replace(/\/\/.*$/gm, '').trim();
            
            if (cleanedData) {
                allData = JSON.parse(cleanedData);
            }
        }
        
        allData[userId] = {
            ...(allData[userId] || { exp: 0, level: 1, gamesPlayed: 0, gamesWon: 0 }),
            ...newData,
            lastUpdated: new Date().toISOString().split('T')[0]
        };
        
        fs.writeFileSync(dataPath, JSON.stringify(allData, null, 2));
        return true;
    } catch (error) {
        console.error('❌ خطأ في حفظ البيانات:', error);
        return false;
    }
}

/**
 * ⭐ لعبة الإيموجي - تخمين الشخصية من الإيموجيات
 */
async function emojiGameCommand(sock, chatId, message) {
    try {
        // التحقق من وجود لعبة نشطة
        if (global.ايموجيGame && global.ايموجيGame[chatId]) {
            await sock.sendMessage(chatId, { 
                text: '━𑇍⸢🍁⸥𑇍━ *عذراً!* ━𑇍⸢🍁⸥𑇍━\n\n❌ هناك لعبة إيموجي نشطة بالفعل!\n💡 اكتب *استسلم* للخروج من اللعبة الحالية' 
            }, { quoted: message });
            return;
        }

        // اختيار سؤال عشوائي مباشرة من المصفوفة
        let json = emojiQuestions[Math.floor(Math.random() * emojiQuestions.length)];
        
        let caption = `━𑇍⸢🍁⸥𑇍━ *لعبة الإيموجي* ━𑇍⸢🍁⸥𑇍━

🎭 *الإيموجيات:*
${json.question}

💡 *المطلوب:* ما اسم الشخصية التي تمثلها هذه الإيموجيات؟

⏰ *الوقت:* ${(timeout / 1000).toFixed(2)} ثانية
💰 *الجائزة:* ${poin} نقطة

🎮 *⚝بـ|ـوت↯العَبـ|ـاسـي⚝*`;

        // إرسال السؤال
        await sock.sendMessage(chatId, { 
            text: caption 
        }, { quoted: message });

        // حفظ بيانات اللعبة
        global.ايموجيGame = global.ايموجيGame || {};
        global.ايموجيGame[chatId] = {
            question: json.question,
            answer: json.response,
            poin: poin,
            timestamp: Date.now(),
            timeout: setTimeout(async () => {
                if (global.ايموجيGame && global.ايموجيGame[chatId]) {
                    await sock.sendMessage(chatId, { 
                        text: `━𑇍⸢🍁⸥𑇍━ *انتهى الوقت!* ━𑇍⸢🍁⸥𑇍━\n\n🎭 *الإيموجيات:* ${json.question}\n✅ *الإجابة الصحيحة:* ${json.response}\n\n💡 *.ايموجي* للعب مجدداً` 
                    });
                    delete global.ايموجيGame[chatId];
                }
            }, timeout)
        };

    } catch (error) {
        console.error('❌ خطأ في لعبة الإيموجي:', error);
        await sock.sendMessage(chatId, { 
            text: '━𑇍⸢🍁⸥𑇍━ *خطأ!* ━𑇍⸢🍁⸥𑇍━\n\n❌ حدث خطأ في بدء اللعبة' 
        }, { quoted: message });
    }
}

/**
 * ⭐ معالجة إجابات لعبة الإيموجي (المعدلة)
 */
async function handleEmojiAnswer(sock, chatId, senderId, userMessage, message) {
    try {
        if (!global.ايموجيGame || !global.ايموجيGame[chatId]) return false;

        const gameData = global.ايموجيGame[chatId];
        
        // تنظيف الإجابة من المسافات الزائدة
        const userAnswer = userMessage.replace(/\s+/g, ' ').trim();
        const correctAnswer = gameData.answer.replace(/\s+/g, ' ').trim();

        // 1. التحقق من أمر الاستسلام
        if (userAnswer.toLowerCase() === 'استسلم') {
            await sock.sendMessage(chatId, { 
                text: `━𑇍⸢🍁⸥𑇍━ *استسلمت!* ━𑇍⸢🍁⸥𑇍━\n\n🎭 *الإيموجيات:* ${gameData.question}\n✅ *الإجابة الصحيحة:* ${gameData.answer}\n\n💡 *.ايموجي* للعب مجدداً`
            }, { quoted: message });
            clearTimeout(gameData.timeout);
            delete global.ايموجيGame[chatId];
            return true;
        }

        // 2. مقارنة الإجابات (بدون حساسية للحالة)
        if (userAnswer.toLowerCase() === correctAnswer.toLowerCase()) {
            // الفوز في اللعبة - استخدام الدوال المضمنة
            const userData = await getUserDataSimple(senderId);
            
            // تحديث إحصائيات المستخدم
            const updatedData = {
                exp: (userData.exp || 0) + gameData.poin,
                gamesPlayed: (userData.gamesPlayed || 0) + 1,
                gamesWon: (userData.gamesWon || 0) + 1,
                // تحديث المستوى بناءً على النقط المكتسبة (افتراض 1000 نقطة لكل مستوى جديد)
                level: Math.floor(((userData.exp || 0) + gameData.poin) / 1000) + 1
            };
            
            await updateUserDataSimple(senderId, updatedData);

            await sock.sendMessage(chatId, { 
                text: `━𑇍⸢🍁⸥𑇍━ *إجابة صحيحة!* ━𑇍⸢🍁⸥𑇍━\n\n🎭 *الإيموجيات:* ${gameData.question}\n✅ *إجابتك:* ${userAnswer}\n💰 *ربحت:* ${gameData.poin} نقطة\n💵 *رصيدك الجديد:* ${updatedData.exp} نقطة\n🏆 *مستواك:* ${updatedData.level}\n\n🎮 *.ايموجي* للعب مجدداً`
            }, { quoted: message });

            clearTimeout(gameData.timeout);
            delete global.ايموجيGame[chatId];
            return true;
        }

        // 3. الإجابة خاطئة (التعديل هنا)
        // إذا لم يكن استسلاماً ولم تكن إجابة صحيحة، فـهي إجابة خاطئة.
        try {
            await sock.sendMessage(chatId, {
                react: {
                    text: '❌', // إيموجي خطأ
                    key: message.key // على رسالة المستخدم الأصلية
                }
            });
        } catch (reactionError) {
            console.error('❌ فشل في إضافة رد فعل (Reaction):', reactionError);
        }
        
        // نُرجع True للإشارة إلى أننا عالجنا الرسالة (كانت محاولة إجابة)
        // ولكن الإجابة كانت خاطئة (مع الرد بالـ Reaction)
        return true; 
        
    } catch (error) {
        console.error('❌ خطأ في معالجة إجابة الإيموجي:', error);
        return false;
    }
}

module.exports = {
    emojiGameCommand,
    handleEmojiAnswer
};