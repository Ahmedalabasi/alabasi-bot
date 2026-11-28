const fs = require('fs');
const path = require('path');
const fetch = require('node-fetch');

const USER_GROUP_DATA = path.join(__dirname, '..', 'data', 'userGroupData.json');

// الذاكرة للمحادثات
const chatMemory = {
    messages: new Map(),
    userInfo: new Map()
};

// تحميل بيانات المجموعات
function loadUserGroupData() {
    try {
        if (fs.existsSync(USER_GROUP_DATA)) {
            return JSON.parse(fs.readFileSync(USER_GROUP_DATA, 'utf8'));
        }
        return { groups: [], chatbot: {} };
    } catch (error) {
        console.error('❌ خطأ في تحميل بيانات المجموعات:', error.message);
        return { groups: [], chatbot: {} };
    }
}

// حفظ بيانات المجموعات
function saveUserGroupData(data) {
    try {
        const dir = path.dirname(USER_GROUP_DATA);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(USER_GROUP_DATA, JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('❌ خطأ في حفظ بيانات المجموعات:', error.message);
    }
}

// تأخير عشوائي
function getRandomDelay() {
    return Math.floor(Math.random() * 3000) + 2000;
}

// مؤشر الكتابة
async function showTyping(sock, chatId) {
    try {
        await sock.presenceSubscribe(chatId);
        await sock.sendPresenceUpdate('composing', chatId);
        await new Promise(resolve => setTimeout(resolve, getRandomDelay()));
    } catch (error) {
        console.error('خطأ في مؤشر الكتابة:', error);
    }
}

// استخراج معلومات المستخدم
function extractUserInfo(message) {
    const info = {};
    
    if (message.includes('اسمي')) {
        info.name = message.split('اسمي')[1].trim().split(' ')[0];
    }
    
    if (message.includes('عمري')) {
        info.age = message.match(/\d+/)?.[0];
    }
    
    if (message.includes('اسكن في') || message.includes('من')) {
        info.location = message.split(/(?:اسكن في|من)/i)[1].trim().split(/[.,!?]/)[0];
    }
    
    return info;
}

// أمر تشغيل/إيقاف البوت
async function handleChatbotCommand(sock, chatId, message, match) {
    if (!match) {
        await showTyping(sock, chatId);
        return sock.sendMessage(chatId, {
            text: `🎪 *إعدادات ⚝بـ|ـوت↯العَبـ|ـاسـي⚝* 🎪\n\n*.chatbot on*\nتشغيل البوت في المجموعة\n\n*.chatbot off*\nإيقاف البوت في المجموعة`,
            quoted: message
        });
    }

    const data = loadUserGroupData();
    const botNumber = sock.user?.id?.split(':')[0] + '@s.whatsapp.net' || 'unknown';
    const senderId = message.key.participant || message.participant || message.key.remoteJid;
    const isOwner = senderId === botNumber;

    if (isOwner) {
        if (match === 'on') {
            await showTyping(sock, chatId);
            if (data.chatbot && data.chatbot[chatId]) {
                return sock.sendMessage(chatId, { 
                    text: '🎭 البوت مفعل مسبقاً في المجموعة!',
                    quoted: message
                });
            }
            if (!data.chatbot) data.chatbot = {};
            data.chatbot[chatId] = true;
            saveUserGroupData(data);
            return sock.sendMessage(chatId, { 
                text: '🎉 *تم تفعيل ⚝بـ|ـوت↯العَبـ|ـاسـي⚝ بنجاح!*\n\n🎪 من اليوم ورايح بتكون الدنيا مهرجان! 🥁',
                quoted: message
            });
        }

        if (match === 'off') {
            await showTyping(sock, chatId);
            if (!data.chatbot || !data.chatbot[chatId]) {
                return sock.sendMessage(chatId, { 
                    text: '🎪 البوت متوقف مسبقاً!',
                    quoted: message
                });
            }
            delete data.chatbot[chatId];
            saveUserGroupData(data);
            return sock.sendMessage(chatId, { 
                text: '💤 *تم إيقاف ⚝بـ|ـوت↯العَبـ|ـاسـي⚝*\n\nالديسكو وقفت والدنيا هادئة 😴',
                quoted: message
            });
        }
    }

    let isAdmin = false;
    if (chatId.endsWith('@g.us')) {
        try {
            const groupMetadata = await sock.groupMetadata(chatId);
            isAdmin = groupMetadata.participants.some(p => p.id === senderId && (p.admin === 'admin' || p.admin === 'superadmin'));
        } catch (e) {
            console.warn('⚠️ لا يمكن جلب بيانات المجموعة');
        }
    }

    if (!isAdmin && !isOwner) {
        await showTyping(sock, chatId);
        return sock.sendMessage(chatId, {
            text: '🚫 *يا حبيبي ده مش شغلك!*\n\nإلا لو كنت أدمن أو المطور بتاعي! 😎',
            quoted: message
        });
    }

    if (match === 'on') {
        await showTyping(sock, chatId);
        if (data.chatbot && data.chatbot[chatId]) {
            return sock.sendMessage(chatId, { 
                text: '🎭 البوت شغال وماسك الدنيا مهرجان! 🥁',
                quoted: message
            });
        }
        if (!data.chatbot) data.chatbot = {};
        data.chatbot[chatId] = true;
        saveUserGroupData(data);
        return sock.sendMessage(chatId, { 
            text: '🎊 *ياااااه! البوت اشتغل!*\n\n🎵 من اليوم المجموعة هتبقى مهرجان دائم! 🎉',
            quoted: message
        });
    }

    if (match === 'off') {
        await showTyping(sock, chatId);
        if (!data.chatbot || !data.chatbot[chatId]) {
            return sock.sendMessage(chatId, { 
                text: '🎪 البوت نايم من زمان! 😴',
                quoted: message
            });
        }
        delete data.chatbot[chatId];
        saveUserGroupData(data);
        return sock.sendMessage(chatId, { 
            text: '💤 *البوت نام*\n\nريحوا بعض شوية يا جماعة! 🤫',
            quoted: message
        });
    }

    await showTyping(sock, chatId);
    return sock.sendMessage(chatId, { 
        text: '🤔 *ايه النظام ده؟*\n\nاسمع .chatbot عشان تفهم التريقة! 😂',
        quoted: message
    });
}

// الرد التلقائي
async function handleChatbotResponse(sock, chatId, message, userMessage, senderId) {
    const data = loadUserGroupData();
    if (!data.chatbot || !data.chatbot[chatId]) return;

    try {
        const botId = sock.user?.id;
        if (!botId) return;
        
        const botNumber = botId.split(':')[0];
        const botJids = [
            botId,
            `${botNumber}@s.whatsapp.net`,
            `${botNumber}@whatsapp.net`
        ];

        let isBotMentioned = false;
        let isReplyToBot = false;

        if (message.message?.extendedTextMessage) {
            const mentionedJid = message.message.extendedTextMessage.contextInfo?.mentionedJid || [];
            const quotedParticipant = message.message.extendedTextMessage.contextInfo?.participant;
            
            isBotMentioned = mentionedJid.some(jid => {
                const jidNumber = jid.split('@')[0];
                return botJids.some(botJid => botJid.split('@')[0] === jidNumber);
            });
            
            if (quotedParticipant) {
                const cleanQuoted = quotedParticipant.split('@')[0];
                isReplyToBot = botJids.some(botJid => botJid.split('@')[0] === cleanQuoted);
            }
        }
        
        if (message.message?.conversation) {
            isBotMentioned = userMessage.includes(`@${botNumber}`);
        }

        if (!isBotMentioned && !isReplyToBot) return;

        let cleanedMessage = userMessage;
        if (isBotMentioned) {
            cleanedMessage = cleanedMessage.replace(new RegExp(`@${botNumber}`, 'g'), '').trim();
        }

        if (!chatMemory.messages.has(senderId)) {
            chatMemory.messages.set(senderId, []);
            chatMemory.userInfo.set(senderId, {});
        }

        const userInfo = extractUserInfo(cleanedMessage);
        if (Object.keys(userInfo).length > 0) {
            const currentInfo = chatMemory.userInfo.get(senderId) || {};
            chatMemory.userInfo.set(senderId, { ...currentInfo, ...userInfo });
        }

        const messages = chatMemory.messages.get(senderId);
        messages.push(cleanedMessage);
        if (messages.length > 10) {
            messages.shift();
        }

        await showTyping(sock, chatId);

        const response = await getAlabasiResponse(cleanedMessage);
        if (!response) {
            await sock.sendMessage(chatId, { 
                text: "🎵 ياااااه! الدنيا بتتماااايس! 🎪\nبس استنى شوية... 🤔",
                quoted: message
            });
            return;
        }

        await new Promise(resolve => setTimeout(resolve, getRandomDelay()));

        await sock.sendMessage(chatId, {
            text: response
        }, {
            quoted: message
        });

    } catch (error) {
        console.error('❌ خطأ في الرد:', error.message);
        
        try {
            await sock.sendMessage(chatId, { 
                text: "🎪 يااااه! الدنيا اتشقلبت! 😅\nجرب تاني بعد شوية! 🥁",
                quoted: message
            });
        } catch (sendError) {
            console.error('فشل في إرسال رسالة الخطأ:', sendError.message);
        }
    }
}

// توليد ردود ⚝بـ|ـوت↯العَبـ|ـاسـي⚝
async function getAlabasiResponse(userMessage) {
    try {
        // ردود ⚝بـ|ـوت↯العَبـ|ـاسـي⚝ المهرجانية
        const alabasiResponses = [
            "🎪 **شكلك لاكيت** 😎\n\n🎵 **⚝بـ|ـوت↯العَبـ|ـاسـي⚝ ملك المهرجانات موجود!** 🥁\n🎊 **مستعد أهز أي مجموعة!** 💃\n🎭 **بدون مبالغة... أنا الأسطورة!** 👑",
            
            "🎵 **عايزني أعمل إيه؟** 🤔\n\n🎶 أرد على رسائلك بطريقة ⚝بـ|ـوت↯العَبـ|ـاسـي⚝\n🎪 أهز المجموعة كلها\n🎤 أعمل مهرجان في الشات\n💥 أغير الجو في ثواني",
            
            "✨ **جرب تكلمني وتشوف السحر!**\n*مافيش حاجة تقفل في وشي!* 😂\n\n🎵 **⚝بـ|ـوت↯العَبـ|ـاسـي⚝ جاهز للانطلاق!** 🚀",
            
            "🎶 **ياااااه! الدنيا بتتماااايس!** 🥁\nتعال نعمل مهرجان! 🎉",
            
            "🎵 **⚝بـ|ـوت↯العَبـ|ـاسـي⚝ في الدي جي!** 🎶\nيا جماعة الدنيا هتتفجر! 💥",
            
            "🎊 **يا حبيبي ده مش كلام ده مهرجان!** 🎭\nتعال نرقص سوا! 💃",
            
            "🎸 **ايه الجمال ده!** 🥁\nكله يرفع ايديه فوق! 🙌",
            
            "🔥 **الدنيا هتتفجر مهرجان!** 💥\n⚝بـ|ـوت↯العَبـ|ـاسـي⚝ موجود ومافيش حد يقف في وشي! 😎",
            
            "🎪 **كله يخش في الميدان!** 🕺\nأنا ملك المهرجانات وعارف ألعب! 🎯",
            
            "💫 **شوف السحر يا معلم!** ✨\nمفيش حاجة تعجز ⚝بـ|ـوت↯العَبـ|ـاسـي⚝! 🦸‍♂️"
        ];

        // اختيار رد عشوائي
        const randomResponse = alabasiResponses[Math.floor(Math.random() * alabasiResponses.length)];
        
        return randomResponse;

    } catch (error) {
        console.error("خطأ في توليد الرد:", error);
        return "🎵 يااااه! الدنيا اتشقلبت! 😅\nجرب تاني بعد شوية! 🥁";
    }
}

module.exports = {
    handleChatbotCommand,
    handleChatbotResponse
};