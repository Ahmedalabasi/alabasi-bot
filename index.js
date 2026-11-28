
require('./settings')
const { Boom } = require('@hapi/boom')
const fs = require('fs')
const chalk = require('chalk')
const FileType = require('file-type')
const path = require('path')
const axios = require('axios')
const { handleMessages, handleGroupParticipantUpdate, handleStatusUpdate } = require('./main');
const PhoneNumber = require('awesome-phonenumber')
const { imageToWebp, videoToWebp, writeExifImg, writeExifVid } = require('./lib/exif')
const { smsg, isUrl, generateMessageTag, getBuffer, getSizeMedia, fetch, await, sleep, reSize } = require('./lib/myfunc')
const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason,
    fetchLatestBaileysVersion,
    generateForwardMessageContent,
    prepareWAMessageMedia,
    generateWAMessageFromContent,
    generateMessageID,
    downloadContentFromMessage,
    jidDecode,
    proto,
    jidNormalizedUser,
    makeCacheableSignalKeyStore,
    delay
} = require("@whiskeysockets/baileys")
const NodeCache = require("node-cache")
const pino = require("pino")
const readline = require("readline")
const { parsePhoneNumber } = require("libphonenumber-js")
const { PHONENUMBER_MCC } = require('@whiskeysockets/baileys/lib/Utils/generics')
const { rmSync, existsSync, watch } = require('fs')
const { join } = require('path')

// Import lightweight store
const store = require('./lib/lightweight_store')

// Initialize store
store.readFromFile()
const settings = require('./settings')
setInterval(() => store.writeToFile(), settings.storeWriteInterval || 10000)

// Memory optimization - Force garbage collection if available
setInterval(() => {
    if (global.gc) {
        global.gc()
        console.log('🧹 Garbage collection completed')
    }
}, 60_000)

// Memory monitoring - Restart if RAM gets too high
setInterval(() => {
    const used = process.memoryUsage().rss / 1024 / 1024
    if (used > 400) {
        console.log('⚠️ RAM too high (>400MB), restarting bot...')
        process.exit(1)
    }
}, 30_000)

let phoneNumber = ""
let owner = JSON.parse(fs.readFileSync('./data/owner.json'))

global.botname = "⚝بـ|ـوت↯العَبـ|ـاسـي⚝"
global.themeemoji = "🍁"
global.officialChannelLink = 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';
global.officialChannelName = '⚝بـ|ـوت↯العَبـ|ـاسـي⚝';

const pairingCode = process.argv.includes("--pairing-code")
const useMobile = process.argv.includes("--mobile")

const rl = process.stdin.isTTY ? readline.createInterface({ input: process.stdin, output: process.stdout }) : null
const question = (text) => {
    if (rl) {
        return new Promise((resolve) => rl.question(text, resolve))
    } else {
        return Promise.resolve(settings.ownerNumber || phoneNumber)
    }
}

// =======================================================
// ⭐ نظام التحديث التلقائي للأوامر
// =======================================================
let commandWatchers = new Map();
let mainModule = require('./main');

function reloadCommands() {
    try {
        // إعادة تحميل main.js
        delete require.cache[require.resolve('./main')];
        mainModule = require('./main');
        console.log(chalk.green('✅ Commands reloaded successfully!'));
        return true;
    } catch (err) {
        console.error(chalk.red('❌ Failed to reload commands:'), err);
        return false;
    }
}

// مراقبة مجلد الأوامر
function watchCommands() {
    const commandsPath = path.join(__dirname, 'commands');
    if (!fs.existsSync(commandsPath)) {
        console.log(chalk.yellow('⚠️ Commands folder not found, skipping watch'));
        return;
    }

    // إزالة المراقبين السابقين
    if (commandWatchers.has(commandsPath)) {
        commandWatchers.get(commandsPath).close();
        commandWatchers.delete(commandsPath);
    }

    console.log(chalk.blue('📂 Watching commands folder for changes...'));

    const watcher = watch(commandsPath, { recursive: true }, (eventType, filename) => {
        if (!filename) return;
        if (filename.endsWith('.js')) {
            console.log(chalk.yellow(`🔄 Detected change in: ${filename}`));
            setTimeout(() => {
                const success = reloadCommands();
                if (success) {
                    console.log(chalk.green(`✅ Command ${filename} reloaded successfully!`));
                }
            }, 500);
        }
    });

    commandWatchers.set(commandsPath, watcher);
}

// =======================================================
// ⭐ دالة تفعيل مضاد الروابط في كل المجموعات
// =======================================================
async function enableAntilinkForAllGroups(sock) {
    try {
        const { setAntilinkSetting } = require('./commands/antilink');
        
        const groups = await sock.groupFetchAllParticipating();
        const groupIds = Object.keys(groups);
        
        console.log(chalk.blue(`🔍 جاري تفعيل مضاد الروابط في ${groupIds.length} مجموعة...`));
        
        let enabledCount = 0;
        for (const groupId of groupIds) {
            try {
                setAntilinkSetting(groupId, { 
                    enabled: true, 
                    action: 'delete' 
                });
                enabledCount++;
            } catch (err) {
                console.error(`❌ فشل تفعيل مضاد الروابط في ${groupId}:`, err.message);
            }
        }
        
        console.log(chalk.green(`✅ تم تفعيل مضاد الروابط في ${enabledCount} مجموعة`));
        return true;
    } catch (error) {
        console.error('❌ خطأ في تفعيل مضاد الروابط للمجموعات:', error);
        return false;
    }
}

// =======================================================

async function startXeonBotInc() {
    let { version, isLatest } = await fetchLatestBaileysVersion()
    const { state, saveCreds } = await useMultiFileAuthState(`./session`)
    const msgRetryCounterCache = new NodeCache()

    const XeonBotInc = makeWASocket({
        version,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: !pairingCode,
        browser: ["Ubuntu", "Chrome", "20.0.04"],
        auth: {
            creds: state.creds,
            keys: makeCacheableSignalKeyStore(state.keys, pino({ level: "fatal" }).child({ level: "fatal" })),
        },
        markOnlineOnConnect: true,
        generateHighQualityLinkPreview: true,
        syncFullHistory: true,
        getMessage: async (key) => {
            let jid = jidNormalizedUser(key.remoteJid)
            let msg = await store.loadMessage(jid, key.id)
            return msg?.message || ""
        },
        msgRetryCounterCache,
        defaultQueryTimeoutMs: undefined,
    })

    // Make the active socket available to the ALABASI CONNECT web panel.
    global.alabasiBotSocket = XeonBotInc;
    store.bind(XeonBotInc.ev)

    // Message handling
    XeonBotInc.ev.on('messages.upsert', async chatUpdate => {
        try {
            const incoming = Array.isArray(chatUpdate?.messages) ? chatUpdate.messages : [];
            // عالج كل الحالات الموجودة في الدفعة فور وصولها، حتى لو لم تكن أول رسالة حالة.
            const statusMessages = incoming.filter(item => item?.key?.remoteJid === 'status@broadcast');
            if (statusMessages.length) {
                await handleStatusUpdate(XeonBotInc, { messages: statusMessages });
            }
            // اختر أول رسالة عادية قابلة للمعالجة، ولا تجعل حالة واتساب تعطل بقية الرسائل.
            const mek = incoming.find(item => item?.message && item?.key?.remoteJid !== 'status@broadcast');
            if (!mek) return;
            mek.message = (Object.keys(mek.message)[0] === 'ephemeralMessage') ? mek.message.ephemeralMessage.message : mek.message
            // يُترك فحص الوضع الخاص/العام إلى main.js كي يستطيع المطور تنفيذ .عام من الخاص.
            if (mek.key.id.startsWith('BAE5') && mek.key.id.length === 16) return

            if (XeonBotInc?.msgRetryCounterCache) {
                XeonBotInc.msgRetryCounterCache.clear()
            }

            try {
                // استخدام mainModule المحدث
                const { handleMessages: handleMsg } = require('./main');
                await handleMsg(XeonBotInc, chatUpdate, true)
            } catch (err) {
                console.error("Error in handleMessages:", err)
                if (mek.key && mek.key.remoteJid) {
                    await XeonBotInc.sendMessage(mek.key.remoteJid, {
                        text: '❌ حدث خطأ أثناء معالجة رسالتك. يرجى المحاولة مرة أخرى.',
                    }).catch(console.error);
                }
            }
        } catch (err) {
            console.error("Error in messages.upsert:", err)
        }
    })

    XeonBotInc.decodeJid = (jid) => {
        if (!jid) return jid
        if (/:\d+@/gi.test(jid)) {
            let decode = jidDecode(jid) || {}
            return decode.user && decode.server && decode.user + '@' + decode.server || jid
        } else return jid
    }

    XeonBotInc.ev.on('contacts.update', update => {
        for (let contact of update) {
            let id = XeonBotInc.decodeJid(contact.id)
            if (store && store.contacts) store.contacts[id] = { id, name: contact.notify }
        }
    })

    XeonBotInc.getName = (jid, withoutContact = false) => {
        id = XeonBotInc.decodeJid(jid)
        withoutContact = XeonBotInc.withoutContact || withoutContact
        let v
        if (id.endsWith("@g.us")) return new Promise(async (resolve) => {
            v = store.contacts[id] || {}
            if (!(v.name || v.subject)) v = XeonBotInc.groupMetadata(id) || {}
            resolve(v.name || v.subject || PhoneNumber('+' + id.replace('@s.whatsapp.net', '')).getNumber('international'))
        })
        else v = id === '0@s.whatsapp.net' ? {
            id,
            name: 'WhatsApp'
        } : id === XeonBotInc.decodeJid(XeonBotInc.user.id) ?
            XeonBotInc.user :
            (store.contacts[id] || {})
        return (withoutContact ? '' : v.name) || v.subject || v.verifiedName || PhoneNumber('+' + jid.replace('@s.whatsapp.net', '')).getNumber('international')
    }

    XeonBotInc.public = true

    XeonBotInc.serializeM = (m) => smsg(XeonBotInc, m, store)

    if (pairingCode && !XeonBotInc.authState.creds.registered) {
        if (useMobile) throw new Error('Cannot use pairing code with mobile api')

        let phoneNumber
        if (!!global.phoneNumber) {
            phoneNumber = global.phoneNumber
        } else {
            phoneNumber = await question(chalk.bgBlack(chalk.greenBright(`Please type your WhatsApp number 😍\nFormat: 6281376552730 (without + or spaces) : `)))
        }

        phoneNumber = phoneNumber.replace(/[^0-9]/g, '')

        const pn = require('awesome-phonenumber');
        if (!pn('+' + phoneNumber).isValid()) {
            console.log(chalk.red('Invalid phone number. Please enter your full international number.'));
            process.exit(1);
        }

        setTimeout(async () => {
            try {
                let code = await XeonBotInc.requestPairingCode(phoneNumber)
                code = code?.match(/.{1,4}/g)?.join("-") || code
                console.log(chalk.black(chalk.bgGreen(`Your Pairing Code : `)), chalk.black(chalk.white(code)))
                console.log(chalk.yellow(`\nPlease enter this code in your WhatsApp app:\n1. Open WhatsApp\n2. Go to Settings > Linked Devices\n3. Tap "Link a Device"\n4. Enter the code shown above`))
            } catch (error) {
                console.error('Error requesting pairing code:', error)
                console.log(chalk.red('Failed to get pairing code.'))
            }
        }, 3000)
    }

    XeonBotInc.ev.on('connection.update', async (s) => {
        const { connection, lastDisconnect } = s
        if (connection == "open") {
            console.log(chalk.magenta(` `))
            console.log(chalk.yellow(`🌿Connected to => ` + JSON.stringify(XeonBotInc.user, null, 2)))

            const botNumber = XeonBotInc.user.id.split(':')[0] + '@s.whatsapp.net';
            
            await XeonBotInc.sendMessage(botNumber, {
                text: `*┆⚝بـ|ـوت↯العَبـ|ـاسـي⚝┆* متصل بنجاح! ✅\n\n⏰ الوقت: ${new Date().toLocaleString('en-US', { timeZone: 'Asia/Aden' })}\n✅ الحالة: جاهز للعمل!\n\n*🔗 يرجى الانضمام إلى القناة الرسمية:*\n${global.officialChannelLink}`,
            }).catch(error => console.error('تعذر إرسال رسالة الاتصال الناجح:', error?.message || error));
            
            await delay(1999)
            console.log(chalk.yellow(`\n\n             ${chalk.bold.blue(`[ ${global.botname || '⚝بـ|ـوت↯العَبـ|ـاسـي⚝'} ]`)}\n\n`))
            console.log(chalk.cyan(`< ================================================== >`))
            console.log(chalk.magenta(`\n${global.themeemoji || '🍁'} YT CHANNEL: MR UNIQUE HACKER`))
            console.log(chalk.magenta(`${global.themeemoji || '🍁'} GITHUB: mrunqiuehacker`))
            console.log(chalk.magenta(`${global.themeemoji || '🍁'} WA NUMBER: ${owner}`))
            console.log(chalk.magenta(`${global.themeemoji || '🍁'} CREDIT: MR UNIQUE HACKER`))
            console.log(chalk.green(`${global.themeemoji || '🍁'} 🤖 Bot Connected Successfully! ✅`))
            console.log(chalk.blue(`Bot Version: ${settings.version}`))
            console.log(chalk.magenta(`🍁 Channel: ${global.officialChannelLink}`))
            
            // بدء مراقبة الأوامر بعد الاتصال
            watchCommands();
            
            // ⭐ تفعيل مضاد الروابط في كل المجموعات
            await enableAntilinkForAllGroups(XeonBotInc);
        }
        if (connection === 'close') {
            const statusCode = lastDisconnect?.error?.output?.statusCode
            if (statusCode === DisconnectReason.loggedOut || statusCode === 401) {
                try {
                    rmSync('./session', { recursive: true, force: true })
                } catch { }
                console.log(chalk.red('Session logged out. Please re-authenticate.'))
                startXeonBotInc()
            } else {
                startXeonBotInc()
            }
        }
    })

    const antiCallNotified = new Set();

    XeonBotInc.ev.on('call', async (calls) => {
        try {
            const { readState: readAnticallState } = require('./commands/anticall');
            const state = readAnticallState();
            if (!state.enabled) return;
            for (const call of calls) {
                const callerJid = call.from || call.peerJid || call.chatId;
                if (!callerJid) continue;
                try {
                    try {
                        if (typeof XeonBotInc.rejectCall === 'function' && call.id) {
                            await XeonBotInc.rejectCall(call.id, callerJid);
                        } else if (typeof XeonBotInc.sendCallOfferAck === 'function' && call.id) {
                            await XeonBotInc.sendCallOfferAck(call.id, callerJid, 'reject');
                        }
                    } catch {}

                    if (!antiCallNotified.has(callerJid)) {
                        antiCallNotified.add(callerJid);
                        setTimeout(() => antiCallNotified.delete(callerJid), 60000);
                        await XeonBotInc.sendMessage(callerJid, { text: '📵 Anticall is enabled. Your call was rejected and you will be blocked.' });
                    }
                } catch {}
                setTimeout(async () => {
                    try { await XeonBotInc.updateBlockStatus(callerJid, 'block'); } catch {}
                }, 800);
            }
        } catch (e) {}
    });

    XeonBotInc.ev.on('creds.update', saveCreds)

    XeonBotInc.ev.on('group-participants.update', async (update) => {
        await handleGroupParticipantUpdate(XeonBotInc, update);
    });

    // حالات واتساب تُعالج في مستمع messages.upsert الأساسي أعلاه لتجنب التكرار.

    XeonBotInc.ev.on('status.update', async (status) => {
        await handleStatusUpdate(XeonBotInc, status);
    });

    XeonBotInc.ev.on('messages.reaction', async (status) => {
        await handleStatusUpdate(XeonBotInc, status);
    });

    return XeonBotInc
}

// Start the ALABASI CONNECT web panel (uses PORT supplied by the hosting provider).
require('./panel-server');

// Start the bot with error handling
startXeonBotInc().catch(error => {
    console.error('Fatal error:', error)
    process.exit(1)
})

process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err)
})

process.on('unhandledRejection', (err) => {
    console.error('Unhandled Rejection:', err)
})

// مراقبة الملف الرئيسي أيضاً
let file = require.resolve(__filename)
fs.watchFile(file, () => {
    fs.unwatchFile(file)
    console.log(chalk.redBright(`Update ${__filename}`))
    delete require.cache[file]
    require(file)
})

// =======================================================
// ⭐ دالة لإعادة تحميل الأوامر يدوياً (يمكن استدعاؤها من أي مكان)
// =======================================================
global.reloadCommands = reloadCommands;
global.watchCommands = watchCommands;

console.log(chalk.green('✅ Auto-reload system initialized!'));
console.log(chalk.blue('📂 Watching for changes in /commands folder...'));