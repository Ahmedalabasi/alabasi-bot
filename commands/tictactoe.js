
const TicTacToe = require('../lib/tictactoe');

// قناة البوت
const channelJid = global.channelLink || 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';
const channelName = '⚝بـ|ـوت↯العَبـ|ـاسـي⚝';
const channelLink = 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';

// Store games globally
const games = {};

let timeout = 300000; // 5 دقائق
let poin = 1000;

// دالة مساعدة للتأكد من أن القيمة نص
function ensureString(value) {
    if (typeof value === 'string') return value;
    if (value && typeof value === 'object') {
        // إذا كان كائن، حاول استخراج المعرف
        if (value.id) return value.id;
        if (value.jid) return value.jid;
        if (value.toString) return value.toString();
    }
    return String(value || '');
}

// دالة لاستخراج المعرف من قيمة غير معروفة
function extractJid(value) {
    if (!value) return null;
    if (typeof value === 'string') {
        // إذا كان النص يحتوي على @ فهو JID
        if (value.includes('@')) return value;
        return null;
    }
    if (typeof value === 'object') {
        // إذا كان كائن، حاول استخراج المعرف
        if (value.id && typeof value.id === 'string' && value.id.includes('@')) return value.id;
        if (value.jid && typeof value.jid === 'string' && value.jid.includes('@')) return value.jid;
        // إذا كان الكائن له toString يعيد نص يحتوي على @
        const str = value.toString();
        if (str.includes('@')) return str;
        return null;
    }
    return null;
}

async function tictactoeCommand(sock, chatId, senderId, text) {
    try {
        // التأكد من أن senderId نص
        const sender = ensureString(senderId);
        
        // Check if player is already in a game
        if (Object.values(games).find(room => 
            room.id.startsWith('tictactoe') && 
            [ensureString(room.game.playerX), ensureString(room.game.playerO)].includes(sender)
        )) {
            await sock.sendMessage(chatId, { 
                text: '❌ You are still in a game. Type *استسلم* to quit.\n\n📢 *قناة البوت:* ' + channelJid
            });
            return;
        }

        // Look for existing room
        let room = Object.values(games).find(room => 
            room.state === 'WAITING' && 
            (text ? room.name === text : true)
        );

        if (room) {
            // Join existing room
            room.o = chatId;
            room.game.playerO = sender;
            room.state = 'PLAYING';
            room.startTime = Date.now();

            const arr = room.game.render().map(v => ({
                'X': '❎',
                'O': '⭕',
                '1': '1️⃣',
                '2': '2️⃣',
                '3': '3️⃣',
                '4': '4️⃣',
                '5': '5️⃣',
                '6': '6️⃣',
                '7': '7️⃣',
                '8': '8️⃣',
                '9': '9️⃣',
            }[v]));

            // استخراج المعرفات للمنشن
            const playerXJid = extractJid(room.game.playerX) || ensureString(room.game.playerX);
            const playerOJid = extractJid(room.game.playerO) || ensureString(room.game.playerO);
            const currentTurnJid = extractJid(room.game.currentTurn) || playerXJid;

            const str = `
🍁 ━━━━━━━━━━━━━━━ 🍁
        
🎮 لـعـبـة اكـس او 🎯
⏰ الـوقـت: 5 دقائق  
💰 الـنـقـاط: ${poin}

${arr.slice(0, 3).join('')}
${arr.slice(3, 6).join('')}
${arr.slice(6).join('')}

❎ الـلاعـب 1: @${playerXJid.split('@')[0]}
⭕ الـلاعـب 2: @${playerOJid.split('@')[0]}
🎲 الـدور: @${currentTurnJid.split('@')[0]}

📝 اكتب رقم (1-9) للعب
💥 اكتب *استسلم* للخروج

📢 *قناة البوت:* ${channelJid}
🍁 ━━━━━━━━━━━━━━━ 🍁
`;

            const mentions = [playerXJid, playerOJid, currentTurnJid].filter(Boolean);

            await sock.sendMessage(chatId, { 
                text: str,
                mentions: mentions
            });

            // بدء المؤقت
            room.timeout = setTimeout(async () => {
                if (games[room.id]) {
                    await sock.sendMessage(chatId, {
                        text: `⏰ انـتـهـى الـوقـت!\n🎮 اللعبة انتهت بالتعادل\n\n📢 *قناة البوت:* ${channelJid}`
                    });
                    delete games[room.id];
                }
            }, timeout);

        } else {
            // Create new room
            room = {
                id: 'tictactoe-' + (+new Date),
                x: chatId,
                o: '',
                game: new TicTacToe(sender, 'o'),
                state: 'WAITING',
                startTime: Date.now()
            };

            if (text) room.name = text;

            await sock.sendMessage(chatId, { 
                text: `⏳ *في انتظار الخصم*\n👤 اللاعب: @${sender.split('@')[0]}\n🎲 علامتك: ❎\n💰 الجائزة: ${poin} نقطة\n📝 للانضمام: اكتب *.اكس او*\n\n📢 *قناة البوت:* ${channelJid}`,
                mentions: [sender]
            });

            games[room.id] = room;
        }

    } catch (error) {
        console.error('Error in tictactoe command:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ في بدء اللعبة. حاول مرة أخرى.'
        });
    }
}

async function handleTicTacToeMove(sock, chatId, senderId, text, message) {
    try {
        const sender = ensureString(senderId);
        
        // Find player's game
        const room = Object.values(games).find(room => 
            room.id.startsWith('tictactoe') && 
            [ensureString(room.game.playerX), ensureString(room.game.playerO)].includes(sender) && 
            room.state === 'PLAYING'
        );

        if (!room) return false;

        const isSurrender = /^(surrender|give up|استسلم|سلم|انسحب|stop)$/i.test(text);
        
        if (!isSurrender && !/^[1-9]$/.test(text)) return false;

        // استخراج المعرف الحالي
        const currentTurnJid = extractJid(room.game.currentTurn) || ensureString(room.game.currentTurn);
        const senderJid = extractJid(sender) || sender;

        // Allow surrender at any time, not just during player's turn
        if (senderJid !== currentTurnJid && !isSurrender) {
            await sock.sendMessage(chatId, { 
                text: '❌ ليس دورك! انتظر دورك.'
            });
            return true;
        }

        let ok = isSurrender ? true : room.game.turn(
            sender === ensureString(room.game.playerO),
            parseInt(text) - 1
        );

        if (!ok && !isSurrender) {
            await sock.sendMessage(chatId, { 
                text: '❌ حركة غير صالحة! هذا الموضع محجوز.'
            });
            return true;
        }

        let winner = room.game.winner;
        let isTie = room.game.turns === 9 && !winner;

        const arr = room.game.render().map(v => ({
            'X': '❎',
            'O': '⭕',
            '1': '1️⃣',
            '2': '2️⃣',
            '3': '3️⃣',
            '4': '4️⃣',
            '5': '5️⃣',
            '6': '6️⃣',
            '7': '7️⃣',
            '8': '8️⃣',
            '9': '9️⃣',
        }[v]));

        if (isSurrender) {
            clearTimeout(room.timeout);
            const winnerId = sender === ensureString(room.game.playerX) ? room.game.playerO : room.game.playerX;
            const winnerJid = extractJid(winnerId) || ensureString(winnerId);
            
            await sock.sendMessage(chatId, { 
                text: `🏳️ @${sender.split('@')[0]} استسلم!\n🎉 @${winnerJid.split('@')[0]} فاز باللعبة!\n\n📢 *قناة البوت:* ${channelJid}`,
                mentions: [sender, winnerJid]
            });
            
            delete games[room.id];
            return true;
        }

        // استخراج المعرفات للمنشن
        const playerXJid = extractJid(room.game.playerX) || ensureString(room.game.playerX);
        const playerOJid = extractJid(room.game.playerO) || ensureString(room.game.playerO);
        const currentTurnJid2 = extractJid(room.game.currentTurn) || playerXJid;

        let gameStatus;
        if (winner) {
            const winnerJid = extractJid(winner) || ensureString(winner);
            gameStatus = `🎉 الفائز: @${winnerJid.split('@')[0]}`;
        } else if (isTie) {
            gameStatus = `🤝 انتهت اللعبة بالتعادل`;
        } else {
            gameStatus = `🎲 الدور: @${currentTurnJid2.split('@')[0]}`;
        }

        const str = `
🍁 ━━━━━━━━━━━━━━━ 🍁
        
🎮 لـعـبـة اكـس او
${gameStatus}

${arr.slice(0, 3).join('')}
${arr.slice(3, 6).join('')}
${arr.slice(6).join('')}

❎: @${playerXJid.split('@')[0]}
⭕: @${playerOJid.split('@')[0]}

${!winner && !isTie ? '📝 اكتب رقم (1-9) للعب\n💥 اكتب *استسلم* للخروج' : '🎊 اللعبة انتهت!'}

📢 *قناة البوت:* ${channelJid}
🍁 ━━━━━━━━━━━━━━━ 🍁
`;

        const mentions = [playerXJid, playerOJid];
        if (winner) {
            const winnerJid = extractJid(winner) || ensureString(winner);
            mentions.push(winnerJid);
        } else {
            mentions.push(currentTurnJid2);
        }

        await sock.sendMessage(room.x, { 
            text: str,
            mentions: mentions.filter(Boolean)
        });

        if (room.x !== room.o) {
            await sock.sendMessage(room.o, { 
                text: str,
                mentions: mentions.filter(Boolean)
            });
        }

        if (winner || isTie) {
            clearTimeout(room.timeout);
            delete games[room.id];
        }

        return true;

    } catch (error) {
        console.error('Error in tictactoe move:', error);
        return false;
    }
}

module.exports = {
    tictactoeCommand,
    handleTicTacToeMove
};
