/* ===== MOBILE DETECTION ===== */
const isMobile = window.innerWidth <= 768 || /Android|iPhone|iPad/i.test(navigator.userAgent);
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ===== CANVAS BACKGROUND ===== */
const canvas = document.getElementById("bg");
const ctx = canvas.getContext("2d");

// Оптимизированное количество частиц для мобильных
const particleCount = isMobile ? 12 : 35;

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resize);
resize();

const colors = ["#ff5c5c", "#4da6ff", "#00cc99", "#ffb84d", "#a66cff"];
const shapes = ["triangle", "square", "circle", "hex"];
const figures = Array.from({ length: particleCount }, () => createFigure());

function createFigure() {
  const speedMultiplier = isMobile ? 0.5 : 1;
  return {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    size: isMobile ? 10 + Math.random() * 20 : 15 + Math.random() * 35,
    dx: (Math.random() - 0.5) * 0.8 * speedMultiplier,
    dy: (Math.random() - 0.5) * 0.8 * speedMultiplier,
    rotation: Math.random() * Math.PI,
    rotationSpeed: (Math.random() - 0.5) * 0.01 * speedMultiplier,
    shape: shapes[Math.floor(Math.random() * shapes.length)],
    color: colors[Math.floor(Math.random() * colors.length)]
  };
}

function drawShape(f) {
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(f.rotation);
  ctx.strokeStyle = f.color;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = isMobile ? 1 : 1.5;
  ctx.beginPath();

  switch (f.shape) {
    case "triangle":
      ctx.moveTo(0, -f.size);
      ctx.lineTo(f.size, f.size);
      ctx.lineTo(-f.size, f.size);
      ctx.closePath();
      break;
    case "square":
      ctx.rect(-f.size, -f.size, f.size * 2, f.size * 2);
      break;
    case "circle":
      ctx.arc(0, 0, f.size, 0, Math.PI * 2);
      break;
    case "hex":
      for (let i = 0; i < 6; i++) {
        const angle = i * Math.PI / 3;
        const x = Math.cos(angle) * f.size;
        const y = Math.sin(angle) * f.size;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.closePath();
      break;
  }
  ctx.stroke();
  ctx.restore();
}

function animate() {
  // Пауза анимации при сворачивании вкладки (экономия батареи)
  if (document.hidden) {
    requestAnimationFrame(animate);
    return;
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  figures.forEach(f => {
    f.x += f.dx;
    f.y += f.dy;
    f.rotation += f.rotationSpeed;

    if (f.x < -50 || f.x > canvas.width + 50) f.dx *= -1;
    if (f.y < -50 || f.y > canvas.height + 50) f.dy *= -1;

    if (Math.random() < (isMobile ? 0.001 : 0.002)) {
      f.shape = shapes[Math.floor(Math.random() * shapes.length)];
    }
    drawShape(f);
  });

  requestAnimationFrame(animate);
}

// Запуск анимации только если не отключена в настройках системы и не мобильное
if (!prefersReducedMotion.matches && !isMobile) {
  animate();
}

/* ===== SYMBOL CLOUD ===== */
const symbols = document.getElementById("symbols");
const charset = ["0","1","2","3","4","5","6","7","8","9","+","-","×","÷","=","π","√","∑","x","y","z"];

function randomString() {
  const len = 4 + Math.floor(Math.random() * 5);
  let str = "";
  for (let i = 0; i < len; i++) {
    str += charset[Math.floor(Math.random() * charset.length)];
  }
  return str;
}

function spawnSymbol() {
  // Отключаем на мобильных для экономии ресурсов
  if (isMobile) return;
  
  const s = document.createElement("span");
  s.className = "symbol";
  s.textContent = randomString();
  s.style.left = Math.random() * 100 + "%";
  s.style.top = Math.random() * 100 + "%";
  s.style.fontSize = 14 + Math.random() * 10 + "px";
  symbols.appendChild(s);

  const interval = setInterval(() => {
    s.textContent = randomString();
  }, 120);

  setTimeout(() => {
    clearInterval(interval);
    s.remove();
  }, 2000);
}

if (!isMobile) {
  setInterval(spawnSymbol, 150);
}

/* ===== DROPDOWN MENUS LOGIC ===== */
const menuConfig = [
  { btn: "egeBtn", menu: "egeMenu" },
  { btn: "workoutBtn", menu: "workoutMenu" },
  { btn: "lessonsBtn", menu: "lessonsMenu" },
  { btn: "programmingBtn", menu: "programmingMenu" },
  { btn: "habitsBtn", menu: "habitsMenu" }
];

let activeMenu = null;

// Инициализация меню
menuConfig.forEach(({ btn, menu }) => {
  const btnEl = document.getElementById(btn);
  const menuEl = document.getElementById(menu);
  if (!btnEl || !menuEl) return;

  btnEl.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (activeMenu === menuEl) {
      closeMenu(menuEl);
      return;
    }
    
    closeAllMenus();
    openMenu(menuEl, btnEl);
  });
});

function openMenu(menuEl, btnEl) {
  menuEl.classList.add("active");
  activeMenu = menuEl;
  
  // Блокируем прокрутку фона
  document.body.style.overflow = "hidden";
  
  // Анимация элементов
  setTimeout(() => animateMenuItems(menuEl), 50);
  
  // Кнопка закрытия для мобильных
  if (isMobile && !menuEl.querySelector(".close-btn")) {
    const closeBtn = document.createElement("div");
    closeBtn.className = "close-btn";
    closeBtn.innerHTML = "✕";
    closeBtn.style.cssText = "position:absolute;top:8px;right:12px;font-size:20px;cursor:pointer;padding:8px;z-index:3;min-width:44px;min-height:44px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,0.05);";
    closeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeMenu(menuEl);
    });
    menuEl.appendChild(closeBtn);
  }
}

function closeMenu(menuEl) {
  menuEl.classList.remove("active");
  if (activeMenu === menuEl) {
    activeMenu = null;
  }
  
  const anyOpen = document.querySelector(".dropdown-menu.active");
  if (!anyOpen) {
    document.body.style.overflow = "";
  }
  
  const closeBtn = menuEl.querySelector(".close-btn");
  if (closeBtn) closeBtn.remove();
}

function closeAllMenus() {
  document.querySelectorAll(".dropdown-menu").forEach(menu => {
    menu.classList.remove("active");
    const closeBtn = menu.querySelector(".close-btn");
    if (closeBtn) closeBtn.remove();
  });
  activeMenu = null;
  document.body.style.overflow = "";
}

function animateMenuItems(menuEl) {
  const items = menuEl.querySelectorAll(".dropdown-item");
  items.forEach((item, index) => {
    item.style.animation = "none";
    item.offsetHeight;
    item.style.animation = `fadeInUp 0.3s ease forwards ${index * 0.04}s`;
    item.style.opacity = "0";
  });
}

// Закрытие по клику вне меню
document.addEventListener("click", (e) => {
  if (activeMenu && !activeMenu.contains(e.target)) {
    const clickedBtn = menuConfig.find(({ btn }) => {
      const el = document.getElementById(btn);
      return el && el.contains(e.target);
    });
    
    if (!clickedBtn) {
      closeAllMenus();
    }
  }
});

// Закрытие по кнопке внутри меню
document.querySelectorAll(".dropdown-menu").forEach(menu => {
  menu.addEventListener("click", (e) => {
    if (e.target.classList.contains("close-btn")) {
      closeMenu(menu);
    }
  });
});

// Закрытие по клику на пункт меню
document.querySelectorAll(".dropdown-item").forEach(item => {
  item.addEventListener("click", (e) => {
    const href = item.getAttribute("href");
    if (!href || href === "#" || href.startsWith("#")) {
      e.preventDefault();
      closeAllMenus();
    }
  });
});

// Закрытие по Escape
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeAllMenus();
  }
});

// Пересчёт при ресайзе
window.addEventListener("resize", () => {
  // На мобильных меню центрировано, пересчёт не нужен
});

/* ===== CARD NAVIGATION ===== */
document.getElementById("diaryCard")?.addEventListener("click", () => {
  window.location.href = "./Diary/diary.html";
});

/* ===== DYNAMIC ANIMATION STYLES ===== */
if (!document.getElementById("dynamic-animations")) {
  const style = document.createElement("style");
  style.id = "dynamic-animations";
  style.textContent = `
    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(10px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
  `;
  document.head.appendChild(style);
}

/* ===== FAST CLICK FIX FOR MOBILE ===== */
document.addEventListener("touchstart", function(){}, {passive: true});