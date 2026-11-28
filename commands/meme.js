const path = require('path');
const fs = require('fs');

// تم تعديل الاسم ليعكس أنه مجلد عام
const IMAGE_DIR = '../assets/o'; 

/**
 * يعالج أمر إرسال صورة عشوائية من المجلد المحدد.
 * @param {import('@whiskeysockets/baileys').WASocket} sock
 * @param {string} chatId
 * @param {import('@whiskeysockets/baileys').WAMessage} message
 */
async function handlememeCommand(sock, chatId, message) {
    // بناء المسار المطلق للمجلد
    const imageDir = path.join(__dirname, IMAGE_DIR);

    try {
        // 1. التحقق من وجود المجلد
        if (!fs.existsSync(imageDir)) {
             console.error(`❌ المجلد غير موجود: ${imageDir}`);
             return sock.sendMessage(chatId, {
                 text: `❌ فشل: لم يتم العثور على مجلد الصور: *${IMAGE_DIR}*. يرجى إضافة صور.`,
                 quoted: message
             });
        }
        
        // 2. قراءة الملفات وتصفيتها
        const files = fs.readdirSync(imageDir).filter(file => {
             const ext = path.extname(file).toLowerCase();
             return ['.jpg', '.jpeg', '.png', '.webp'].includes(ext);
        });

        // 3. التحقق من وجود صور داخل المجلد
        if (files.length === 0) {
             return sock.sendMessage(chatId, {
                 text: `❌ لا توجد أي صور متاحة في مجلد ${IMAGE_DIR}. يرجى إضافة صور.`,
                 quoted: message
             });
        }

        // 4. اختيار صورة عشوائية
        const randomIndex = Math.floor(Math.random() * files.length);
        const randomFileName = files[randomIndex];
        const imagePath = path.join(imageDir, randomFileName);
        
        let imageBuffer = fs.readFileSync(imagePath);

        // 5. إرسال الصورة مع الكابشن الجديد
        await sock.sendMessage(chatId, { 
             image: imageBuffer, 
             // تم تعديل هذا السطر لإضافة النص المطلوب
             caption: 'خلفيات ' 
        }, { quoted: message });

    } catch (error) {
        console.error('❌ خطأ في أمر الصورة العشوائية:', error);
        await sock.sendMessage(chatId, {
             text: '❌ فشل في جلب الصورة العشوائية. تأكد من مسار المجلد وصلاحيات القراءة.',
             quoted: message
        });
    }
}

// تصدير الدالة باسمها الجديد
module.exports = handlememeCommand;