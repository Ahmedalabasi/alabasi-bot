const handler = async (sock, chatId, message, senderId, userMessage) => {
    try {
        console.log('🔍 فحص الرسالة للعثور على المنشنات...');
        
        const msg = message.message;
        let mentionedJid = [];
        let targetUser = '';

        // 1. البحث عن المنشنات في جميع الأماكن المحتملة
        if (msg?.extendedTextMessage?.contextInfo?.mentionedJid && msg.extendedTextMessage.contextInfo.mentionedJid.length > 0) {
            mentionedJid = msg.extendedTextMessage.contextInfo.mentionedJid;
            console.log('✅ وجدت منشنات في contextInfo:', mentionedJid);
        } else if (msg?.extendedTextMessage?.mentionedJid && msg.extendedTextMessage.mentionedJid.length > 0) {
            mentionedJid = msg.extendedTextMessage.mentionedJid;
            console.log('✅ وجدت منشنات في extendedTextMessage:', mentionedJid);
        } else if (msg?.mentionedJid && msg.mentionedJid.length > 0) {
            mentionedJid = msg.mentionedJid;
            console.log('✅ وجدت منشنات مباشرة:', mentionedJid);
        }
        
        // 2. إذا لا يوجد منشنات، تحقق من الرد على رسالة
        if (!mentionedJid || mentionedJid.length === 0) {
            console.log('🔍 التحقق من الرد على رسالة...');
            
            // التحقق من الرد على رسالة
            const quotedMessage = msg?.extendedTextMessage?.contextInfo?.quotedMessage;
            const quotedParticipant = msg?.extendedTextMessage?.contextInfo?.participant;
            
            if (quotedMessage && quotedParticipant) {
                mentionedJid = [quotedParticipant];
                console.log('✅ وجدت رد على رسالة من:', quotedParticipant);
            } else {
                // محاولة استخراج اسم المستخدم من النص
                const text = msg?.conversation || msg?.extendedTextMessage?.text || '';
                const nameMatch = text.match(/@(\w+)/);
                if (nameMatch) {
                    // البحث عن المستخدم في المجموعة
                    try {
                        const groupMetadata = await sock.groupMetadata(chatId);
                        const participants = groupMetadata.participants || [];
                        
                        // البحث عن عضو يحمل الاسم
                        const found = participants.find(p => {
                            const pName = p.name || p.id?.split('@')[0] || '';
                            return pName.toLowerCase().includes(nameMatch[1].toLowerCase());
                        });
                        
                        if (found) {
                            mentionedJid = [found.id];
                            console.log('✅ تم العثور على المستخدم بالاسم:', found.id);
                        }
                    } catch (e) {
                        console.log('⚠️ فشل البحث عن المستخدم بالاسم');
                    }
                }
            }
        }
        
        // 3. إذا لا يوجد منشن ولا رد، استخدم المرسل نفسه
        if (!mentionedJid || mentionedJid.length === 0) {
            console.log('⚠️ لا يوجد منشن ولا رد، استخدام المرسل نفسه');
            
            // استخدم المرسل نفسه
            const selfId = message.key.participant || message.key.remoteJid;
            if (selfId) {
                mentionedJid = [selfId];
                console.log('✅ استخدام المرسل نفسه:', selfId);
            } else {
                await sock.sendMessage(chatId, { 
                    text: '❌ يرجى عمل منشن (@) للمستخدم أو الرد على رسالته!\n\nمثال: .غباء @username' 
                }, { quoted: message });
                return;
            }
        }

        // 4. أخذ أول مستخدم مذكور
        const who = mentionedJid[0];
        const username = who.split('@')[0];
        targetUser = `@${username}`;

        console.log('🎯 المستخدم المستهدف:', targetUser);

        // 5. توليد نسبة عشوائية
        const stupidityPercentage = Math.floor(Math.random() * 100);
        console.log('📈 النسبة المحسوبة:', stupidityPercentage + '%');

        let stupidity = `*🙂 نسبة الغباء 🙂*

*🎯 الهدف:* ${targetUser}
*📊 النسبة:* *${stupidityPercentage}%*

*ربنا يهديكم 💙☁️*
📢 *قناة البوت:* https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g`.trim();

        // 6. إرسال الرسالة مع المنشن
        await sock.sendMessage(chatId, { 
            text: stupidity,
            mentions: [who],
            contextInfo: {
                forwardingScore: 1,
                isForwarded: true,
                forwardedNewsletterMessageInfo: {
                                        newsletterName: '⚝بـ|ـوت↯العَبـ|ـاسـي⚝',
                    serverMessageId: -1
                }
            }
        }, { quoted: message });

        console.log('✅ تم إرسال النسبة بنجاح');

    } catch (error) {
        console.error('❌ خطأ في أمر الغباء:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ في حساب النسبة. حاول مرة أخرى!' 
        }, { quoted: message });
    }
}

module.exports = handler;