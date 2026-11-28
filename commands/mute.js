async function muteCommand(sock, chatId, senderId, message, durationInMinutes) {
    try {
        // تخطي التحقق إذا كان البوت
        if (message.key.fromMe) {
            console.log('✅ البوت يقفل مباشرة');
        } else {
            console.log('🔍 التحقق من صلاحيات المستخدم فقط');
            
            // التحقق المباشر من صلاحيات المستخدم فقط
            const metadata = await sock.groupMetadata(chatId);
            const participants = metadata.participants || [];

            let isSenderAdmin = false;

            // تنظيف المعرفات
            const cleanJid = (jid) => {
                if (!jid) return '';
                let clean = jid.split(':')[0];
                if (!clean.includes('@s.whatsapp.net')) {
                    clean += '@s.whatsapp.net';
                }
                return clean;
            };

            const senderJid = cleanJid(senderId);

            for (const participant of participants) {
                const participantJid = cleanJid(participant.id);
                
                if (participantJid === senderJid) {
                    isSenderAdmin = participant.admin === 'admin' || participant.admin === 'superadmin';
                    console.log('🔍 صلاحية المرسل:', isSenderAdmin);
                    break;
                }
            }

            if (!isSenderAdmin) {
                await sock.sendMessage(chatId, { text: '❌ فقط المشرفين يمكنهم استخدام أمر القفل!' }, { quoted: message });
                return;
            }
        }

        // قفل المجموعة
        await sock.groupSettingUpdate(chatId, 'announcement');
        
        if (durationInMinutes !== undefined && durationInMinutes > 0) {
            const durationInMilliseconds = durationInMinutes * 60 * 1000;
            await sock.sendMessage(chatId, { text: `🔒 تم قفل المجموعة لمدة ${durationInMinutes} دقيقة.` }, { quoted: message });
            
            // فتح المجموعة بعد المدة
            setTimeout(async () => {
                try {
                    await sock.groupSettingUpdate(chatId, 'not_announcement');
                    await sock.sendMessage(chatId, { text: '🔓 تم فتح المجموعة تلقائياً.' });
                } catch (unmuteError) {
                    console.error('❌ خطأ في فتح المجموعة:', unmuteError);
                }
            }, durationInMilliseconds);
        } else {
            await sock.sendMessage(chatId, { text: '🔒 تم قفل المجموعة.' }, { quoted: message });
        }
    } catch (error) {
        console.error('❌ خطأ في أمر القفل:', error);
        
        let errorMessage = '❌ حدث خطأ في قفل المجموعة!';
        
        if (error.message.includes('not authorized')) {
            errorMessage = '❌ البوت ليس مشرفاً! يرجى ترقيته أولاً.';
        }
        
        await sock.sendMessage(chatId, { text: errorMessage }, { quoted: message });
    }
}

module.exports = muteCommand;
