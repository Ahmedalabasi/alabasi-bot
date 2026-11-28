const fs = require('fs');
const path = require('path');

let timeout = 60000;
let poin = 500;

// قناة البوت
const channelJid = global.channelLink || 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';
const channelName = '⚝بـ|ـوت↯العَبـ|ـاسـي⚝';
const channelLink = 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';

// ⭐⭐⭐ الأسئلة مدمجة مباشرة في الكود ⭐⭐⭐
const tekateki = [
    {
        "question": "ناروتو",
        "response": "ن ا ر و ت و"
    },
    {
        "question": "ساسكي",
        "response": "س ا س ك ي"
    },
    {
        "question": "لوفي",
        "response": "ل و ف ي"
    },
    {
        "question": "زورو",
        "response": "ز و ر و"
    },
    {
        "question": "سانجي",
        "response": "س ا ن ج ي"
    },
    {
        "question": "غوكو",
        "response": "غ و ك و"
    },
    {
        "question": "فيجيتا",
        "response": "ف ي ج ي ت ا"
    },
    {
        "question": "ايرين",
        "response": "ا ي ر ي ن"
    },
    {
        "question": "ليفاي",
        "response": "ل ي ف ا ي"
    },
    {
        "question": "ميكاسا",
        "response": "م ي ك ا س ا"
    },
    {
        "question": "ايتاتشي",
        "response": "ا ي ت ا ت ش ي"
    },
    {
        "question": "مادارا",
        "response": "م ا د ا ر ا"
    },
    {
        "question": "كاكاشي",
        "response": "ك ا ك ا ش ي"
    },
    {
        "question": "هيناتا",
        "response": "ه ي ن ا ت ا"
    },
    {
        "question": "ساكرا",
        "response": "س ا ك ر ا"
    },
    {
        "question": "غارا",
        "response": "غ ا ر ا"
    },
    {
        "question": "أيس",
        "response": "ا ي س"
    },
    {
        "question": "كيلوا",
        "response": "ك ي ل و ا"
    },
    {
        "question": "غون",
        "response": "غ و ن"
    },
    {
        "question": "هيسوكا",
        "response": "ه ي س و ك ا"
    },
    {
        "question": "يوسوكي",
        "response": "ي و س و ك ي"
    },
    {
        "question": "كانيكي",
        "response": "ك ا ن ي ك ي"
    },
    {
        "question": "توكا",
        "response": "ت و ك ا"
    },
    {
        "question": "اينوي",
        "response": "ا ي ن و ي"
    },
    {
        "question": "ايتشيغو",
        "response": "ا ي ت ش ي غ و"
    },
    {
        "question": "اوراهارا",
        "response": "ا و ر ا ه ا ر ا"
    },
    {
        "question": "رينجي",
        "response": "ر ي ن ج ي"
    },
    {
        "question": "بيوكويا",
        "response": "ب ي و ك و ي ا"
    },
    {
        "question": "سيتاما",
        "response": "س ي ت ا م ا"
    },
    {
        "question": "جيناي",
        "response": "ج ي ن ا ي"
    },
    {
        "question": "تانجيرو",
        "response": "ت ا ن ج ي ر و"
    },
    {
        "question": "نيزوكو",
        "response": "ن ي ز و ك و"
    },
    {
        "question": "زينتسو",
        "response": "ز ي ن ت س و"
    },
    {
        "question": "اينوسوكي",
        "response": "ا ي ن و س و ك ي"
    },
    {
        "question": "كاما",
        "response": "ك ا م ا"
    },
    {
        "question": "ايزين",
        "response": "ا ي ز ي ن"
    },
    {
        "question": "ميدوريا",
        "response": "م ي د و ر ي ا"
    },
    {
        "question": "باكوغو",
        "response": "ب ا ك و غ و"
    },
    {
        "question": "تودوروكي",
        "response": "ت و د و ر و ك ي"
    },
    {
        "question": "اوراراكا",
        "response": "ا و ر ا ر ا ك ا"
    },
    {
        "question": "لوفت",
        "response": "ل و ف ت"
    },
    {
        "question": "سابو",
        "response": "س ا ب و"
    },
    {
        "question": "ايس",
        "response": "ا ي س"
    },
    {
        "question": "كوبي",
        "response": "ك و ب ي"
    },
    {
        "question": "شانكس",
        "response": "ش ا ن ك س"
    },
    {
        "question": "بوروتو",
        "response": "ب و ر و ت و"
    },
    {
        "question": "سارادا",
        "response": "س ا ر ا د ا"
    },
    {
        "question": "ميتسكي",
        "response": "م ي ت س ك ي"
    },
    {
        "question": "اواي",
        "response": "ا و ا ي"
    },
    {
        "question": "يوتا",
        "response": "ي و ت ا"
    },
    {
        "question": "ريوك",
        "response": "ر ي و ك"
    },
    {
        "question": "ميسا",
        "response": "م ي س ا"
    },
    {
        "question": "لايت",
        "response": "ل ا ي ت"
    },
    {
        "question": "ل",
        "response": "ل"
    },
    {
        "question": "نير",
        "response": "ن ي ر"
    },
    {
        "question": "زين",
        "response": "ز ي ن"
    },
    {
        "question": "غراي",
        "response": "غ ر ا ي"
    },
    {
        "question": "لوسي",
        "response": "ل و س ي"
    },
    {
        "question": "ناتسو",
        "response": "ن ا ت س و"
    },
    {
        "question": "ايرزا",
        "response": "ا ي ر ز ا"
    },
    {
        "question": "ويندي",
        "response": "و ي ن د ي"
    },
    {
        "question": "جيل",
        "response": "ج ي ل"
    },
    {
        "question": "ليفي",
        "response": "ل ي ف ي"
    },
    {
        "question": "ارمين",
        "response": "ا ر م ي ن"
    },
    {
        "question": "هانجي",
        "response": "ه ا ن ج ي"
    },
    {
        "question": "انمي",
        "response": "ا ن م ي"
    },
    {
        "question": "يوري",
        "response": "ي و ر ي"
    },
    {
        "question": "فيكتور",
        "response": "ف ي ك ت و ر"
    },
    {
        "question": "يوريو",
        "response": "ي و ر ي و"
    },
    {
        "question": "اش",
        "response": "ا ش"
    },
    {
        "question": "ايين",
        "response": "ا ي ي ن"
    },
    {
        "question": "كانادي",
        "response": "ك ا ن ا د ي"
    },
    {
        "question": "تسوكاسا",
        "response": "ت س و ك ا س ا"
    },
    {
        "question": "ناوفي",
        "response": "ن ا و ف ي"
    },
    {
        "question": "زيرو",
        "response": "ز ي ر و"
    },
    {
        "question": "سينا",
        "response": "س ي ن ا"
    },
    {
        "question": "يوكي",
        "response": "ي و ك ي"
    },
    {
        "question": "كورو",
        "response": "ك و ر و"
    },
    {
        "question": "شوتا",
        "response": "ش و ت ا"
    },
    {
        "question": "رين",
        "response": "ر ي ن"
    },
    {
        "question": "ماكوتو",
        "response": "م ا ك و ت و"
    },
    {
        "question": "هاروكا",
        "response": "ه ا ر و ك ا"
    },
    {
        "question": "ناغيسا",
        "response": "ن ا غ ي س ا"
    },
    {
        "question": "هومورا",
        "response": "ه و م و ر ا"
    },
    {
        "question": "مادوكا",
        "response": "م ا د و ك ا"
    },
    {
        "question": "سايا",
        "response": "س ا ي ا"
    },
    {
        "question": "ميراي",
        "response": "م ي ر ا ي"
    },
    {
        "question": "كاغومي",
        "response": "ك ا غ و م ي"
    },
    {
        "question": "اينوري",
        "response": "ا ي ن و ر ي"
    },
    {
        "question": "يوكينو",
        "response": "ي و ك ي ن و"
    },
    {
        "question": "توكيساكي",
        "response": "ت و ك ي س ا ك ي"
    },
    {
        "question": "كوريمي",
        "response": "ك و ر ي م ي"
    },
    {
        "question": "شيدو",
        "response": "ش ي د و"
    },
    {
        "question": "تومو",
        "response": "ت و م و"
    },
    {
        "question": "كوتومي",
        "response": "ك و ت و م ي"
    },
    {
        "question": "ريوكو",
        "response": "ر ي و ك و"
    },
    {
        "question": "ايانو",
        "response": "ا ي ا ن و"
    },
    {
        "question": "يوكيتر",
        "response": "ي و ك ي ت ر"
    },
    {
        "question": "ميزوكي",
        "response": "م ي ز و ك ي"
    },
    {
        "question": "شينجي",
        "response": "ش ي ن ج ي"
    },
    {
        "question": "اسوكا",
        "response": "ا س و ك ا"
    },
    {
        "question": "راي",
        "response": "ر ا ي"
    },
    {
        "question": "ميساتو",
        "response": "م ي س ا ت و"
    },
    {
        "question": "كاورو",
        "response": "ك ا و ر و"
    },
    {
        "question": "كيرا",
        "response": "ك ي ر ا"
    },
    {
        "question": "⚝بـ|ـوت↯العَبـ|ـاسـي⚝",
        "response": "ت ن غ ن"
    }
];

// ⭐⭐ دوال إدارة البيانات المضمنة ⭐⭐
async function getUserDataSimple(userId) {
    const dataPath = path.join(__dirname, '../data/userData.json');
    
    try {
        if (!fs.existsSync(dataPath)) {
            console.log(`📁 إنشاء ملف بيانات جديد: ${dataPath}`);
            const defaultData = {};
            fs.writeFileSync(dataPath, JSON.stringify(defaultData, null, 2));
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
            console.log(`📁 إنشاء مجلد البيانات: ${dataDir}`);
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
        console.log(`✅ تم تحديث بيانات المستخدم: ${userId}`);
        return true;
    } catch (error) {
        console.error('❌ خطأ في حفظ البيانات:', error);
        return false;
    }
}

/**
 * ⭐ لعبة التفكيك - تفكيك أسماء الشخصيات
 */
async function emojiGameCommand(sock, chatId, message) {
    try {
        // التحقق من وجود لعبة نشطة
        if (global.emojiGame && global.emojiGame[chatId]) {
            await sock.sendMessage(chatId, { 
                text: '❌ هناك لعبة نشطة بالفعل!\n💡 اكتب *استسلم* للخروج' 
            }, { quoted: message });
            return;
        }

        // اختيار سؤال عشوائي
        let json = tekateki[Math.floor(Math.random() * tekateki.length)];
        
        // تفكيك الكلمة إلى حروف (مع مسافات)
        const letters = json.response.split(' ').join(' ');
        
        let caption = `🎌 *لعبة التفكيك* 🎌

📌 *الكلمة المطلوب تفكيكها:*
╔═══════════════════════╗
║   *${json.question}*   ║
╚═══════════════════════╝

💡 *المطلوب:* اكتب اسم "${json.question}" بشكل مفكك (حرف حرف)
📌 *مثال:* ن ا ر و ت و

⏰ *الوقت:* ${(timeout / 1000)} ثانية
💰 *الجائزة:* ${poin} نقطة

🎮 *⚝بـ|ـوت↯العَبـ|ـاسـي⚝*
📢 *قناة البوت:* ${channelJid}`;

        // إرسال السؤال
        await sock.sendMessage(chatId, { 
            text: caption,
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

        // حفظ بيانات اللعبة
        global.emojiGame = global.emojiGame || {};
        global.emojiGame[chatId] = {
            question: json.question,
            answer: json.response,
            poin: poin,
            timestamp: Date.now()
        };

        console.log(`🎮 بدأت لعبة تفكيك في ${chatId} - السؤال: ${json.question}`);

        // ضبط مؤقت انتهاء اللعبة
        setTimeout(async () => {
            if (global.emojiGame && global.emojiGame[chatId]) {
                await sock.sendMessage(chatId, { 
                    text: `⏰ *انتهى الوقت!*\n\n🎌 الكلمة: *${json.question}*\n✅ الإجابة الصحيحة: *${json.response}*\n\n💡 *.تفكيك* للعب مجدداً\n\n📢 *قناة البوت:* ${channelJid}`,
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
                delete global.emojiGame[chatId];
            }
        }, timeout);

    } catch (error) {
        console.error('❌ خطأ في لعبة التفكيك:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ في بدء اللعبة' 
        }, { quoted: message });
    }
}

/**
 * ⭐ معالجة إجابات لعبة التفكيك
 */
async function handleEmojiAnswer(sock, chatId, senderId, userMessage, message) {
    try {
        if (!global.emojiGame || !global.emojiGame[chatId]) return false;

        const gameData = global.emojiGame[chatId];
        
        // تنظيف الإجابة من المسافات الزائدة
        const userAnswer = userMessage.replace(/\s+/g, ' ').trim();
        const correctAnswer = gameData.answer.replace(/\s+/g, ' ').trim();

        console.log(`🎮 مقارنة الإجابات: "${userAnswer}" vs "${correctAnswer}"`);

        // التحقق من أمر الاستسلام
        if (userMessage.toLowerCase() === 'استسلم' || userMessage.toLowerCase() === 'استسلام') {
            await sock.sendMessage(chatId, { 
                text: `🏳️ *استسلمت!*\n\n🎌 الكلمة: *${gameData.question}*\n✅ الإجابة الصحيحة: *${gameData.answer}*\n\n💡 *.تفكيك* للعب مجدداً\n\n📢 *قناة البوت:* ${channelJid}`,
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
            delete global.emojiGame[chatId];
            return true;
        }

        // مقارنة الإجابات (بدون حساسية للحالة)
        if (userAnswer.toLowerCase() === correctAnswer.toLowerCase()) {
            // الفوز في اللعبة
            const userData = await getUserDataSimple(senderId);
            
            // تحديث إحصائيات المستخدم
            const updatedData = {
                exp: (userData.exp || 0) + gameData.poin,
                gamesPlayed: (userData.gamesPlayed || 0) + 1,
                gamesWon: (userData.gamesWon || 0) + 1,
                level: Math.floor(((userData.exp || 0) + gameData.poin) / 1000) + 1
            };
            
            await updateUserDataSimple(senderId, updatedData);

            await sock.sendMessage(chatId, { 
                text: `🎉 *إجابة صحيحة!* 🎉\n\n📌 الكلمة: *${gameData.question}*\n✅ إجابتك: *${userAnswer}*\n💰 ربحت: *${gameData.poin}* نقطة\n💵 رصيدك: *${updatedData.exp}* نقطة\n🏆 مستواك: *${updatedData.level}*\n\n🎮 *.تفكيك* للعب مجدداً\n\n📢 *قناة البوت:* ${channelJid}`,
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

            delete global.emojiGame[chatId];
            return true;
        }

        // رد بالإيموجي فقط عند الخطأ
        if (userMessage.trim().length > 0) {
            await sock.sendMessage(chatId, { 
                react: { text: "❌", key: message.key } 
            });
            return true;
        }

        return false;
    } catch (error) {
        console.error('❌ خطأ في معالجة إجابة التفكيك:', error);
        return false;
    }
}

module.exports = {
    emojiGameCommand,
    handleEmojiAnswer
};