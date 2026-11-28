const fs = require('fs');
const path = require('path');

const warningsFilePath = path.join(__dirname, '..', 'data', 'warnings.json');

function loadWarnings() {
    try {
        if (!fs.existsSync(warningsFilePath)) {
            const dir = path.dirname(warningsFilePath);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
            fs.writeFileSync(warningsFilePath, JSON.stringify({}), 'utf8');
        }
        const data = fs.readFileSync(warningsFilePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('❌ خطأ في تحميل بيانات الإنذارات:', error);
        return {};
    }
}

async function warningsCommand(sock, chatId, mentionedJidList, message) {
    const warnings = loadWarnings();

    if (mentionedJidList.length === 0) {
        await sock.sendMessage(chatId, { 
            text: '⚠️ *يا معلم* ⚠️\n\nتذكر الشخص الي عايز تشوف إنذاراته! 📝',
            quoted: message
        });
        return;
    }

    const userToCheck = mentionedJidList[0];
    const warningCount = warnings[userToCheck] || 0;

    let responseText = '';
    
    if (warningCount === 0) {
        responseText = `🎉 *مبروك!* 🎉\n\nهذا المستخدم نظيف وماعنده أي إنذارات! ✨\n\nدا يبقى ولد كويس! 😎`;
    } else if (warningCount === 1) {
        responseText = `⚠️ *انتباه!* ⚠️\n\nالمستخدم عنده *إنذار واحد* بس! 📌\n\nمش مشكلة كبرة! 😅`;
    } else if (warningCount === 2) {
        responseText = `🔔 *تحذير!* 🔔\n\nالمستخدم عنده *${warningCount} إنذارات*! 🚨\n\nخليه يحافظ عشان ميخشش في الورطة! 🤔`;
    } else if (warningCount === 3) {
        responseText = `🚨 *خطر!* 🚨\n\nالمستخدم عنده *${warningCount} إنذارات*! 💀\n\nدا على وشك الطرد يا جماعة! ⚡`;
    } else {
        responseText = `💀 *يا ساتر!* 💀\n\nالمستخدم عنده *${warningCount} إنذارات*! 😱\n\nدا ريس المشاكل في الجروب! 🎪`;
    }

    await sock.sendMessage(chatId, { 
        text: responseText,
        quoted: message
    });
}

module.exports = warningsCommand;