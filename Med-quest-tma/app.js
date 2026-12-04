const tg = window.Telegram.WebApp;
tg.expand(); // Разворачиваем на весь экран

// База клинических случаев (легко масштабировать)
const cases = [
    {
        name: "Иван, 34 года",
        complaint: "«Доктор, резкая боль в животе, началась ночью, подташнивает...»",
        timeLimit: 5,
        questions: [
            { q: "Где именно локализуется боль?", a: "Сначала болело в эпигастрии, сейчас сместилось в правую подвздошную область." },
            { q: "Какая температура тела?", a: "Температура 37.6°C, легкий озноб." },
            { q: "Что ели накануне?", a: "Обычный домашний ужин, у жены симптомов нет." },
            { q: "Есть ли боль при отпускании руки (с-м Щёткина-Блюмберга)?", a: "Резкая болезненность при отпускании в правой подвздошной области!" }
        ],
        diagnoses: [
            { text: "Острый аппендицит", correct: true, comment: "Верно! Миграция боли (с-м Кохера) и положительный с-м Щёткина-Блюмберга указывают на аппендицит." },
            { text: "Пищевая токсикоинфекция", correct: false, comment: "Ошибка. Нет связи с пищей, боль локализована и есть симптомы раздражения брюшины." },
            { text: "Острый гастрит", correct: false, comment: "Ошибка. Боль сместилась в правую подвздошную область." }
        ]
    }
];

let currentCaseIndex = 0;
let xp = 0;
let time = 5;
let clicks = 0;
let askedCount = 0;

const xpEl = document.getElementById('xp');
const timeEl = document.getElementById('time');
const clicksEl = document.getElementById('clicks');
const examineBtn = document.getElementById('examine-btn');
const actionZone = document.getElementById('action-zone');
const stageTitle = document.getElementById('stage-title');
const buttonsContainer = document.getElementById('buttons-container');
const anamnesisLog = document.getElementById('anamnesis-log');

function loadCase(index) {
    const c = cases[index];
    time = c.timeLimit;
    clicks = 0;
    askedCount = 0;
    
    document.getElementById('patient-name').innerText = c.name;
    document.getElementById('patient-complaint').innerText = c.complaint;
    timeEl.innerText = time;
    clicksEl.innerText = clicks;
    anamnesisLog.innerHTML = '';
    actionZone.classList.add('hidden');
    examineBtn.disabled = false;
    examineBtn.innerText = `🩺 Провести осмотр (0/5)`;
}

// Кликер первичного осмотра
examineBtn.addEventListener('click', () => {
    if (tg.HapticFeedback) tg.HapticFeedback.impactOccurred('light'); // Виброотклик в Telegram
    clicks++;
    examineBtn.innerText = `🩺 Провести осмотр (${clicks}/5)`;
    
    if (clicks >= 5) {
        examineBtn.disabled = true;
        examineBtn.innerText = "✅ Первичный осмотр завершен";
        startAnamnesisStage();
    }
});

// Этап 1: Сбор анамнеза
function startAnamnesisStage() {
    actionZone.classList.remove('hidden');
    stageTitle.innerText = "Этап 1: Сбор анамнеза (выберите вопросы)";
    buttonsContainer.innerHTML = '';

    const c = cases[currentCaseIndex];
    c.questions.forEach((item) => {
        const btn = document.createElement('button');
        btn.innerText = item.q;
        btn.onclick = () => {
            if (time <= 0) return;
            time--;
            askedCount++;
            timeEl.innerText = time;
            btn.disabled = true;

            const li = document.createElement('li');
            li.innerHTML = `<b>${item.q}</b> — ${item.a}`;
            anamnesisLog.appendChild(li);

            // После 2 вопросов открываем кнопку перехода к диагнозу
            if (askedCount === 2) {
                const diagBtn = document.createElement('button');
                diagBtn.innerText = "➡️ Перейти к постановке диагноза";
                diagBtn.style.backgroundColor = "#28a745";
                diagBtn.onclick = startDiagnosisStage;
                buttonsContainer.appendChild(diagBtn);
            }
        };
        buttonsContainer.appendChild(btn);
    });
}

// Этап 2: Постановка диагноза
function startDiagnosisStage() {
    stageTitle.innerText = "Этап 2: Поставьте клинический диагноз";
    buttonsContainer.innerHTML = '';

    const c = cases[currentCaseIndex];
    c.diagnoses.forEach((diag) => {
        const btn = document.createElement('button');
        btn.innerText = diag.text;
        btn.onclick = () => {
            if (diag.correct) {
                xp += 100;
                xpEl.innerText = xp;
                if (tg.HapticFeedback) tg.HapticFeedback.notificationOccurred('success');
                alert(`🎉 ${diag.comment}\n+100 очков клинического мышления!`);
            } else {
                if (tg.HapticFeedback) tg.HapticFeedback.notificationOccurred('error');
                alert(`❌ ${diag.comment}`);
            }
            // Перезапуск случая (в полной версии — переход к следующему)
            loadCase(currentCaseIndex);
        };
        buttonsContainer.appendChild(btn);
    });
}

loadCase(currentCaseIndex);
