// 📄 commands/commandManager.js
const CommandHandler = require('../commandHandler');

/**
 * 🎮 مدير تنفيذ الأوامر
 * مسؤول عن معالجة وتنفيذ الأوامر مع التحقق من الصلاحيات
 */
class CommandManager {
    constructor() {
        this.commandHandler = CommandHandler;
    }

    /**
     * ⚡ معالجة الأمر الرئيسي
     */
    async handleCommand(sock, message, userMessage, senderId, isGroup) {
        const commandName = this.extractCommandName(userMessage);
        
        if (!commandName) {
            return { executed: false, reason: 'no_command' };
        }

        // التحقق من وجود الأمر
        if (!this.commandHandler.hasCommand(commandName)) {
            return { executed: false, reason: 'unknown_command', command: commandName };
        }

        // الحصول على الأمر وتنفيذه
        const command = this.commandHandler.getCommand(commandName);
        
        try {
            await command(sock, message, userMessage, senderId, isGroup);
            return { executed: true, command: commandName };
        } catch (error) {
            console.error(`❌ خطأ في تنفيذ ${commandName}:`, error);
            return { executed: false, reason: 'execution_error', error: error.message };
        }
    }

    /**
     * 🏷️ استخراج اسم الأمر من الرسالة
     */
    extractCommandName(userMessage) {
        const match = userMessage.match(/^\.(\S+)/);
        return match ? match[1].toLowerCase() : null;
    }

    /**
     * 📊 إحصائيات الأوامر
     */
    getStats() {
        return {
            totalCommands: this.commandHandler.commands.size,
            categories: Array.from(this.commandHandler.categories.entries()).reduce((acc, [cat, cmds]) => {
                acc[cat] = cmds.length;
                return acc;
            }, {})
        };
    }

    /**
     * 🔄 إعادة تحميل الأوامر
     */
    reload() {
        return this.commandHandler.reloadCommands();
    }
}

module.exports = new CommandManager();