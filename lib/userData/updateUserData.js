const fs = require('fs');
const path = require('path');

const userDataPath = path.join(__dirname, '../../data/userData.json');

function updateUserData(userId, newData) {
    try {
        let allUserData = {};
        
        // تأكد من وجود مجلد data
        const dataDir = path.dirname(userDataPath);
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }
        
        // تحميل البيانات الحالية إذا كان الملف موجوداً
        if (fs.existsSync(userDataPath)) {
            const rawData = fs.readFileSync(userDataPath, 'utf8');
            
            // تنظيف البيانات من التعليقات
            const cleanedData = rawData.replace(/\/\/.*$/gm, '').trim();
            
            if (cleanedData) {
                allUserData = JSON.parse(cleanedData);
            }
        }
        
        // دمج البيانات الجديدة مع القديمة
        allUserData[userId] = {
            ...(allUserData[userId] || {}), // البيانات القديمة
            ...newData,                     // البيانات الجديدة
            lastUpdated: new Date().toISOString().split('T')[0] // تاريخ التحديث
        };
        
        // حفظ البيانات المحدثة
        fs.writeFileSync(userDataPath, JSON.stringify(allUserData, null, 2));
        console.log(`✅ تم تحديث بيانات المستخدم: ${userId}`);
        return true;
        
    } catch (error) {
        console.error('❌ خطأ في تحديث بيانات المستخدم:', error);
        
        // محاولة إنشاء ملف جديد في حالة الخطأ
        try {
            const defaultData = { [userId]: newData };
            fs.writeFileSync(userDataPath, JSON.stringify(defaultData, null, 2));
            console.log(`✅ تم إنشاء ملف بيانات جديد للمستخدم: ${userId}`);
            return true;
        } catch (writeError) {
            console.error('❌ خطأ في إنشاء ملف البيانات:', writeError);
            return false;
        }
    }
}

module.exports = updateUserData;