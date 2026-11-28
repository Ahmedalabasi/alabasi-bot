const CommandManager = require('./commandManager');
const permissionMiddleware = require('../middlewares/permissionMiddleware');

// =========== استيرادات الألعاب الحقيقية ===========
const { startHangman } = require('./hangman');
const { startTrivia } = require('./trivia');
const { tictactoeCommand } = require('./tictactoe');
const eye = require('./eye');
const guess = require('./guess');
const tebakbendera = require('./tebakbendera');

// =========== استيرادات أوامر الترفيه والتفاعل ===========
const tagCrownCommand = require('./tagcrown');  // 🎭 ترتيب المتاج
const shipCommand = require('./ship');          // 💑 الزواج
const divorceCommand = require('./divorce');    // 💔 الطلاق

// =========== استيرادات أوامر البنك ===========
const { 
    bankCommand, 
    depositCommand, 
    withdrawCommand, 
    walletCommand, 
    levelCommand, 
    topMoneyCommand 
} = require('./bank');

// =========== استيرادات الأوامر الأساسية ===========
const helpCommand = require('./help');
const pingCommand = require('./ping');
const aliveCommand = require('./alive');
const ownerCommand = require('./owner');

function registerAllCommands() {
    const manager = new CommandManager();
    manager.addMiddleware(permissionMiddleware);

    console.log('🔄 Starting command registration...');

    // =========== 🎮 أوامر الألعاب الحقيقية ===========
    manager.register('.احزر', async (sock, message) => {
        await guess.guessCommand(sock, message.key.remoteJid, message);
    }, { groupOnly: false });

    manager.register('.عين', async (sock, message) => {
        await eye.eyeCommand(sock, message.key.remoteJid, message);
    }, { groupOnly: false });

    manager.register('.اكس او', async (sock, message, userMessage) => {
        const senderId = message.key.participant || message.key.remoteJid;
        const args = userMessage.split(' ').slice(1).join(' ');
        await tictactoeCommand(sock, message.key.remoteJid, senderId, args);
    }, { groupOnly: false });

    manager.register('.تعداد', async (sock, message) => {
        await startHangman(sock, message.key.remoteJid);
    }, { groupOnly: false });

    manager.register('.معلومات', async (sock, message) => {
        await startTrivia(sock, message.key.remoteJid);
    }, { groupOnly: false });

    manager.register('.علم', async (sock, message) => {
        await tebakbendera.tebakbenderaCommand(sock, message.key.remoteJid, message);
    }, { groupOnly: false });

    // =========== 🎭 أوامر الترفيه والتفاعل ===========
    manager.register('.تاج', async (sock, message) => {
        await tagCrownCommand(sock, message.key.remoteJid, message);
    }, { groupOnly: true });

    manager.register('.زواج', async (sock, message) => {
        await shipCommand(sock, message.key.remoteJid, message);
    }, { groupOnly: true });

    manager.register('.طلاق', async (sock, message) => {
        await divorceCommand(sock, message.key.remoteJid, message);
    }, { groupOnly: false });

    // =========== 💰 أوامر البنك ===========
    manager.register('.بنك', async (sock, message) => {
        await bankCommand(sock, message.key.remoteJid, message);
    }, { groupOnly: false });

    manager.register('.إيداع', async (sock, message, userMessage) => {
        const amount = userMessage.split(' ')[1];
        await depositCommand(sock, message.key.remoteJid, message, amount);
    }, { groupOnly: false });

    manager.register('.سحب', async (sock, message, userMessage) => {
        const amount = userMessage.split(' ')[1];
        await withdrawCommand(sock, message.key.remoteJid, message, amount);
    }, { groupOnly: false });

    manager.register('.محفظة', async (sock, message) => {
        await walletCommand(sock, message.key.remoteJid, message);
    }, { groupOnly: false });

    manager.register('.مستوى', async (sock, message) => {
        await levelCommand(sock, message.key.remoteJid, message);
    }, { groupOnly: false });

    manager.register('.توب-فلوس', async (sock, message) => {
        await topMoneyCommand(sock, message.key.remoteJid, message);
    }, { groupOnly: false });

    // =========== 🔧 الأوامر الأساسية ===========
    manager.register('.اوامر', async (sock, message) => {
        await helpCommand(sock, message.key.remoteJid, message, global.channelLink);
    }, { groupOnly: false });

    manager.register('.سرعة', async (sock, message) => {
        await pingCommand(sock, message.key.remoteJid, message);
    }, { groupOnly: false });

    manager.register('.حول', async (sock, message) => {
        await aliveCommand(sock, message.key.remoteJid, message);
    }, { groupOnly: false });

    manager.register('.المطور', async (sock, message) => {
        await ownerCommand(sock, message.key.remoteJid);
    }, { groupOnly: false });

    console.log(`✅ Registered ${manager.getCommandCount()} commands`);
    return manager;
}

module.exports = registerAllCommands;