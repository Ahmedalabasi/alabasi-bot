const fs = require('fs');
const path = require('path');

let timeout = 60000;
let poin = 500;

// ⭐⭐⭐ الأسئلة مدمجة مباشرة في الكود ⭐⭐⭐
const guessQuestions = [
    {
        "question": "شعر زهري عيون خضراء صغيرة وتقرأ الافكار",
        "response": "انيا"
    },
    {
        "question": "شعر احمر وعلى جسمه خطوط زرقاء قوي جدا ويصنع الدونات",
        "response": "اكازا"
    },
    {
        "question": "حاول الانتحار اكثر من مئة مرة ولم ينجح جسمه ضخم ويحمل بيده هراوة",
        "response": "كايدو"
    },
    {
        "question": "شعر اخضر و هو فتى صغير يحب الصيد وعنده رخصة",
        "response": "غون"
    },
    {
        "question": "شعره اشقر و وهو رمز للعدالة والبطولة اورث قوته لتلميذه وفقدها",
        "response": "اول مايت"
    },
    {
        "question": "شعره برتقالي كان انسان عادي واصبح كيان جديد يستخدم السيف",
        "response": "ايتشيغو"
    },
    {
        "question": "قوي للغاية لديه 6 عيون وشعره احمر",
        "response": "كوكوشيبو"
    },
    {
        "question": "تحب دراسة العمالقة واكتشافهم عضو في فيلق الاستطلاع واصبحت قائده",
        "response": "هانجي"
    },
    {
        "question": "شرير لديه فاكهتي شيطان ويتصف بالمكر",
        "response": "تيتش"
    },
    {
        "question": "احد مساعدي حكام الدمار و مدرب لبطلين في القصة",
        "response": "ويس"
    },
    {
        "question": "كان طفل صغير وانقتل ابوه وصار يسعى للانتقام",
        "response": "ثورفين"
    },
    {
        "question": "قوية وهادئة عيونها ارجوانية وشعرها بنفسجي وتحب الفراشات",
        "response": "شينوبو"
    },
    {
        "question": "لديه 3 زوجات ويحب البهرجة ولديه حاسة سمع قوية",
        "response": "تينغن"
    },
    {
        "question": "فتى مجرد من السحر لكن قوته البدنية كبيرة يقاتل باكثر من سيف",
        "response": "استا"
    },
    {
        "question": "فتى عديم القوة شعره اخضر اكتسب قوة جديده عن طريق تناول شعرة",
        "response": "ميدوريا"
    },
    {
        "question": "شعره وردي اكتسب القوة عن طريق تناول اصبع",
        "response": "ايتادوري"
    },
    {
        "question": "قط لون بشرته بنفسجي قوته غاشمة ويحب الاكل",
        "response": "بيروس"
    },
    {
        "question": "الة حرب مع انها فتاة صغيرة تسعى باحثة عن المشاعر الانسانية",
        "response": "فايوليت"
    },
    {
        "question": "فتى صغير لون شعره ابيض وهو ذكي جدا وتربى في ميتم",
        "response": "نير"
    },
    {
        "question": "عيون بنفسجيه و قويه شعره احمر نينجا من قرية المطر",
        "response": "ناغاتو"
    },
    {
        "question": "شعره اصفر يمتلك فاكهة شيطان من نوع لوغيا و يلقب ب إمبراطور اللهب",
        "response": "سابو"
    },
    {
        "question": "قوي و شخصيه عدوانية قدرتها تسمح له بالإنفجار",
        "response": "باكوغو"
    },
    {
        "question": "ولد بدون سحر و قوته تعتمد علي إثباته و شعره اسود",
        "response": "ماش"
    },
    {
        "question": "شخصيه شعرها اصفر و طويل ليس بشرياً و يستخدم سحر الضوء",
        "response": "ليخت"
    },
    {
        "question": "شخصيه قويه و مغروره و تمتلك فاكهة شيطان من نوع باراميسيا و تلقب ب امبراطورة القراصنة",
        "response": "هانكوك"
    },
    {
        "question": "طالب سابق لدى بيسكيت كروغر وقام بتدريب غون و كيلوا",
        "response": "وينغ"
    },
    {
        "question": "كان شرير وعدو البطل و الان اصبح طيب ومسالم ولديه ثلاثة عيون",
        "response": "تينشيهان"
    },
    {
        "question": "مقاتل من الدرجة الاولى يظهر نتيجة اتحاد بيكولا و غوهان",
        "response": "بيكوهان"
    },
    {
        "question": "عشيرة تتصف بالقوة والذكاء وهي من اقوى العشائر المؤقرة في قرية الرمل",
        "response": "كازيكاجي"
    },
    {
        "question": "واحد من النينجا الثلاثة الاسطوريين من كونوها و درب الهوكاجي الرابع",
        "response": "جيرايا"
    },
    {
        "question": "يستخدم تنفس الماء وهو احد الهاشيرا",
        "response": "غيو"
    },
    {
        "question": "امرأه كبيره في السن وهي مستخدمه ماهره للدمى وكانت تدرب الشينوبي على اسلوب الدمى",
        "response": "تشيو"
    },
    {
        "question": "حول نفسه الى دميه قويه تحوي انواع كثيره من الاسلحه ويستطيع ان ينقل قلبه من دميه الى اخرى",
        "response": "ساسوري"
    },
    {
        "question": "فتاه صغيره تحولت الى شيطانه وهي لا تاكل البشر",
        "response": "نيزوكو"
    },
    {
        "question": "احد افراد فريق مايت غاي وهو زميل لناروتو وينتمي لعشيره الهيوغا",
        "response": "نيجي"
    },
    {
        "question": "و هي طالبة في مدرسة هانويكا للفتيات وهي في السنة الثالثة - A ، هي عضوة في فرقة وهي عازفة القيثارة في فرقتها",
        "response": "ليزا"
    },
    {
        "question": "هبطت من الفضاء على الارض قبل 1000 عام واصبحت الحاميه للشجره المقدسه ولديها قوه خارقه",
        "response": "كاغويا"
    },
    {
        "question": "اصغر افراد عائله زولديك وهي خارقه عن السيطره بقدرتها منح الامنيات",
        "response": "الوكا"
    },
    {
        "question": "اميرة البياكوغان وزوجه الهوكاجي السابع",
        "response": "هيناتا"
    },
    {
        "question": "جبان جدا ولا تظهر قدرته الا عند النوم ويحب الفتيات",
        "response": "زينتسو"
    },
    {
        "question": "لون شعره اصفر واحمر وهو شخص طيب وقوي يستخدم تنفس النار",
        "response": "رينغوكو"
    },
    {
        "question": "شخصيه قصيره وبارده لكنه قوي ويجلد العمالقه",
        "response": "ليفاي"
    },
    {
        "question": "عشيره تتميز بقوتها وقدرتها القتاليه واعينهم القرمزيه وانعزالهم عن العالم الخارجي",
        "response": "كورتا"
    },
    {
        "question": "يلقب بالجوكر وهو منحرف والبعض يعتقد انه ام البطل",
        "response": "هيسوكا"
    },
    {
       "question": "شخصيه قويه جدا وهي برتبه ملك شياطين وعمره الفا عام",
        "response": "انوس"
    },
    {
       "question": "قدره بصريه خاصه بعشيره الاوتسوتسوكي والهيوغا ولقد ورثتها عشيره الهيوغا من الاوتسوتسوكي هامورا",
        "response": "بياكوغان"
    },
    {
       "question": "تعاني من الصمم منذ صغرها ولا تستطيع النطق بشكل صحيح واصبحت محط السخريه بين زملائها",
        "response": "شوكو"
    },
    {
       "question": "فتى عديم القوه شعره اخضر اكتسب قوه جديده عن طريق تناول شعرة",
        "response": "ديكو"
    },
    {
       "question": "شخصيه قويه جدا تستخدم سحر الظلام وهو قائد لفرقه الثيران السوداء",
        "response": "يامي"
    },
    {
       "question": "يرتدي قناع لاخفاء وجهه وهو قائد لفرقه الفجر الذهبي ولديه قوه كبيره",
        "response": "فانجانس"
    },
    {
       "question": "شخصيه قويه جدا وغير متكبره بالرغم من منصبها الذي تشغله شعره اصفر ويرتدي رداء احمر",
        "response": "يوليوس"
    },
    {
       "question": "شخصيه بارده وقويه يرتدي نظارات شعره اصفر ويحترم الوقت والمواعيد",
        "response": "نانامي"
    },
    {
       "question": "شخصيه قويه للغايه ومثال عن الشر الحقيقي ويتصف بثقه كبيره وهو ذكي جدا وجوابك جزء من خطته",
        "response": "ايزن"
    },
    {
       "question": "متعطش للقتال لا يعرف اسم سيفه ويرتدي عصبه عين للتقليل من قوته حتى يستمتع في القتال",
        "response": "زاراكي"
    },
    {
       "question": "شخصيه هادئه وقويه يرتدي قبعه وكان قائد سابق في الغوتاي وهو مدرب البطل",
        "response": "اوراهارا"
    },
    {
       "question": "كوروساكي كن+ شعر برتقالي",
        "response": "اينوي"
    },
    {
       "question": "واحد من السايان قوي جدا ولكنه مهتم بالدراسه ومستقبله",
        "response": "غوهان"
    },
    {
       "question": "اصلع وعلى جبهته ستة نجوم وهو صديق البطل المقرب",
        "response": "كيريلين"
    },
    {
       "question": "فتي يتنمر عليه في المدرسه لاكن تحدث له معجزه ويمتلك جسدان",
        "response": "دانيال"
    },
    {
       "question": "فتاة هادئة تحب المساعدة لكنها ضعيفة وتتصف بالبرود احيانا لا تتقن اي حركات دفاعية ولا تجيد الدفاع عن نفسها",
       "response": "ريتشيل"
    },
    // ⭐⭐⭐ إضافات جديدة ⭐⭐⭐
    {
        "question": "ملك القراصنة صاحب فاكهة الشيطان الأسطورية ومالك الكنز الأعظم",
        "response": "روجر"
    },
    {
        "question": "نينجا أسطوري مؤسس قرية الورق وأول هوكاجي",
        "response": "هاشيراما"
    },
    {
        "question": "فتاة ذات شعر ازرق تمتلك قوة التحكم في الزمن وتحب الحلويات",
        "response": "توكا"
    },
    {
        "question": "صياد أسطوري وأقوى نينجا في التاريخ معروف بعيونه المتقدة",
        "response": "مادارا"
    },
    {
        "question": "طبيب قراصنة يلبس قناع غزال ويحب المال",
        "response": "كوريا"
    },
    {
        "question": "فتاة ساحرة تمتلك كتاب غريموار وتتحدث مع النجوم",
        "response": "يuno"
    },
    {
        "question": "قائد فرقة الهوكاجي السابق معروف بقدرته على النسخ",
        "response": "كاكاشي"
    },
    {
        "question": "فتاة ذات عينين مختلفتين تمتلك قوة التنبؤ بالمستقبل",
        "response": "هيناتا"
    },
    {
        "question": "قرصان يلبس قبعة قش وطموحه أن يصبح ملك القراصنة",
        "response": "لوفي"
    },
    {
        "question": "ساموراي من وانو يمتلك ثلاث سيوف وطموح أن يصبح الأقوى",
        "response": "زورو"
    },
    {
        "question": "طباخ القراصنة حالم بالبحر الزمردي وشعره أشقر",
        "response": "سانجي"
    },
    {
        "question": "صياد كرات التنين وأقوى مقاتل في الكون",
        "response": "غوكو"
    },
    {
        "question": "أمير السايان الفخور والقتال في دمه",
        "response": "فيجيتا"
    },
    {
        "question": "فتاة ذات شعر وردي تمتلك قوة التحكم في الجاذبية",
        "response": "ميكاسا"
    },
    {
        "question": "بطل يرتدي بذلة النينجا الخضراء وأقوى جينتشوريكي",
        "response": "ناروتو"
    },
    {
        "question": "فتاة من عشيرة الهيوغا تمتلك البياكوغان وتحب ناروتو",
        "response": "هيناتا"
    },
    {
        "question": "مطور الأسلحة العبقري وصديق لوفي المقرب",
        "response": "فرانكي"
    },
    {
        "question": "مؤرخة القراصنة تبحث عن التاريخ المفقود",
        "response": "روبن"
    },
    {
        "question": "ملاح القراصنة تكذب بأنوفها الطويلة",
        "response": "أوسوب"
    },
    {
        "question": "فتاة الرنة الطبيبة وتحلم بعلاج جميع الأمراض",
        "response": "تشوبر"
    },
    {
        "question": "ساحرة تعيش في الغابة وتحب الحيوانات",
        "response": "بوا"
    },
    {
        "question": "نينجا الجيناتيك وصاحب الشارينغان",
        "response": "ساسكي"
    },
    {
        "question": "فتاة من فرقة المسحورين تمتلك قوة التحكم في النار",
        "response": "ميرا"
    },
    {
        "question": "قائد الجيش الثوري وأب لوفي",
        "response": "دراغون"
    },
    {
        "question": "أمير البحر وأقوى قرصان في العالم",
        "response": "وايت بيرد"
    },
    {
        "question": "فتاة من عشيرة الأوتسوتسوكي تمتلك قوة الآلهة",
        "response": "كاغويا"
    },
    {
        "question": "نينجا الطبية المشهورة بقدراتها العلاجية",
        "response": "تسونادي"
    },
    {
        "question": "فتاة التايتان العسكرية وأقوى جندية",
        "response": "أني"
    },
    {
        "question": "صياد الكنوز وصاحب الرؤية المستقبلية",
        "response": "كاتاكوري"
    },
    {
        "question": "فتاة التنين تمتلك قوة التحول وتحمي البشر",
        "response": "لوسي"
    },
    {
        "question": "سيد الظلال وأقوى مستخدم للجيو",
        "response": "غارا"
    },
    {
        "question": "فتاة السحر تمتلك قوة التحكم في العناصر",
        "response": "ويندي"
    },
    {
        "question": "ملك العالم السفلي وأقوى الشياطين",
        "response": "ميلين"
    },
    {
        "question": "فتاة الألعاب عبقرية التخطيط والاستراتيجية",
        "response": "ساكورا"
    },
    {
        "question": "سيد السيوف وأسرع نينجا في التاريخ",
        "response": "ميناتو"
    },
    {
        "question": "فتاة الأحلام تمتلك قوة الدخول في عقول الآخرين",
        "response": "رين"
    },
    {
        "question": "بطل العدالة وأقوى مستخدم للنينجا الطبية",
        "response": "تسونا"
    },
    {
        "question": "فتاة الثلج تمتلك قوة التحكم في الجليد",
        "response": "يوكي"
    },
    {
        "question": "سيد الوحوش وأقوى مروض في العالم",
        "response": "أش"
    },
    {
        "question": "فتاة النور تمتلك قوة الشفاء والإضاءة",
        "response": "سايا"
    },
    {
        "question": "ملك الموت وأقوى مستخدم للريبر",
        "response": "كيسوكي"
    },
    {
        "question": "فتاة الرياح تمتلك قوة التحكم في الهواء",
        "response": "فوفو"
    },
    {
        "question": "سيد البرق وأقوى مستخدم للشيدوري",
        "response": "داروي"
    },
    {
        "question": "فتاة الماء تمتلك قوة التحكم في المحيطات",
        "response": "ميزوري"
    },
    {
        "question": "ملك النار وأقوى مستخدم للكaton",
        "response": "انرا"
    },
    {
        "question": "فتاة الأرض تمتلك قوة التحكم في التربة",
        "response": "تسوتشي"
    },
    {
        "question": "سيد الجليد وأقوى مستخدم للهيوك",
        "response": "هيتوشي"
    },
    {
        "question": "فتاة السماء تمتلك قوة التحكم في السحب",
        "response": "سورا"
    }
];

// ⭐⭐ دوال إدارة البيانات المضمنة ⭐⭐
async function getUserDataSimple(userId) {
    const dataPath = path.join(__dirname, '../data/userData.json');
    
    try {
        if (!fs.existsSync(dataPath)) {
            console.log(`📁 إنشاء ملف بيانات جديد: ${dataPath}`);
            const defaultData = {};
            fs.writeFileSync(dataPath, JSON.stringify(defaultData, null, 2));
            return { exp: 0, level: 1, gamesPlayed: 0, gamesWon: 0 };
        }
        
        const rawData = fs.readFileSync(dataPath, 'utf8');
        const cleanedData = rawData.replace(/\/\/.*$/gm, '').trim();
        
        if (!cleanedData) {
            return { exp: 0, level: 1, gamesPlayed: 0, gamesWon: 0 };
        }
        
        const data = JSON.parse(cleanedData);
        return data[userId] || { exp: 0, level: 1, gamesPlayed: 0, gamesWon: 0 };
    } catch (error) {
        console.error('❌ خطأ في قراءة بيانات المستخدم:', error);
        return { exp: 0, level: 1, gamesPlayed: 0, gamesWon: 0 };
    }
}

async function updateUserDataSimple(userId, newData) {
    const dataPath = path.join(__dirname, '../data/userData.json');
    const dataDir = path.dirname(dataPath);
    
    try {
        let allData = {};
        
        if (!fs.existsSync(dataDir)) {
            console.log(`📁 إنشاء مجلد البيانات: ${dataDir}`);
            fs.mkdirSync(dataDir, { recursive: true });
        }
        
        if (fs.existsSync(dataPath)) {
            const rawData = fs.readFileSync(dataPath, 'utf8');
            const cleanedData = rawData.replace(/\/\/.*$/gm, '').trim();
            
            if (cleanedData) {
                allData = JSON.parse(cleanedData);
            }
        }
        
        allData[userId] = {
            ...(allData[userId] || { exp: 0, level: 1, gamesPlayed: 0, gamesWon: 0 }),
            ...newData,
            lastUpdated: new Date().toISOString().split('T')[0]
        };
        
        fs.writeFileSync(dataPath, JSON.stringify(allData, null, 2));
        console.log(`✅ تم تحديث بيانات المستخدم: ${userId}`);
        return true;
    } catch (error) {
        console.error('❌ خطأ في حفظ البيانات:', error);
        return false;
    }
}

// ⭐ دالة لخلط المصفوفة
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// ⭐ دالة لاستخراج الخيارات
function getOptions(correctAnswer, allQuestions, count = 3) {
    const allAnswers = allQuestions.map(q => q.response);
    // إزالة الإجابة الصحيحة من الخيارات
    const otherAnswers = allAnswers.filter(a => a.toLowerCase() !== correctAnswer.toLowerCase());
    // اختيار عشوائي من الخيارات الأخرى
    const shuffled = shuffleArray([...otherAnswers]);
    const selected = shuffled.slice(0, count - 1);
    // إضافة الإجابة الصحيحة وخلط الكل
    const options = shuffleArray([correctAnswer, ...selected]);
    return options;
}

/**
 * ⭐ لعبة خمن - تخمين الشخصية من الوصف مع خيارات
 */
async function guessGameCommand(sock, chatId, message) {
    try {
        // التحقق من وجود لعبة نشطة
        if (global.خمنGame && global.خمنGame[chatId]) {
            await sock.sendMessage(chatId, { 
                text: '❌ هناك لعبة خمن نشطة بالفعل!\n💡 اكتب *استسلم* للخروج من اللعبة الحالية' 
            }, { quoted: message });
            return;
        }

        // اختيار سؤال عشوائي
        const json = guessQuestions[Math.floor(Math.random() * guessQuestions.length)];
        
        // الحصول على الخيارات
        const options = getOptions(json.response, guessQuestions, 4);
        
        // ترقيم الخيارات
        const optionsText = options.map((opt, index) => `${index + 1}. ${opt}`).join('\n');

        let caption = `🎮┇━═─═━▒☬🎭☬▒━═─═━┇🎮
        
🎯 *لعبة خمن الشخصية* 🎯

🧩 *الوصف:* 
${json.question}

📌 *اختر الإجابة الصحيحة من الخيارات:*
${optionsText}

⏰ *الوقت:* ${(timeout / 1000).toFixed(2)} ثانية
💰 *الجائزة:* ${poin} نقطة

🎮┇━═─═━▒☬🎭☬▒━═─═━┇🎮
*💡 اكتب رقم الخيار أو الإجابة مباشرة*
*⚝بـ|ـوت↯العَبـ|ـاسـي⚝*`;

        // إرسال السؤال
        await sock.sendMessage(chatId, { 
            text: caption 
        }, { quoted: message });

        // حفظ بيانات اللعبة مع الخيارات
        global.خمنGame = global.خمنGame || {};
        global.خمنGame[chatId] = {
            question: json.question,
            answer: json.response,
            options: options,
            poin: poin,
            timestamp: Date.now()
        };

        // ضبط مؤقت انتهاء اللعبة
        setTimeout(async () => {
            if (global.خمنGame && global.خمنGame[chatId]) {
                await sock.sendMessage(chatId, { 
                    text: `❮ ⌛┇انتهي الوقت┇⌛❯\n\n🧩 *الوصف كان:* ${json.question}\n✅ *الإجابة الصحيحة:* ${json.response}\n\n💡 اكتب *.خمن* للعب مرة أخرى` 
                });
                delete global.خمنGame[chatId];
            }
        }, timeout);

    } catch (error) {
        console.error('❌ خطأ في لعبة خمن:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ في بدء اللعبة' 
        }, { quoted: message });
    }
}

async function handleGuessAnswer(sock, chatId, senderId, userMessage, message) {
    try {
        if (!global.خمنGame || !global.خمنGame[chatId]) return false;

        const gameData = global.خمنGame[chatId];
        
        // تنظيف الإجابة من المسافات الزائدة
        const userAnswer = userMessage.replace(/\s+/g, ' ').trim();
        const correctAnswer = gameData.answer.replace(/\s+/g, ' ').trim();
        const options = gameData.options || [];

        // 1. معالجة أمر الاستسلام
        if (userAnswer.toLowerCase() === 'استسلم' || userAnswer.toLowerCase() === 'استسلام') {
            await sock.sendMessage(chatId, { 
                text: `━𑇍⸢🍁⸥𑇍━ *استسلمت!* ━𑇍⸢🍁⸥𑇍━\n\n🎯 الإجابة: *${gameData.answer}*\n\n💡 اكتب *.خمن* للعب مجدداً`
            }, { quoted: message });
            
            delete global.خمنGame[chatId];
            return true;
        }

        // 2. التحقق من الإجابة (نص أو رقم)
        let isCorrect = false;
        
        // التحقق إذا كانت الإجابة رقم (1-4)
        const optionNumber = parseInt(userAnswer);
        if (!isNaN(optionNumber) && optionNumber >= 1 && optionNumber <= 4) {
            const selectedOption = options[optionNumber - 1];
            if (selectedOption && selectedOption.toLowerCase() === correctAnswer.toLowerCase()) {
                isCorrect = true;
            }
        } else {
            // التحقق من النص المدخل
            if (userAnswer.toLowerCase() === correctAnswer.toLowerCase()) {
                isCorrect = true;
            }
        }

        if (isCorrect) {
            // ✅ الإجابة الصحيحة
            const userData = await getUserDataSimple(senderId);
            
            // تحديث إحصائيات المستخدم
            const updatedData = {
                exp: (userData.exp || 0) + gameData.poin,
                gamesPlayed: (userData.gamesPlayed || 0) + 1,
                gamesWon: (userData.gamesWon || 0) + 1,
                level: Math.floor(((userData.exp || 0) + gameData.poin) / 1000) + 1
            };
            
            await updateUserDataSimple(senderId, updatedData);

            await sock.sendMessage(chatId, { 
                text: `🎉 *إجابة صحيحة!*\n\n🧩 *الوصف:* ${gameData.question}\n✅ *الإجابة:* ${gameData.answer}\n💰 *ربحت:* ${gameData.poin} نقطة\n💵 *رصيدك الجديد:* ${updatedData.exp} نقطة\n🏆 *مستواك:* ${updatedData.level}\n\n🎮 اكتب *.خمن* للعب مرة أخرى`
            }, { quoted: message });

            delete global.خمنGame[chatId];
            return true;
        } else {
            // ❌ الإجابة الخاطئة - رد فعل بالإيموجي فقط
            try {
                await sock.sendMessage(chatId, {
                    react: {
                        text: '❌', 
                        key: message.key 
                    }
                });
            } catch (e) {
                console.error('فشل في إرسال رد الفعل ❌:', e);
            }
            
            return true;
        }

    } catch (error) {
        console.error('❌ خطأ في معالجة إجابة خمن:', error);
        return false;
    }
}

// تصدير الدوال المعدلة
module.exports = {
    guessGameCommand,
    handleGuessAnswer
};