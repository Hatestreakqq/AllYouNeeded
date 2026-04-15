/* ===== CONFIG ===== */
const HABITS = [
  { id: "wake_540", text: "Проснулся в 5:40", emoji: "⏰" },
  { id: "cold_wash", text: "Умылся холодной водой", emoji: "💧" },
  { id: "water_glass", text: "Выпил стакан воды", emoji: "🥛" },
  { id: "cheek_workout", text: "Тренировка на скулы", emoji: "💆" },
  { id: "brush_morning", text: "Почистил зубы с утра", emoji: "🪥" },
  { id: "water_school", text: "1 бутылка воды в школе", emoji: "🏫" },
  { id: "water_evening", text: "2 бутылки до вечера", emoji: "🌆" },
  { id: "water_night", text: "1 бутылка вечером", emoji: "🌙" },
  { id: "homework", text: "Сделал все уроки на завтра", emoji: "📚" },
  { id: "growth_workout", text: "Тренировка для роста", emoji: "🧘" },
  { id: "brush_evening", text: "Почистил зубы вечером", emoji: "🪥" },
  { id: "sleep_21", text: "Лег спать в 21:00", emoji: "😴" },
  { id: "abstinence", text: "Воздержание", emoji: "🔥" }
];

const STORAGE_KEY = "habits_tracker_data";
const STREAK_KEY = "abstinence_streak";

/* ===== STATE ===== */
let today = getTodayString();
let currentData = loadData();
let abstinenceStreak = loadStreak();

/* ===== INIT ===== */
document.addEventListener("DOMContentLoaded", () => {
  renderDate();
  renderHabits();
  updateProgress();
  setupEventListeners();
});

/* ===== DATE UTILS ===== */
function getTodayString() {
  const d = new Date();
  return d.toISOString().split("T")[0]; // "YYYY-MM-DD"
}

function formatDate(dateStr) {
  const [y, m, d] = dateStr.split("-");
  return `${d}.${m}.${y}`;
}

function renderDate() {
  const options = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
  document.getElementById("currentDate").textContent = 
    new Date().toLocaleDateString("ru-RU", options);
}

/* ===== STORAGE ===== */
function loadData() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : {};
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(currentData));
}

function loadStreak() {
  return parseInt(localStorage.getItem(STREAK_KEY)) || 0;
}

function saveStreak() {
  localStorage.setItem(STREAK_KEY, abstinenceStreak.toString());
}

function getTodayHabits() {
  if (!currentData[today]) {
    currentData[today] = HABITS.reduce((acc, h) => {
      acc[h.id] = false;
      return acc;
    }, {});
  }
  return currentData[today];
}

/* ===== RENDER HABITS ===== */
function renderHabits() {
  const list = document.getElementById("habitsList");
  const todayHabits = getTodayHabits();
  
  list.innerHTML = HABITS.map(habit => {
    const completed = todayHabits[habit.id];
    return `
      <div class="habit-item ${completed ? "completed" : ""}" 
           data-id="${habit.id}">
        <div class="checkbox"></div>
        <span class="habit-text">
          <span class="habit-emoji">${habit.emoji}</span>
          ${habit.text}
        </span>
      </div>
    `;
  }).join("");
}

/* ===== TOGGLE HABIT ===== */
function toggleHabit(habitId) {
  const todayHabits = getTodayHabits();
  todayHabits[habitId] = !todayHabits[habitId];
  saveData();
  
  // Обновить визуал
  const item = document.querySelector(`.habit-item[data-id="${habitId}"]`);
  item.classList.toggle("completed", todayHabits[habitId]);
  
  // Обновить прогресс
  updateProgress();
}

/* ===== UPDATE PROGRESS ===== */
function updateProgress() {
  const todayHabits = getTodayHabits();
  const completed = Object.values(todayHabits).filter(Boolean).length;
  const total = HABITS.length;
  const percent = Math.round((completed / total) * 100);
  
  document.getElementById("progressText").textContent = `${completed}/${total}`;
  document.getElementById("progressFill").style.width = `${percent}%`;
  document.getElementById("abstinenceStreak").textContent = abstinenceStreak;
}

/* ===== END DAY ===== */
function endDay() {
  const todayHabits = getTodayHabits();
  const completed = Object.values(todayHabits).filter(Boolean).length;
  const total = HABITS.length;
  const percent = Math.round((completed / total) * 100);
  
  // Обновляем стрик воздержания
  if (todayHabits.abstinence) {
    abstinenceStreak++;
  } else if (completed > 0) {
    // Если день завершён, но воздержание не выполнено — сбрасываем
    abstinenceStreak = 0;
  }
  saveStreak();
  
  // Показываем результат
  document.getElementById("completedCount").textContent = completed;
  document.getElementById("totalCount").textContent = total;
  document.getElementById("percentValue").textContent = `${percent}%`;
  document.getElementById("streakValue").textContent = `${abstinenceStreak} дней`;
  
  // Мотивация
  const motivations = [
    "Так держать! 💪",
    "Каждый день — шаг к цели! 🎯",
    "Ты молодец! Продолжай в том же духе! ✨",
    "Прогресс важнее совершенства! 🌱",
    "Завтра будет ещё лучше! 🚀"
  ];
  document.getElementById("motivationText").textContent = 
    motivations[Math.floor(Math.random() * motivations.length)];
  
  // Цвет процента
  const percentEl = document.getElementById("percentValue");
  percentEl.className = "result-value " + 
    (percent >= 80 ? "good" : percent >= 50 ? "medium" : "bad");
  
  // Показать модальное окно
  document.getElementById("endDayModal").classList.add("active");
  
  // Сохранить данные
  saveData();
}

/* ===== STATS ===== */
function renderStats(period = 7) {
  const list = document.getElementById("statsList");
  const dates = Object.keys(currentData).sort().reverse();
  
  // Фильтрация по периоду
  const filtered = period === "all" ? dates : dates.slice(0, period);
  
  if (filtered.length === 0) {
    list.innerHTML = '<div class="stats-item">Нет данных 📭</div>';
    return;
  }
  
  list.innerHTML = filtered.map(date => {
    const habits = currentData[date];
    const completed = Object.values(habits).filter(Boolean).length;
    const total = HABITS.length;
    const percent = Math.round((completed / total) * 100);
    
    const percentClass = percent >= 80 ? "good" : percent >= 50 ? "medium" : "bad";
    
    return `
      <div class="stats-item">
        <span class="stats-date">${formatDate(date)}</span>
        <div class="stats-score">
          <div class="stats-bar">
            <div class="stats-fill" style="width: ${percent}%"></div>
          </div>
          <span class="stats-percent ${percentClass}">${percent}%</span>
        </div>
      </div>
    `;
  }).join("");
}

/* ===== EVENT LISTENERS ===== */
function setupEventListeners() {
  // Клик по привычке
  document.getElementById("habitsList").addEventListener("click", (e) => {
    const item = e.target.closest(".habit-item");
    if (item) {
      toggleHabit(item.dataset.id);
    }
  });
  
  // Завершить день
  document.getElementById("endDayBtn").addEventListener("click", endDay);
  
  // Закрыть модальное окно
  document.getElementById("closeModalBtn").addEventListener("click", () => {
    document.getElementById("endDayModal").classList.remove("active");
  });
  
  // История
  document.getElementById("viewStatsBtn").addEventListener("click", () => {
    renderStats(7);
    document.getElementById("statsModal").classList.add("active");
  });
  
  // Закрыть статистику
  document.getElementById("closeStatsBtn").addEventListener("click", () => {
    document.getElementById("statsModal").classList.remove("active");
  });
  
  // Фильтры статистики
  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      e.target.classList.add("active");
      renderStats(e.target.dataset.period);
    });
  });
  
  // Закрытие по клику вне модального окна
  document.querySelectorAll(".modal").forEach(modal => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        modal.classList.remove("active");
      }
    });
  });
}