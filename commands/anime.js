const axios = require('axios');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const webp = require('node-webpmux');
const crypto = require('crypto');

const ANIMU_BASE = 'https://api.some-random-api.com/animu';

// دالة لتحويل الأسماء العربية إلى إنجليزية للـ API
function normalizeType(input) {
    const lower = (input || '').toLowerCase();
    
    // التحويل من عربي إلى إنجليزي
    if (lower === 'اكل') return 'nom';
    if (lower === 'وخز') return 'poke';
    if (lower === 'بكاء') return 'cry';
    if (lower === 'قبلة') return 'kiss';
    if (lower === 'تربيت') return 'pat';
    if (lower === 'عناق') return 'hug';
    if (lower === 'غمزة') return 'wink';
    if (lower === 'صفع' || lower === 'صفع-جبين') return 'face-palm';
    if (lower === 'اقتباس') return 'quote';
    if (lower === 'لولي') return 'loli';
    
    // التحويل من إنجليزي إلى إنجليزي (للتوافق مع الأوامر القديمة)
    if (lower === 'facepalm' || lower === 'face_palm') return 'face-palm';
    if (lower === 'quote' || lower === 'animu-quote' || lower === 'animuquote') return 'quote';
    return lower;
}

// دالة لتحويل الأسماء الإنجليزية إلى عربية للعرض
function getArabicName(englishType) {
    const names = {
        'nom': 'أكل',
        'poke': 'وخز', 
        'cry': 'بكاء',
        'kiss': 'قبلة',
        'pat': 'تربيت',
        'hug': 'عناق',
        'wink': 'غمزة',
        'face-palm': 'صفع جبين',
        'quote': 'اقتباس',
        'loli': 'لولي'
    };
    return names[englishType] || englishType;
}

async function sendAnimu(sock, chatId, message, type) {
    const endpoint = `${ANIMU_BASE}/${type}`;
    const res = await axios.get(endpoint);
    const data = res.data || {};

    // دالة مساعدة لتحويل الميديا إلى ملصق
    async function convertMediaToSticker(mediaBuffer, isAnimated) {
        const tmpDir = path.join(process.cwd(), 'temp');
        if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });

        const inputExt = isAnimated ? 'gif' : 'jpg';
        const input = path.join(tmpDir, `animu_${Date.now()}.${inputExt}`);
        const output = path.join(tmpDir, `animu_${Date.now()}.webp`);
        fs.writeFileSync(input, mediaBuffer);

        const ffmpegCmd = isAnimated 
            ? `ffmpeg -y -i "${input}" -vf "scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=#00000000,fps=15" -c:v libwebp -preset default -loop 0 -vsync 0 -pix_fmt yuva420p -quality 60 -compression_level 6 "${output}"`
            : `ffmpeg -y -i "${input}" -vf "scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=#00000000" -c:v libwebp -preset default -loop 0 -vsync 0 -pix_fmt yuva420p -quality 75 -compression_level 6 "${output}"`;

        await new Promise((resolve, reject) => {
            exec(ffmpegCmd, (err) => (err ? reject(err) : resolve()));
        });

        let webpBuffer = fs.readFileSync(output);

        // إضافة بيانات الملصق
        const img = new webp.Image();
        await img.load(webpBuffer);

        const json = {
            'sticker-pack-id': crypto.randomBytes(32).toString('hex'),
            'sticker-pack-name': 'ملصقات أنمي',
            'emojis': ['🎌']
        };
        const exifAttr = Buffer.from([0x49, 0x49, 0x2A, 0x00, 0x08, 0x00, 0x00, 0x00, 0x01, 0x00, 0x41, 0x57, 0x07, 0x00, 0x00, 0x00, 0x00, 0x00, 0x16, 0x00, 0x00, 0x00]);
        const jsonBuffer = Buffer.from(JSON.stringify(json), 'utf8');
        const exif = Buffer.concat([exifAttr, jsonBuffer]);
        exif.writeUIntLE(jsonBuffer.length, 14, 4);
        img.exif = exif;

        const finalBuffer = await img.save(null);

        try { fs.unlinkSync(input); } catch {}
        try { fs.unlinkSync(output); } catch {}
        return finalBuffer;
    }

    if (data.link) {
        const link = data.link;
        const lower = link.toLowerCase();
        const isGifLink = lower.endsWith('.gif');
        const isImageLink = lower.match(/\.(jpg|jpeg|png|webp)$/);

        // تحويل كل الميديا (GIFs والصور) إلى ملصقات
        if (isGifLink || isImageLink) {
            try {
                const resp = await axios.get(link, {
                    responseType: 'arraybuffer',
                    timeout: 15000,
                    headers: { 'User-Agent': 'Mozilla/5.0' }
                });
                const mediaBuf = Buffer.from(resp.data);
                const stickerBuf = await convertMediaToSticker(mediaBuf, isGifLink);
                await sock.sendMessage(
                    chatId,
                    { sticker: stickerBuf },
                    { quoted: message }
                );
                return;
            } catch (error) {
                console.error('خطأ في تحويل الميديا إلى ملصق:', error);
            }
        }

        // الرجوع إلى الصورة إذا فشل التحويل
        try {
            await sock.sendMessage(
                chatId,
                { image: { url: link }, caption: `🎌 أنمي: ${getArabicName(type)}` },
                { quoted: message }
            );
            return;
        } catch {}
    }
    if (data.quote) {
        await sock.sendMessage(
            chatId,
            { text: `💬 ${data.quote}` },
            { quoted: message }
        );
        return;
    }

    await sock.sendMessage(
        chatId,
        { text: '❌ فشل في جلب صورة الأنمي.' },
        { quoted: message }
    );
}

async function animeCommand(sock, chatId, message, args) {
    const subArg = args && args[0] ? args[0] : '';
    const sub = normalizeType(subArg);

    const supported = [
        'nom', 'poke', 'cry', 'kiss', 'pat', 'hug', 'wink', 'face-palm', 'quote', 'loli'
    ];

    try {
        if (!sub) {
            // رسالة المساعدة بالعربية
            const arabicTypes = supported.map(type => getArabicName(type)).join('، ');
            await sock.sendMessage(chatId, { 
                text: `🎌 *أوامر الأنمي*\n\n` +
                      `*الاستخدام:*\n` +
                      `.انمي [النوع]\n` +
                      `*أو استخدام الأمر مباشرة:*\n` +
                      `${supported.map(type => `.${getArabicName(type)}`).join('، ')}\n\n` +
                      `*مثال:*\n.انمي عناق\nأو\n.عناق`
            }, { quoted: message });
            return;
        }

        if (!supported.includes(sub)) {
            const arabicSupported = supported.map(type => getArabicName(type)).join('، ');
            await sock.sendMessage(chatId, { 
                text: `❌ *نوع غير مدعوم:* ${sub}\n` +
                      `*الأنواع المدعومة:* ${arabicSupported}`
            }, { quoted: message });
            return;
        }

        await sendAnimu(sock, chatId, message, sub);
    } catch (err) {
        console.error('خطأ في أمر الأنمي:', err);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ في جلب صورة الأنمي.' 
        }, { quoted: message });
    }
}

module.exports = { animeCommand };