const fs = require('fs');
const isAdminHelper = require('../lib/isAdmin');

const PMBLOCKER_PATH = './data/pmblocker.json';

function readState() {
    try {
        if (!fs.existsSync(PMBLOCKER_PATH)) return { enabled: false, message: '⚠️ الرسائل الخاصة مقفولة!\nلا يمكنك مراسلة البوت خاص. راسل المالك في المجموعات فقط.' };
        const raw = fs.readFileSync(PMBLOCKER_PATH, 'utf8');
        const data = JSON.parse(raw || '{}');
        return {
            enabled: !!data.enabled,
            message: typeof data.message === 'string' && data.message.trim() ? data.message : '⚠️ الرسائل الخاصة مقفولة!\nلا يمكنك مراسلة البوت خاص. راسل المالك في المجموعات فقط.'
        };
    } catch {
        return { enabled: false, message: '⚠️ الرسائل الخاصة مقفولة!\nلا يمكنك مراسلة البوت خاص. راسل المالك في المجموعات فقط.' };
    }
}

function writeState(enabled, message) {
    try {
        if (!fs.existsSync('./data')) fs.mkdirSync('./data', { recursive: true });
        const current = readState();
        const payload = {
            enabled: !!enabled,
            message: typeof message === 'string' && message.trim() ? message : current.message
        };
        fs.writeFileSync(PMBLOCKER_PATH, JSON.stringify(payload, null, 2));
    } catch {}
}

async function pmblockerCommand(sock, chatId, senderId, userMessage, message) {
    try {
        // التحقق من أن الأمر في مجموعة
        if (!chatId.endsWith('@g.us')) {
            await sock.sendMessage(chatId, { 
                text: '❌ هذا الأمر للمجموعات فقط!'
            });
            return;
        }

        // التحقق من صلاحيات المستخدم (مشرف فقط)
        const { isSenderAdmin } = await isAdminHelper(sock, chatId, senderId);
        
        if (!isSenderAdmin) {
            return sock.sendMessage(chatId, { 
                text: '❌ فقط المشرفين يمكنهم استخدام هذا الأمر!'
            }, { quoted: message });
        }

        const args = userMessage.split(' ').slice(1).join(' ');
        const [sub, ...rest] = args.split(' ');
        const state = readState();

        if (!sub || !['on', 'off', 'status', 'setmsg', 'تشغيل', 'ايقاف', 'حالة', 'تعيين-رسالة'].includes(sub.toLowerCase())) {
            await sock.sendMessage(chatId, { 
                text: `⚡ *منع الرسائل الخاصة*\n\n` +
                      `• .منع-خاص تشغيل - تفعيل المنع التلقائي\n` +
                      `• .منع-خاص ايقاف - إيقاف المنع\n` +
                      `• .منع-خاص حالة - عرض الحالة\n` +
                      `• .منع-خاص تعيين-رسالة [نص] - تعيين رسالة التحذير\n\n` +
                      `الحالة: ${state.enabled ? '✅ مفعل' : '❌ معطل'}`
            }, { quoted: message });
            return;
        }

        if (sub.toLowerCase() === 'status' || sub.toLowerCase() === 'حالة') {
            await sock.sendMessage(chatId, { 
                text: `منع الرسائل الخاصة حالياً *${state.enabled ? 'مفعل' : 'معطل'}*\nالرسالة: ${state.message}` 
            }, { quoted: message });
            return;
        }

        if (sub.toLowerCase() === 'setmsg' || sub.toLowerCase() === 'تعيين-رسالة') {
            const newMsg = rest.join(' ').trim();
            if (!newMsg) {
                await sock.sendMessage(chatId, { 
                    text: '⚙️ الاستخدام: .منع-خاص تعيين-رسالة [النص]' 
                }, { quoted: message });
                return;
            }
            writeState(state.enabled, newMsg);
            await sock.sendMessage(chatId, { 
                text: '✅ تم تحديث رسالة منع الرسائل الخاصة.' 
            }, { quoted: message });
            return;
        }

        const enable = (sub.toLowerCase() === 'on' || sub.toLowerCase() === 'تشغيل');
        writeState(enable);
        await sock.sendMessage(chatId, { 
            text: `تم ${enable ? 'تفعيل' : 'إيقاف'} منع الرسائل الخاصة.` 
        }, { quoted: message });
    } catch (error) {
        console.error('❌ خطأ في أمر منع الخاص:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ في معالجة الأمر'
        }, { quoted: message });
    }
}

module.exports = { pmblockerCommand, readState };