// lib/plugins.js
const fs = require("fs");
const path = require("path");

const commands = [];
let isWatching = false;

// ─── تحميل البلوجينات ──────────────────────────────────
function loadPlugins() {
    console.log("📦 تحميل البلوجينات...");
    commands.length = 0;

    // محاولة تحميل من مجلد plugins أولاً
    let pluginPaths = [
        path.join(__dirname, "../plugins"),
        path.join(__dirname, "../commands")
    ];

    let loadedCount = 0;

    for (const pluginPath of pluginPaths) {
        if (!fs.existsSync(pluginPath)) {
            continue;
        }

        const files = fs.readdirSync(pluginPath);
        const jsFiles = files.filter(file => file.endsWith(".js"));

        for (const file of jsFiles) {
            try {
                const filePath = path.join(pluginPath, file);
                delete require.cache[require.resolve(filePath)];
                const plugin = require(filePath);
                
                if (Array.isArray(plugin)) {
                    commands.push(...plugin);
                    loadedCount += plugin.length;
                    console.log(`✅ تم تحميل ${plugin.length} أمر من ${file}`);
                } else if (plugin.commands && Array.isArray(plugin.commands)) {
                    commands.push(...plugin.commands);
                    loadedCount += plugin.commands.length;
                    console.log(`✅ تم تحميل ${plugin.commands.length} أمر من ${file}`);
                } else if (plugin.name) {
                    commands.push(plugin);
                    loadedCount++;
                    console.log(`✅ تم تحميل أمر واحد من ${file}`);
                } else {
                    console.log(`⚠️ الملف ${file} لا يحتوي على أوامر صالحة`);
                }
                
            } catch (err) {
                console.log(`❌ خطأ في تحميل ${file}:`, err.message);
            }
        }
    }

    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log(`🚀 تم تحميل ${loadedCount} أمر بنجاح`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━");
    
    if (global) {
        global.commands = commands;
    }
    
    return commands;
}

// ─── البحث عن أمر ──────────────────────────────────────
function findCommand(commandName) {
    if (!commandName) return null;
    
    const normalizedName = commandName.trim().toLowerCase();
    
    for (const cmd of commands) {
        // الاسم الإنجليزي
        if (cmd.name && cmd.name.toLowerCase() === normalizedName) {
            return cmd;
        }
        // الأسماء المستعارة الإنجليزية
        if (cmd.alias && Array.isArray(cmd.alias)) {
            for (const alias of cmd.alias) {
                if (alias.toLowerCase() === normalizedName) {
                    return cmd;
                }
            }
        }
        // الاسم العربي
        if (cmd.arabicName && cmd.arabicName.toLowerCase() === normalizedName) {
            return cmd;
        }
        // الأسماء المستعارة العربية
        if (cmd.arabicAlias && Array.isArray(cmd.arabicAlias)) {
            for (const alias of cmd.arabicAlias) {
                if (alias.toLowerCase() === normalizedName) {
                    return cmd;
                }
            }
        }
    }
    
    return null;
}

// ─── إنشاء أمر جديد ────────────────────────────────────
function createCommand(config) {
    return {
        name: config.name || "",
        alias: config.alias || [],
        arabicName: config.arabicName || "",
        arabicAlias: config.arabicAlias || [],
        category: config.category || "عام",
        description: config.description || "",
        arabicDescription: config.arabicDescription || "",
        usage: config.usage || "",
        arabicUsage: config.arabicUsage || "",
        buttons: config.buttons || [],
        execute: config.execute || (() => {}),
        ...config
    };
}

// ─── البحث عن أمر بواسطة الزر ─────────────────────────
function findCommandByButton(buttonId) {
    if (!buttonId) return null;
    
    const cleanId = buttonId.replace(/^cmd_/, '');
    
    for (const cmd of commands) {
        if (cmd.name && cmd.name === cleanId) {
            return cmd;
        }
        if (cmd.arabicName && cmd.arabicName === cleanId) {
            return cmd;
        }
        // البحث في الأزرار المخصصة
        if (cmd.buttons && Array.isArray(cmd.buttons)) {
            for (const btn of cmd.buttons) {
                if (btn.buttonId === buttonId) {
                    return cmd;
                }
            }
        }
    }
    
    return null;
}

// ─── مراقبة التغييرات ──────────────────────────────────
function watchPlugins() {
    if (isWatching) return;
    
    const watchPaths = [
        path.join(__dirname, "../plugins"),
        path.join(__dirname, "../commands")
    ];

    for (const watchPath of watchPaths) {
        if (!fs.existsSync(watchPath)) continue;
        
        fs.watch(watchPath, (eventType, filename) => {
            if (filename && filename.endsWith(".js")) {
                console.log(`🔄 تم تغيير ${filename}، إعادة التحميل...`);
                loadPlugins();
            }
        });
    }
    
    isWatching = true;
    console.log("👀 جاري مراقبة التغييرات في البلوجينات...");
}

// تحميل أولي
loadPlugins();
watchPlugins();

module.exports = {
    commands,
    loadPlugins,
    findCommand,
    createCommand,
    findCommandByButton,
    watchPlugins
};