
"use strict";

/* =========================================
   1. أدوات حفظ البيانات
========================================= */

function readArray(key) {
    try {
        const value = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(value) ? value : [];
    } catch {
        return [];
    }
}

function saveArray(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.warn("تعذر حفظ البيانات.");
    }
}

function getStars() {
    const value = Number(localStorage.getItem("cyberKidsStars") || 0);
    return Number.isFinite(value) && value >= 0 ? value : 0;
}

function setStars(value) {
    localStorage.setItem("cyberKidsStars", String(value));
}

let stars = getStars();

let completedLessons = new Set(
    readArray("cyberKidsCompletedLessons")
);

// حفظ نتائج التحديات السابقة
let challengeResults = {};

try {
    challengeResults = JSON.parse(
        localStorage.getItem("cyberKidsChallengeResults") || "{}"
    );

    if (
        !challengeResults ||
        typeof challengeResults !== "object" ||
        Array.isArray(challengeResults)
    ) {
        challengeResults = {};
    }
} catch {
    challengeResults = {};
}

let completedChallenges = new Set(
    readArray("cyberKidsCompletedChallenges")
);

let completedLabs = new Set(
    readArray("cyberKidsLabCompleted")
);
/* =========================================
   2. رسائل التشجيع
========================================= */

let toastTimer;

function showToast(message) {
    let toast = document.getElementById("toast");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toast";
        toast.className = "toast";
        toast.setAttribute("role", "status");
        toast.setAttribute("aria-live", "polite");
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3200);
}


/* =========================================
   3. سهولة الوصول
========================================= */

const defaultAccessibility = {
    fontScale: 1,
    highContrast: false,
    alternativeColors: false,
    reduceMotion: false
};

let accessibilitySettings = { ...defaultAccessibility };

try {
    const savedSettings = JSON.parse(
        localStorage.getItem("cyberKidsAccessibility") || "{}"
    );

    accessibilitySettings = {
        ...defaultAccessibility,
        ...savedSettings
    };

    if (
        !Number.isFinite(accessibilitySettings.fontScale) ||
        accessibilitySettings.fontScale < 0.8 ||
        accessibilitySettings.fontScale > 1.4
    ) {
        accessibilitySettings.fontScale = 1;
    }
} catch {
    accessibilitySettings = { ...defaultAccessibility };
}

function saveAccessibility() {
    localStorage.setItem(
        "cyberKidsAccessibility",
        JSON.stringify(accessibilitySettings)
    );
}

function updateAccessibility() {
    document.body.classList.toggle(
        "high-contrast",
        accessibilitySettings.highContrast
    );

    document.body.classList.toggle(
        "alternative-colors",
        accessibilitySettings.alternativeColors
    );

    document.body.classList.toggle(
        "reduce-motion",
        accessibilitySettings.reduceMotion
    );

    document.documentElement.style.zoom =
        String(accessibilitySettings.fontScale);

    const highContrast = document.getElementById("highContrast");
    const alternativeColors = document.getElementById("alternativeColors");
    const reduceMotion = document.getElementById("reduceMotion");

    if (highContrast) {
        highContrast.checked = accessibilitySettings.highContrast;
    }

    if (alternativeColors) {
        alternativeColors.checked = accessibilitySettings.alternativeColors;
    }

    if (reduceMotion) {
        reduceMotion.checked = accessibilitySettings.reduceMotion;
    }
}

const accessibilityToggle =
    document.getElementById("accessibilityToggle");

const accessibilityPanel =
    document.getElementById("accessibilityPanel");

if (accessibilityToggle && accessibilityPanel) {
    accessibilityToggle.addEventListener("click", () => {
        accessibilityPanel.hidden = !accessibilityPanel.hidden;

        accessibilityToggle.setAttribute(
            "aria-expanded",
            String(!accessibilityPanel.hidden)
        );
    });
}

const closeAccessibility =
    document.getElementById("closeAccessibility");

if (closeAccessibility && accessibilityPanel) {
    closeAccessibility.addEventListener("click", () => {
        accessibilityPanel.hidden = true;
        accessibilityToggle?.setAttribute("aria-expanded", "false");
    });
}

document.getElementById("increaseFont")?.addEventListener("click", () => {
    accessibilitySettings.fontScale = Math.min(
        1.4,
        accessibilitySettings.fontScale + 0.1
    );

    updateAccessibility();
    saveAccessibility();
});

document.getElementById("decreaseFont")?.addEventListener("click", () => {
    accessibilitySettings.fontScale = Math.max(
        0.8,
        accessibilitySettings.fontScale - 0.1
    );

    updateAccessibility();
    saveAccessibility();
});

document.getElementById("highContrast")?.addEventListener("change", event => {
    accessibilitySettings.highContrast = event.target.checked;
    updateAccessibility();
    saveAccessibility();
});

document.getElementById("alternativeColors")?.addEventListener("change", event => {
    accessibilitySettings.alternativeColors = event.target.checked;
    updateAccessibility();
    saveAccessibility();
});

document.getElementById("reduceMotion")?.addEventListener("change", event => {
    accessibilitySettings.reduceMotion = event.target.checked;
    updateAccessibility();
    saveAccessibility();
});

document.getElementById("resetAccessibility")?.addEventListener("click", () => {
    accessibilitySettings = { ...defaultAccessibility };
    updateAccessibility();
    saveAccessibility();
    showToast("تمت إعادة إعدادات سهولة الوصول 💙");
});

updateAccessibility();


/* =========================================
   4. تحديث لوحة الإنجازات
========================================= */

function updateDashboard() {
    const lessonsCount = completedLessons.size;
    const challengesCount = completedChallenges.size;
    const labsCount = completedLabs.size;

    const completedTasks =
        lessonsCount + challengesCount + labsCount;

    const totalTasks = 11;
    const percentage = Math.round(
        (completedTasks / totalTasks) * 100
    );

    const elements = {
        starCount: stars,
        totalStars: stars,
        completedLessons: lessonsCount,
        completedChallenges: challengesCount,
        completedLabs: labsCount,
        challengeStars: stars,
        challengeCompleted: challengesCount + " / 5"
    };

    Object.entries(elements).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    });

    const progressBar = document.getElementById("achievementProgressBar");
    const progressPercent = document.getElementById("achievementPercentage");
    const progressMessage = document.getElementById("achievementProgressMessage");

    const homeProgress = document.getElementById("progressBar");
    const homePercent = document.getElementById("progressPercent");

    if (progressBar) progressBar.style.width = percentage + "%";
    if (progressPercent) progressPercent.textContent = percentage + "%";
    if (homeProgress) homeProgress.style.width = percentage + "%";
    if (homePercent) homePercent.textContent = percentage + "%";

    if (progressMessage) {
        progressMessage.textContent =
            completedTasks === 0
                ? "ابدأ رحلتك التعليمية لتحصل على أول إنجاز! ⭐"
                : completedTasks === totalTasks
                    ? "رائع! لقد أكملت جميع أنشطة المنصة! 🏆"
                    : "أنت تتقدم بشكل رائع! استمر في التعلم. 💙";
    }

    updateBadges();
}

function updateBadges() {
    setBadge(
        "badgeStarter",
        "badgeStarterStatus",
        completedLessons.size >= 1
    );

    setBadge(
        "badgeKnowledge",
        "badgeKnowledgeStatus",
        completedLessons.size >= 3
    );

    setBadge(
        "badgeExplorer",
        "badgeExplorerStatus",
        completedLabs.size >= 3
    );

    setBadge(
        "badgeChampion",
        "badgeChampionStatus",
        completedChallenges.size >= 5
    );
}

function setBadge(cardId, statusId, unlocked) {
    const card = document.getElementById(cardId);
    const status = document.getElementById(statusId);

    if (card) {
        card.classList.toggle("unlocked", unlocked);
    }

    if (status) {
        status.textContent = unlocked
            ? "🏅 تم الحصول عليها"
            : "🔒 لم يتم الحصول عليها";
    }
}

function saveAllProgress() {
    setStars(stars);

    saveArray(
        "cyberKidsCompletedLessons",
        [...completedLessons]
    );

    saveArray(
        "cyberKidsCompletedChallenges",
        [...completedChallenges]
    );

    saveArray(
        "cyberKidsLabCompleted",
        [...completedLabs]
    );

    localStorage.setItem(
        "cyberKidsChallengeResults",
        JSON.stringify(challengeResults)
    );

    updateDashboard();
}

/* =========================================
   5. بيانات التحديات الخمسة
========================================= */

const challengeData = {

    personal: {
        title: "🔐 حراس المعلومات الشخصية",
        level: "المستوى الأول",
        questions: [
            {
                question: "أي معلومة يجب ألا تشاركها مع الغرباء؟",
                answers: ["كلمة المرور", "لونك المفضل", "هوايتك المفضلة"],
                correct: 0,
                explanation: "كلمة المرور معلومة سرية يجب حمايتها."
            },
            {
                question: "طلب منك شخص لا تعرفه عنوان منزلك، ماذا تفعل؟",
                answers: [
                    "أرسل العنوان",
                    "أرفض المشاركة وأخبر شخصاً بالغاً أثق به",
                    "أنشر العنوان للجميع"
                ],
                correct: 1,
                explanation: "عنوان المنزل معلومة شخصية يجب الحفاظ على خصوصيتها."
            },
            {
                question: "أين من الأفضل الاحتفاظ بمعلوماتك الخاصة؟",
                answers: [
                    "في موقع عام للجميع",
                    "في محادثة مع شخص مجهول",
                    "في مكان آمن وعدم مشاركتها مع الغرباء"
                ],
                correct: 2,
                explanation: "أحسنت! حافظ على خصوصية معلوماتك."
            }
        ]
    },

    password: {
        title: "🔑 خبير كلمات المرور",
        level: "المستوى الثاني",
        questions: [
            {
                question: "أي كلمة مرور تعتبر أقوى؟",
                answers: ["123456", "R7!mQ9#p", "abcdef"],
                correct: 1,
                explanation: "استخدام الأحرف والأرقام والرموز يقوي كلمة المرور."
            },
            {
                question: "هل من الآمن استخدام كلمة المرور نفسها لكل الحسابات؟",
                answers: [
                    "نعم دائماً",
                    "لا، من الأفضل استخدام كلمات مرور مختلفة",
                    "نعم إذا كانت قصيرة"
                ],
                correct: 1,
                explanation: "استخدام كلمات مرور مختلفة يساعد على حماية الحسابات."
            },
            {
                question: "ماذا تفعل عندما يطلب منك صديق كلمة مرور حسابك؟",
                answers: [
                    "أشاركه كلمة المرور",
                    "أنشرها في المجموعة",
                    "أحافظ على سريتها"
                ],
                correct: 2,
                explanation: "كلمة المرور سرية ولا يجب مشاركتها."
            }
        ]
    },

    phishing: {
        title: "📩 صائد الرسائل المزيفة",
        level: "المستوى الثالث",
        questions: [
            {
                question: "رسالة تقول إنك ربحت جائزة وتطلب كلمة المرور، ماذا تفعل؟",
                answers: [
                    "أضغط على الرابط",
                    "أتجاهل الرسالة وأخبر شخصاً بالغاً أثق به",
                    "أرسل كلمة المرور"
                ],
                correct: 1,
                explanation: "قد تكون محاولة تصيد احتيالي."
            },
            {
                question: "ما العلامة التي قد تشير إلى رسالة احتيالية؟",
                answers: [
                    "طلب معلومات سرية بشكل عاجل",
                    "رسالة من شخص تعرفه",
                    "رسالة لا تطلب أي معلومات"
                ],
                correct: 0,
                explanation: "الاستعجال وطلب المعلومات السرية من علامات الخطر."
            },
            {
                question: "وصل مرفق من مرسل مجهول، ماذا تفعل؟",
                answers: [
                    "أفتحه فوراً",
                    "أرسله إلى أصدقائي",
                    "لا أفتحه وأطلب مساعدة شخص بالغ أثق به"
                ],
                correct: 2,
                explanation: "المرفقات المجهولة قد تحتوي على ملفات ضارة."
            }
        ]
    },

    browsing: {
        title: "🌐 مستكشف الإنترنت الذكي",
        level: "المستوى الرابع",
        questions: [
            {
                question: "ظهر إعلان يطلب منك تنزيل ملف من موقع مجهول، ماذا تفعل؟",
                answers: [
                    "أنزله فوراً",
                    "أتجنب تنزيله وأستشير شخصاً بالغاً أثق به",
                    "أرسله إلى أصدقائي"
                ],
                correct: 1,
                explanation: "لا تنزل ملفات من مصادر مجهولة."
            },
            {
                question: "وجدت رابطاً غريباً في رسالة، ما التصرف الصحيح؟",
                answers: [
                    "أفتحه لمعرفة محتواه",
                    "أشارك الرابط",
                    "لا أضغط عليه وأتحقق من مصدره"
                ],
                correct: 2,
                explanation: "تحقق من مصدر الرابط قبل فتحه."
            },
            {
                question: "هل وجود علامة القفل في الموقع يعني أنه آمن تماماً؟",
                answers: [
                    "لا، يجب أيضاً التأكد من موثوقية الموقع",
                    "نعم دائماً",
                    "نعم حتى لو كان الموقع مجهولاً"
                ],
                correct: 0,
                explanation: "الاتصال المشفر لا يضمن وحده أن الموقع موثوق."
            }
        ]
    },

    devices: {
        title: "💻 حارس الأجهزة الذكي",
        level: "المستوى الخامس",
        questions: [
            {
                question: "لماذا يجب تحديث نظام الجهاز؟",
                answers: [
                    "لزيادة حجم الملفات فقط",
                    "لإصلاح المشكلات الأمنية وتحسين الحماية",
                    "لإيقاف حماية الجهاز"
                ],
                correct: 1,
                explanation: "التحديثات تساعد على إصلاح الثغرات الأمنية."
            },
            {
                question: "وجدت ذاكرة USB مجهولة في مكان عام، ماذا تفعل؟",
                answers: [
                    "أوصلها بجهازي",
                    "أفتح جميع ملفاتها",
                    "لا أوصلها وأخبر شخصاً مسؤولاً"
                ],
                correct: 2,
                explanation: "قد تحتوي الذاكرة المجهولة على ملفات ضارة."
            },
            {
                question: "ما التصرف الأفضل عند استخدام جهاز مشترك؟",
                answers: [
                    "أسجل الخروج من حسابي بعد الانتهاء",
                    "أترك حسابي مفتوحاً",
                    "أحفظ كلمة المرور على الجهاز"
                ],
                correct: 0,
                explanation: "تسجيل الخروج يساعد على حماية حسابك."
            }
        ]
    }

};

/* عرض النتائج المحفوظة على بطاقات التحديات */

function updateChallengeCards() {

    document.querySelectorAll(".challenge-start").forEach(button => {

        const key = button.dataset.challenge;
        const card = button.closest(".challenge-card");
        const content = card?.querySelector(".challenge-card-content");

        if (!content) return;

        let resultBox = content.querySelector(".challenge-saved-result");

        if (!resultBox) {
            resultBox = document.createElement("div");
            resultBox.className = "challenge-saved-result";

            const details = content.querySelector(".challenge-details");

            if (details) {
                details.after(resultBox);
            } else {
                content.appendChild(resultBox);
            }
        }

        const result = challengeResults[key];

        if (!result || !result.attempts) {

            resultBox.textContent = "🔒 لم تبدأ هذا التحدي بعد";

        } else {

            resultBox.textContent =
                "⭐ أفضل نتيجة: " +
                result.bestScore + " من " + result.total +
                " | 🔄 المحاولات: " + result.attempts +
                (result.completed ? " | ✅ مكتمل" : " | 💪 حاول مجدداً");

        }

    });
}

updateChallengeCards();

/* =========================================
   سجل نتائج التحديات في صفحة إنجازاتي
========================================= */

function renderChallengeHistory() {

    const historyContainer =
        document.getElementById("challengeHistory");

    if (!historyContainer) return;

    historyContainer.replaceChildren();

    const challengeNames = {
        personal: "🔐 حراس المعلومات الشخصية",
        password: "🔑 خبير كلمات المرور",
        phishing: "📩 صائد الرسائل المزيفة",
        browsing: "🌐 مستكشف الإنترنت الذكي",
        devices: "💻 حارس الأجهزة الذكي"
    };

    Object.keys(challengeNames).forEach(key => {

        const result = challengeResults[key];

        const card = document.createElement("article");
        card.className = "history-card";

        const title = document.createElement("h3");
        title.textContent = challengeNames[key];

        const details = document.createElement("p");

        if (result && Number(result.attempts) > 0) {

            details.textContent =
                "⭐ أفضل نتيجة: " +
                result.bestScore + " من 3" +
                " | 🔄 عدد المحاولات: " +
                result.attempts;

            const status = document.createElement("span");

            status.className = "history-status";

            status.textContent = result.completed
                ? "✅ تم اجتياز التحدي"
                : "💪 يحتاج إلى إعادة المحاولة";

            card.appendChild(title);
            card.appendChild(details);
            card.appendChild(status);

        } else {

            details.textContent = "🔒 لم تبدأ هذا التحدي بعد";

            card.appendChild(title);
            card.appendChild(details);
        }

        historyContainer.appendChild(card);

    });
}

// عرض النتائج المحفوظة عند فتح صفحة الإنجازات
renderChallengeHistory();
/* =========================================
   6. محرك التحديات
========================================= */

const challengeModal = document.getElementById("challengeModal");
const challengePlay = document.getElementById("challengePlay");
const challengeResult = document.getElementById("challengeResult");

const challengeTitle = document.getElementById("challengeTitle");
const challengeLevel = document.getElementById("challengeLevel");
const challengeCounter = document.getElementById("challengeCounter");
const challengeQuestion = document.getElementById("challengeQuestion");
const challengeAnswers = document.getElementById("challengeAnswers");

const challengeFeedback = document.getElementById("challengeFeedback");
const challengeScoreLabel = document.getElementById("challengeScore");
const nextChallengeQuestion = document.getElementById("nextChallengeQuestion");
const challengeProgressBar = document.getElementById("challengeProgressBar");

let activeChallengeKey = null;
let activeChallengeQuestion = 0;
let activeChallengeScore = 0;
let challengeAnswered = false;

function startChallenge(key) {
    const challenge = challengeData[key];

    if (!challenge || !challengeModal) return;

    activeChallengeKey = key;
    activeChallengeQuestion = 0;
    activeChallengeScore = 0;
    challengeAnswered = false;

    challengeTitle.textContent = challenge.title;
    challengeLevel.textContent = challenge.level;

    challengeModal.hidden = false;
    challengePlay.hidden = false;
    challengeResult.hidden = true;

    showChallengeQuestion();
}

function showChallengeQuestion() {
    const challenge = challengeData[activeChallengeKey];

    if (!challenge) return;

    const question = challenge.questions[activeChallengeQuestion];

    challengeAnswered = false;

    challengeCounter.textContent =
        "السؤال " + (activeChallengeQuestion + 1) +
        " من " + challenge.questions.length;

    challengeQuestion.textContent = question.question;

    challengeScoreLabel.textContent =
        "⭐ النقاط: " + activeChallengeScore;

    challengeProgressBar.style.width =
        ((activeChallengeQuestion + 1) /
        challenge.questions.length * 100) + "%";

    challengeFeedback.hidden = true;
    challengeFeedback.textContent = "";
    challengeFeedback.classList.remove("error");

    nextChallengeQuestion.disabled = true;

    challengeAnswers.replaceChildren();

    question.answers.forEach((answer, index) => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "answer-button";
        button.textContent = answer;

        button.addEventListener("click", () => {
            checkChallengeAnswer(index, button, question);
        });

        challengeAnswers.appendChild(button);
    });
}

function checkChallengeAnswer(index, selectedButton, question) {
    if (challengeAnswered) return;

    if (index === question.correct) {
        challengeAnswered = true;
        activeChallengeScore++;

        selectedButton.classList.add("correct");

        challengeAnswers.querySelectorAll("button").forEach(button => {
            button.disabled = true;
        });

        challengeFeedback.textContent =
            "🎉 إجابة صحيحة! " + question.explanation;

        challengeFeedback.classList.remove("error");
        challengeFeedback.hidden = false;

        challengeScoreLabel.textContent =
            "⭐ النقاط: " + activeChallengeScore;

        nextChallengeQuestion.disabled = false;

    } else {
        selectedButton.disabled = true;
        selectedButton.classList.add("wrong");

        challengeFeedback.textContent =
            "💛 إجابة غير صحيحة. حاول اختيار إجابة أخرى!";

        challengeFeedback.classList.add("error");
        challengeFeedback.hidden = false;
    }
}


function finishChallenge() {

    challengePlay.hidden = true;
    challengeResult.hidden = false;

    const total = challengeData[activeChallengeKey].questions.length;
    const passed = activeChallengeScore >= 2;

    const previous = challengeResults[activeChallengeKey] || {};

    const wasCompleted = completedChallenges.has(activeChallengeKey);

    // حفظ أفضل نتيجة وآخر نتيجة وعدد المحاولات
    challengeResults[activeChallengeKey] = {
        bestScore: Math.max(
            Number(previous.bestScore) || 0,
            activeChallengeScore
        ),
        lastScore: activeChallengeScore,
        attempts: (Number(previous.attempts) || 0) + 1,
        total: total,
        completed: Boolean(previous.completed || passed)
    };

    let rewardMessage;

    if (passed && !wasCompleted) {

        completedChallenges.add(activeChallengeKey);

        const earnedStars = activeChallengeScore === 3 ? 3 : 2;

        stars += earnedStars;

        rewardMessage =
            "🏆 حصلت على " + earnedStars + " نجوم جديدة!";

    } else if (passed) {

        rewardMessage =
            "أحسنت! أفضل نتيجة سابقة لك: " +
            challengeResults[activeChallengeKey].bestScore +
            " من " + total;

    } else {

        rewardMessage =
            "حاول مرة أخرى! أفضل نتيجة لك: " +
            challengeResults[activeChallengeKey].bestScore +
            " من " + total;
    }

    // حفظ البيانات حتى بعد إغلاق المتصفح
    saveAllProgress();
    updateChallengeCards();
    renderChallengeHistory();

    document.getElementById("challengeFinalScore").textContent =
        activeChallengeScore + " من " + total + " إجابات صحيحة";

    document.getElementById("challengeFinalMessage").textContent =
        passed
            ? "🎉 رائع! لقد اجتزت التحدي بنجاح."
            : "لا تستسلم! راجع معلوماتك وحاول مجدداً.";

    document.getElementById("challengeReward").textContent =
        rewardMessage;

    showToast(
        passed
            ? "أحسنت! لقد أنهيت التحدي. ⭐"
            : "يمكنك المحاولة مرة أخرى 💙"
    );
}

nextChallengeQuestion?.addEventListener("click", () => {
    if (!challengeAnswered) return;

    activeChallengeQuestion++;

    const total = challengeData[activeChallengeKey].questions.length;

    if (activeChallengeQuestion < total) {
        showChallengeQuestion();
    } else {
        finishChallenge();
    }
});

document.querySelectorAll("[data-challenge]").forEach(button => {
    button.addEventListener("click", () => {
        startChallenge(button.dataset.challenge);
    });
});

document.getElementById("closeChallenge")?.addEventListener("click", () => {
    challengeModal.hidden = true;
});

document.getElementById("finishChallenge")?.addEventListener("click", () => {
    challengeModal.hidden = true;
});

document.getElementById("retryChallenge")?.addEventListener("click", () => {
    if (activeChallengeKey) {
        startChallenge(activeChallengeKey);
    }
});


/* =========================================
   7. المختبر: إكمال الأنشطة والمكافآت
========================================= */

function markLabComplete(name) {
    if (completedLabs.has(name)) return;

    completedLabs.add(name);
    stars++;

    saveAllProgress();

    showToast("ممتاز! أنهيت التجربة وحصلت على نجمة! ⭐");
}


/* =========================================
   8. مختبر قوة كلمة المرور
========================================= */

const passwordInput = document.getElementById("passwordInput");
const togglePassword = document.getElementById("togglePassword");
const checkPassword = document.getElementById("checkPassword");

const strengthLabel = document.getElementById("strengthLabel");
const strengthBar = document.getElementById("passwordStrengthBar");
const passwordFeedback = document.getElementById("passwordFeedback");

function resetPasswordResult() {
    if (!strengthLabel || !strengthBar || !passwordFeedback) return;

    strengthLabel.textContent = "لم يتم الفحص";
    strengthBar.style.width = "0%";
    strengthBar.style.backgroundColor = "#55B982";

    passwordFeedback.textContent =
        "اكتب كلمة تجريبية ثم اضغط على فحص.";
}

if (togglePassword && passwordInput) {
    togglePassword.addEventListener("click", () => {
        const hidden = passwordInput.type === "password";

        passwordInput.type = hidden ? "text" : "password";
        togglePassword.textContent = hidden ? "🙈" : "👁️";
    });
}

passwordInput?.addEventListener("input", resetPasswordResult);

checkPassword?.addEventListener("click", () => {
    const password = passwordInput.value;

    if (!password) {
        passwordFeedback.textContent =
            "اكتب كلمة مرور تجريبية أولاً.";
        passwordFeedback.style.color = "#A44A42";
        return;
    }

    let types = 0;

    if (/[a-z]/.test(password)) types++;
    if (/[A-Z]/.test(password)) types++;
    if (/[0-9]/.test(password)) types++;
    if (/[^A-Za-z0-9]/.test(password)) types++;

    let level;
    let percentage;
    let color;
    let message;

    if (password.length >= 12 && types >= 3) {
        level = "قوية";
        percentage = 100;
        color = "#28A66A";
        message = "رائع! كلمة المرور التجريبية قوية ومتنوعة.";
        markLabComplete("password");

    } else if (password.length >= 8 && types >= 2) {
        level = "متوسطة";
        percentage = 65;
        color = "#E9A72E";
        message = "جيد! حاول زيادة طول كلمة المرور وتنويع الرموز.";

    } else {
        level = "ضعيفة";
        percentage = 30;
        color = "#D95757";
        message = "تحتاج إلى تحسين. أضف أحرفاً وأرقاماً ورموزاً.";
    }

    strengthLabel.textContent = level;
    strengthLabel.style.color = color;

    strengthBar.style.width = percentage + "%";
    strengthBar.style.backgroundColor = color;

    passwordFeedback.textContent = message;
    passwordFeedback.style.color = color;
});


/* =========================================
   9. مختبر اكتشاف الرسائل الاحتيالية
========================================= */

const phishingFeedback = document.getElementById("phishingFeedback");

document.querySelectorAll("[data-phishing-choice]").forEach(button => {

    button.addEventListener("click", () => {
        const answer = button.dataset.phishingChoice;

        if (answer === "danger") {

            document.querySelectorAll("[data-phishing-choice]").forEach(item => {
                item.disabled = true;
            });

            button.classList.add("correct");

            phishingFeedback.textContent =
                "👏 ممتاز! الرسالة مشبوهة لأنها تطلب كلمة المرور وتستخدم الجائزة والاستعجال لخداع المستخدم.";

            phishingFeedback.classList.remove("error");
            phishingFeedback.hidden = false;

            markLabComplete("phishing");

        } else {
            button.disabled = true;
            button.classList.add("wrong");

            phishingFeedback.textContent =
                "💛 حاول مرة أخرى. انتبه إلى طلب كلمة المرور والرابط غير الموثوق.";

            phishingFeedback.classList.add("error");
            phishingFeedback.hidden = false;
        }
    });

});


/* =========================================
   10. مختبر تصنيف المعلومات
========================================= */

const informationItems = [
    {
        icon: "🔑",
        name: "كلمة المرور",
        type: "private",
        explanation: "كلمة المرور معلومة خاصة يجب الحفاظ على سريتها."
    },
    {
        icon: "🏠",
        name: "عنوان المنزل",
        type: "private",
        explanation: "عنوان المنزل معلومة شخصية لا تنشرها للغرباء."
    },
    {
        icon: "📱",
        name: "رقم الهاتف",
        type: "private",
        explanation: "رقم الهاتف من المعلومات الشخصية التي يجب حمايتها."
    },
    {
        icon: "⚽",
        name: "هوايتك الرياضية المفضلة",
        type: "public",
        explanation: "يمكن مشاركة هواية عامة عادةً دون كشف معلومات خاصة."
    },
    {
        icon: "🌈",
        name: "لونك المفضل",
        type: "public",
        explanation: "لونك المفضل معلومة عامة لا تكشف وحدها عن هويتك."
    }
];

let currentDataIndex = 0;
let classificationAnswered = false;

const dataIcon = document.getElementById("dataIcon");
const dataName = document.getElementById("dataName");

const classificationCounter = document.getElementById("classificationCounter");
const classificationFeedback = document.getElementById("classificationFeedback");
const nextDataItem = document.getElementById("nextDataItem");

const classificationButtons = document.querySelectorAll("[data-data-type]");

function showInformationItem() {
    const item = informationItems[currentDataIndex];

    if (!dataIcon || !dataName) return;

    dataIcon.textContent = item.icon;
    dataName.textContent = item.name;

    classificationCounter.textContent =
        "المعلومة " + (currentDataIndex + 1) +
        " من " + informationItems.length;

    classificationFeedback.hidden = true;
    nextDataItem.disabled = true;

    classificationAnswered = false;

    classificationButtons.forEach(button => {
        button.disabled = false;
        button.classList.remove("correct", "wrong");
    });
}

classificationButtons.forEach(button => {
    button.addEventListener("click", () => {

        if (classificationAnswered) return;

        const item = informationItems[currentDataIndex];
        const answer = button.dataset.dataType;

        if (answer === item.type) {
            classificationAnswered = true;

            classificationButtons.forEach(itemButton => {
                itemButton.disabled = true;
            });

            button.classList.add("correct");

            classificationFeedback.textContent =
                "👏 إجابة صحيحة! " + item.explanation;

            classificationFeedback.classList.remove("error");
            classificationFeedback.hidden = false;

            nextDataItem.disabled = false;

            nextDataItem.textContent =
                currentDataIndex === informationItems.length - 1
                    ? "إنهاء النشاط ✓"
                    : "المعلومة التالية ←";

        } else {
            button.disabled = true;
            button.classList.add("wrong");

            classificationFeedback.textContent =
                "💛 حاول مرة أخرى! " + item.explanation;

            classificationFeedback.classList.add("error");
            classificationFeedback.hidden = false;
        }
    });
});

nextDataItem?.addEventListener("click", () => {
    if (!classificationAnswered) return;

    if (currentDataIndex < informationItems.length - 1) {
        currentDataIndex++;
        showInformationItem();

    } else {
        dataIcon.textContent = "🏆";
        dataName.textContent = "أحسنت! أكملت جميع المعلومات.";

        classificationCounter.textContent = "اكتمل النشاط بنجاح";

        classificationButtons.forEach(button => {
            button.disabled = true;
        });

        nextDataItem.disabled = true;
        nextDataItem.textContent = "اكتمل النشاط ✓";

        classificationFeedback.textContent =
            "رائع! أصبحت تعرف كيف تحمي معلوماتك. 🤖";

        classificationFeedback.classList.remove("error");
        classificationFeedback.hidden = false;

        markLabComplete("information");
    }
});

if (dataIcon && dataName) {
    showInformationItem();
}


/* =========================================
   11. تحديث الإحصائيات عند فتح أي صفحة
========================================= */

updateDashboard();

/* إغلاق نوافذ التحدي عند الضغط على Escape */

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        if (challengeModal) challengeModal.hidden = true;
        if (accessibilityPanel) accessibilityPanel.hidden = true;
    }
});

/* =====================================
   INTERACTIVE LESSON ACTIVITIES
===================================== */

document.querySelectorAll("[data-lesson-quiz]").forEach(container => {

    const lessonId = container.dataset.lessonQuiz;

    const buttons = container.querySelectorAll("[data-correct]");

    const feedback = container.querySelector(".lesson-quiz-feedback");

    buttons.forEach(button => {

        button.addEventListener("click", () => {

            if (container.dataset.completed === "true") return;

            const isCorrect = button.dataset.correct === "true";

            if (isCorrect) {

                container.dataset.completed = "true";

                buttons.forEach(item => {
                    item.disabled = true;

                    if (item.dataset.correct === "true") {
                        item.classList.add("correct");
                    }
                });

                feedback.textContent =
                    "🎉 أحسنت! إجابة صحيحة! حصلت على نجمة جديدة.";

                feedback.classList.remove("error");
                feedback.hidden = false;

                if (!completedLessons.has(lessonId)) {

                    completedLessons.add(lessonId);
                    stars++;

                    saveAllProgress();

                    showToast("رائع! حصلت على نجمة جديدة ⭐");

                } else {

                    showToast("لقد أكملت هذا الدرس سابقاً! 💙");

                }

            } else {

                button.disabled = true;
                button.classList.add("wrong");

                feedback.textContent =
                    "💛 حاول مرة أخرى! فكر جيداً في الإجابة.";

                feedback.classList.add("error");
                feedback.hidden = false;

            }

        });

    });

});
