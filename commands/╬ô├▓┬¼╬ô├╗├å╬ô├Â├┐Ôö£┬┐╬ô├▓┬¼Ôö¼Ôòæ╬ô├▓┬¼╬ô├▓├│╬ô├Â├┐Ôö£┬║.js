const fs = require('fs');
const path = require('path');
const fetch = require('node-fetch');

// قناة البوت
const channelJid = global.channelLink || 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';
const channelName = '⚝بـ|ـوت↯العَبـ|ـاسـي⚝';
const channelLink = 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';

const channelInfo = {
    contextInfo: {
        forwardingScore: 1,
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
            newsletterJid: channelJid,
            newsletterName: channelName,
            serverMessageId: -1
        }
    }
};

// دالة إضافة النقاط
async function addMoneyFromGame(userId, amount, gameName) {
    try {
        const bankDataPath = './data/bank.json';

        if (!fs.existsSync(path.dirname(bankDataPath))) {
            fs.mkdirSync(path.dirname(bankDataPath), { recursive: true });
        }
        if (!fs.existsSync(bankDataPath)) {
            fs.writeFileSync(bankDataPath, JSON.stringify({}));
        }
        const bankData = JSON.parse(fs.readFileSync(bankDataPath, 'utf8'));

        if (!bankData[userId]) {
            bankData[userId] = { money: 0, level: 1, exp: 0, gamesPlayed: 0, gamesWon: 0 };
        }
        bankData[userId].gamesPlayed = (bankData[userId].gamesPlayed || 0) + 1;
        bankData[userId].gamesWon = (bankData[userId].gamesWon || 0) + 1;
        bankData[userId].money += amount;
        const expGained = Math.floor(amount / 10);
        bankData[userId].exp += expGained;
        const newLevel = Math.floor(bankData[userId].exp / 100) + 1;
        if (newLevel > bankData[userId].level) {
            bankData[userId].level = newLevel;
        }

        fs.writeFileSync(bankDataPath, JSON.stringify(bankData, null, 2));

        return {
            success: true,
            newBalance: bankData[userId].money,
            expGained: expGained,
            level: bankData[userId].level
        };
    } catch (error) {
        console.error('❌ خطأ في إضافة النقاط:', error);
        return { success: false, error: error.message };
    }
}

let timeout = 60000;
let poin = 500;

let رياضهCommand = async (sock, chatId, message) => {
    if (!global.رياضهGame) global.رياضهGame = {};
    let id = chatId;

    if (id in global.رياضهGame) {
        await sock.sendMessage(chatId, {
            text: '━𑇍⸢🍁⸥𑇍━ *عذراً!* ━𑇍⸢🍁⸥𑇍━\n\n❌ هناك لعبة رياضة نشطة بالفعل!\n💡 اكتب *استسلم* للخروج من اللعبة الحالية',
            ...channelInfo
        }, { quoted: message });
        return;
    }

    try {
        let tekateki = [
            {
        "question": "من فاز في كأس العالم 2022",
        "response": "الارجنتين",
        "options": ["البرازيل", "فرنسا", "كرواتيا", "الارجنتين"]
    },
    {
        "question": "من هو اللاعب الذي حقق الكرة الذهبية عام 2018",
        "response": "مودريتش",
        "options": ["كريستيانو رونالدو", "ميسي", "مودريتش", "جريزمان"]
    },
    {
        "question": "من هو النادي المتوج بدوري ابطال اوروبا 1996",
        "response": "يوفنتوس",
        "options": ["ميلان", "أياكس", "مانشستر يونايتد", "يوفنتوس"]
    },
    {
        "question": "من هو الهداف التاريخي لمنتخب البرازيل",
        "response": "نيمار",
        "options": ["بيليه", "رونالدو الظاهرة", "نيمار", "روماريو"]
    },
    {
        "question": "من هو النادي الاكثر تتويجا بالدوري الالماني",
        "response": "بايرن ميونخ",
        "options": ["بوروسيا دورتموند", "بايرن ميونخ", "شالكه", "هامبورغ"]
    },
    {
        "question": "من هو اللاعب الذي سجل هدف الفوز في نهائي دوري ابطال اوروبا 2023",
        "response": "رودري",
        "options": ["هالاند", "دي بروين", "فودين", "رودري"]
    },
    {
        "question": "من هو النادي المتوج بالدوري الايطالي 2016",
        "response": "يوفنتوس",
        "options": ["نابولي", "إنتر ميلان", "روما", "يوفنتوس"]
    },
    {
        "question": "من هو الهداف التاريخي لمنتخب البرتغال",
        "response": "كريستيانو رونالدو",
        "options": ["إيزيبيو", "لويس فيغو", "كريستيانو رونالدو", "باوليتا"]
    },
    {
        "question": "من هو اللاعب الذي فاز بجائزة افضل لاعب في كأس العالم 2022",
        "response": "ليونيل ميسي",
        "options": ["مبابي", "ليونيل ميسي", "مودريتش", "جوليان ألفاريز"]
    },
    {
        "question": "من هو الهداف التاريخي لمنتخب ليبيا",
        "response": "طارق التائب",
        "options": ["جهاد المنتصر", "أحمد سعد", "فوزي العيساوي", "طارق التائب"]
    },
    {
        "question": "لاعب انتقل حديثا من ميلان الى نيوكاسل",
        "response": "تونالي",
        "options": ["ثيو هيرنانديز", "مايك مينيان", "تونالي", "رافائيل لياو"]
    },
    {
        "question": "من هو اللاعب الملقب بالظاهرة",
        "response": "رونالدو البرازيلي",
        "options": ["رونالدينيو", "روماريو", "بيليه", "رونالدو البرازيلي"]
    },
    {
        "question": "ماذا يطلق على المباراة التي تجمع ريال مدريد مع برشلونة",
        "response": "الكلاسيكو",
        "options": ["الديربي", "الكلاسيكو", "السوبر", "الديربي الكاتالوني"]
    },
    {
        "question": "ما هو اسم ابن جورج ويا الذي يلعب مع اليوفنتوس حاليا",
        "response": "تيموثي ويا",
        "options": ["جورج ويا جونيور", "ماكسيم ويا", "تيموثي ويا", "سامويل ويا"]
    },
    {
        "question": "كم دوري ابطال بحوزة ليفربول",
        "response": "ست القاب",
        "options": ["خمس القاب", "ست القاب", "سبع القاب", "أربع القاب"]
    },
    {
        "question": "كم دوري ابطال بحوزة الريال",
        "response": "اربعة عشر",
        "options": ["اثنا عشر", "اربعة عشر", "خمسة عشر", "أحد عشر"]
    },
    {
        "question": "من هو الفائز بدوري الابطال عام 1991",
        "response": "النجم الاحمر",
        "options": ["مرسيليا", "بايرن ميونخ", "النجم الاحمر", "برشلونة"]
    },
    {
        "question": "من هو النادي الاكثر تتويجا بالدوري الاوروبي",
        "response": "إشبيلية",
        "options": ["ليفربول", "يوفنتوس", "أتلتيكو مدريد", "إشبيلية"]
    },
    {
        "question": "من هو اللاعب الذي حقق كأس العالم 3 مرات",
        "response": "بيليه",
        "options": ["مارادونا", "رونالدو البرازيلي", "ميسي", "بيليه"]
    },
    {
        "question": "من حقق الكرة الذهبيه عام 2017",
        "response": "كريستيانو رونالدو",
        "options": ["ميسي", "نيمار", "كريستيانو رونالدو", "بوفون"]
    },
    {
        "question": "من هو رأس الحربة الحالي لنادي برشلونة",
        "response": "ليفاندوفسكي",
        "options": ["فيران توريس", "أنطوان غريزمان", "ليفاندوفسكي", "ممفيس ديباي"]
    },
    {
        "question": "من هو الهداف التاريخي لنادي مانشستر سيتي",
        "response": "اغويرو",
        "options": ["تيفيز", "اغويرو", "هالاند", "ديفيد سيلفا"]
    },
    {
        "question": "من هو المنتخب الفائز بكأس العالم 1930",
        "response": "الاوروغواي",
        "options": ["الارجنتين", "ايطاليا", "البرازيل", "الاوروغواي"]
    },
    {
        "question": "في اي عام حقق منتخب انجلترا كأس العالم",
        "response": "1966",
        "options": ["1970", "1966", "1986", "2002"]
    },
    {
        "question": "من هو المنتخب الذي يدعى براقصي السامبا",
        "response": "البرازيل",
        "options": ["الارجنتين", "البرازيل", "البرتغال", "إسبانيا"]
    },
    {
        "question": "من هو المنتخب الذي تحصل على كوبا اميريكا عام 2021",
        "response": "الارجنتين",
        "options": ["البرازيل", "كولومبيا", "تشيلي", "الارجنتين"]
    },
    {
        "question": "بماذا يلقب منتخب الارجنتين",
        "response": "التانغو",
        "options": ["التانغو", "السيلساو", "لا روخا", "الديوك"]
    },
    {
        "question": "لاعب جابوني كان يلعب مع ارسنال",
        "response": "اوباميانغ",
        "options": ["إيوبي", "لاغازيت", "اوباميانغ", "ويلشير"]
    },
    {
        "question": "لاعب برازيلي لعب مع كل من برشلونة وريال مدريد وانتر وميلان",
        "response": "رونالدو الظاهرة",
        "options": ["رونالدينيو", "روبينيو", "كاكا", "رونالدو الظاهرة"]
    },
    {
        "question": "ماهي افضل بطولة كرة قدم على الاطلاق",
        "response": "كأس العالم",
        "options": ["دوري أبطال أوروبا", "كأس العالم", "كوبا أمريكا", "اليورو"]
    },
    {
        "question": "من هو اللاعب المتحصل على الكرة الذهبية عام 2022",
        "response": "كريم بنزيما",
        "options": ["ميسي", "ليفاندوفسكي", "كريم بنزيما", "ماني"]
    },
    {
        "question": "من هو اللاعب الذي يلعب كجناح ايسر في تشكيلة الريال الاساسيه",
        "response": "فينيسيوس",
        "options": ["رودريغو", "أسينسيو", "فينيسيوس", "هازارد"]
    },
    {
        "question": "لاعب مصري يلعب في مركز الجناح الايمن مع نادي ليفربول الانجليزي",
        "response": "محمد صلاح",
        "options": ["رياض محرز", "حكيم زياش", "محمد صلاح", "يوسف بلايلي"]
    },
    {
        "question": "ماهي النتيجه التي نتجت عن مباراة مصر والسعوديه في كاس العالم 2018",
        "response": "2/1للسعوديه",
        "options": ["2/0 للسعودية", "2/1للسعوديه", "1/1", "1/0 لمصر"]
    },
    {
        "question": "في اي عام حقق نادي ريال مدريد البطولة رقم 14 في دوري ابطال اوروبا",
        "response": "2022",
        "options": ["2018", "2020", "2021", "2022"]
    },
    {
        "question": "من هو المنتخب الذي اخذ المركز الثالث في بطولة كاس العالم 2018",
        "response": "بلجيكا",
        "options": ["فرنسا", "كرواتيا", "بلجيكا", "إنجلترا"]
    },
    {
        "question": "لاعب انجليزي انتقل حديثا من توتنهام الى بايرن ميونخ",
        "response": "هاري كين",
        "options": ["ديلي آلي", "هاري كين", "سون هيونغ مين", "إيريك داير"]
    },
    {
        "question": "ماهو المركز الذي تحصل عليه منتخب المغرب في كأس العالم 2022",
        "response": "المركز الرابع",
        "options": ["المركز الثالث", "المركز الثاني", "المركز الرابع", "ربع النهائي"]
    },
    {
        "question": "من هو الفائز بكأس ايطاليا عام 2023",
        "response": "انتر",
        "options": ["يوفنتوس", "نابولي", "ميلان", "انتر"]
    },
    {
        "question": "ماذا يطلق على المباراة التي تجمع فريقين من نفس المدينة",
        "response": " مباراة الديربي",
        "options": ["الكلاسيكو", "مباراة الديربي", "السوبر كلاسيكو", "القمه"]
    },
    {
        "question": "من هو هداف نادي يوفنتوس التاريخي",
        "response": "ديل بييرو",
        "options": ["تريزيغيه", "بونيبرتي", "ديل بييرو", "روبيرتو باجيو"]
    },
    {
        "question": "من هو النادي الاكثر شعبية في العالم",
        "response": "ريال مدريد",
        "options": ["برشلونة", "مانشستر يونايتد", "ريال مدريد", "ليفربول"]
    },
    {
        "question": "كم حقق كريستيانو رونالدو بطولة لدوري الابطال",
        "response": "5 بطولات",
        "options": ["4 بطولات", "6 بطولات", "5 بطولات", "7 بطولات"]
    },
    {
        "question": "متى اخر مرة فاز منتخب ايطاليا بكاس العالم",
        "response": "2006",
        "options": ["1998", "2010", "2006", "1994"]
    },
    {
        "question": "من هما المنتخبان الذان حققا كاس العالم 4 مرات",
        "response": "ايطاليا والمانيا",
        "options": ["البرازيل والارجنتين", "ايطاليا والمانيا", "فرنسا واسبانيا", "الأوروغواي وإنجلترا"]
    },
    {
        "question": "من هو المنتخب الذي لم يفز الا مرة واحدة في تاريخه",
        "response": "منتخب سان مارينو",
        "options": ["ليختنشتاين", "أندورا", "جبل طارق", "منتخب سان مارينو"]
    },
    {
        "question": "نادي يطلق عليه بالخفافيش",
        "response": "فالنسيا",
        "options": ["ريال بيتيس", "فالنسيا", "فياريال", "أتلتيك بلباو"]
    },
    {
        "question": "هل حقق نادي باريس سان جيرمان دوري ابطال اوروبا",
        "response": "لا",
        "options": ["نعم", "مرة واحدة", "لا", "مرتين"]
    },
    {
        "question": "هل يوجد نادي حقق دوري الابطال اكثر من ريال مدريد",
        "response": "لا",
        "options": ["نعم", "لا", "ميلان", "بايرن ميونخ"]
    },
    {
        "question": "من هو النادي المتوج بدوري ابطال اوروبا عام 2015",
        "response": "برشلونة",
        "options": ["ريال مدريد", "يوفنتوس", "مانشستر سيتي", "برشلونة"]
    },
    {
        "question": "من هو النادي الاكثر تحقيقا لدوري ابطال اسيا",
        "response": "الهلال السعودي",
        "options": ["بوهانج ستيلرز", "العين الإماراتي", "الهلال السعودي", "الاتحاد السعودي"]
    },
    {
        "question": "من هو اخر نادي حقق بكولة كأس الاتحاد الاسيوي",
        "response": "السيب العماني",
        "options": ["الرفاع", "العهد", "الجوية", "السيب العماني"]
    },
    {
        "question": "من هو اكثر نادي قطري تحقيقا للبطولات",
        "response": "السد",
        "options": ["الدحيل", "الريان", "العربي", "السد"]
    },
    {
        "question": "من النادي الذي حقق كاس امير دولة قطر في اخر نسخة",
        "response": "العربي",
        "options": ["السد", "الدحيل", "العربي", "الغرافة"]
    },
    {
        "question": "في اي دولة اقيم كاس العالم 1930",
        "response": "الاوروغواي",
        "options": ["البرازيل", "فرنسا", "ايطاليا", "الاوروغواي"]
    },
    {
        "question": "في اي دولة سيقام يورو 2024",
        "response": "المانيا",
        "options": ["فرنسا", "إيطاليا", "المانيا", "إسبانيا"]
    },
    {
        "question": "من هي القارة الاكثر تتويجا بكاس العالم",
        "response": "قارة اوروبا",
        "options": ["قارة امريكا الجنوبية", "قارة اوروبا", "قارة افريقيا", "قارة آسيا"]
    },
    {
        "question": "من هو اللاعب الاكثر تحقيقا لجائزة الكرة الذهبية",
        "response": "ليونيل ميسي",
        "options": ["كريستيانو رونالدو", "ميشيل بلاتيني", "يوهان كرويف", "ليونيل ميسي"]
    },
    {
        "question": "اكثر نادي ايطالي تحقيقا للبطولات المحلية",
        "response": "يوفنتوس",
        "options": ["ميلان", "إنتر ميلان", "روما", "يوفنتوس"]
    },
    {
        "question": "ماهو اللقب الذي يطلق على نادي برشلونة",
        "response": "البلوغرانا",
        "options": ["الروخيبلانكوس", "الميرينغي", "البلوغرانا", "الروسونيري"]
    },
    {
        "question": "لاعب هولندي معتزل لعب مع برشلونة واياكس ودرب نادي برشلونة ثم مات عام 2018",
        "response": "يوهان كرويف",
        "options": ["ماركو فان باستن", "رود خوليت", "دينيس بيركامب", "يوهان كرويف"]
    },
    {
        "question": "ما هي اكبر نتيجه في تاريخ كرة القدم",
        "response": "149 مقابل لاشيء",
        "options": ["31 مقابل 0", "149 مقابل لاشيء", "28 مقابل 0", "50 مقابل 0"]
    },
    {
        "question": "ما هي النتيجه التي فاز بها بايرن ميونخ على برشلونة في ربع نهائي دوري الابكال 2020",
        "response": "8مقابل2",
        "options": ["7مقابل1", "8مقابل2", "5مقابل1", "6مق2"]
    },
    {
        "question": "من هو المنتخب الأكثر تتويجاً بلقب كأس الأمم الأفريقية؟",
        "response": "مصر",
        "options": ["الكاميرون", "غانا", "نيجيريا", "مصر"]
    },
    {
        "question": "من هو النادي الأوروبي الذي فاز بأول نسخة من دوري أبطال أوروبا (كأس أوروبا) عام 1956؟",
        "response": "ريال مدريد",
        "options": ["إي سي ميلان", "ريال مدريد", "بنفيكا", "أياكس"]
    },
    {
        "question": "من هو اللاعب الأفريقي الوحيد الذي فاز بجائزة الكرة الذهبية (Ballon d'Or)؟",
        "response": "جورج ويا",
        "options": ["ديدييه دروغبا", "صامويل إيتو", "جورج ويا", "محمد صلاح"]
    },
    {
        "question": "من هو النادي الإيطالي الذي يطلق عليه لقب 'البيانكونيري'؟",
        "response": "يوفنتوس",
        "options": ["ميلان", "إنتر ميلان", "نابولي", "يوفنتوس"]
    },
    {
        "question": "من هو الهداف التاريخي لكأس الأمم الأفريقية؟",
        "response": "صامويل إيتو",
        "options": ["حسن الشاذلي", "ديدييه دروغبا", "صامويل إيتو", "حسام حسن"]
    },
    {
        "question": "ما هو المنتخب الأوروبي الذي يُلقب بـ 'الماكينات'؟",
        "response": "ألمانيا",
        "options": ["هولندا", "ألمانيا", "إيطاليا", "بلجيكا"]
    },
    {
        "question": "في أي عام فاز منتخب زامبيا بلقب كأس الأمم الأفريقية لأول مرة؟",
        "response": "2012",
        "options": ["1994", "2012", "2006", "2010"]
    },
    {
        "question": "من هو المدرب الذي فاز بأكبر عدد من ألقاب دوري أبطال أوروبا (4 ألقاب)؟",
        "response": "كارلو أنشيلوتي",
        "options": ["بيب غوارديولا", "زين الدين زيدان", "كارلو أنشيلوتي", "أليكس فيرغسون"]
    },
    {
        "question": "ما هو الملعب الذي استضاف نهائي دوري أبطال أوروبا عام 2023؟",
        "response": "أتاتورك الأولمبي",
        "options": ["ويمبلي", "سان سيرو", "أتاتورك الأولمبي", "أليانز أرينا"]
    },
    {
        "question": "من هو أول منتخب أفريقي يصل إلى الدور ربع النهائي في تاريخ كأس العالم؟",
        "response": "الكاميرون",
        "options": ["المغرب", "غانا", "الكاميرون", "السنغال"]
    },
    {
        "question": "ماذا يطلق على كرة كأس العالم 2022",
        "response": "الرحلة",
        "options": ["القدم الذهبي", "الرحلة", "جابر", "الهلال"]
    },
    {
        "question": "من هو النادي الاكثر تتويجا بالبطولات في التاريخ",
        "response": "الاهلي المصري",
        "options": ["ريال مدريد", "برشلونة", "الاهلي المصري", "بوكا جونيورز"]
    },
    {
        "question": "من هو النادي الفائز ببطولة دوري ابطال اوروبا 1985",
        "response": "يوفنتوس",
        "options": ["ليفربول", "يوفنتوس", "هامبورغ", "ميلان"]
    }
        ];

        let json = tekateki[Math.floor(Math.random() * tekateki.length)];
        
        if (!json.options || json.options.length < 4) {
            console.error('❌ خطأ في تنسيق السؤال:', json.question);
            throw new Error('تنسيق سؤال غير صحيح (يجب أن يحتوي على 4 خيارات).');
        }

        let shuffledOptions = [...json.options].sort(() => Math.random() - 0.5);

        let caption = `━𑇍⸢🍁⸥𑇍━ *لعبة الرياضة* ━𑇍⸢🍁⸥𑇍━

⚽ *السؤال:*
${json.question}

📝 *الخيارات:*
1️⃣ ${shuffledOptions[0]}
2️⃣ ${shuffledOptions[1]}
3️⃣ ${shuffledOptions[2]}
4️⃣ ${shuffledOptions[3]}

⏰ *الوقت:* ${(timeout / 1000).toFixed(0)} ثانية
💰 *الجائزة:* ${poin} نقطة

📢 *قناة البوت:* ${channelJid}
🍁 *⚝بـ|ـوت↯العَبـ|ـاسـي⚝*`;

        global.رياضهGame[id] = [
            await sock.sendMessage(chatId, { text: caption, ...channelInfo }, { quoted: message }),
            json,
            poin,
            shuffledOptions,
            setTimeout(async () => {
                if (global.رياضهGame[id]) {
                    await sock.sendMessage(chatId, {
                        text: `━𑇍⸢🍁⸥𑇍━ *انتهى الوقت!* ━𑇍⸢🍁⸥𑇍━\n\n⚽ *السؤال:* ${json.question}\n✅ *الإجابة الصحيحة:* ${json.response}\n\n💡 *.رياضة* للعب مجدداً\n\n📢 *قناة البوت:* ${channelJid}`,
                        ...channelInfo
                    });
                    delete global.رياضهGame[id];
                }
            }, timeout)
        ];

    } catch (error) {
        console.error('❌ خطأ فادح في بدء لعبة الرياضة:', error.message);
        
        await sock.sendMessage(chatId, {
            text: '🚫 ━𑇍⸢🍁⸥𑇍━ *عذراً!* ━𑇍⸢🍁⸥𑇍━\n\n*حدث خطأ فني أثناء بدء لعبة الرياضة!*\nيرجى المحاولة مرة أخرى لاحقاً.',
            ...channelInfo
        }, { quoted: message });
        
        if (id in global.رياضهGame) {
             clearTimeout(global.رياضهGame[id][4]);
             delete global.رياضهGame[id];
        }
    }
};

async function handleرياضهAnswer(sock, chatId, senderId, userAnswer, message) {
    let id = chatId;
    
    if (!global.رياضهGame || !(id in global.رياضهGame)) return false;

    let json = global.رياضهGame[id][1];
    let poin = global.رياضهGame[id][2];
    let shuffledOptions = global.رياضهGame[id][3];
    
    let processedAnswer = (userAnswer || '').toString().trim().toLowerCase();
    
    let isCorrect = false;

    if (processedAnswer === 'استسلم') {
        clearTimeout(global.رياضهGame[id][4]);
        delete global.رياضهGame[id];
        await sock.sendMessage(chatId, {
            text: `💔 ━𑇍⸢🍁⸥𑇍━ *لقد استسلمت!* ━𑇍⸢🍁⸥𑇍━\n\n✅ *الإجابة الصحيحة كانت:* ${json.response}\n\n💡 *.رياضة* للعب مجدداً\n\n📢 *قناة البوت:* ${channelJid}`,
            ...channelInfo
        }, { quoted: message });
        return true;
    }

    const correctAnswerText = json.response.toString().trim().toLowerCase();
    const answerNum = parseInt(processedAnswer); 

    if (shuffledOptions.length >= 4 && !isNaN(answerNum) && answerNum >= 1 && answerNum <= 4) {
        const selectedOptionText = shuffledOptions[answerNum - 1].toString().trim().toLowerCase();
        if (selectedOptionText === correctAnswerText) {
            isCorrect = true;
        }
    } else if (processedAnswer === correctAnswerText) {
        isCorrect = true;
    }

    if (isCorrect) {
        const rewardResult = await addMoneyFromGame(senderId, poin, 'لعبة الرياضة');
        
        let rewardText = `✅ ━𑇍⸢🍁⸥𑇍━ *إجابة صحيحة!* ━𑇍⸢🍁⸥𑇍━\n\n⚽ *السؤال:* ${json.question}\n✅ *الإجابة الصحيحة:* **${json.response}**\n💰 *ربحت:* **${poin} نقطة**`;
        
        if (rewardResult.success) {
            rewardText += `\n💎 *رصيدك الجديد:* ${rewardResult.newBalance} نقطة`;
        }
        
        rewardText += `\n\n🎮 *.رياضة* للعب مجدداً\n📢 *قناة البوت:* ${channelJid}`;
        
        await sock.sendMessage(chatId, {
            text: rewardText,
            ...channelInfo
        }, { quoted: message });

        clearTimeout(global.رياضهGame[id][4]);
        delete global.رياضهGame[id];
        return true;
    } else {
        try {
            await sock.sendMessage(chatId, {
                react: {
                    text: '❌',
                    key: message.key
                }
            });
        } catch (reactionError) {
             await sock.sendMessage(chatId, {
                 text: '❌',
                 ...channelInfo
             }, { quoted: message });
        }
        return true;
    }
}

module.exports = {
    رياضهCommand,
    handleرياضهAnswer 
};