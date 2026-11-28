// commands/tagcrown.js - أمر تاج المنشن "هدا الورع"

// قناة البوت JID
const channelJid = global.channelLink || 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';
const channelName = '⚝بـ|ـوت↯العَبـ|ـاسـي⚝';
const channelLink = 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';

let handler = async (sock, chatId, message) => {
    try {
        // جلب معلومات المجموعة
        const groupMetadata = await sock.groupMetadata(chatId);
        const participants = groupMetadata.participants;
        
        // استبعاد البوت نفسه
        const botNumber = sock.user.id.split(':')[0] + '@s.whatsapp.net';
        const members = participants.filter(p => p.id !== botNumber);
        
        if (members.length === 0) {
            await sock.sendMessage(chatId, { 
                text: '❌ لا يوجد أعضاء في المجموعة'
            }, { quoted: message });
            return;
        }
        
        // اختيار عضو عشوائي
        const randomMember = members[Math.floor(Math.random() * members.length)];
        const target = randomMember.id;
        const targetName = '@' + target.split('@')[0];
        
        function pickRandom(list) {
            return list[Math.floor(Math.random() * list.length)]
        }

        const tagQuotes = [
            "🍁 هدا الورع ذكي يحب الأنمي",
            "🍁 هدا الورع عمك في الأنمي", 
            "🍁 هدا الورع يحبك مثل الأنمي", 
            "🍁 هدا الورع حمار في الألعاب", 
            "🍁 هدا الورع يحب كانيكي أكثر منك", 
            "🍁 هدا الورع اوتاكو ورع", 
            "🍁 هدا الورع خايس في القتال", 
            "🍁 هدا الورع انت عمه في الأنمي", 
            "🍁 هدا الورع محنك في الألعاب", 
            "🍁 هدا الورع يشوف اتاك عمك", 
            "🍁 هدا الورع يشوف ون بيس عمك", 
            "🍁 هدا الورع يحبك بجنون", 
            "🍁 هدا الورع غدار مثل الأنمي", 
            "🍁 هدا الورع ورع في القتال", 
            "🍁 هدا الورع فخم مثل الأنمي", 
            "🍁 هدا الورع بيترقي قبلك", 
            "🍁 هدا الورع نوب في الألعاب", 
            "🍁 هدا الورع بيكراش عليك", 
            "🍁 هدا الورع زهقان منك", 
            "🍁 هدا الورع نرد في الحظ", 
            "🍁 هدا الورع سحبه في الأنمي", 
            "🍁 هدا الورع هيهرب منكم", 
            "🍁 هدا الورع حمار في التفكير", 
            "🍁 هدا الورع يثق فيك", 
            "🍁 هدا الورع زهق منك", 
            "🍁 هدا الورع فان ناروتو", 
            "🍁 هدا الورع غبي في الرياضيات", 
            "🍁 هدا الورع خروف في القطيع", 
            "🍁 هدا الورع بيكرهك", 
            "🍁 هدا الورع يحبك سراً", 
            "🍁 هدا الورع اوتاكو حقيقي", 
            "🍁 هدا الورع ذكي في الأنمي", 
            "🍁 هدا الورع فخم في الأنمي", 
            "🍁 هدا الورع فخم مثل الأنمي", 
            "🍁 هدا الورع اذكي منك", 
            "🍁 هدا الورع اغبي منك", 
            "🍁 هدا الورع بيفداك", 
            "🍁 هدا الورع يكرهك سراً", 
            "🍁 هدا الورع يراقبك", 
            "🍁 هدا الورع يشوفك بطل", 
            "🍁 هدا الورع يشوفك ورع",
            "🍁 هدا الورع بيحب الأنمي مثلك",
            "🍁 هدا الورع عبقري في الألعاب",
            "🍁 هدا الورع أسطورة الأنمي",
            "🍁 هدا الورع محارب أنمي",
            "🍁 هدا الورع بطل أنمي حقيقي",
            "🍁 هدا الورع شينوبي مخفي",
            "🍁 هدا الورع سايان حقيقي",
            "🍁 هدا الورع قرصان مثل لوفي",
            "🍁 هدا الورع ساحر مثل ناتسو",
            "🍁 هدا الورع هوكاجي المستقبل"
        ];
        
        const randomQuote = pickRandom(tagQuotes);
        
        // إرسال الرسالة مع زر القناة (بدون externalAdReply)
        await sock.sendMessage(chatId, {
            text: `🍁┏━━━━━━━━━━━━━━━━━━┓🍁
        *👑 تـــاج الــوَرع*
🍁┗━━━━━━━━━━━━━━━━━━┛🍁

${randomQuote}

✨ *الورع:* ${targetName}

🎮 *بــوت كــيــرا تــنــغــن*
📢 *قناة البوت:* ${channelJid}`,
            mentions: [target],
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
        
    } catch (error) {
        console.error('Error in tagcrown command:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ في تشغيل اللعبة'
        }, { quoted: message });
    }
}

module.exports = handler;