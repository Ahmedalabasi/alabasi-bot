const axios = require('axios');

async function pinterestCommand(sock, chatId, message, userMessage) {
    try {
        const text = userMessage.replace(/^\.(بينتريست|pinterest|pin)\s+/i, '').trim();
        
        if (!text) {
            return await sock.sendMessage(chatId, { 
                text: "❀ يرجى إدخال ما تريد البحث عنه في Pinterest."
            }, { quoted: message });
        }

        try {
            // إضافة تفاعل إيموجي
            await sock.sendMessage(chatId, { 
                react: { text: "🕒", key: message.key } 
            });

            if (text.includes("https://")) {
                // استخدام API بديل للروابط
                const result = await dlPinterestAPI(text);
                
                if (!result || !result.download) {
                    return await sock.sendMessage(chatId, { 
                        text: "❌ فشل في تحميل الرابط. يرجى استخدام البحث بدلاً من ذلك."
                    }, { quoted: message });
                }

                const isVideo = result.download.includes(".mp4");
                
                try {
                    const mediaResponse = await axios.get(result.download, {
                        responseType: 'arraybuffer',
                        timeout: 30000
                    });
                    
                    const mediaBuffer = Buffer.from(mediaResponse.data);
                    
                    await sock.sendMessage(chatId, {
                        [isVideo ? "video" : "image"]: mediaBuffer,
                        caption: result.title || "Pinterest"
                    }, { quoted: message });

                } catch (mediaError) {
                    // Fallback إلى الرابط
                    await sock.sendMessage(chatId, {
                        [isVideo ? "video" : "image"]: { url: result.download },
                        caption: result.title || "Pinterest"
                    }, { quoted: message });
                }

            } else {
                // بحث عن صور (بدون cheerio)
                const results = await searchPins(text);
                
                if (!results.length) {
                    return await sock.sendMessage(chatId, { 
                        text: `ꕥ لم يتم العثور على نتائج لـ "${text}".`
                    }, { quoted: message });
                }

                // إرسال أول 5 صور
                const maxImages = 5;
                let sentCount = 0;

                for (let i = 0; i < Math.min(results.length, maxImages); i++) {
                    try {
                        const img = results[i];
                        const imageUrl = img.image_large_url || img.image_medium_url || img.image_small_url;
                        
                        if (imageUrl) {
                            const imageResponse = await axios.get(imageUrl, {
                                responseType: 'arraybuffer',
                                timeout: 30000
                            });
                            
                            const imageBuffer = Buffer.from(imageResponse.data);
                            
                            await sock.sendMessage(chatId, {
                                image: imageBuffer,
                                caption: i === 0 ? `❀ Pinterest - Search ❀\n\n✧ البحث » "${text}"\n✐ النتائج » ${Math.min(results.length, maxImages)}` : ''
                            }, { quoted: i === 0 ? message : null });
                            
                            sentCount++;
                            
                            // انتظار بين الصور
                            if (i < Math.min(results.length, maxImages) - 1) {
                                await new Promise(resolve => setTimeout(resolve, 1000));
                            }
                        }
                    } catch (imageError) {
                        console.error(`فشل تحميل الصورة ${i + 1}:`, imageError.message);
                        continue;
                    }
                }

                if (sentCount === 0) {
                    return await sock.sendMessage(chatId, { 
                        text: "❌ فشل في تحميل أي صورة من النتائج."
                    }, { quoted: message });
                }
            }

            // تغيير الإيموجي إلى النجاح
            await sock.sendMessage(chatId, { 
                react: { text: "✅", key: message.key } 
            });

        } catch (error) {
            console.error('خطأ في أمر Pinterest:', error);
            
            await sock.sendMessage(chatId, { 
                react: { text: "❌", key: message.key } 
            });
            
            await sock.sendMessage(chatId, { 
                text: `⚠︎ حدثت مشكلة.\n\n${error.message}`
            }, { quoted: message });
        }
    } catch (error) {
        console.error('خطأ عام في أمر Pinterest:', error);
        await sock.sendMessage(chatId, { 
            text: "حدث خطأ أثناء معالجة الطلب. يرجى المحاولة مرة أخرى لاحقًا."
        }, { quoted: message });
    }
}

// دالة بديلة لتحميل من رابط Pinterest (بدون cheerio)
async function dlPinterestAPI(url) {
    try {
        // استخدام API خارجي لتحميل Pinterest
        const apis = [
            `https://api.ibeng.tech/api/downloader/pinterest?url=${encodeURIComponent(url)}`,
            `https://shizoapi.onrender.com/api/downloader/pinterest?url=${encodeURIComponent(url)}`,
            `https://vihangayt.me/tools/pinterest?url=${encodeURIComponent(url)}`
        ];

        for (const apiUrl of apis) {
            try {
                const response = await axios.get(apiUrl, { timeout: 15000 });
                const data = response.data;
                
                if (data && data.data) {
                    return {
                        title: data.data.title || "Pinterest",
                        download: data.data.url || data.data.image || data.data.video
                    };
                }
            } catch (apiError) {
                console.log(`فشل API: ${apiUrl}`);
                continue;
            }
        }
        
        return { msg: "فشل في تحميل الرابط" };
    } catch {
        return { msg: "خطأ، يرجى المحاولة مرة أخرى لاحقًا" };
    }
}

// دالة للبحث في Pinterest (نفس الكود السابق)
const searchPins = async (judul) => {
    const link = `https://id.pinterest.com/resource/BaseSearchResource/get/?source_url=%2Fsearch%2Fpins%2F%3Fq%3D${encodeURIComponent(judul)}%26rs%3Dtyped&data=%7B%22options%22%3A%7B%22applied_unified_filters%22%3Anull%2C%22appliedProductFilters%22%3A%22---%22%2C%22article%22%3Anull%2C%22auto_correction_disabled%22%3Afalse%2C%22corpus%22%3Anull%2C%22customized_rerank_type%22%3Anull%2C%22domains%22%3Anull%2C%22dynamicPageSizeExpGroup%22%3A%22control%22%2C%22filters%22%3Anull%2C%22journey_depth%22%3Anull%2C%22page_size%22%3Anull%2C%22price_max%22%3Anull%2C%22price_min%22%3Anull%2C%22query_pin_sigs%22%3Anull%2C%22query%22%3A%22${encodeURIComponent(judul)}%22%2C%22redux_normalize_feed%22%3Atrue%2C%22request_params%22%3Anull%2C%22rs%22%3A%22typed%22%2C%22scope%22%3A%22pins%22%2C%22selected_one_bar_modules%22%3Anull%2C%22seoDrawerEnabled%22%3Afalse%2C%22source_id%22%3Anull%2C%22source_module_id%22%3Anull%2C%22source_url%22%3A%22%2Fsearch%2Fpins%2F%3Fq%3D${encodeURIComponent(judul)}%26rs%3Dtyped%22%2C%22top_pin_id%22%3Anull%2C%22top_pin_ids%22%3Anull%7D%2C%22context%22%3A%7B%7D%7D`;
    
    const headers = {
        'accept': 'application/json, text/javascript, */*; q=0.01',
        'accept-language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
        'priority': 'u=1, i',
        'referer': 'https://id.pinterest.com/',
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36',
        'x-app-version': 'c056fb7',
        'x-pinterest-appstate': 'active',
        'x-pinterest-pws-handler': 'www/index.js',
        'x-pinterest-source-url': '/',
        'x-requested-with': 'XMLHttpRequest'
    };

    try {
        const res = await axios.get(link, { headers, timeout: 15000 });
        
        if (res.data && res.data.resource_response && res.data.resource_response.data && res.data.resource_response.data.results) {
            return res.data.resource_response.data.results.map(item => {
                if (item.images) {
                    return {
                        image_large_url: item.images.orig?.url || null,
                        image_medium_url: item.images['564x']?.url || null,
                        image_small_url: item.images['236x']?.url || null
                    };
                }
                return null;
            }).filter(img => img !== null);
        }
        return [];
    } catch (error) {
        console.error('Error in Pinterest search:', error);
        return [];
    }
};

module.exports = pinterestCommand;