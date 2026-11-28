// أضف هذا في ملف commands/soundcloud.js
async function soundcloudCommand(sock, chatId, message, userId, query) {
    try {
        await sock.sendMessage(chatId, { 
            text: `🔍 *أبحث في SoundCloud عن:*\n"${query}"\n\n💡 *يمكنك:*\n• فتح SoundCloud وتشغيل الأغنية\n• البحث في يوتيوب: .فيديو ${query}\n• استخدام تطبيق SoundCloud الرسمي`
        }, { quoted: message });
    } catch (error) {
        await sock.sendMessage(chatId, { 
            text: `❌ فشل البحث في SoundCloud\n💡 جرب: .فيديو ${query}`
        }, { quoted: message });
    }
}

module.exports = soundcloudCommand;