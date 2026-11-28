const fs = require('fs');
const path = require('path');

const userDataPath = path.join(__dirname, '../../data/userData.json');

function getUserData(userId) {
    try {
        if (!fs.existsSync(userDataPath)) {
            const defaultData = {};
            fs.writeFileSync(userDataPath, JSON.stringify(defaultData, null, 2));
            return defaultData;
        }
        
        const rawData = fs.readFileSync(userDataPath, 'utf8');
        
        // تنظيف البيانات من التعليقات
        const cleanedData = rawData.replace(/\/\/.*$/gm, '').trim();
        
        if (!cleanedData) {
            return {};
        }
        
        const data = JSON.parse(cleanedData);
        return data[userId] || {};
        
    } catch (error) {
        console.error('❌ خطأ في قراءة بيانات المستخدم:', error);
        
        // إذا كان الملف تالفاً، أنشئ ملف جديد
        try {
            const defaultData = {};
            fs.writeFileSync(userDataPath, JSON.stringify(defaultData, null, 2));
            return defaultData;
        } catch (writeError) {
            console.error('❌ خطأ في إنشاء ملف البيانات:', writeError);
            return {};
        }
    }
}

module.exports = getUserData;