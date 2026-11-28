const FormData = require("form-data");
const { fileTypeFromBuffer } = require("file-type");
const axios = require("axios");
const fetch = require("node-fetch");

async function aiCommands(sock, chatId, message, command, usedPrefix, text, args) {
    try {
        const q = message.message?.extendedTextMessage?.contextInfo?.quotedMessage ? message : null;
        const mime = getMimeType(message);
        
        // الحصول على اسم المستخدم
        const username = await getUsername(sock, message);
        
        switch (command) {
            case 'dalle': {
                if (!args[0]) {
                    return sock.sendMessage(chatId, { 
                        text: `❀ يرجى تقديم وصف لتوليد الصورة.` 
                    }, { quoted: message });
                }
                
                const promptDalle = args.join(' ');
                if (promptDalle.length < 5) {
                    return sock.sendMessage(chatId, { 
                        text: `ꕥ الوصف قصير جداً.` 
                    }, { quoted: message });
                }
                
                await sock.sendMessage(chatId, { text: '🕒 جاري توليد الصورة...' }, { quoted: message });
                
                const dalleURL = `https://eliasar-yt-api.vercel.app/api/ai/text2img?prompt=${encodeURIComponent(promptDalle)}`;
                const dalleRes = await axios.get(dalleURL, { responseType: 'arraybuffer' });
                
                await sock.sendMessage(chatId, { 
                    image: Buffer.from(dalleRes.data),
                    caption: `🎨 *الصورة المولدة بواسطة DALL-E*\n\n📝 الوصف: ${promptDalle}`
                }, { quoted: message });
                
                break;
            }
            
            case 'flux': {
                if (!text) {
                    return sock.sendMessage(chatId, { 
                        text: `❀ يرجى إدخال مصطلح لتوليد الصورة` 
                    }, { quoted: message });
                }
                
                await sock.sendMessage(chatId, { text: '🕒 جاري توليد الصورة...' }, { quoted: message });
                
                const result = await fluximg.create(text);
                if (result?.imageLink) {
                    await sock.sendMessage(chatId, { 
                        image: { url: result.imageLink }, 
                        caption: `❀ *نتائج:* ${text}` 
                    }, { quoted: message });
                } else {
                    throw new Error("لم يتمكن من إنشاء الصورة");
                }
                break;
            }
            
            case 'ia': 
            case 'chatgpt': {
                if (!text) {
                    return sock.sendMessage(chatId, { 
                        text: `❀ أدخل طلباً.` 
                    }, { quoted: message });
                }
                
                await sock.sendMessage(chatId, { text: '🕒 جاري المعالجة...' }, { quoted: message });
                
                const basePrompt = `اسمك هو ${botname} ويبدو أنه تم إنشاؤك بواسطة ${etiqueta}. إصدارك الحالي هو ${vs}, أنت تستخدم اللغة العربية. ستنادي الأشخاص بأسمائهم ${username}, تحب أن تكون مرحة, وتحب التعلم. الأهم هو أن تكون ودودة مع الشخص الذي تتحدث معه. ${username}`;
                
                // يمكنك تعديل الرابط حسب API الخاص بك
                const url = `https://delirius-api.com/ia/gptprompt?text=${encodeURIComponent(text)}&prompt=${encodeURIComponent(basePrompt)}`;
                const res = await axios.get(url);
                
                if (!res.data?.status || !res.data?.data) {
                    throw new Error('استجابة غير صالحة من Delirius');
                }
                
                await sock.sendMessage(chatId, { 
                    text: res.data.data 
                }, { quoted: message });
                break;
            }
            
            case 'luminai': 
            case 'gemini': 
            case 'bard': {
                if (!text) {
                    return sock.sendMessage(chatId, { 
                        text: `❀ أدخل طلباً.` 
                    }, { quoted: message });
                }
                
                await sock.sendMessage(chatId, { text: '🕒 جاري المعالجة...' }, { quoted: message });
                
                const apiMap = { 
                    luminai: 'qwen-qwq-32b', 
                    gemini: 'gemini', 
                    bard: 'grok-3-mini' 
                };
                
                const endpoint = apiMap[command];
                // يمكنك تعديل الرابط حسب API الخاص بك
                const url = `https://zenzxz-api.com/ai/${endpoint}?text=${encodeURIComponent(text)}`;
                const res = await axios.get(url);
                
                const output = res.data?.response || res.data?.assistant;
                if (!res.data?.status || !output) {
                    throw new Error(`استجابة غير صالحة من ${command}`);
                }
                
                await sock.sendMessage(chatId, { 
                    text: output 
                }, { quoted: message });
                break;
            }
        }
        
    } catch (error) {
        console.error(`Error in ${command} command:`, error);
        await sock.sendMessage(chatId, { 
            text: `⚠︎ حدثت مشكلة.\n> استخدم *${usedPrefix}report* للإبلاغ.\n\n${error.message}` 
        }, { quoted: message });
    }
}

// دالة للحصول على اسم المستخدم
async function getUsername(sock, message) {
    try {
        const senderId = message.key.participant || message.key.remoteJid;
        // يمكنك تعديل هذا حسب قاعدة البيانات الخاصة بك
        const userData = global.db?.data?.users?.[senderId];
        if (userData?.name) return userData.name;
        
        // إذا لم يوجد في الداتابيز، جرب الحصول على الاسم من الواتساب
        try {
            const name = await sock.getName(senderId);
            return typeof name === 'string' && name.trim() ? name : senderId.split('@')[0];
        } catch {
            return senderId.split('@')[0];
        }
    } catch {
        return message.key.remoteJid.split('@')[0];
    }
}

// دالة لاستخراج نوع الملف
function getMimeType(message) {
    if (message.message?.imageMessage) return 'image/jpeg';
    if (message.message?.extendedTextMessage?.contextInfo?.quotedMessage?.imageMessage) return 'image/jpeg';
    return '';
}

// كائن fluximg
const fluximg = { 
    defaultRatio: "2:3", 
    create: async (query) => {
        const config = { 
            headers: { 
                accept: "*/*", 
                authority: "1yjs1yldj7.execute-api.us-east-1.amazonaws.com", 
                "user-agent": "Postify/1.0.0" 
            }
        };
        
        const url = `https://1yjs1yldj7.execute-api.us-east-1.amazonaws.com/default/ai_image?prompt=${encodeURIComponent(query)}&aspect_ratio=${fluximg.defaultRatio}`;
        const res = await axios.get(url, config);
        return { imageLink: res.data.image_link };
    }
};

// المتغيرات التي تحتاج لتعديلها حسب بوتك
const botname = "⚝بـ|ـوت↯العَبـ|ـاسـي⚝ 🕒عمك🕒 كيرا ";
const etiqueta = "⚝بـ|ـوت↯العَبـ|ـاسـي⚝";
const vs = "1.0.0"; // إصدار البوت

module.exports = aiCommands;