const fs = require('fs');
const path = require('path');
const { tmpdir } = require('os');
const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
const { writeFile } = require('fs/promises');

const messageStore = new Map();
const CONFIG_PATH = path.join(__dirname, '../data/antidelete.json');
const TEMP_MEDIA_DIR = path.join(__dirname, '../tmp');

// Ensure tmp dir exists
if (!fs.existsSync(TEMP_MEDIA_DIR)) {
    fs.mkdirSync(TEMP_MEDIA_DIR, { recursive: true });
}

// Function to get folder size in MB
const getFolderSizeInMB = (folderPath) => {
    try {
        const files = fs.readdirSync(folderPath);
        let totalSize = 0;

        for (const file of files) {
            const filePath = path.join(folderPath, file);
            if (fs.statSync(filePath).isFile()) {
                totalSize += fs.statSync(filePath).size;
            }
        }

        return totalSize / (1024 * 1024);
    } catch (err) {
        console.error('Error getting folder size:', err);
        return 0;
    }
};

// Function to clean temp folder if size exceeds 200MB
const cleanTempFolderIfLarge = () => {
    try {
        const sizeMB = getFolderSizeInMB(TEMP_MEDIA_DIR);
        
        if (sizeMB > 200) {
            const files = fs.readdirSync(TEMP_MEDIA_DIR);
            for (const file of files) {
                const filePath = path.join(TEMP_MEDIA_DIR, file);
                fs.unlinkSync(filePath);
            }
        }
    } catch (err) {
        console.error('Temp cleanup error:', err);
    }
};

// Start periodic cleanup check every 1 minute
setInterval(cleanTempFolderIfLarge, 60 * 1000);

// Load config
function loadAntideleteConfig() {
    try {
        if (!fs.existsSync(CONFIG_PATH)) return { enabled: false };
        return JSON.parse(fs.readFileSync(CONFIG_PATH));
    } catch {
        return { enabled: false };
    }
}

// Save config
function saveAntideleteConfig(config) {
    try {
        fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
    } catch (err) {
        console.error('Config save error:', err);
    }
}

// Command Handler - للمشرفين فقط
async function handleAntideleteCommand(sock, chatId, senderId, userMessage, message) {
    try {
        // التحقق من أن الأمر في مجموعة
        if (!chatId.endsWith('@g.us')) {
            await sock.sendMessage(chatId, { 
                text: '❌ هذا الأمر للمجموعات فقط!'
            });
            return;
        }

        // التحقق من صلاحيات المستخدم (مشرف فقط)
        const isAdminHelper = require('../lib/isAdmin');
        const { isSenderAdmin } = await isAdminHelper(sock, chatId, senderId);
        
        if (!isSenderAdmin) {
            return sock.sendMessage(chatId, { 
                text: '❌ فقط المشرفين يمكنهم استخدام هذا الأمر!'
            }, { quoted: message });
        }

        const config = loadAntideleteConfig();
        const match = userMessage.split(' ').slice(1).join(' ');

        if (!match) {
            return sock.sendMessage(chatId, {
                text: `⚡ *مضاد الحذف*\n\nالحالة: ${config.enabled ? '✅ مفعل' : '❌ معطل'}\n\n` +
                      `• .مضاد-حذف تشغيل - تفعيل\n` +
                      `• .مضاد-حذف ايقاف - إيقاف`
            }, { quoted: message });
        }

        if (match === 'تشغيل' || match === 'on') {
            config.enabled = true;
            saveAntideleteConfig(config);
            return sock.sendMessage(chatId, { 
                text: '✅ تم تفعيل مضاد الحذف' 
            }, { quoted: message });
        } else if (match === 'ايقاف' || match === 'off') {
            config.enabled = false;
            saveAntideleteConfig(config);
            return sock.sendMessage(chatId, { 
                text: '✅ تم إيقاف مضاد الحذف' 
            }, { quoted: message });
        } else {
            return sock.sendMessage(chatId, { 
                text: '❌ أمر غير صحيح. استخدم .مضاد-حذف للمساعدة' 
            }, { quoted: message });
        }
    } catch (error) {
        console.error('❌ خطأ في أمر مضاد الحذف:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ في معالجة الأمر'
        }, { quoted: message });
    }
}

// Store incoming messages
async function storeMessage(sock, message) {
    try {
        const config = loadAntideleteConfig();
        if (!config.enabled) return;

        if (!message.key?.id) return;

        const messageId = message.key.id;
        let content = '';
        let mediaType = '';
        let mediaPath = '';
        let isViewOnce = false;

        const sender = message.key.participant || message.key.remoteJid;

        // Detect content (including view-once wrappers)
        const viewOnceContainer = message.message?.viewOnceMessageV2?.message || message.message?.viewOnceMessage?.message;
        if (viewOnceContainer) {
            if (viewOnceContainer.imageMessage) {
                mediaType = 'image';
                content = viewOnceContainer.imageMessage.caption || '';
                const buffer = await downloadContentFromMessage(viewOnceContainer.imageMessage, 'image');
                mediaPath = path.join(TEMP_MEDIA_DIR, `${messageId}.jpg`);
                await writeFile(mediaPath, buffer);
                isViewOnce = true;
            } else if (viewOnceContainer.videoMessage) {
                mediaType = 'video';
                content = viewOnceContainer.videoMessage.caption || '';
                const buffer = await downloadContentFromMessage(viewOnceContainer.videoMessage, 'video');
                mediaPath = path.join(TEMP_MEDIA_DIR, `${messageId}.mp4`);
                await writeFile(mediaPath, buffer);
                isViewOnce = true;
            }
        } else if (message.message?.conversation) {
            content = message.message.conversation;
        } else if (message.message?.extendedTextMessage?.text) {
            content = message.message.extendedTextMessage.text;
        } else if (message.message?.imageMessage) {
            mediaType = 'image';
            content = message.message.imageMessage.caption || '';
            const buffer = await downloadContentFromMessage(message.message.imageMessage, 'image');
            mediaPath = path.join(TEMP_MEDIA_DIR, `${messageId}.jpg`);
            await writeFile(mediaPath, buffer);
        } else if (message.message?.stickerMessage) {
            mediaType = 'sticker';
            const buffer = await downloadContentFromMessage(message.message.stickerMessage, 'sticker');
            mediaPath = path.join(TEMP_MEDIA_DIR, `${messageId}.webp`);
            await writeFile(mediaPath, buffer);
        } else if (message.message?.videoMessage) {
            mediaType = 'video';
            content = message.message.videoMessage.caption || '';
            const buffer = await downloadContentFromMessage(message.message.videoMessage, 'video');
            mediaPath = path.join(TEMP_MEDIA_DIR, `${messageId}.mp4`);
            await writeFile(mediaPath, buffer);
        } else if (message.message?.audioMessage) {
            mediaType = 'audio';
            const mime = message.message.audioMessage.mimetype || '';
            const ext = mime.includes('mpeg') ? 'mp3' : (mime.includes('ogg') ? 'ogg' : 'mp3');
            const buffer = await downloadContentFromMessage(message.message.audioMessage, 'audio');
            mediaPath = path.join(TEMP_MEDIA_DIR, `${messageId}.${ext}`);
            await writeFile(mediaPath, buffer);
        }

        messageStore.set(messageId, {
            content,
            mediaType,
            mediaPath,
            sender,
            group: message.key.remoteJid.endsWith('@g.us') ? message.key.remoteJid : null,
            timestamp: new Date().toISOString()
        });

        // Anti-ViewOnce: forward to group admins only
        if (isViewOnce && mediaType && fs.existsSync(mediaPath)) {
            try {
                const groupMetadata = await sock.groupMetadata(message.key.remoteJid);
                const admins = groupMetadata.participants
                    .filter(p => p.admin === 'admin' || p.admin === 'superadmin')
                    .map(p => p.id);
                
                const senderName = sender.split('@')[0];
                const mediaOptions = {
                    caption: `*📷 صورة عرض مرة*\nمن: @${senderName}`,
                    mentions: [sender, ...admins]
                };

                for (const admin of admins) {
                    try {
                        if (mediaType === 'image') {
                            await sock.sendMessage(admin, { image: { url: mediaPath }, ...mediaOptions });
                        } else if (mediaType === 'video') {
                            await sock.sendMessage(admin, { video: { url: mediaPath }, ...mediaOptions });
                        }
                    } catch (e) {}
                }

                try { fs.unlinkSync(mediaPath); } catch {}
            } catch (e) {}
        }

    } catch (err) {
        console.error('storeMessage error:', err);
    }
}

// Handle message deletion
async function handleMessageRevocation(sock, revocationMessage) {
    try {
        const config = loadAntideleteConfig();
        if (!config.enabled) return;

        const messageId = revocationMessage.message.protocolMessage.key.id;
        const deletedBy = revocationMessage.participant || revocationMessage.key.participant || revocationMessage.key.remoteJid;
        const groupId = revocationMessage.key.remoteJid;

        if (!groupId.endsWith('@g.us')) return;

        const original = messageStore.get(messageId);
        if (!original) return;

        const groupMetadata = await sock.groupMetadata(groupId);
        const admins = groupMetadata.participants
            .filter(p => p.admin === 'admin' || p.admin === 'superadmin')
            .map(p => p.id);

        const sender = original.sender;
        const senderName = sender.split('@')[0];
        const groupName = groupMetadata.subject;

        const time = new Date().toLocaleString('ar-SA', {
            timeZone: 'Asia/Riyadh',
            hour12: true, hour: '2-digit', minute: '2-digit', second: '2-digit',
            day: '2-digit', month: '2-digit', year: 'numeric'
        });

        let text = `⚡ *تقرير مضاد الحذف*\n\n` +
            `🗑️ *تم الحذف بواسطة:* @${deletedBy.split('@')[0]}\n` +
            `👤 *المرسل:* @${senderName}\n` +
            `📱 *الرقم:* ${sender}\n` +
            `🕒 *الوقت:* ${time}\n` +
            `👥 *المجموعة:* ${groupName}\n`;

        if (original.content) {
            text += `\n💬 *الرسالة المحذوفة:*\n${original.content}`;
        }

        for (const admin of admins) {
            try {
                await sock.sendMessage(admin, {
                    text,
                    mentions: [deletedBy, sender]
                });

                if (original.mediaType && fs.existsSync(original.mediaPath)) {
                    const mediaOptions = {
                        caption: `*${original.mediaType} محذوف*\nمن: @${senderName}`,
                        mentions: [sender]
                    };

                    switch (original.mediaType) {
                        case 'image':
                            await sock.sendMessage(admin, {
                                image: { url: original.mediaPath },
                                ...mediaOptions
                            });
                            break;
                        case 'sticker':
                            await sock.sendMessage(admin, {
                                sticker: { url: original.mediaPath },
                                ...mediaOptions
                            });
                            break;
                        case 'video':
                            await sock.sendMessage(admin, {
                                video: { url: original.mediaPath },
                                ...mediaOptions
                            });
                            break;
                        case 'audio':
                            await sock.sendMessage(admin, {
                                audio: { url: original.mediaPath },
                                mimetype: 'audio/mpeg',
                                ptt: false,
                                ...mediaOptions
                            });
                            break;
                    }
                }
            } catch (err) {
                console.error('Error sending to admin:', err);
            }
        }

        try {
            if (original.mediaPath && fs.existsSync(original.mediaPath)) {
                fs.unlinkSync(original.mediaPath);
            }
        } catch (err) {}

        messageStore.delete(messageId);

    } catch (err) {
        console.error('handleMessageRevocation error:', err);
    }
}

module.exports = {
    handleAntideleteCommand,
    handleMessageRevocation,
    storeMessage
};