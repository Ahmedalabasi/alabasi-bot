const settings = require('../settings');
const { isSudo } = require('./index');

/**
 * التحقق من أن المستخدم هو المالك أو سودو
 * @param {string} senderId - معرف المرسل
 * @param {object} sock - كائن الاتصال (اختياري)
 * @param {string} chatId - معرف المجموعة (اختياري)
 * @returns {boolean} - true إذا كان المستخدم مالك أو سودو
 */
async function isOwnerOrSudo(senderId, sock = null, chatId = null) {
    // رقم المالك من الإعدادات
    const ownerJid = settings.ownerNumber + "@s.whatsapp.net";
    const ownerNumberClean = settings.ownerNumber.split(':')[0].split('@')[0];
    
    // التحقق المباشر من JID
    if (senderId === ownerJid) {
        return true;
    }
    
    // استخراج الأرقام من معرف المرسل
    const senderIdClean = senderId.split(':')[0].split('@')[0];
    const senderLidNumeric = senderId.includes('@lid') ? senderId.split('@')[0].split(':')[0] : '';
    
    // التحقق من تطابق رقم المرسل مع رقم المالك
    if (senderIdClean === ownerNumberClean) {
        return true;
    }
    
    // في المجموعات، التحقق من LID
    if (sock && chatId && chatId.endsWith('@g.us') && senderId.includes('@lid')) {
        try {
            // الحصول على LID الخاص بالبوت
            const botLid = sock.user?.lid || '';
            const botLidNumeric = botLid.includes(':') ? botLid.split(':')[0] : (botLid.includes('@') ? botLid.split('@')[0] : botLid);
            
            // التحقق من تطابق LID
            if (senderLidNumeric && botLidNumeric && senderLidNumeric === botLidNumeric) {
                return true;
            }
            
            // التحقق من بيانات المشارك
            const metadata = await sock.groupMetadata(chatId);
            const participants = metadata.participants || [];
            
            const participant = participants.find(p => {
                const pLid = p.lid || '';
                const pLidNumeric = pLid.includes(':') ? pLid.split(':')[0] : (pLid.includes('@') ? pLid.split('@')[0] : pLid);
                const pId = p.id || '';
                const pIdClean = pId.split(':')[0].split('@')[0];
                
                return (
                    p.lid === senderId || 
                    p.id === senderId ||
                    pLidNumeric === senderLidNumeric ||
                    pIdClean === senderIdClean ||
                    pIdClean === ownerNumberClean
                );
            });
            
            if (participant) {
                const participantId = participant.id || '';
                const participantLid = participant.lid || '';
                const participantIdClean = participantId.split(':')[0].split('@')[0];
                const participantLidNumeric = participantLid.includes(':') ? participantLid.split(':')[0] : (participantLid.includes('@') ? participantLid.split('@')[0] : participantLid);
                
                if (participantId === ownerJid || 
                    participantIdClean === ownerNumberClean ||
                    participantLidNumeric === botLidNumeric) {
                    return true;
                }
            }
        } catch (e) {
            console.error('❌ [isOwner] Error checking participant data:', e);
        }
    }
    
    // التحقق من احتواء المعرف على رقم المالك
    if (senderId.includes(ownerNumberClean)) {
        return true;
    }
    
    // التحقق من صلاحيات السودو
    try {
        return await isSudo(senderId);
    } catch (e) {
        console.error('❌ [isOwner] Error checking sudo:', e);
        return false;
    }
}

module.exports = isOwnerOrSudo;