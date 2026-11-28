const { igdl } = require("ruhend-scraper");
const axios = require('axios');

// Store processed message IDs to prevent duplicates
const processedMessages = new Set();

// Function to extract unique media URLs with simple deduplication
function extractUniqueMedia(mediaData) {
    const uniqueMedia = [];
    const seenUrls = new Set();
    
    for (const media of mediaData) {
        if (!media.url) continue;
        
        // Only check for exact URL duplicates
        if (!seenUrls.has(media.url)) {
            seenUrls.add(media.url);
            uniqueMedia.push(media);
        }
    }
    
    return uniqueMedia;
}

// Function to download media as buffer
async function downloadMediaAsBuffer(url) {
    try {
        const response = await axios.get(url, {
            responseType: 'arraybuffer',
            timeout: 30000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });
        
        return Buffer.from(response.data);
    } catch (error) {
        console.error('Error downloading media:', error);
        return null;
    }
}

async function instagramCommand(sock, chatId, message, userMessage) {
    try {
        // Check if message has already been processed
        if (processedMessages.has(message.key.id)) {
            return;
        }
        
        // Add message ID to processed set
        processedMessages.add(message.key.id);
        
        // Clean up old message IDs after 5 minutes
        setTimeout(() => {
            processedMessages.delete(message.key.id);
        }, 5 * 60 * 1000);

        // Extract URL from command
        const url = userMessage.replace(/^\.(انستجرام|instagram|ig)\s+/i, '').trim();
        
        if (!url) {
            return await sock.sendMessage(chatId, { 
                text: "يرجى إرسال رابط إنستجرام للتحميل."
            }, { quoted: message });
        }

        // Check for various Instagram URL formats
        const instagramPatterns = [
            /https?:\/\/(?:www\.)?instagram\.com\//,
            /https?:\/\/(?:www\.)?instagr\.am\//,
            /https?:\/\/(?:www\.)?instagram\.com\/p\//,
            /https?:\/\/(?:www\.)?instagram\.com\/reel\//,
            /https?:\/\/(?:www\.)?instagram\.com\/tv\//,
            /https?:\/\/(?:www\.)?instagram\.com\/stories\//
        ];

        const isValidUrl = instagramPatterns.some(pattern => pattern.test(url));
        
        if (!isValidUrl) {
            return await sock.sendMessage(chatId, { 
                text: "هذا ليس رابط إنستجرام صالح. يرجى إرسال رابط منشور، ريل، أو ستوري صحيح."
            }, { quoted: message });
        }

        // إضافة تفاعل إيموجي
        await sock.sendMessage(chatId, {
            react: { text: '🔄', key: message.key }
        });

        // إرسال رسالة الانتظار
        const waitingMsg = await sock.sendMessage(chatId, { 
            text: '📥 جاري تحميل محتوى الإنستجرام...' 
        }, { quoted: message });

        const downloadData = await igdl(url);
        
        if (!downloadData || !downloadData.data || downloadData.data.length === 0) {
            await sock.chatModify({ delete: waitingMsg.key }, chatId);
            return await sock.sendMessage(chatId, { 
                text: "❌ لم يتم العثور على محتوى في الرابط. قد يكون المنشور خاصاً أو الرابط غير صالح."
            }, { quoted: message });
        }

        const mediaData = downloadData.data;
        
        // Simple deduplication - just remove exact URL duplicates
        const uniqueMedia = extractUniqueMedia(mediaData);
        
        // Limit to maximum 10 unique media items
        const mediaToDownload = uniqueMedia.slice(0, 10);
        
        if (mediaToDownload.length === 0) {
            await sock.chatModify({ delete: waitingMsg.key }, chatId);
            return await sock.sendMessage(chatId, { 
                text: "❌ لم يتم العثور على محتوى صالح للتحميل."
            }, { quoted: message });
        }

        // حذف رسالة الانتظار
        await sock.chatModify({ delete: waitingMsg.key }, chatId);

        // تغيير الإيموجي إلى التحميل
        await sock.sendMessage(chatId, {
            react: { text: '📥', key: message.key }
        });

        let successCount = 0;

        // Download all media as buffers
        for (let i = 0; i < mediaToDownload.length; i++) {
            try {
                const media = mediaToDownload[i];
                const mediaUrl = media.url;

                // تحميل الميديا كـ buffer
                const mediaBuffer = await downloadMediaAsBuffer(mediaUrl);
                
                if (!mediaBuffer || mediaBuffer.length < 1000) {
                    console.log(`❌ الملف ${i + 1} تالف أو فارغ`);
                    continue;
                }

                // Check if it's video or image
                const isVideo = /\.(mp4|mov|avi|mkv|webm)$/i.test(mediaUrl) || 
                              media.type === 'video' || 
                              url.includes('/reel/') || 
                              url.includes('/tv/') ||
                              url.includes('/stories/');

                if (isVideo) {
                    await sock.sendMessage(chatId, {
                        video: mediaBuffer,
                        mimetype: "video/mp4",
                        caption: i === 0 ? `📹 *محتوى إنستجرام*\n\n🎯 تم التحميل بواسطة *⚝بـ|ـوت↯العَبـ|ـاسـي⚝ بوت*` : ''
                    }, { quoted: i === 0 ? message : null });
                } else {
                    await sock.sendMessage(chatId, {
                        image: mediaBuffer,
                        caption: i === 0 ? `🖼️ *محتوى إنستجرام*\n\n🎯 تم التحميل بواسطة *⚝بـ|ـوت↯العَبـ|ـاسـي⚝ بوت*` : ''
                    }, { quoted: i === 0 ? message : null });
                }
                
                successCount++;
                
                // Add small delay between downloads to prevent rate limiting
                if (i < mediaToDownload.length - 1) {
                    await new Promise(resolve => setTimeout(resolve, 1500));
                }
                
            } catch (mediaError) {
                console.error(`❌ خطأ في تحميل الملف ${i + 1}:`, mediaError.message);
                
                // Fallback إلى الرابط المباشر
                try {
                    const media = mediaToDownload[i];
                    const mediaUrl = media.url;
                    const isVideo = /\.(mp4|mov|avi|mkv|webm)$/i.test(mediaUrl) || 
                                  media.type === 'video';

                    if (isVideo) {
                        await sock.sendMessage(chatId, {
                            video: { url: mediaUrl },
                            mimetype: "video/mp4",
                            caption: i === 0 ? `📹 *محتوى إنستجرام*\n\n🎯 تم التحميل بواسطة *⚝بـ|ـوت↯العَبـ|ـاسـي⚝ بوت*` : ''
                        }, { quoted: i === 0 ? message : null });
                    } else {
                        await sock.sendMessage(chatId, {
                            image: { url: mediaUrl },
                            caption: i === 0 ? `🖼️ *محتوى إنستجرام*\n\n🎯 تم التحميل بواسطة *⚝بـ|ـوت↯العَبـ|ـاسـي⚝ بوت*` : ''
                        }, { quoted: i === 0 ? message : null });
                    }
                    successCount++;
                } catch (fallbackError) {
                    console.error(`❌ فشل Fallback أيضاً للملف ${i + 1}`);
                }
            }
        }

        // تغيير الإيموجي إلى النجاح
        await sock.sendMessage(chatId, {
            react: { text: '✅', key: message.key }
        });

        if (successCount === 0) {
            await sock.sendMessage(chatId, { 
                text: "❌ فشل في تحميل أي محتوى. يرجى المحاولة برابط آخر."
            }, { quoted: message });
        }

    } catch (error) {
        console.error('❌ خطأ في أمر الإنستجرام:', error);
        
        await sock.sendMessage(chatId, {
            react: { text: '❌', key: message.key }
        });
        
        await sock.sendMessage(chatId, { 
            text: "❌ حدث خطأ أثناء معالجة الطلب. يرجى المحاولة مرة أخرى."
        }, { quoted: message });
    }
}

module.exports = instagramCommand;