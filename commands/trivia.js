const fs = require('fs');
const path = require('path');

// ⭐⭐⭐ قائمة أسئلة ثقافية موسعة ⭐⭐⭐
const ARABIC_TRIVIA_QUESTIONS = [
    // علوم
    {
        question: "ما هو الكوكب الأقرب إلى الشمس؟",
        correctAnswer: "عطارد",
        incorrectAnswers: ["المريخ", "الزهرة", "المشتري"]
    },
    {
        question: "كم عدد ألوان قوس قزح؟",
        correctAnswer: "سبعة",
        incorrectAnswers: ["خمسة", "ستة", "ثمانية"]
    },
    {
        question: "ما هو الغاز الأكثر وفرة في الغلاف الجوي للأرض؟",
        correctAnswer: "النيتروجين",
        incorrectAnswers: ["الأكسجين", "ثاني أكسيد الكربون", "الهيدروجين"]
    },
    {
        question: "ما هو أسرع حيوان بري في العالم؟",
        correctAnswer: "الفهد",
        incorrectAnswers: ["الأسد", "النمر", "الغزال"]
    },
    {
        question: "كم عدد عظام جسم الإنسان البالغ؟",
        correctAnswer: "206",
        incorrectAnswers: ["200", "210", "215"]
    },

    // جغرافيا
    {
        question: "ما هو أكبر محيط في العالم؟",
        correctAnswer: "المحيط الهادئ",
        incorrectAnswers: ["المحيط الأطلسي", "المحيط الهندي", "المحيط المتجمد الشمالي"]
    },
    {
        question: "ما هي أكبر دولة في العالم من حيث المساحة؟",
        correctAnswer: "روسيا",
        incorrectAnswers: ["كندا", "الصين", "الولايات المتحدة"]
    },
    {
        question: "ما هي أعلى قمة جبل في العالم؟",
        correctAnswer: "إفرست",
        incorrectAnswers: ["كي 2", "كانغشينجونغا", "لوتسي"]
    },
    {
        question: "ما هي أطول نهر في العالم؟",
        correctAnswer: "النيل",
        incorrectAnswers: ["الأمازون", "الميسيسيبي", "الدانوب"]
    },
    {
        question: "ما هي أكبر صحراء في العالم؟",
        correctAnswer: "الصحراء الكبرى",
        incorrectAnswers: ["صحراء غوبي", "صحراء الربع الخالي", "صحراء كالاهاري"]
    },

    // أدب وثقافة
    {
        question: "من هو مؤلف رواية 'الأمير الصغير'؟",
        correctAnswer: "أنطوان دو سانت إكزوبيري",
        incorrectAnswers: ["ألبير كامو", "فيكتور هوجو", "جبران خليل جبران"]
    },
    {
        question: "من هو مؤلف كتاب 'كليلة ودمنة'؟",
        correctAnswer: "ابن المقفع",
        incorrectAnswers: ["الجاحظ", "أبو حيان التوحيدي", "الهمذاني"]
    },
    {
        question: "ما هي اللغة الرسمية في البرازيل؟",
        correctAnswer: "البرتغالية",
        incorrectAnswers: ["الإسبانية", "الإنجليزية", "الفرنسية"]
    },
    {
        question: "من هو شاعر الرسول صلى الله عليه وسلم؟",
        correctAnswer: "حسان بن ثابت",
        incorrectAnswers: ["كعب بن زهير", "عبد الله بن رواحة", "أبو طالب"]
    },
    {
        question: "ما هي أقدم جامعة في العالم؟",
        correctAnswer: "جامعة القرويين",
        incorrectAnswers: ["جامعة الأزهر", "جامعة بولونيا", "جامعة أكسفورد"]
    },

    // تاريخ
    {
        question: "في أي عام وقعت الحرب العالمية الأولى؟",
        correctAnswer: "1914",
        incorrectAnswers: ["1912", "1916", "1918"]
    },
    {
        question: "من هو أول خليفة في الإسلام؟",
        correctAnswer: "أبو بكر الصديق",
        incorrectAnswers: ["عمر بن الخطاب", "عثمان بن عفان", "علي بن أبي طالب"]
    },
    {
        question: "ما هي أقدم حضارة في العالم؟",
        correctAnswer: "الحضارة السومرية",
        incorrectAnswers: ["الحضارة المصرية", "الحضارة الصينية", "الحضارة الهندية"]
    },
    {
        question: "من هو مكتشف أمريكا؟",
        correctAnswer: "كريستوفر كولومبوس",
        incorrectAnswers: ["فاسكو دي غاما", "أميريغو فسبوتشي", "ماجلان"]
    },
    {
        question: "في أي عام سقطت الأندلس؟",
        correctAnswer: "1492",
        incorrectAnswers: ["1485", "1500", "1510"]
    },

    // رياضة
    {
        question: "كم عدد لاعبي كرة القدم في كل فريق؟",
        correctAnswer: "11",
        incorrectAnswers: ["10", "12", "9"]
    },
    {
        question: "ما هي اللعبة التي تُلعب بمضرب وكرة صغيرة؟",
        correctAnswer: "التنس",
        incorrectAnswers: ["الكرة الطائرة", "كرة السلة", "الهوكي"]
    },
    {
        question: "كم عدد جولات الملاكمة الاحترافية؟",
        correctAnswer: "12",
        incorrectAnswers: ["10", "15", "8"]
    },
    {
        question: "ما هو طول ملعب كرة القدم الدولي؟",
        correctAnswer: "100-110 متر",
        incorrectAnswers: ["90-100 متر", "110-120 متر", "80-90 متر"]
    },
    {
        question: "كم عدد حكام كرة القدم في المباراة؟",
        correctAnswer: "4",
        incorrectAnswers: ["3", "5", "6"]
    },

    // فنون
    {
        question: "من هو فنان الموناليزا؟",
        correctAnswer: "ليوناردو دافنشي",
        incorrectAnswers: ["مايكل أنجلو", "رافائيل", "بيكاسو"]
    },
    {
        question: "ما هي الآلة الموسيقية التي تعزف بالمفاتيح؟",
        correctAnswer: "البيانو",
        incorrectAnswers: ["الكمان", "الناي", "العود"]
    },
    {
        question: "من هو مؤلف سمفونية القدر؟",
        correctAnswer: "بيتهوفن",
        incorrectAnswers: ["موزارت", "باخ", "شوبان"]
    },
    {
        question: "ما هي أكبر دار أوبرا في العالم؟",
        correctAnswer: "دار أوبرا سيدني",
        incorrectAnswers: ["لا سكالا", "دار أوبرا فيينا", "دار أوبرا باريس"]
    },
    {
        question: "من هو مبتكر شخصية ميكي ماوس؟",
        correctAnswer: "والت ديزني",
        incorrectAnswers: ["وارنر براذرز", "ستيفن سبيلبرغ", "تشارلي تشابلن"]
    },

    // اقتصاد وأعمال
    {
        question: "ما هي العملة الرسمية للمملكة المتحدة؟",
        correctAnswer: "الجنيه الإسترليني",
        incorrectAnswers: ["اليورو", "الدولار", "الفرنك"]
    },
    {
        question: "ما هي أكبر شركة تقنية في العالم؟",
        correctAnswer: "أبل",
        incorrectAnswers: ["مايكروسوفت", "غوغل", "أمازون"]
    },
    {
        question: "ما هو المقر الرئيسي للأمم المتحدة؟",
        correctAnswer: "نيويورك",
        incorrectAnswers: ["جنيف", "باريس", "لندن"]
    },
    {
        question: "ما هي عملة اليابان؟",
        correctAnswer: "الين",
        incorrectAnswers: ["اليوان", "الوون", "الروبية"]
    },
    {
        question: "ما هي أكبر بورصة في العالم؟",
        correctAnswer: "بورصة نيويورك",
        incorrectAnswers: ["بورصة لندن", "بورصة طوكيو", "بورصة هونغ كونغ"]
    },

    // تكنولوجيا
    {
        question: "من هو مؤسس شركة مايكروسوفت؟",
        correctAnswer: "بيل غيتس",
        incorrectAnswers: ["ستيف جوبز", "مارك زوكربيرغ", "لاري بيج"]
    },
    {
        question: "ما هو نظام التشغيل الأكثر استخداماً في العالم؟",
        correctAnswer: "ويندوز",
        incorrectAnswers: ["ماك", "لينكس", "أندرويد"]
    },
    {
        question: "ما هي لغة البرمجة المستخدمة في تطبيقات الأندرويد؟",
        correctAnswer: "جافا",
        incorrectAnswers: ["بايثون", "سي بلس بلس", "سويفت"]
    },
    {
        question: "من هو مخترع الهاتف؟",
        correctAnswer: "غراهام بيل",
        incorrectAnswers: ["توماس إديسون", "نيكولا تيسلا", "ألكسندر فلمنج"]
    },
    {
        question: "ما هي أول شبكة اجتماعية على الإنترنت؟",
        correctAnswer: "فيس بوك",
        incorrectAnswers: ["تويتر", "ماي سبيس", "لينكد إن"]
    },

    // دين
    {
        question: "كم عدد أركان الإسلام؟",
        correctAnswer: "5",
        incorrectAnswers: ["4", "6", "7"]
    },
    {
        question: "ما هي أول سورة في القرآن الكريم؟",
        correctAnswer: "الفاتحة",
        incorrectAnswers: ["البقرة", "العلق", "الناس"]
    },
    {
        question: "كم عدد سور القرآن الكريم؟",
        correctAnswer: "114",
        incorrectAnswers: ["110", "120", "100"]
    },
    {
        question: "ما هي أطول سورة في القرآن؟",
        correctAnswer: "البقرة",
        incorrectAnswers: ["النساء", "آل عمران", "المائدة"]
    },
    {
        question: "ما هي السورة التي تسمى قلب القرآن؟",
        correctAnswer: "يس",
        incorrectAnswers: ["الرحمن", "الواقعة", "الملك"]
    },

    // طب
    {
        question: "ما هو العضو المسؤول عن ضخ الدم في الجسم؟",
        correctAnswer: "القلب",
        incorrectAnswers: ["الرئتين", "الكبد", "الدماغ"]
    },
    {
        question: "ما هو عدد ضربات القلب الطبيعية في الدقيقة؟",
        correctAnswer: "60-100",
        incorrectAnswers: ["40-60", "100-120", "120-140"]
    },
    {
        question: "ما هو العضو الأكبر في جسم الإنسان؟",
        correctAnswer: "الجلد",
        incorrectAnswers: ["الكبد", "القلب", "الدماغ"]
    },
    {
        question: "ما هو عدد أسنان الإنسان البالغ؟",
        correctAnswer: "32",
        incorrectAnswers: ["28", "30", "34"]
    },
    {
        question: "ما هو المرض الذي يسببه فيروس نقص المناعة؟",
        correctAnswer: "الإيدز",
        incorrectAnswers: ["السرطان", "السكري", "السل"]
    }
];

/**
 * ⭐ بدء لعبة الثقافة
 */
async function startTrivia(sock, chatId, message) {
    try {
        global.triviaGames = global.triviaGames || {};
        
        if (global.triviaGames[chatId]) {
            await sock.sendMessage(chatId, { 
                text: '❌ هناك لعبة ثقافة نشطة!' 
            }, { quoted: message });
            return;
        }

        const randomIndex = Math.floor(Math.random() * ARABIC_TRIVIA_QUESTIONS.length);
        const questionData = ARABIC_TRIVIA_QUESTIONS[randomIndex];

        const correctAnswer = questionData.correctAnswer;
        const allOptions = [...questionData.incorrectAnswers, correctAnswer].sort(() => Math.random() - 0.5);

        global.triviaGames[chatId] = {
            question: questionData.question,
            correctAnswer: correctAnswer,
            options: allOptions,
            timestamp: Date.now(),
            timeout: setTimeout(async () => {
                if (global.triviaGames && global.triviaGames[chatId]) {
                    await sock.sendMessage(chatId, { 
                        text: `━𑇍⸢🍁⸥𑇍━ *انتهى الوقت!* ━𑇍⸢🍁⸥𑇍━\n\n🎯 الإجابة: *${correctAnswer}*\n\n💡 *.ثقافة* للعب مجدداً` 
                    });
                    delete global.triviaGames[chatId];
                }
            }, 60000)
        };

        const game = global.triviaGames[chatId];
        const optionsText = game.options.map((opt, index) => `${index + 1}. ${opt}`).join('\n');
        
        const correctIndex = game.options.findIndex(opt => opt === game.correctAnswer) + 1;
        global.triviaGames[chatId].correctIndex = correctIndex;
        
        console.log(`🧠 الإجابة الصحيحة هي الرقم: ${correctIndex} - "${game.correctAnswer}"`);

        const triviaMessage = `━𑇍⸢🍁⸥𑇍━ *لعبة الثقافة* ━𑇍⸢🍁⸥𑇍━\n\n` +
                             `❓ ${game.question}\n\n` +
                             `${optionsText}\n\n` +
                             `💡 اكتب الإجابة كما في السؤال أو رقم من هذه الأرقام: ١ ٢ ٣ ٤\n\n` +
                             `🎮 *⚝بـ|ـوت↯العَبـ|ـاسـي⚝*`;

        await sock.sendMessage(chatId, { text: triviaMessage }, { quoted: message });

    } catch (error) {
        console.error('❌ خطأ في بدء لعبة الثقافة:', error);
        await sock.sendMessage(chatId, { 
            text: '❌ حدث خطأ في بدء اللعبة' 
        }, { quoted: message });
    }
}

/**
 * ⭐ معالجة الإجابات - تدعم الأرقام العربية والإنجليزية
 */
async function answerTrivia(sock, chatId, senderId, userMessage, message) {
    try {
        console.log(`🧠 معالجة إجابة: "${userMessage}"`);
        
        if (!global.triviaGames || !global.triviaGames[chatId]) {
            return false;
        }

        const game = global.triviaGames[chatId];
        let userAnswer = userMessage.trim();
        
        console.log(`🧠 الخيارات:`, game.options);
        console.log(`🧠 الإجابة الصحيحة: "${game.correctAnswer}" (الرقم: ${game.correctIndex})`);

        let isCorrect = false;

        // تحويل الأرقام العربية والفارسية إلى إنجليزية
        const numberMap = {
            // أرقام عربية
            '١': '1', '٢': '2', '٣': '3', '٤': '4',
            // أرقام فارسية
            '۱': '1', '۲': '2', '۳': '3', '۴': '4',
            // إنجليزية (تبقى كما هي)
            '1': '1', '2': '2', '3': '3', '4': '4'
        };
        
        // إذا كان الإدخال رقم واحد فقط
        if (userAnswer.length === 1 && numberMap[userAnswer]) {
            userAnswer = numberMap[userAnswer];
            console.log(`🧠 تم تحويل الرقم إلى: ${userAnswer}`);
        }

        // تحقق من الرقم أولاً
        const answerNum = parseInt(userAnswer);
        console.log(`🧠 الرقم المدخل: ${answerNum} (بعد التحويل)`);
        
        if (!isNaN(answerNum) && answerNum >= 1 && answerNum <= 4) {
            if (answerNum === game.correctIndex) {
                isCorrect = true;
                console.log(`🧠 ✓ إجابة صحيحة بالرقم!`);
            } else {
                console.log(`🧠 ✗ إجابة خاطئة بالرقم!`);
            }
        }
        // ثم تحقق من النص
        else if (userAnswer.toLowerCase() === game.correctAnswer.toLowerCase()) {
            isCorrect = true;
            console.log(`🧠 ✓ إجابة صحيحة بالنص!`);
        }
        else {
            console.log(`🧠 ✗ إجابة غير معروفة: ${userAnswer}`);
        }

        if (isCorrect) {
            await sock.sendMessage(chatId, { 
                text: `━𑇍⸢🍁⸥𑇍━ *إجابة صحيحة!* ━𑇍⸢🍁⸥𑇍━\n\n✅ *${game.correctAnswer}*\n💰 +500 نقطة\n\n🎮 *⚝بـ|ـوت↯العَبـ|ـاسـي⚝*` 
            });
            clearTimeout(game.timeout);
            delete global.triviaGames[chatId];
        } else {
            // إضافة رياكت (رد فعل) فقط بدون نص
            await sock.sendMessage(chatId, { 
                react: { text: "❌", key: message.key } 
            });
        }

        return true;

    } catch (error) {
        console.error('❌ خطأ في معالجة الإجابة:', error);
        return false;
    }
}

module.exports = { startTrivia, answerTrivia };