const fs = require('fs');
const path = require('path');
const axios = require('axios');
const getUserData = require('../lib/userData/getUserData');
const updateUserData = require('../lib/userData/updateUserData');

// قناة البوت
const channelJid = global.channelLink || 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';
const channelName = '⚝بـ|ـوت↯العَبـ|ـاسـي⚝';
const channelLink = 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';

const DEFAULT_PROFILE_IMAGE = 'https://i.postimg.cc/tqbQxZcP/c8c75a230d652e70a57f364f2c3c20b9.jpg';

const channelInfo = {
    contextInfo: {
        forwardingScore: 1,
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
            newsletterJid: channelJid,
            newsletterName: channelName,
            serverMessageId: -1
        }
    }
};

function calculateLevel(exp) {
    return Math.floor(Math.sqrt(exp / 100)) + 1;
}

async function getProfileImage(sock, userId) {
    try {
        const ppUrl = await sock.profilePictureUrl(userId, 'image');
        if (ppUrl) {
            return ppUrl;
        }
        return DEFAULT_PROFILE_IMAGE;
    } catch (error) {
        return DEFAULT_PROFILE_IMAGE;
    }
}

function saveUserName(userId, userName) {
    try {
        const dataPath = path.join(__dirname, '../data/userData.json');
        let allData = {};
        
        if (fs.existsSync(dataPath)) {
            const rawData = fs.readFileSync(dataPath, 'utf8');
            if (rawData.trim()) {
                allData = JSON.parse(rawData);
            }
        }
        
        if (!allData[userId]) {
            allData[userId] = {};
        }
        
        if (!allData[userId].name || allData[userId].name !== userName) {
            allData[userId].name = userName;
            allData[userId].lastSeen = new Date().toISOString();
            fs.writeFileSync(dataPath, JSON.stringify(allData, null, 2));
            console.log(`✅ تم حفظ اسم المستخدم: ${userName} لـ ${userId}`);
        }
        
        return true;
    } catch (error) {
        console.error('❌ خطأ في حفظ اسم المستخدم:', error);
        return false;
    }
}

async function topMoneyCommand(sock, chatId, senderId, message) {
    try {
        console.log('🏆 جلب قائمة الأغنياء...');
        
        if (message.pushName) {
            saveUserName(senderId, message.pushName);
        }
        
        const dataPath = path.join(__dirname, '../data/userData.json');
        
        if (!fs.existsSync(dataPath)) {
            await sock.sendMessage(chatId, { 
                text: '❌ لا توجد بيانات مستخدمين حالياً!\n💡 ابدأ باللعب والمراسلة لإنشاء بياناتك',
                ...channelInfo
            }, { quoted: message });
            return;
        }
        
        const rawData = fs.readFileSync(dataPath, 'utf8');
        if (!rawData || rawData.trim() === '') {
            await sock.sendMessage(chatId, { 
                text: '❌ ملف البيانات فارغ!\n💡 ابدأ باللعب والمراسلة لإنشاء بياناتك',
                ...channelInfo
            }, { quoted: message });
            return;
        }
        
        const data = JSON.parse(rawData);
        const users = Object.entries(data);
        
        if (users.length === 0) {
            await sock.sendMessage(chatId, { 
                text: '❌ لا توجد بيانات مستخدمين حالياً!\n💡 ابدأ باللعب والمراسلة لإنشاء بياناتك',
                ...channelInfo
            }, { quoted: message });
            return;
        }
        
        const sortedUsers = users
            .filter(([userId, userData]) => {
                const totalWealth = (userData.exp || 0) + (userData.bank || 0);
                return totalWealth > 0;
            })
            .sort((a, b) => {
                const wealthA = (a[1].exp || 0) + (a[1].bank || 0);
                const wealthB = (b[1].exp || 0) + (b[1].bank || 0);
                return wealthB - wealthA;
            })
            .slice(0, 10);
        
        if (sortedUsers.length === 0) {
            await sock.sendMessage(chatId, { 
                text: '❌ لا توجد ثروات مسجلة بعد!\n💡 ابدأ باللعب والمراسلة لإنشاء بياناتك',
                ...channelInfo
            }, { quoted: message });
            return;
        }
        
        let topUserImage = DEFAULT_PROFILE_IMAGE;
        if (sortedUsers.length > 0) {
            topUserImage = await getProfileImage(sock, sortedUsers[0][0]);
        }
        
        let response = `╭━━━══━━❪🏆❫━━══━━━╮
┃ 🏆 ˼ أــغــنــى الــلــاعــبــيــن ╿↶ 🏆
`;
        
        sortedUsers.forEach((userEntry, index) => {
            const userId = userEntry[0];
            const userData = userEntry[1];
            const totalWealth = (userData.exp || 0) + (userData.bank || 0);
            const rank = index + 1;
            
            let medal = '🔸';
            if (rank === 1) medal = '🥇';
            else if (rank === 2) medal = '🥈';
            else if (rank === 3) medal = '🥉';
            
            const userName = userData.name || `مستخدم ${rank}`;
            
            response += `┃ ${medal} ${rank}. ${userName} - ${totalWealth.toLocaleString()} 💰\n`;
        });
        
        const currentUserData = getUserData(senderId);
        const currentWealth = (currentUserData.exp || 0) + (currentUserData.bank || 0);
        const currentRank = sortedUsers.findIndex(([userId]) => userId === senderId) + 1;
        
        response += `╰━━━══━━❪💰❫━━══━━━╯\n\n`;
        
        if (currentRank > 0) {
            response += `🎯 *ترتيبك:* ${currentRank}\n`;
        } else {
            response += `🎯 *ترتيبك:* غير مدرج\n`;
        }
        response += `💰 *ثروتك:* ${currentWealth.toLocaleString()} دولار\n\n`;
        response += `💡 *نصائح لزيادة ثروتك:*\n`;
        response += `• ارسل رسائل لربح النقود\n`;
        response += `• العب الألعاب (.help)\n`;
        response += `• استثمر في البنك (.بنك)`;

        await sock.sendMessage(chatId, { 
            image: { url: topUserImage },
            caption: response,
            ...channelInfo
        }, { quoted: message });

    } catch (error) {
        console.error('❌ خطأ في أمر توب الفلوس:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ في عرض قائمة الأغنياء. حاول مرة أخرى.'
        }, { quoted: message });
    }
}

async function bankCommand(sock, chatId, senderId, message) {
    try {
        console.log(`🏦 طلب بنك من: ${senderId}`);
        
        if (message.pushName) {
            saveUserName(senderId, message.pushName);
        }
        
        const userData = getUserData(senderId);
        const level = calculateLevel(userData.exp || 0);
        const profileImage = await getProfileImage(sock, senderId);
        
        let wealth = '🪙 *مفلس* 😭';
        const totalWealth = (userData.exp || 0) + (userData.bank || 0);
        
        if (totalWealth > 3000) wealth = '💼 *فقير* 😞';
        if (totalWealth > 10000) wealth = '🧑‍💼 *موظف*';
        if (totalWealth > 50000) wealth = '👨‍💼 *مدير*';
        if (totalWealth > 100000) wealth = '🤴🏼 *رجل أعمال*';
        if (totalWealth > 500000) wealth = '💸 *غني*';
        if (totalWealth > 1000000) wealth = '🤑 *مليونير*';
        if (totalWealth > 5000000) wealth = '💰 *ملياردير*';
        if (totalWealth > 10000000) wealth = '👑 *امبراطور*';

        const response = `╭━━━══━━❪🏦❫━━══━━━╮
┃ 💎 ˼ الــــبــــنــــك ╿↶ 💎
┃ 🎀 الاسم: ${message.pushName || 'مستخدم'}
┃ 💰 الرصيد: ${userData.bank || 0} دولار
┃ 💵 النقود: ${userData.exp || 0} دولار
┃ 💸 الإجمالي: ${totalWealth} دولار
┃ 🎖 الثروة: ${wealth}
┃ ⭐ المستوى: ${level}
┃ 💬 الرسائل: ${userData.messages || 0}
╰━━━══━━❪🏦❫━━══━━━╯
┃ 📜 نصائح مالية:
┃ 🏦 اكتب ⟪ .إيداع ⟫ لإيداع المال في البنك!
┃ 💸 اكتب ⟪ .سحب ⟫ لسحب الأموال!
┃ 💼 اكتب ⟪ .محفظة ⟫ لرؤية نقودك!
┃ 🏆 اكتب ⟪ .توب فلوس ⟫ لرؤية الأغنياء!
┃ 🎮 العب ألعاب لزيادة رصيدك!
╰━━━══━━❪💳❫━━══━━━╯`;

        await sock.sendMessage(chatId, { 
            image: { url: profileImage },
            caption: response,
            ...channelInfo
        }, { quoted: message });

    } catch (error) {
        console.error('❌ خطأ في أمر البنك:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ في عرض معلومات البنك. حاول مرة أخرى.'
        }, { quoted: message });
    }
}

async function walletCommand(sock, chatId, senderId, message) {
    try {
        if (message.pushName) {
            saveUserName(senderId, message.pushName);
        }
        
        const userData = getUserData(senderId);
        const level = calculateLevel(userData.exp || 0);
        const totalWealth = (userData.exp || 0) + (userData.bank || 0);
        const expForNextLevel = (level * level * 100) - (userData.exp || 0);
        const progress = Math.min(100, Math.floor(((userData.exp || 0) / (level * level * 100)) * 100));
        const profileImage = await getProfileImage(sock, senderId);

        const response = `╭━━━══━━❪💳❫━━══━━━╮
┃ 💰 ˼ الــمــحــفــظــة ╿↶ 💰
┃ 🎀 الاسم: ${message.pushName || 'مستخدم'}
┃ 💵 الرصيد النقدي: ${userData.exp || 0} دولار
┃ 🏦 الرصيد في البنك: ${userData.bank || 0} دولار
┃ 💸 إجمالي الثروة: ${totalWealth} دولار
┃ ⭐ المستوى: ${level}
┃ 💬 الرسائل: ${userData.messages || 0}
╰━━━══━━❪💳❫━━══━━━╯
┃ 📊 تقدم للمستوى التالي:
┃ 🎯 تحتاج ${expForNextLevel} XP للوصول للمستوى ${level + 1}
┃ 📈 التقدم: ${progress}%
╰━━━══━━❪🚀❫━━══━━━╯`;

        await sock.sendMessage(chatId, { 
            image: { url: profileImage },
            caption: response,
            ...channelInfo
        }, { quoted: message });

    } catch (error) {
        console.error('❌ خطأ في أمر المحفظة:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ في عرض المحفظة. حاول مرة أخرى.'
        }, { quoted: message });
    }
}

async function levelCommand(sock, chatId, senderId, message) {
    try {
        if (message.pushName) {
            saveUserName(senderId, message.pushName);
        }
        
        const userData = getUserData(senderId);
        const currentLevel = calculateLevel(userData.exp || 0);
        const expForNextLevel = (currentLevel * currentLevel * 100) - (userData.exp || 0);
        const progress = Math.min(100, Math.floor(((userData.exp || 0) / (currentLevel * currentLevel * 100)) * 100));
        const profileImage = await getProfileImage(sock, senderId);
        
        const progressBar = '█'.repeat(Math.floor(progress / 10)) + '▒'.repeat(10 - Math.floor(progress / 10));

        const response = `╭━━━══━━❪⭐❫━━══━━━╮
┃ 🎯 ˼ مــســتــوى الــلــعــب ╿↶ 🎯
┃ 🎀 الاسم: ${message.pushName || 'مستخدم'}
┃ ⭐ المستوى الحالي: ${currentLevel}
┃ ✨ الخبرة: ${userData.exp || 0} XP
┃ 🎯 التقدم: ${progress}%
┃ ${progressBar}
┃ 📈 للوصول للمستوى ${currentLevel + 1}:
┃ 🎁 تحتاج ${expForNextLevel} XP إضافية
╰━━━══━━❪⭐❫━━══━━━╯
┃ 💡 نصائح للتقدم:
┃ 💬 ارسل رسائل لزيادة خبرتك!
┃ 🎮 العب ألعاب البوت!
┃ 💰 استثمر في البنك!
╰━━━══━━❪🚀❫━━══━━━╯`;

        await sock.sendMessage(chatId, { 
            image: { url: profileImage },
            caption: response,
            ...channelInfo
        }, { quoted: message });

    } catch (error) {
        console.error('❌ خطأ في أمر المستوى:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ في عرض المستوى. حاول مرة أخرى.'
        }, { quoted: message });
    }
}

async function depositCommand(sock, chatId, senderId, amount, message) {
    try {
        if (message.pushName) {
            saveUserName(senderId, message.pushName);
        }
        
        const userData = getUserData(senderId);
        
        if (!amount) {
            await sock.sendMessage(chatId, { 
                text: '❌ يرجى إدخال مبلغ للإيداع!\n\nمثال: `.إيداع 1000`\nأو `.إيداع كلشي` لإيداع كل ما تملك'
            }, { quoted: message });
            return;
        }

        let depositAmount;
        
        if (amount.toLowerCase() === 'كلشي' || amount === 'الكل') {
            depositAmount = userData.exp || 0;
        } else {
            depositAmount = parseInt(amount);
        }
        
        if (isNaN(depositAmount) || depositAmount <= 0) {
            await sock.sendMessage(chatId, { 
                text: '❌ يرجى إدخال مبلغ صحيح للإيداع!\n\nمثال: `.إيداع 1000`\nأو `.إيداع كلشي` لإيداع كل ما تملك'
            }, { quoted: message });
            return;
        }

        if (depositAmount > (userData.exp || 0)) {
            await sock.sendMessage(chatId, { 
                text: `❌ لا تملك نقود كافية للإيداع!\n\n💵 نقودك الحالية: ${userData.exp || 0} دولار\n💰 المبلغ المطلوب: ${depositAmount} دولار`
            }, { quoted: message });
            return;
        }

        userData.exp = (userData.exp || 0) - depositAmount;
        userData.bank = (userData.bank || 0) + depositAmount;
        updateUserData(senderId, userData);

        await sock.sendMessage(chatId, { 
            text: `✅ *تم الإيداع بنجاح!*\n\n💰 المبلغ المودع: ${depositAmount} دولار\n💳 الرصيد الجديد في البنك: ${userData.bank} دولار\n💵 النقود المتبقية: ${userData.exp} دولار`
        }, { quoted: message });

    } catch (error) {
        console.error('❌ خطأ في أمر الإيداع:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ في عملية الإيداع. حاول مرة أخرى.'
        }, { quoted: message });
    }
}

async function withdrawCommand(sock, chatId, senderId, amount, message) {
    try {
        if (message.pushName) {
            saveUserName(senderId, message.pushName);
        }
        
        const userData = getUserData(senderId);
        
        if (!amount) {
            await sock.sendMessage(chatId, { 
                text: '❌ يرجى إدخال مبلغ للسحب!\n\nمثال: `.سحب 1000`\nأو `.سحب كلشي` لسحب كل ما في البنك'
            }, { quoted: message });
            return;
        }

        let withdrawAmount;
        
        if (amount.toLowerCase() === 'كلشي' || amount === 'الكل') {
            withdrawAmount = userData.bank || 0;
        } else {
            withdrawAmount = parseInt(amount);
        }
        
        if (isNaN(withdrawAmount) || withdrawAmount <= 0) {
            await sock.sendMessage(chatId, { 
                text: '❌ يرجى إدخال مبلغ صحيح للسحب!\n\nمثال: `.سحب 1000`\nأو `.سحب كلشي` لسحب كل ما في البنك'
            }, { quoted: message });
            return;
        }

        if (withdrawAmount > (userData.bank || 0)) {
            await sock.sendMessage(chatId, { 
                text: `❌ لا تملك رصيد كافي في البنك!\n\n💰 رصيدك في البنك: ${userData.bank || 0} دولار\n💸 المبلغ المطلوب: ${withdrawAmount} دولار`
            }, { quoted: message });
            return;
        }

        userData.bank = (userData.bank || 0) - withdrawAmount;
        userData.exp = (userData.exp || 0) + withdrawAmount;
        updateUserData(senderId, userData);

        await sock.sendMessage(chatId, { 
            text: `✅ *تم السحب بنجاح!*\n\n💸 المبلغ المسحوب: ${withdrawAmount} دولار\n💰 الرصيد الجديد في البنك: ${userData.bank} دولار\n💵 النقود الجديدة: ${userData.exp} دولار`
        }, { quoted: message });

    } catch (error) {
        console.error('❌ خطأ في أمر السحب:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ في عملية السحب. حاول مرة أخرى.'
        }, { quoted: message });
    }
}

// ⭐⭐⭐ الدالة المطلوبة للألعاب ⭐⭐⭐
async function addMoneyFromGame(userId, amount, gameName) {
    try {
        console.log(`💰 محاولة إضافة ${amount} نقطة لـ ${userId} من ${gameName}`);
        
        const userData = getUserData(userId);
        
        if (!userData || Object.keys(userData).length === 0) {
            const newData = {
                exp: amount,
                bank: 0,
                messages: 0,
                gamesPlayed: 1,
                gamesWon: 1
            };
            updateUserData(userId, newData);
            console.log(`✅ ${amount} نقطة مضافة لـ ${userId} من ${gameName} (مستخدم جديد)`);
            return { 
                success: true, 
                newBalance: amount,
                expGained: Math.floor(amount / 10),
                level: 1
            };
        }
        
        userData.exp = (userData.exp || 0) + amount;
        userData.gamesPlayed = (userData.gamesPlayed || 0) + 1;
        userData.gamesWon = (userData.gamesWon || 0) + 1;
        
        const expGained = Math.floor(amount / 10);
        userData.exp += expGained;
        
        const newLevel = Math.floor(Math.sqrt((userData.exp || 0) / 100)) + 1;
        
        updateUserData(userId, userData);
        
        console.log(`✅ ${amount} نقطة مضافة لـ ${userId} من ${gameName}`);
        return { 
            success: true, 
            newBalance: userData.exp || 0,
            expGained: expGained,
            level: newLevel
        };
        
    } catch (error) {
        console.error('❌ خطأ في إضافة النقاط:', error);
        return { success: false, error: error.message };
    }
}

// ⭐⭐⭐ تحديث الـ module.exports ⭐⭐⭐
module.exports = {
    bankCommand,
    depositCommand,
    withdrawCommand,
    walletCommand,
    levelCommand,
    topMoneyCommand,
    saveUserName,
    getProfileImage,
    addMoneyFromGame // ✅ هذا هو المطلوب
};