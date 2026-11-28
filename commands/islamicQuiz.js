const fs = require('fs');
const path = require('path');

const timeout = 60000;
const poin = 500;

// الأسئلة الإسلامية
const islamicQuestions = [
    {
        "question": "كم عدد سور القرآن الكريم؟\n\n 111\n 112\n 113\n 114",
        "response": "114"
    },
    {
        "question": "في أي الأيام خلق سيدنا آدم عليه السلام؟\n\n السبت\n الجمعة\n الخميس\n الاحد",
        "response": "الجمعة"
    },
    {
        "question": "كم عدد السنوات التي نام فيها أهل الكهف؟\n\n 300\n 309\n 400\n 409",
        "response": "309"
    },
    {
        "question": "سورة قصيرة من قرأها ثلاثا فكأنما قرأ كل القرآن؟\n\n الناس\n الاخلاص\n الفلق",
        "response": "الاخلاص"
    },
    {
        "question": "من هو النبي الذي كانت إحدى معجزاته العصا التي تتحول إلى حية تسعى؟\n\n موسى\n عيسى\n اسحاق",
        "response": "موسى"
    },
    {
        "question": "من هو النبي الملقب بالذبيح؟\n\n اسماعيل\n ابراهيم\n اسحاق",
        "response": "اسماعيل"
    },
    {
        "question": "من هو النبي الذي أرسل إلى قوم ثمود؟\n\n صالح\n هود\n نوح",
        "response": "صالح"
    },
    {
        "question": "الشهر الثامن في التقويم الهجري؟\n\n شعبان\n محرم\n شوال",
        "response": "شعبان"
    },
    {
        "question": "كم عدد آيات سورة البقرة؟\n\n 286\n 280\n 277",
        "response": "286"
    },
    {
        "question": "كم عدد القراءات الصحيحة للقرآن الكريم؟\n\n 10\n 8\n 9",
        "response": "10"
    },
    {
        "question": "من أول من لقب بأمير المؤمنين؟\n\n عثمان\n خالد\n عمر",
        "response": "عمر"
    },
    {
        "question": "ما آخر سورة نزلت في مكة؟\n\n النصر\n القارعة\n المرسلات",
        "response": "المرسلات"
    },
    {
        "question": "كم عدد السور التي ابتدأت بالحروف المقطعة (الم)؟\n\n 6\n 5\n 4",
        "response": "6"
    },
    {
        "question": "أين ذكرت الآية الكريمة: (وما آتاكم الرسول فخذوه وما نهاكم عنه فانتهوا)؟\n\n الحشر\n الصف\n الجمعة",
        "response": "الحشر"
    },
    {
        "question": "من هو النبي الذي دعا ربه (توفني مسلما وألحقني بالصالحين)؟\n\n يوسف\n صالح\n ابراهيم",
        "response": "يوسف"
    },
    {
        "question": "في أي سورة وردت الآية التالية (ولبثوا في كهفهم ثلاث مئة سنين وازدادوا تسعا)؟\n\n الكهف\n فصلت\n مريم",
        "response": "الكهف"
    },
    {
        "question": "ما هي أطول سورة في القرآن الكريم؟\n\n البقرة\n آل عمران\n النساء",
        "response": "البقرة"
    },
    {
        "question": "من هو ثاني نبي من بعد نبي ادم عليه سلام\n\n نوح\n ابراهيم\n ادريس\n شيث",
        "response": "شيث"
    },
    {
        "question": "ما السورة التي ختمت باسم وقت من أوقات الصلاة؟\n\n القدر\n البلد\n الفجر",
        "response": "القدر"
    },
    {
        "question": "كم مرة ذكرت السيدة مريم في القرآن الكريم؟\n\n 34\n 42\n 43",
        "response": "34"
    },
    {
        "question": "ما اسم السورة التي تنتهي آياتها بحرف السين؟\n\n الضحى\n الناس\n الصمد",
        "response": "الناس"
    },
    {
        "question": "ما هو عدد حملة العرش يوم القيامة والمذكورين في القرآن الكريم？\n\n 6\n 8\n 9",
        "response": "8"
    },
    {
        "question": "ما هي السورة التي يطلق عليها أم الكتاب؟\n\n الفاتحة\n يس\n البقرة",
        "response": "الفاتحة"
    },
    {
        "question": "من الذي لقب الرسول الكريم بالطيب المطيب؟\n\n عمار\n أنس\n أسامة",
        "response": "عمار"
    },
    {
        "question": "ما هي السورة التي تسمى سورة التوديع؟\n\n الحج\n النصر\n الفيل",
        "response": "النصر"
    },
    {
        "question": "كم عدد السور التي افتتحت بثلاثة أحرف؟\n\n 13\n 14\n 16",
        "response": "13"
    },
    {
        "question": "من أسماء الخيل التي ذكرت في القرآن الكريم؟\n\n النازعات\n الذاريات\n العاديات",
        "response": "العاديات"
    },
    {
        "question": "كم مرة اعتمر النبي صلى الله عليه وسلم؟\n\n 4\n 5\n 3",
        "response": "4"
    },
    {
        "question": "في أي عام هجري وقعت غزوة خيبر؟\n\n 5\n 9\n 7",
        "response": "7"
    },
    {
        "question": "ما هي السورة التي لا تبدأ بالبسملة؟\n\n القصص\n المائدة\n الأنعام\n التوبة",
        "response": "التوبة"
    },
    {
        "question": "في أي سورة ذكرت قصة قابيل وهابيل؟\n\n المائدة\n الأنعام\n القصص",
        "response": "المائدة"
    },
    {
        "question": "بماذا لقب إبراهيم عليه السلام؟\n\n الصديق\n الخليل\n اسرائيل",
        "response": "الخليل"
    },
    {
        "question": "كم كان عمر الرسول صلى الله عليه وسلم عندما بُعث؟\n\n 30\n 40\n 50",
        "response": "40"
    },
    {
        "question": "ما هو العام الهجري الذي احتفل فيه المسلمين بعيد الفطر وعيد الأضحى المبارك؟\n\n الأول\n الثاني\n الثالث",
        "response": "الثاني"
    },
    {
        "question": "ما هي السورة التي لا تحتوي على حرف الميم؟\n\n الكوثر\n النصر\n الفيل",
        "response": "الكوثر"
    },
    {
        "question": "كم كان عمر النبي صلى الله عليه وسلم حين وفاة زوجته خديجة بنت خويلد رضى الله عنها؟\n\n 45\n 48\n 51\n 53",
        "response": "51"
    },
    {
        "question": "كم عدد التكبيرات في الركعة الأولى في صلاة العيد؟\n\n 7\n 8\n 9",
        "response": "7"
    },
    {
        "question": "ما اسم أول نبي خط بالقلم؟\n\n ادريس\n نوح\n اسحاق",
        "response": "ادريس"
    },
    {
        "question": "ما اسم النبي الذي قبض الله روحه بالسماء؟\n\n إسماعيل\n ادريس\n إبراهيم",
        "response": "ادريس"
    },
    {
        "question": "ما اسم النبي الذي لم يمت حتى يومنا هذا وما يزال على قيد الحياة؟\n\n عيسى\n ادم\n اليسع",
        "response": "عيسى"
    },
    {
        "question": "ما هي عدد المرات التي تم فيها ذِكر النبي محمد صل الله عليه وسلم في القرآن الكريم؟\n\n 4\n 6\n 7",
        "response": "4"
    },
    {
        "question": "من هي السيدة التي تم ذكرها في القرآن الكريم وكانت امرأة فرعون؟\n\n أم موسى\n زليخا\n آسيا",
        "response": "اسيا"
    },
    {
        "question": "من هو الصحابي الجليل الذي كان مُلقباً بـأسد الله الغالب؟\n\n عمر\n علي\n زيد",
        "response": "علي"
    },
    {
        "question": "من هو النبي الذي تم تكليفه بقتل المسيح الدجال؟\n\n عيسى\n نوح\n ادم",
        "response": "عيسى"
    },
    {
        "question": "من هو النبي الذي له لقب أبو الأنبياء؟\n\n سليمان\n آدم\n إبراهيم",
        "response": "ابراهيم"
    },
    {
        "question": "من هو أول نبي يقوم بقرع باب الجنّة يوم القيامة؟\n\n يوسف\n محمد\n ابراهيم",
        "response": "محمد"
    },
    {
        "question": "من هو شيخ المُرسلين من الأنبياء؟\n\n إبراهيم\n موسى\n نوح",
        "response": "نوح"
    },
    {
        "question": "بماذا كانت تدعي زوجة لوط ؟\n\n زليخة\n والهة\n اسيا",
        "response": "والهة"
    },
    {
        "question": "يوجد لقب قد أطلق علي نبي الله إسماعيل ألا وهو ؟\n\n الذبيح\n كليم الله\n شيخ المرسلين",
        "response": "الذبيح"
    },
    {
        "question": "من هو الصحابي الذي قد أستلم الحجر الأسود ؟ \n\n الزبير\n زيد\n عمر",
        "response": "الزبير"
    },
    {
        "question": "في سنة 8 هجريا حدث فتح كريم علي المسلمين ونصر من الله أعزهم، اين هذا الفتح ؟\n\n مكة\n مصر\n بلاد ما وراء النهر",
        "response": "مكة"
    },
    {
        "question": "تتواجد بعض الحشرات التي قد أوصانا رسول الله بقتلها فور رؤيتها، فمنها ؟\n\n البرص\n الذباب\n النحل",
        "response": "البرص"
    },
    {
        "question": "من هو خازن النار ؟ \n\n مالك\n جبريل\n إسرافيل",
        "response": "مالك"
    },
    {
        "question": "من هم الذين قال فيهم القرآن الكريم الخراصون ؟\n\n الصادقون\n الكاذبون\n المنافقين",
        "response": "الكاذبون"
    },
    {
        "question": "ما المهنة التي عمل بها رسول الله ؟\n\n النجارة\n الحدادة\n الرعي",
        "response": "الرعي"
    },
    {
        "question": "توفي جعفر بن أبي طالب في غزوة ؟\n\n مؤتة\n حنين\n أحد",
        "response": "مؤتة"
    },
    {
        "question": "ما هي أول آية نزلت في القرآن الكريم؟\n\n اقرأ باسم ربك الذي خلق\n بسم الله الرحمن الرحيم\n الحمد لله رب العالمين",
        "response": "اقرأ باسم ربك الذي خلق"
    },
    {
        "question": "كم عدد أركان الإسلام؟\n\n 4\n 5\n 6",
        "response": "5"
    },
    {
        "question": "ما هي السورة التي تسمى قلب القرآن؟\n\n يس\n الفاتحة\n البقرة",
        "response": "يس"
    },
    {
        "question": "من هو الصحابي الذي تمنى الموت في سبيل الله؟\n\n حمزة\n بلال\n سعد",
        "response": "حمزة"
    },
    {
        "question": "ما هي أعظم آية في القرآن الكريم؟\n\n آية الكرسي\n أول سورة الفاتحة\n آخر سورة البقرة",
        "response": "آية الكرسي"
    },
    {
        "question": "كم عدد الأنبياء الذين ذكروا في القرآن الكريم؟\n\n 20\n 25\n 30",
        "response": "25"
    },
    {
        "question": "ما هي السورة التي تسمى عروس القرآن؟\n\n الرحمن\n الواقعة\n النجم",
        "response": "الرحمن"
    },
    {
        "question": "من هو أول من أسلم من الصبيان؟\n\n علي بن أبي طالب\n زيد بن حارثة\n عبدالله بن مسعود",
        "response": "علي بن أبي طالب"
    },
    {
        "question": "ما هي الصلاة التي يركع فيها المصلي أربع مرات؟\n\n صلاة الكسوف\n صلاة الاستسقاء\n صلاة العيد",
        "response": "صلاة الكسوف"
    },
    {
        "question": "كم عدد الرسل الذين ذكروا في القرآن الكريم؟\n\n 15\n 20\n 25",
        "response": "25"
    }
];

async function islamicQuizCommand(sock, chatId, message) {
    try {
        // تهيئة كائن الألعاب
        if (!sock.tekateki) sock.tekateki = {};
        
        const id = chatId;
        if (id in sock.tekateki) {
            return sock.sendMessage(chatId, { 
                text: '*❐┃في سؤال هنا يــا بــاكــا┃❌ ❯*'
            }, { quoted: sock.tekateki[id][0] });
        }

        // اختيار سؤال عشوائي
        const json = islamicQuestions[Math.floor(Math.random() * islamicQuestions.length)];
        
        const caption = `
🎪 *أســئــلــة إســلامــيــة* 🎪

📖 السؤال:
${json.question}

╭─────────────────╮
⏰ الوقت: ${(timeout / 1000).toFixed(2)} ثانية
💰 الجائزة: ${poin} نقطة
👑 المطور: ⚝بـ|ـوت↯العَبـ|ـاسـي⚝ بوت
╰─────────────────╯

💡 اكتب الإجابة في الشات!
`.trim();

        // حفظ السؤال
        sock.tekateki[id] = [
            message,
            json,
            poin,
            setTimeout(async () => {
                if (sock.tekateki[id]) {
                    await sock.sendMessage(chatId, { 
                        text: `⏰ *انتهى الوقت!*\n\n✅ الإجابة الصحيحة: *${json.response}*`
                    }, { quoted: sock.tekateki[id][0] });
                    delete sock.tekateki[id];
                }
            }, timeout)
        ];

        await sock.sendMessage(chatId, { 
            text: caption
        }, { quoted: message });

    } catch (error) {
        console.error('❌ خطأ في أمر الأسئلة الإسلامية:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ في تحميل السؤال!'
        }, { quoted: message });
    }
}

// دالة التحقق من الإجابة
async function checkIslamicAnswer(sock, chatId, message, userMessage) {
    try {
        if (!sock.tekateki || !sock.tekateki[chatId]) return false;

        const quizData = sock.tekateki[chatId];
        const correctAnswer = quizData[1].response.toLowerCase();
        const userAnswer = userMessage.toLowerCase().trim();

        if (userAnswer === correctAnswer) {
            await sock.sendMessage(chatId, { 
                text: `🎉 *مبروك! الإجابة صحيحة!*\n\n💰 ربحت ${poin} نقطة!\n\n✅ الإجابة: ${correctAnswer}`
            }, { quoted: message });
            
            clearTimeout(quizData[3]);
            delete sock.tekateki[chatId];
            return true;
        }

        return false;

    } catch (error) {
        console.error('❌ خطأ في التحقق من الإجابة:', error);
        return false;
    }
}

module.exports = {
    islamicQuizCommand,
    checkIslamicAnswer
};