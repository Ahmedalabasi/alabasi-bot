
const axios = require('axios');
const cheerio = require('cheerio');
const path = require('path');
const fs = require('fs');

// قناة البوت
const channelJid = global.channelLink || 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';
const channelName = '⚝بـ|ـوت↯العَبـ|ـاسـي⚝';
const channelLink = 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';

// ==============================
// ⭐ دالة البحث عن صور Pinterest
// ==============================
async function pinterestSearch(sock, chatId, senderId, userMessage, message) {
    let query = userMessage.replace('.صور', '')
                           .replace('.خلفيات', '')
                           .replace('.بحث-صور', '')
                           .trim();

    if (!query) {
        return await sock.sendMessage(chatId, {
            text: `🖼️ *أمر البحث عن صور من Pinterest*\n\n` +
                  `*الاستخدام:*\n` +
                  `• .صور [كلمة البحث]\n` +
                  `• .خلفيات [كلمة البحث]\n` +
                  `• .بحث-صور [كلمة البحث]\n\n` +
                  `*مثال:*\n` +
                  `.صور طبيعة\n` +
                  `.خلفيات أنمي\n\n` +
                  `📢 *قناة البوت:* ${channelJid}`
        }, { quoted: message });
    }

    await sock.sendMessage(chatId, {
        react: { text: "🔍", key: message.key }
    });

    try {
        const results = await pins(query);

        if (!results || results.length === 0) {
            return await sock.sendMessage(chatId, {
                text: `❌ لا توجد نتائج للبحث عن: *${query}*`
            }, { quoted: message });
        }

        const medias = results.slice(0, 5);
        let sentCount = 0;

        for (let img of medias) {
            if (img.image_large_url) {
                try {
                    const response = await axios.get(img.image_large_url, {
                        responseType: 'arraybuffer',
                        timeout: 30000
                    });
                    
                    const imageBuffer = Buffer.from(response.data);

                    await sock.sendMessage(chatId, {
                        image: imageBuffer,
                        caption: `🖼️ *نتيجة بحث Pinterest*\n` +
                                 `📌 *كلمة البحث:* ${query}\n` +
                                 `📢 *قناة البوت:* ${channelJid}`,
                        contextInfo: {
                            forwardingScore: 1,
                            isForwarded: true,
                            forwardedNewsletterMessageInfo: {
                                newsletterJid: channelJid,
                                newsletterName: channelName,
                                serverMessageId: -1
                            }
                        }
                    }, { quoted: message });

                    sentCount++;
                } catch (imgError) {
                    console.error('❌ خطأ في تحميل الصورة:', imgError.message);
                }
            }
        }

        if (sentCount === 0) {
            await sock.sendMessage(chatId, {
                text: `❌ فشل في تحميل الصور. حاول مرة أخرى.`
            }, { quoted: message });
        } else {
            await sock.sendMessage(chatId, {
                react: { text: "✅", key: message.key }
            });
        }

    } catch (error) {
        console.error('❌ خطأ في بحث Pinterest:', error);
        await sock.sendMessage(chatId, {
            text: `❌ حدث خطأ في البحث: ${error.message}`
        }, { quoted: message });
        await sock.sendMessage(chatId, {
            react: { text: "❌", key: message.key }
        });
    }
}

// ==============================
// ⭐ دوال البحث عن Pinterest
// ==============================

async function dl(url) {
    try {
        let res = await axios.get(url, { 
            headers: { "User-Agent": "Mozilla/5.0" } 
        });
        let $ = cheerio.load(res.data);
        let tag = $('script[data-test-id="video-snippet"]');
        if (tag.length) {
            let result = JSON.parse(tag.text());
            return {
                title: result.name,
                download: result.contentUrl
            };
        } else {
            let json = JSON.parse($("script[data-relay-response='true']").eq(0).text());
            let result = json.response.data["v3GetPinQuery"].data;
            return {
                title: result.title,
                download: result.imageLargeUrl
            };
        }
    } catch {
        return { msg: "Error, inténtalo de nuevo más tarde" };
    }
}

const pins = async (judul) => {
    const link = `https://id.pinterest.com/resource/BaseSearchResource/get/?source_url=%2Fsearch%2Fpins%2F%3Fq%3D${encodeURIComponent(judul)}%26rs%3Dtyped&data=%7B%22options%22%3A%7B%22applied_unified_filters%22%3Anull%2C%22appliedProductFilters%22%3A%22---%22%2C%22article%22%3Anull%2C%22auto_correction_disabled%22%3Afalse%2C%22corpus%22%3Anull%2C%22customized_rerank_type%22%3Anull%2C%22domains%22%3Anull%2C%22dynamicPageSizeExpGroup%22%3A%22control%22%2C%22filters%22%3Anull%2C%22journey_depth%22%3Anull%2C%22page_size%22%3Anull%2C%22price_max%22%3Anull%2C%22price_min%22%3Anull%2C%22query_pin_sigs%22%3Anull%2C%22query%22%3A%22${encodeURIComponent(judul)}%22%2C%22redux_normalize_feed%22%3Atrue%2C%22request_params%22%3Anull%2C%22rs%22%3A%22typed%22%2C%22scope%22%3A%22pins%22%2C%22selected_one_bar_modules%22%3Anull%2C%22seoDrawerEnabled%22%3Afalse%2C%22source_id%22%3Anull%2C%22source_module_id%22%3Anull%2C%22source_url%22%3A%22%2Fsearch%2Fpins%2F%3Fq%3D${encodeURIComponent(judul)}%26rs%3Dtyped%22%2C%22top_pin_id%22%3Anull%2C%22top_pin_ids%22%3Anull%7D%2C%22context%22%3A%7B%7D%7D`;

    const headers = {
        'accept': 'application/json, text/javascript, */*; q=0.01',
        'accept-language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
        'priority': 'u=1, i',
        'referer': 'https://id.pinterest.com/',
        'screen-dpr': '1',
        'sec-ch-ua': '"Not(A:Brand";v="99", "Google Chrome";v="133", "Chromium";v="133")',
        'sec-ch-ua-full-version-list': '"Not(A:Brand";v="99.0.0.0", "Google Chrome";v="133.0.6943.142", "Chromium";v="133.0.6943.142")',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-model': '""',
        'sec-ch-ua-platform': '"Windows"',
        'sec-ch-ua-platform-version': '"10.0.0"',
        'sec-fetch-dest': 'empty',
        'sec-fetch-mode': 'cors',
        'sec-fetch-site': 'same-origin',
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36',
        'x-app-version': 'c056fb7',
        'x-pinterest-appstate': 'active',
        'x-pinterest-pws-handler': 'www/index.js',
        'x-pinterest-source-url': '/',
        'x-requested-with': 'XMLHttpRequest'
    };

    try {
        const res = await axios.get(link, { headers });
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

// ==============================
// ⭐ دالة الصورة العشوائية من المجلد
// ==============================
async function handleRandomImageCommand(sock, chatId, message) {
    const imageDir = path.join(__dirname, '../assets/o');

    try {
        if (!fs.existsSync(imageDir)) {
            return sock.sendMessage(chatId, {
                text: `❌ مجلد الصور غير موجود. يرجى إضافة صور في مجلد assets/o`,
                quoted: message
            });
        }
        
        const files = fs.readdirSync(imageDir).filter(file => {
            const ext = path.extname(file).toLowerCase();
            return ['.jpg', '.jpeg', '.png', '.webp'].includes(ext);
        });

        if (files.length === 0) {
            return sock.sendMessage(chatId, {
                text: `❌ لا توجد صور في المجلد. يرجى إضافة صور.`,
                quoted: message
            });
        }

        const randomIndex = Math.floor(Math.random() * files.length);
        const randomFileName = files[randomIndex];
        const imagePath = path.join(imageDir, randomFileName);
        
        const imageBuffer = fs.readFileSync(imagePath);

        await sock.sendMessage(chatId, { 
            image: imageBuffer,
            caption: `🖼️ *صورة عشوائية*\n\n📢 *قناة البوت:* ${channelJid}`,
            contextInfo: {
                forwardingScore: 1,
                isForwarded: true,
                forwardedNewsletterMessageInfo: {
                    newsletterJid: channelJid,
                    newsletterName: channelName,
                    serverMessageId: -1
                }
            }
        }, { quoted: message });

    } catch (error) {
        console.error('❌ خطأ في الصورة العشوائية:', error);
        await sock.sendMessage(chatId, {
            text: '❌ فشل في جلب الصورة العشوائية.',
            quoted: message
        });
    }
}

// ==============================
// ⭐ التصدير
// ==============================
module.exports = {
    pinterestSearch,
    handleRandomImageCommand
};
