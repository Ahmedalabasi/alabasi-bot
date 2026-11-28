const fs = require('fs');
const path = require('path');

const channelInfo = {
    contextInfo: {
        forwardingScore: 1,
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
            newsletterName: '⚝بـ|ـوت↯العَبـ|ـاسـي⚝',
            serverMessageId: -1
        }
    }
};

// إعدادات مستقلة لكل جلسة واتساب؛ لا تشترك أرقام المستخدمين في الإيموجي أو خيارات الحالات.
const baseConfigDir = path.join(__dirname, '../data/status-sessions');
function sessionId(sock) {
    const raw = sock?.user?.id || sock?.user?.jid || 'main-session';
    return String(raw).split('@')[0].split(':')[0].replace(/[^0-9A-Za-z_-]/g, '') || 'main-session';
}
function getConfigPath(sock) {
    return path.join(baseConfigDir, sessionId(sock) + '.json');
}
function readStatusConfig(sock) {
    const file = getConfigPath(sock);
    const defaults = { enabled: true, reactOn: false, emoji: '💚' };
    try {
        if (!fs.existsSync(file)) {
            fs.mkdirSync(path.dirname(file), { recursive: true });
            fs.writeFileSync(file, JSON.stringify(defaults, null, 2));
            return defaults;
        }
        return { ...defaults, ...JSON.parse(fs.readFileSync(file, 'utf8')) };
    } catch (error) {
        console.error('تعذر قراءة إعدادات الحالات للجلسة:', error.message);
        return defaults;
    }
}
function writeStatusConfig(sock, config) {
    const file = getConfigPath(sock);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(config, null, 2));
}

async function autoStatusCommand(sock, chatId, msg, args) {
    try {
        // Check if sender is owner
        if (!msg.key.fromMe) {
            await sock.sendMessage(chatId, { 
                text: '❌ This command can only be used by the owner!',
                ...channelInfo
            });
            return;
        }

        // Read current config
        let config = readStatusConfig(sock);

        // If no arguments, show current status
        if (!args || args.length === 0) {
            const status = config.enabled ? 'enabled' : 'disabled';
            const reactStatus = config.reactOn ? 'enabled' : 'disabled';
            await sock.sendMessage(chatId, { 
                text: `🔄 *Auto Status Settings*\n\n📱 *Auto Status View:* ${status}\n💫 *Status Reactions:* ${reactStatus}\n\n*Commands:*\n.autostatus on - Enable auto status view\n.autostatus off - Disable auto status view\n.autostatus react on - Enable status reactions\n.autostatus react off - Disable status reactions`,
                ...channelInfo
            });
            return;
        }

        // Handle on/off commands
        const command = args[0].toLowerCase();
        
        if (command === 'on') {
            config.enabled = true;
            writeStatusConfig(sock, config);
            await sock.sendMessage(chatId, { 
                text: '✅ Auto status view has been enabled!\nBot will now automatically view all contact statuses.',
                ...channelInfo
            });
        } else if (command === 'off') {
            config.enabled = false;
            writeStatusConfig(sock, config);
            await sock.sendMessage(chatId, { 
                text: '❌ Auto status view has been disabled!\nBot will no longer automatically view statuses.',
                ...channelInfo
            });
        } else if (command === 'react') {
            // Handle react subcommand
            if (!args[1]) {
                await sock.sendMessage(chatId, { 
                    text: '❌ Please specify on/off for reactions!\nUse: .autostatus react on/off',
                    ...channelInfo
                });
                return;
            }
            
            const reactCommand = args[1].toLowerCase();
            if (reactCommand === 'on') {
                config.reactOn = true;
                writeStatusConfig(sock, config);
                await sock.sendMessage(chatId, { 
                    text: '💫 Status reactions have been enabled!\nBot will now react to status updates.',
                    ...channelInfo
                });
            } else if (reactCommand === 'off') {
                config.reactOn = false;
                writeStatusConfig(sock, config);
                await sock.sendMessage(chatId, { 
                    text: '❌ Status reactions have been disabled!\nBot will no longer react to status updates.',
                    ...channelInfo
                });
            } else {
                await sock.sendMessage(chatId, { 
                    text: '❌ Invalid reaction command! Use: .autostatus react on/off',
                    ...channelInfo
                });
            }
        } else {
            await sock.sendMessage(chatId, { 
                text: '❌ Invalid command! Use:\n.autostatus on/off - Enable/disable auto status view\n.autostatus react on/off - Enable/disable status reactions',
                ...channelInfo
            });
        }

    } catch (error) {
        console.error('Error in autostatus command:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ Error occurred while managing auto status!\n' + error.message,
            ...channelInfo
        });
    }
}

// كل استدعاء يقرأ إعدادات الجلسة نفسها، وليس إعداداً عاماً مشتركاً.
function isAutoStatusEnabled(sock) { return Boolean(readStatusConfig(sock).enabled); }
function isStatusReactionEnabled(sock) { return Boolean(readStatusConfig(sock).reactOn); }
function getStatusEmoji(sock) { return readStatusConfig(sock).emoji || '💚'; }

// Function to react to status using proper method
async function reactToStatus(sock, statusKey) {
    try {
        if (!isStatusReactionEnabled(sock)) {
            return;
        }

        // لا تعِد استخدام معرّف الحالة كمعرّف لرسالة التفاعل.
        // إعادة استخدام statusKey.id في messageId قد تجعل واتساب يربط
        // رسالة التفاعل برسالة الحالة الأصلية ويؤثر في بياناتها الزمنية.
        const participant = statusKey.participant || statusKey.remoteJid;
        if (!statusKey.id || !participant || participant === 'status@broadcast') {
            throw new Error('مفتاح الحالة لا يحتوي على معرّف صاحب الحالة بشكل صحيح');
        }

        await sock.relayMessage(
            'status@broadcast',
            {
                reactionMessage: {
                    key: {
                        remoteJid: 'status@broadcast',
                        id: statusKey.id,
                        participant,
                        fromMe: false
                    },
                    text: getStatusEmoji(sock)
                }
            },
            {
                // اترك Baileys ينشئ Message ID جديداً وفريداً للتفاعل.
                statusJidList: [participant]
            }
        );
        
        // Removed success log - only keep errors
    } catch (error) {
        console.error('❌ Error reacting to status:', error.message);
    }
}

// إرسال إيصال قراءة الحالة مع وقت Unix الحالي. نستخدم sendReceipt مباشرة
// لحالة status@broadcast حتى لا يمر مفتاح الحالة عبر تجميع مفاتيح الرسائل العادية.
async function sendStatusReadReceipt(sock, key) {
    const statusOwner = key?.participant || (key?.remoteJid !== 'status@broadcast' ? key?.remoteJid : null);
    if (!key?.id || !statusOwner) {
        console.warn('تجاهل إيصال الحالة لعدم توفر معرّف الحالة أو رقم صاحبها:', key?.id || 'بدون id');
        return;
    }

    // Baileys يضيف الخاصية t (وقت الإيصال بالثواني) داخل sendReceipt.
    if (typeof sock.sendReceipt === 'function') {
        await sock.sendReceipt(
            'status@broadcast',
            statusOwner,
            [key.id],
            'read'
        );
        return;
    }

    // توافق مع الإصدارات التي لا تعرض sendReceipt على كائن socket.
    if (typeof sock.readMessages === 'function') {
        await sock.readMessages([key]);
        return;
    }

    throw new Error('إصدار Baileys الحالي لا يوفر إرسال إيصال قراءة الحالة');
}

// قراءة كل حالة واردة للجلسة نفسها، وعدم الاكتفاء بأول عنصر في الدفعة.
async function handleStatusUpdate(sock, update) {
    try {
        const config = readStatusConfig(sock);
        if (!config.enabled && !config.reactOn) return;

        const keys = [];
        if (Array.isArray(update?.messages)) {
            for (const item of update.messages) {
                if (item?.key?.remoteJid === 'status@broadcast') keys.push(item.key);
            }
        }
        if (update?.key?.remoteJid === 'status@broadcast') keys.push(update.key);
        if (update?.reaction?.key?.remoteJid === 'status@broadcast') keys.push(update.reaction.key);

        const seen = new Set();
        for (const key of keys) {
            const unique = `${key.id}:${key.participant || key.remoteJid}`;
            if (!key.id || seen.has(unique)) continue;
            seen.add(unique);
            try {
                if (config.enabled) {
                    // readMessages يرسل إيصال قراءة الحالة عبر جلسة هذا الرقم.
                    await sendStatusReadReceipt(sock, key);
                }
                if (config.reactOn) await reactToStatus(sock, key);
            } catch (error) {
                if (String(error?.message || '').includes('rate-overlimit')) {
                    await new Promise(resolve => setTimeout(resolve, 2500));
                    if (config.enabled) await sendStatusReadReceipt(sock, key);
                    if (config.reactOn) await reactToStatus(sock, key);
                } else {
                    console.error('تعذر تحديث قراءة/تفاعل الحالة:', error?.message || error);
                }
            }
            await new Promise(resolve => setTimeout(resolve, 350));
        }
    } catch (error) {
        console.error('❌ Error in auto status view:', error?.message || error);
    }
}

module.exports = {
    autoStatusCommand,
    handleStatusUpdate,
    readStatusConfig,
    writeStatusConfig,
    isAutoStatusEnabled,
    isStatusReactionEnabled,
    getStatusEmoji
}; 