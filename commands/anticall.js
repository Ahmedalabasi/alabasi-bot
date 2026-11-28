const fs = require('fs');
const isAdminHelper = require('../lib/isAdmin');

const ANTICALL_PATH = './data/anticall.json';

function readState() {
    try {
        if (!fs.existsSync(ANTICALL_PATH)) return { enabled: false };
        const raw = fs.readFileSync(ANTICALL_PATH, 'utf8');
        const data = JSON.parse(raw || '{}');
        return { enabled: !!data.enabled };
    } catch {
        return { enabled: false };
    }
}

function writeState(enabled) {
    try {
        if (!fs.existsSync('./data')) fs.mkdirSync('./data', { recursive: true });
        fs.writeFileSync(ANTICALL_PATH, JSON.stringify({ enabled: !!enabled }, null, 2));
    } catch {}
}

async function anticallCommand(sock, chatId, senderId, userMessage, message) {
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

        const state = readState();
        const args = userMessage.split(' ').slice(1).join(' ');
        const sub = (args || '').trim().toLowerCase();

        if (!sub || (sub !== 'on' && sub !== 'off' && sub !== 'status' && sub !== 'تشغيل' && sub !== 'ايقاف' && sub !== 'حالة')) {
            await sock.sendMessage(chatId, { 
                text: `⚡ *مضاد المكالمات*\n\n` +
                      `• .مضاد-كول تشغيل - تفعيل الحجب التلقائي\n` +
                      `• .مضاد-كول ايقاف - إيقاف المضاد\n` +
                      `• .مضاد-كول حالة - عرض الحالة الحالية\n\n` +
                      `الحالة: ${state.enabled ? '✅ مفعل' : '❌ معطل'}`
            }, { quoted: message });
            return;
        }

        if (sub === 'status' || sub === 'حالة') {
            await sock.sendMessage(chatId, { 
                text: `مضاد المكالمات حالياً *${state.enabled ? 'مفعل' : 'معطل'}*.` 
            }, { quoted: message });
            return;
        }

        const enable = (sub === 'on' || sub === 'تشغيل');
        writeState(enable);
        await sock.sendMessage(chatId, { 
            text: `تم ${enable ? 'تفعيل' : 'إيقاف'} مضاد المكالمات.` 
        }, { quoted: message });
    } catch (error) {
        console.error('❌ خطأ في أمر مضاد المكالمات:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ في معالجة الأمر'
        }, { quoted: message });
    }
}

module.exports = { anticallCommand, readState };