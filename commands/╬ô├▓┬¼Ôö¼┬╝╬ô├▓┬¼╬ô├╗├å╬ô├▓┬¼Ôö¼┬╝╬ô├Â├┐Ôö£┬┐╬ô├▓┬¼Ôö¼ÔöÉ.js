const fs = require('fs');
const path = require('path');

let timeout = 60000;
let poin = 500;

// ⭐⭐⭐ الأسئلة مدمجة مباشرة في الكود ⭐⭐⭐
const tekateki = [
    {
        "question": "م ا ل ي و ي",
        "response": "ويليام"
    },
    {
        "question": "م ي ا ن",
        "response": "نامي"
    },
    {
        "question": "ف ي ل و",
        "response": "لوفي"
    },
    {
        "question": "ي ن ي ر ا",
        "response": "ايرين"
    },
    {
        "question": "ت ا س ا",
        "response": "استا"
    },
    {
        "question": "ر و ت ا م ه",
        "response": "همتارو"
    },
    {
        "question": "ي ا ي ف و ال",
        "response": "الويفيا"
    },
    {
        "question": "ي ل و ن",
        "response": "نويل"
    },
    {
        "question": "ل ي ا ي ر",
        "response": "رايلي"
    },
    {
        "question": "ا ي ا ز د",
        "response": "دازاي"
    },
    {
        "question": "و ل ا",
        "response": "لاو"
    },
    {
        "question": "ر ا د ا م ا",
        "response": "مادارا"
    },
    {
        "question": "ش ي ي ت و ر ي",
        "response": "يوريتشي"
    },
    {
        "question": "ش ي ت ا ت ي ا",
        "response": "ايتاتشي"
    },
    {
        "question": "ب ي و ت",
        "response": "توبي"
    },
    {
        "question": "ر ا ب ا و ن",
        "response": "نوبارا"
    },
    {
        "question": "ا ي ي ف ل",
        "response": "ليفاي"
    },
    {
        "question": "م ا ر ا ش ي ا ه",
        "response": "هاشيراما"
    },
    {
        "question": "ت و ر و و ب",
        "response": "بوروتو"
    },
    {
        "question": "و ب س و ي",
        "response": "يوسوب"
    },
    {
        "question": "ي م ر",
        "response": "ريم"
    },
    {
        "question": "و ي س ي ش",
        "response": "شيسوي"
    },
    {
        "question": "ي د ك",
        "response": "كيد"
    },
    {
        "question": "س ا ك ا م ي",
        "response": "ميكاسا"
    },
    {
        "question": "ز و ن ا د",
        "response": "دانزو"
    },
    {
        "question": "ن غ ي و",
        "response": "وينغ"
    },
    {
        "question": "ا ن ي ه ن ش ي ت",
        "response": "تينشيهان"
    },
    {
        "question": "ا ن ه و ك ي ب",
        "response": "بيكوهان"
    },
    {
        "question": "ج ي ا ك ي ز ا ك",
        "response": "كازيكاجي"
    },
    {
        "question": "ي ا ا ر ي ج",
        "response": "جيرايا"
    },
    {
        "question": "ه و ن و ش ي",
        "response": "هوشينو"
    },
    {
        "question": "م ي ك و ك و",
        "response": "كوكومي"
    },
    {
        "question": "ي و غ",
        "response": "غيو"
    },
    {
        "question": "ي و ش ت",
        "response": "تشيو"
    },
    {
        "question": "ر ي و س ا س",
        "response": "ساسوري"
    },
    {
        "question": "و ك و ز ي ن",
        "response": "نيزوكو"
    },
    {
        "question": "ي ا ر و د ي م",
        "response": "ميدوريا"
    },
    {
        "question": "ج ي ي ن",
        "response": "نيجي"
    },
    {
        "question": "ز ا ي ل",
        "response": "ليزا"
    },
    {
        "question": "ي ا غ و ا ك",
        "response": "كاغويا"
    },
    {
        "question": "ن ا ي ه",
        "response": "هينا"
    },
    {
        "question": "ك ا و ا ل",
        "response": "الوكا"
    },
    {
        "question": "ت ا ن ا ي ه",
        "response": "هيناتا"
    },
    {
        "question": "س و ت ن ي ز",
        "response": "زينتسو"
    },
    {
        "question": "ك و غ و ن ي ر",
        "response": "رينغوكو"
    },
    {
        "question": "ت ا ر و ك",
        "response": "كورتا"
    },
    {
        "question": "ك ا و س ي ه",
        "response": "هيسوكا"
    },
    {
        "question": "و ن س ا",
        "response": "انوس"
    },
    {
        "question": "ا ن غ و ك ي ا ب",
        "response": "بياكوغان"
    },
    {
        "question": "ك و ش و",
        "response": "شوكو"
    },
    {
        "question": "ك و ي د",
        "response": "ديكو"
    },
    {
        "question": "م ي ا ي",
        "response": "يامي"
    },
    {
        "question": "ن س ج ا ن ا ف",
        "response": "فانجانس"
    },
    {
        "question": "و س ل ي ي و",
        "response": "يوليوس"
    },
    {
        "question": "غ و م و س و ت",
        "response": "تسوموغو"
    },
    {
        "question": "ي م ا ن ا ن",
        "response": "نانامي"
    },
    {
        "question": "ن ز ي ا",
        "response": "ايزن"
    },
    {
        "question": "ك ي ر ا ز ا",
        "response": "زاراكي"
    },
    {
        "question": "ر ا ه ا ر ا و ا",
        "response": "اوراهارا"
    },
    {
        "question": "و ي ي ن ا",
        "response": "اينوي"
    },
    {
        "question": "ا ن و ه غ",
        "response": "غوهان"
    },
    {
        "question": "ي ن ل ي ر ي ك",
        "response": "كيريلين"
    },
    {
        "question": "ر و س و ا ت ي ن ه",
        "response": "هيناتسورو"
    },
    {
        "question": "ي ل ش ت ي ر",
        "response": "ريتشيل"
    },
    // ⭐⭐⭐ إضافات جديدة ⭐⭐⭐
    {
        "question": "و ت و ر و ن",
        "response": "ناروتو"
    },
    {
        "question": "ك ي س ا س",
        "response": "ساسكي"
    },
    {
        "question": "ر و ز و",
        "response": "زورو"
    },
    {
        "question": "ج ي ن ا س",
        "response": "سانجي"
    },
    {
        "question": "و ك و غ",
        "response": "غوكو"
    },
    {
        "question": "ت ا ج ي ف ي",
        "response": "فيجيتا"
    },
    {
        "question": "ن ي ر ا ي",
        "response": "ايرين"
    },
    {
        "question": "ا ي ف ي ل",
        "response": "ليفاي"
    },
    {
        "question": "ا س ا ك ا م ي",
        "response": "ميكاسا"
    },
    {
        "question": "ش ي ت ا ت ي ا",
        "response": "ايتاتشي"
    },
    {
        "question": "ا ر ا د ا م",
        "response": "مادارا"
    },
    {
        "question": "ش ي ا ك ا ك",
        "response": "كاكاشي"
    },
    {
        "question": "ا ت ا ن ي ه",
        "response": "هيناتا"
    },
    {
        "question": "ا ر ك ا س",
        "response": "ساكورا"
    },
    {
        "question": "ا ر ا غ",
        "response": "غارا"
    },
    {
        "question": "س ي ا",
        "response": "ايس"
    },
    {
        "question": "ا و ل ي ك",
        "response": "كيلوا"
    },
    {
        "question": "ن و غ",
        "response": "غون"
    },
    {
        "question": "ا ك و س ي ه",
        "response": "هيسوكا"
    },
    {
        "question": "ي ك و س و ي",
        "response": "يوسوكي"
    },
    {
        "question": "ي ك ي ن ا ك",
        "response": "كانيكي"
    },
    {
        "question": "ا ك و ت",
        "response": "توكا"
    },
    {
        "question": "ي و ن ا ي",
        "response": "اينوي"
    },
    {
        "question": "و غ ي ش ت ي ا",
        "response": "ايتشيغو"
    },
    {
        "question": "ا ر ا ه ا ر ا و ا",
        "response": "اوراهارا"
    },
    {
        "question": "ي ج ي ن ر",
        "response": "رينجي"
    },
    {
        "question": "ا ي و ك و ب ي",
        "response": "بيوكويا"
    },
    {
        "question": "ا م ا ت ي س",
        "response": "سيتاما"
    },
    {
        "question": "ي ا ن ي ج",
        "response": "جيناي"
    },
    {
        "question": "و ر ي ج ا ن ت",
        "response": "تانجيرو"
    },
    {
        "question": "و ك و ز ي ن",
        "response": "نيزوكو"
    },
    {
        "question": "و س ت ن ي ز",
        "response": "زينتسو"
    },
    {
        "question": "ي ك و س و ن ا ي",
        "response": "اينوسوكي"
    },
    {
        "question": "ا م ا ك",
        "response": "كاما"
    },
    {
        "question": "ن ي ز ا ي",
        "response": "ايزين"
    },
    {
        "question": "ا ي ر و د ي م",
        "response": "ميدوريا"
    },
    {
        "question": "و غ و ك ا ب",
        "response": "باكوغو"
    },
    {
        "question": "ي ك و ر و د و ت",
        "response": "تودوروكي"
    },
    {
        "question": "ا ك ا ر ا ر ا و ا",
        "response": "اوراراكا"
    },
    {
        "question": "ت ف و ل",
        "response": "لوفت"
    },
    {
        "question": "و ب ا س",
        "response": "سابو"
    },
    {
        "question": "س ي ا",
        "response": "ايس"
    },
    {
        "question": "ي ب و ك",
        "response": "كوبي"
    },
    {
        "question": "س ك ا ن ش",
        "response": "شانكس"
    },
    {
        "question": "و ت و ر و ب",
        "response": "بوروتو"
    },
    {
        "question": "ا د ا ر ا س",
        "response": "سارادا"
    },
    {
        "question": "ي ك س ت ي م",
        "response": "ميتسكي"
    },
    {
        "question": "ي ا و ا",
        "response": "اواي"
    },
    {
        "question": "ا ت و ي",
        "response": "يوتا"
    },
    {
        "question": "ك و ي ر",
        "response": "ريوك"
    },
    {
        "question": "ا س ي م",
        "response": "ميسا"
    },
    {
        "question": "ت ي ا ل",
        "response": "لايت"
    },
    {
        "question": "ل",
        "response": "ل"
    },
    {
        "question": "ر ي ن",
        "response": "نير"
    },
    {
        "question": "ن ي ز",
        "response": "زين"
    },
    {
        "question": "ي ا ر غ",
        "response": "غراي"
    },
    {
        "question": "ي س و ل",
        "response": "لوسي"
    },
    {
        "question": "و س ت ا ن",
        "response": "ناتسو"
    },
    {
        "question": "ا ز ر ي ا",
        "response": "ايرزا"
    },
    {
        "question": "ي د ن ي و",
        "response": "ويندي"
    },
    {
        "question": "ل ي ج",
        "response": "جيل"
    },
    {
        "question": "ي ف ي ل",
        "response": "ليفي"
    },
    {
        "question": "ن ي م ر ا",
        "response": "ارمين"
    },
    {
        "question": "ي ج ا ن ه",
        "response": "هانجي"
    },
    {
        "question": "ي م ن ا",
        "response": "انمي"
    },
    {
        "question": "ي ر و ي",
        "response": "يوري"
    },
    {
        "question": "ر و ت ك ي ف",
        "response": "فيكتور"
    },
    {
        "question": "و ي ر و ي",
        "response": "يوريو"
    },
    {
        "question": "ش ا",
        "response": "اش"
    },
    {
        "question": "ن ي ي ا",
        "response": "ايين"
    },
    {
        "question": "ي د ا ن ا ك",
        "response": "كانادي"
    },
    {
        "question": "ا س ا ك و س و ت",
        "response": "تسوكاسا"
    },
    {
        "question": "ي ف ا و ن",
        "response": "ناوفي"
    },
    {
        "question": "و ر ي ز",
        "response": "زيرو"
    },
    {
        "question": "ا ن ي س",
        "response": "سينا"
    },
    {
        "question": "ي ك و ي",
        "response": "يوكي"
    },
    {
        "question": "و ر و ك",
        "response": "كورو"
    },
    {
        "question": "ا ت و ش",
        "response": "شوتا"
    },
    {
        "question": "ن ي ر",
        "response": "رين"
    },
    {
        "question": "و ت و ك ا م",
        "response": "ماكوتو"
    },
    {
        "question": "ا ك و ر ا ه",
        "response": "هاروكا"
    },
    {
        "question": "ا س ي غ ا ن",
        "response": "ناغيسا"
    },
    {
        "question": "ا ر و م و ه",
        "response": "هومورا"
    },
    {
        "question": "ا ك و د ا م",
        "response": "مادوكا"
    },
    {
        "question": "ا ي ا س",
        "response": "سايا"
    },
    {
        "question": "ي ا ر ي م",
        "response": "ميراي"
    },
    {
        "question": "ي م و غ ا ك",
        "response": "كاغومي"
    },
    {
        "question": "ي ر و ن ا ي",
        "response": "اينوري"
    },
    {
        "question": "و ن ي ك و ي",
        "response": "يوكينو"
    },
    {
        "question": "ي ك ا س ي ك و ت",
        "response": "توكيساكي"
    },
    {
        "question": "ي م ي ر و ك",
        "response": "كوريمي"
    },
    {
        "question": "و د ي ش",
        "response": "شيدو"
    },
    {
        "question": "و م و ت",
        "response": "تومو"
    },
    {
        "question": "ي م و ت و ك",
        "response": "كوتومي"
    },
    {
        "question": "و ك و ي ر",
        "response": "ريوكو"
    },
    {
        "question": "و ن ا ي ا",
        "response": "ايانو"
    },
    {
        "question": "ر ت ك ي و ي",
        "response": "يوكيتر"
    },
    {
        "question": "ي ك و ز ي م",
        "response": "ميزوكي"
    },
    {
        "question": "ي ج ي ن ش",
        "response": "شينجي"
    },
    {
        "question": "ا ك و س ا",
        "response": "اسوكا"
    },
    {
        "question": "ي ا ر",
        "response": "راي"
    },
    {
        "question": "و ت ا س ي م",
        "response": "ميساتو"
    },
    {
        "question": "و ر ا و ا ك",
        "response": "كاورو"
    },
    {
        "question": "ا ر ي ك",
        "response": "كيرا"
    },
    {
        "question": "ن غ ن ت",
        "response": "⚝بـ|ـوت↯العَبـ|ـاسـي⚝"
    }
];

// ⭐⭐ دوال إدارة البيانات المضمنة ⭐⭐
async function getUserDataSimple(userId) {
    const dataPath = path.join(__dirname, '../../data/userData.json');
    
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
    const dataPath = path.join(__dirname, '../../data/userData.json');
    const dataDir = path.dirname(dataPath);
    
    try {
        let allData = {};
        
        // إنشاء مجلد data إذا لم يكن موجوداً
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }
        
        // تحميل البيانات الحالية
        if (fs.existsSync(dataPath)) {
            const rawData = fs.readFileSync(dataPath, 'utf8');
            const cleanedData = rawData.replace(/\/\/.*$/gm, '').trim();
            
            if (cleanedData) {
                allData = JSON.parse(cleanedData);
            }
        }
        
        // تحديث البيانات
        allData[userId] = {
            ...(allData[userId] || { exp: 0, level: 1, gamesPlayed: 0, gamesWon: 0 }),
            ...newData,
            lastUpdated: new Date().toISOString().split('T')[0]
        };
        
        // حفظ البيانات
        fs.writeFileSync(dataPath, JSON.stringify(allData, null, 2));
        return true;
    } catch (error) {
        console.error('❌ خطأ في حفظ البيانات:', error);
        return false;
    }
}

/**
 * ⭐ لعبة الترتيب - ترتيب الأحرف لتكوين اسم الشخصية
 */
async function emojiGameCommand(sock, chatId, message) {
    try {
        // التحقق من وجود لعبة نشطة
        if (global.emojiGame && global.emojiGame[chatId]) {
            await sock.sendMessage(chatId, { 
                text: '━𑇍⸢🍁⸥𑇍━ *عذراً!* ━𑇍⸢🍁⸥𑇍━\n\n❌ هناك لعبة ترتيب نشطة بالفعل!\n💡 اكتب *استسلم* للخروج من اللعبة الحالية' 
            }, { quoted: message });
            return;
        }

        // اختيار سؤال عشوائي مباشرة من المصفوفة
        let json = tekateki[Math.floor(Math.random() * tekateki.length)];
        
        let caption = `━𑇍⸢🍁⸥𑇍━ *لعبة الترتيب* ━𑇍⸢🍁⸥𑇍━

🎌 *الأحرف المبعثرة:*
🧩 *${json.question}*

💡 *المطلوب:* رتب الأحرف أعلاه لتكوين اسم شخصية أنمي

⏰ *الوقت:* ${(timeout / 1000).toFixed(2)} ثانية
💰 *الجائزة:* ${poin} نقطة

🎮 *⚝بـ|ـوت↯العَبـ|ـاسـي⚝*`;

        // إرسال السؤال
        await sock.sendMessage(chatId, { 
            text: caption 
        }, { quoted: message });

        // حفظ بيانات اللعبة
        global.emojiGame = global.emojiGame || {};
        global.emojiGame[chatId] = {
            question: json.question,
            answer: json.response,
            poin: poin,
            timestamp: Date.now()
        };

        // ضبط مؤقت انتهاء اللعبة
        setTimeout(async () => {
            if (global.emojiGame && global.emojiGame[chatId]) {
                await sock.sendMessage(chatId, { 
                    text: `━𑇍⸢🍁⸥𑇍━ *انتهى الوقت!* ━𑇍⸢🍁⸥𑇍━\n\n🎌 *الأحرف:* ${json.question}\n✅ *الإجابة الصحيحة:* ${json.response}\n\n💡 *.ترتيب* للعب مجدداً` 
                });
                delete global.emojiGame[chatId];
            }
        }, timeout);

    } catch (error) {
        console.error('❌ خطأ في لعبة الترتيب:', error);
        await sock.sendMessage(chatId, { 
            text: '━𑇍⸢🍁⸥𑇍━ *خطأ!* ━𑇍⸢🍁⸥𑇍━\n\n❌ حدث خطأ في بدء اللعبة' 
        }, { quoted: message });
    }
}

async function handleEmojiAnswer(sock, chatId, senderId, userMessage, message) {
    try {
        if (!global.emojiGame || !global.emojiGame[chatId]) return false;

        const gameData = global.emojiGame[chatId];
        
        // تنظيف الإجابة من المسافات الزائدة
        const userAnswer = userMessage.replace(/\s+/g, ' ').trim();
        const correctAnswer = gameData.answer.replace(/\s+/g, ' ').trim();

        // معالجة أمر الاستسلام (إن وجد في ملفك)
        if (userAnswer.toLowerCase() === 'استسلم' || userAnswer.toLowerCase() === 'استسلام') {
            await sock.sendMessage(chatId, { 
                text: `━𑇍⸢🍁⸥𑇍━ *استسلمت!* ━𑇍⸢🍁⸥𑇍━\n\n🎌 *الأحرف:* ${gameData.question}\n🎯 الإجابة: *${gameData.answer}*\n\n💡 *.ترتيب* للعب مجدداً`
            }, { quoted: message });
            
            delete global.emojiGame[chatId];
            return true;
        }

        // مقارنة الإجابات (بدون حساسية للحالة)
        if (userAnswer.toLowerCase() === correctAnswer.toLowerCase()) {
            // ✅ الإجابة الصحيحة
            const userData = await getUserDataSimple(senderId);
            
            // تحديث إحصائيات المستخدم
            const updatedData = {
                exp: (userData.exp || 0) + gameData.poin,
                gamesPlayed: (userData.gamesPlayed || 0) + 1,
                gamesWon: (userData.gamesWon || 0) + 1,
                // حساب المستوى
                level: Math.floor(((userData.exp || 0) + gameData.poin) / 1000) + 1 
            };
            
            await updateUserDataSimple(senderId, updatedData);

            await sock.sendMessage(chatId, { 
                text: `━𑇍⸢🍁⸥𑇍━ *إجابة صحيحة!* ━𑇍⸢🍁⸥𑇍━\n\n🎌 *الأحرف:* ${gameData.question}\n✅ *إجابتك:* ${userAnswer}\n💰 *ربحت:* ${gameData.poin} نقطة\n💵 *رصيدك الجديد:* ${updatedData.exp} نقطة\n🏆 *مستواك:* ${updatedData.level}\n\n🎮 *.ترتيب* للعب مجدداً`
            }, { quoted: message });

            delete global.emojiGame[chatId];
            return true;
        } else {
            // ❌ الإجابة الخاطئة - رد فعل بالإيموجي (التعديل المطلوب)
            try {
                // استخدام دالة sendReaction لإرسال إيموجي ❌ على رسالة المستخدم
                await sock.sendMessage(chatId, {
                    react: {
                        text: '❌', 
                        key: message.key 
                    }
                });
            } catch (e) {
                console.error('فشل في إرسال رد الفعل ❌:', e);
            }
            
            // نعود بـ true لأننا عالجنا الرسالة وننتظر محاولة أخرى
            return true; 
        }

    } catch (error) {
        console.error('❌ خطأ في معالجة إجابة الترتيب:', error);
        return false;
    }
}

module.exports = {
    emojiGameCommand,
    handleEmojiAnswer
};