const axios = require('axios');

// Store processed message IDs to prevent duplicates
const processedMessages = new Set();

async function tiktokCommand(sock, chatId, message, userMessage) {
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

        const text = userMessage.replace(/^\.(تيك|tiktok|tt)\s+/i, '').trim();
        
        if (!text) {
            return await sock.sendMessage(chatId, { 
                text: "❀ يرجى إدخال مصطلح البحث أو رابط تيك توك."
            }, { quoted: message });
        }

        const isUrl = /(?:https:?\/{2})?(?:www\.|vm\.|vt\.|t\.)?tiktok\.com\/([^\s&]+)/gi.test(text);
        
        try {
            // إضافة تفاعل إيموجي
            await sock.sendMessage(chatId, { 
                react: { text: "🕒", key: message.key } 
            });

            if (isUrl) {
                // تحميل فيديو من رابط
                const res = await axios.get(`https://www.tikwm.com/api/?url=${encodeURIComponent(text)}&hd=1`);
                const data = res.data?.data;
                
                if (!data?.play) {
                    return await sock.sendMessage(chatId, { 
                        text: "ꕥ رابط غير صالح أو بدون محتوى قابل للتحميل."
                    }, { quoted: message });
                }

                const { title, duration, author, created_at, type, images, music, play } = data;
                const caption = createCaption(title, author, duration, created_at);

                if (type === 'image' && Array.isArray(images)) {
                    // إرسال صور متعددة
                    for (let i = 0; i < images.length; i++) {
                        try {
                            const imageResponse = await axios.get(images[i], {
                                responseType: 'arraybuffer',
                                timeout: 30000
                            });
                            
                            const imageBuffer = Buffer.from(imageResponse.data);
                            
                            await sock.sendMessage(chatId, {
                                image: imageBuffer,
                                caption: i === 0 ? caption : ''
                            }, { quoted: i === 0 ? message : null });
                            
                            // انتظار بين الصور
                            if (i < images.length - 1) {
                                await new Promise(resolve => setTimeout(resolve, 1000));
                            }
                        } catch (imageError) {
                            console.error(`فشل تحميل الصورة ${i + 1}:`, imageError.message);
                        }
                    }

                    // إرسال الموسيقى إذا كانت متوفرة
                    if (music) {
                        try {
                            const musicResponse = await axios.get(music, {
                                responseType: 'arraybuffer',
                                timeout: 30000
                            });
                            
                            const musicBuffer = Buffer.from(musicResponse.data);
                            
                            await sock.sendMessage(chatId, {
                                audio: musicBuffer,
                                mimetype: 'audio/mp4',
                                fileName: 'tiktok_audio.mp4'
                            }, { quoted: message });
                        } catch (musicError) {
                            console.error("فشل تحميل الموسيقى:", musicError.message);
                        }
                    }
                } else {
                    // إرسال فيديو
                    try {
                        const videoResponse = await axios.get(play, {
                            responseType: 'arraybuffer',
                            timeout: 60000,
                            maxContentLength: 100 * 1024 * 1024
                        });
                        
                        const videoBuffer = Buffer.from(videoResponse.data);
                        
                        await sock.sendMessage(chatId, {
                            video: videoBuffer,
                            caption: caption
                        }, { quoted: message });
                    } catch (videoError) {
                        console.error("فشل تحميل الفيديو:", videoError.message);
                        // Fallback إلى الرابط
                        await sock.sendMessage(chatId, {
                            video: { url: play },
                            caption: caption
                        }, { quoted: message });
                    }
                }
            } else {
                // بحث عن فيديوهات
                const res = await axios({
                    method: 'POST',
                    url: 'https://tikwm.com/api/feed/search',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                        'Cookie': 'current_language=en',
                        'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36'
                    },
                    data: {
                        keywords: text,
                        count: 20,
                        cursor: 0,
                        HD: 1
                    }
                });

                const results = res.data?.data?.videos?.filter(v => v.play) || [];
                
                if (results.length < 2) {
                    return await sock.sendMessage(chatId, { 
                        text: "ꕥ يلزم وجود نتيجتين صالحتين على الأقل مع محتوى."
                    }, { quoted: message });
                }

                // إرسال أول 5 فيديوهات من نتائج البحث
                const maxVideos = 5;
                let sentCount = 0;

                for (let i = 0; i < Math.min(results.length, maxVideos); i++) {
                    try {
                        const video = results[i];
                        const videoResponse = await axios.get(video.play, {
                            responseType: 'arraybuffer',
                            timeout: 60000,
                            maxContentLength: 100 * 1024 * 1024
                        });
                        
                        const videoBuffer = Buffer.from(videoResponse.data);
                        const caption = createSearchCaption(video);
                        
                        await sock.sendMessage(chatId, {
                            video: videoBuffer,
                            caption: caption
                        }, { quoted: i === 0 ? message : null });
                        
                        sentCount++;
                        
                        // انتظار بين الفيديوهات
                        if (i < Math.min(results.length, maxVideos) - 1) {
                            await new Promise(resolve => setTimeout(resolve, 2000));
                        }
                    } catch (videoError) {
                        console.error(`فشل تحميل الفيديو ${i + 1}:`, videoError.message);
                        continue;
                    }
                }

                if (sentCount === 0) {
                    return await sock.sendMessage(chatId, { 
                        text: "❌ فشل في تحميل أي فيديو من نتائج البحث."
                    }, { quoted: message });
                }
            }

            // تغيير الإيموجي إلى النجاح
            await sock.sendMessage(chatId, { 
                react: { text: "✅", key: message.key } 
            });

        } catch (error) {
            console.error('خطأ في أمر تيك توك:', error);
            
            await sock.sendMessage(chatId, { 
                react: { text: "❌", key: message.key } 
            });
            
            await sock.sendMessage(chatId, { 
                text: `⚠︎ حدثت مشكلة.\n\n${error.message}`
            }, { quoted: message });
        }
    } catch (error) {
        console.error('خطأ عام في أمر تيك توك:', error);
        await sock.sendMessage(chatId, { 
            text: "حدث خطأ أثناء معالجة الطلب. يرجى المحاولة مرة أخرى لاحقًا."
        }, { quoted: message });
    }
}

// دالة لإنشاء تسمية للفيديو
function createCaption(title, author, duration, created_at = '') {
    return `❀ *العنوان ›* \`${title || 'غير متوفر'}\`\n> ☕︎ المؤلف › *${author?.nickname || author?.unique_id || 'غير متوفر'}*\n> ✰ المدة › *${duration || 'غير متوفر'}s*${created_at ? `\n> ☁︎ أنشئ » ${created_at}` : ''}\n> 𝅘𝅥𝅮 الموسيقى » [${author?.nickname || author?.unique_id || 'غير متوفر'}] original sound - ${author?.unique_id || 'unknown'}`;
}

// دالة لإنشاء تسمية للبحث
function createSearchCaption(data) {
    return `❀ العنوان › ${data.title || 'غير متوفر'}\n\n☕︎ المؤلف › ${data.author?.nickname || 'غير معروف'} ${data.author?.unique_id ? `@${data.author.unique_id}` : ''}\n✧︎ المدة › ${data.duration || 'غير متوفر'}\n𝅘𝅥𝅮 الموسيقى › ${data.music?.title || `[${data.author?.nickname || 'غير متوفر'}] original sound - ${data.author?.unique_id || 'unknown'}`}`;
}

module.exports = tiktokCommand;