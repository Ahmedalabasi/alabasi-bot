const fetch = require('node-fetch');

// قناة البوت
const channelJid = global.channelLink || 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';
const channelName = '⚝بـ|ـوت↯العَبـ|ـاسـي⚝';
const channelLink = 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';

async function cardCommand(sock, chatId, message) {
    try {
        console.log('🎴 بدء cardCommand...');
        
        const msg = message.message;
        let who = null;

        // 1. البحث عن المنشنات
        let mentionedJid = [];

        if (msg?.extendedTextMessage?.contextInfo?.mentionedJid && msg.extendedTextMessage.contextInfo.mentionedJid.length > 0) {
            mentionedJid = msg.extendedTextMessage.contextInfo.mentionedJid;
        } else if (msg?.extendedTextMessage?.mentionedJid && msg.extendedTextMessage.mentionedJid.length > 0) {
            mentionedJid = msg.extendedTextMessage.mentionedJid;
        } else if (msg?.mentionedJid && msg.mentionedJid.length > 0) {
            mentionedJid = msg.mentionedJid;
        }

        // 2. إذا يوجد منشن
        if (mentionedJid && mentionedJid.length > 0) {
            who = mentionedJid[0];
            console.log('🎯 المستخدم المستهدف (منشن):', who);
        }
        
        // 3. إذا لا يوجد منشن، تحقق من الرد على رسالة
        if (!who) {
            const quotedParticipant = msg?.extendedTextMessage?.contextInfo?.participant;
            if (quotedParticipant) {
                who = quotedParticipant;
                console.log('🎯 المستخدم المستهدف (رد):', who);
            }
        }

        // 4. إذا لا يوجد منشن ولا رد، استخدم المرسل نفسه
        if (!who) {
            who = message.key.participant || message.key.remoteJid;
            console.log('🎯 المستخدم المستهدف (المرسل):', who);
        }

        // جلب صورة البروفايل
        let avatarUrl;
        try {
            avatarUrl = await sock.profilePictureUrl(who, 'image');
            console.log('✅ تم جلب صورة البروفايل');
        } catch (error) {
            console.error('❌ خطأ في جلب البروفايل:', error);
            avatarUrl = 'https://telegra.ph/file/24fa902ead26340f3df2c.png';
        }

        // جلب البطاقة من API
        console.log('🌐 جلب البطاقة من API...');
        const apiUrl = `https://some-random-api.com/canvas/misc/simpcard?avatar=${encodeURIComponent(avatarUrl)}`;
        const response = await fetch(apiUrl);
        
        if (!response.ok) {
            throw new Error(`الرد من API: ${response.status}`);
        }

        // الحصول على صورة البطاقة
        const imageBuffer = await response.buffer();
        console.log('✅ تم إنشاء البطاقة');

        // الحصول على اسم المستخدم
        let displayName = who.split('@')[0];
        try {
            const contact = await sock.getBusinessProfile(who);
            if (contact && contact.name) {
                displayName = contact.name;
            }
        } catch (e) {
            // استخدام الاسم الافتراضي
        }

        // نصوص عربية متنوعة
        const arabicCaptions = [
            `🎭 *بطاقة العضوية الرسمية*\n\n👤 *الاسم:* ${displayName}\n📱 *المعرف:* ${who.split('@')[0]}\n\nأنت عضو مميز في هذه المجموعة!\n📢 *قناة البوت:* ${channelJid}`,
            `💫 *شهادة نشاط*\n\n👤 *الاسم:* ${displayName}\n📱 *المعرف:* ${who.split('@')[0]}\n\nهذه شهادتك الخاصة في المجموعة!\n📢 *قناة البوت:* ${channelJid}`,
            `🌟 *بطاقة التميز*\n\n👤 *الاسم:* ${displayName}\n📱 *المعرف:* ${who.split('@')[0]}\n\nتميزك لا يحتاج إلى دليل!\n📢 *قناة البوت:* ${channelJid}`,
            `📇 *كارت التعريف*\n\n👤 *الاسم:* ${displayName}\n📱 *المعرف:* ${who.split('@')[0]}\n\nهذه هويتك الرقمية في المجموعة!\n📢 *قناة البوت:* ${channelJid}`,
            `🤝 *بطاقة الصداقة*\n\n👤 *الاسم:* ${displayName}\n📱 *المعرف:* ${who.split('@')[0]}\n\nأنت صديق رائع في هذه المجموعة!\n📢 *قناة البوت:* ${channelJid}`
        ];
        
        const randomCaption = arabicCaptions[Math.floor(Math.random() * arabicCaptions.length)];

        // إرسال الصورة مع النص العربي
        console.log('📤 إرسال البطاقة...');
        await sock.sendMessage(chatId, {
            image: imageBuffer,
            caption: randomCaption,
            mentions: [who],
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

        console.log('✅ تم إرسال البطاقة بنجاح');

    } catch (error) {
        console.error('❌ خطأ في cardCommand:', error);
        await sock.sendMessage(chatId, { 
            text: `❌ تعذر إنشاء البطاقة. يرجى المحاولة مرة أخرى لاحقاً!\n\n📢 *قناة البوت:* ${channelJid}`
        }, { quoted: message });
    }
}

module.exports = { cardCommand };