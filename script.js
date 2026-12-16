
// ========================================
// FORM STUDIO — MAIN SCRIPT
// ========================================


// 1. MOBILE MENU

const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");

if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");

    menuToggle.textContent = isOpen ? "✕" : "☰";
    menuToggle.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      menuToggle.textContent = "☰";
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  document.addEventListener("click", event => {
    if (
      nav.classList.contains("open") &&
      !nav.contains(event.target) &&
      !menuToggle.contains(event.target)
    ) {
      nav.classList.remove("open");
      menuToggle.textContent = "☰";
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });
}


// 2. AMBIENT 3D PHONE

const device = document.querySelector(".ambient-device");

const scenes = [
  { x: "25vw", y: "0vh", rx: "7deg", ry: "-24deg", rz: "-10deg", scale: 1 },
  { x: "-27vw", y: "8vh", rx: "-8deg", ry: "22deg", rz: "9deg", scale: .86 },
  { x: "25vw", y: "-5vh", rx: "9deg", ry: "-28deg", rz: "-8deg", scale: .92 },
  { x: "-23vw", y: "2vh", rx: "-6deg", ry: "25deg", rz: "12deg", scale: .82 },
  { x: "20vw", y: "0vh", rx: "7deg", ry: "-20deg", rz: "-8deg", scale: .9 }
];

function updateScene() {
  if (!device) return;

  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  const position = progress * (scenes.length - 1);

  const index = Math.floor(position);
  const nextIndex = Math.min(index + 1, scenes.length - 1);
  const mix = position - index;

  const current = scenes[index];
  const next = scenes[nextIndex];

  function interpolate(a, b) {
    return a + (b - a) * mix;
  }

  function degrees(value) {
    return parseFloat(value);
  }

  function viewport(value) {
    return parseFloat(value) * window.innerWidth / 100;
  }

  const x = interpolate(viewport(current.x), viewport(next.x));
  const y = interpolate(parseFloat(current.y) * window.innerHeight / 100, parseFloat(next.y) * window.innerHeight / 100);

  device.style.setProperty("--device-x", `${x}px`);
  device.style.setProperty("--device-y", `${y}px`);
  device.style.setProperty("--device-rx", `${interpolate(degrees(current.rx), degrees(next.rx))}deg`);
  device.style.setProperty("--device-ry", `${interpolate(degrees(current.ry), degrees(next.ry))}deg`);
  device.style.setProperty("--device-rz", `${interpolate(degrees(current.rz), degrees(next.rz))}deg`);
  device.style.setProperty("--device-scale", interpolate(current.scale, next.scale));
}

let sceneFrame = false;

function requestSceneUpdate() {
  if (sceneFrame) return;

  sceneFrame = true;

  requestAnimationFrame(() => {
    updateScene();
    sceneFrame = false;
  });
}

window.addEventListener("scroll", requestSceneUpdate, { passive: true });
window.addEventListener("resize", requestSceneUpdate);
updateScene();


// 3. REVEAL ANIMATIONS

const revealElements = document.querySelectorAll(
  ".section-heading, .project-card, .service, .calculator-panel, .calculator-result, .process-step, .about h2, .request-form, .contact h2"
);

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  revealElements.forEach(element => element.classList.add("visible"));
} else {
  revealElements.forEach(element => element.classList.add("reveal"));

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealElements.forEach(element => revealObserver.observe(element));
}


// 4. PRICE CALCULATOR

const priceElement = document.getElementById("calcPrice");
const pageCountElement = document.getElementById("pagesCount");
const pagesMinus = document.getElementById("pagesMinus");
const pagesPlus = document.getElementById("pagesPlus");

let pageCount = 1;

const basePrices = {
  landing: 5000,
  business: 9000,
  shop: 16000,
  custom: 20000
};

const extraPrices = {
  animation: 1500,
  form: 1000,
  catalog: 2500,
  booking: 2000
};

function getSelectedType() {
  return document.querySelector('input[name="siteType"]:checked')?.value || "landing";
}

function calculatePrice() {
  const type = getSelectedType();
  let total = basePrices[type] || 8000;

  total += Math.max(0, pageCount - 1) * 2000;

  document.querySelectorAll(".calc-extras input:checked").forEach(input => {
    total += extraPrices[input.value] || 0;
  });

  if (priceElement) {
    priceElement.textContent = `от ${total.toLocaleString("ru-RU")} ₽`;
  }

  document.querySelectorAll(".calc-option").forEach(option => {
    const input = option.querySelector("input");
    option.classList.toggle("selected", Boolean(input?.checked));
  });

  return total;
}

function updatePages(value) {
  pageCount = Math.max(1, Math.min(20, value));

  if (pageCountElement) {
    pageCountElement.textContent = pageCount;
  }

  calculatePrice();
}

document.querySelectorAll('input[name="siteType"]').forEach(input => {
  input.addEventListener("change", calculatePrice);
});

document.querySelectorAll(".calc-extras input").forEach(input => {
  input.addEventListener("change", calculatePrice);
});

pagesMinus?.addEventListener("click", () => updatePages(pageCount - 1));
pagesPlus?.addEventListener("click", () => updatePages(pageCount + 1));

calculatePrice();


// 5. ESTIMATE TO TELEGRAM

const estimateButton = document.getElementById("useEstimate");

estimateButton?.addEventListener("click", () => {
  const typeNames = {
    landing: "Лендинг",
    business: "Сайт компании",
    shop: "Интернет-магазин",
    custom: "Индивидуальный проект"
  };

  const extras = [...document.querySelectorAll(".calc-extras input:checked")]
    .map(input => input.parentElement.textContent.trim());

  const price = calculatePrice();

  const message = [
    "Здравствуйте! Хочу обсудить создание сайта.",
    "",
    `Тип проекта: ${typeNames[getSelectedType()]}`,
    `Количество страниц: ${pageCount}`,
    `Дополнительные функции: ${extras.length ? extras.join(", ") : "Не выбраны"}`,
    `Предварительная стоимость: от ${price.toLocaleString("ru-RU")} ₽`
  ].join("\n");

  window.open(
    `https://t.me/bloozy9?text=${encodeURIComponent(message)}`,
    "_blank",
    "noopener,noreferrer"
  );
});


// 6. SMART REQUEST FORM

const requestForm = document.getElementById("requestForm");
const formMessage = document.getElementById("formMessage");

requestForm?.addEventListener("submit", event => {
  event.preventDefault();

  const name = document.getElementById("clientName").value.trim();
  const type = document.getElementById("requestType").value;
  const details = document.getElementById("requestDetails").value.trim();

  if (!name || !type) return;

  const message = [
    "Здравствуйте! Хочу обсудить создание сайта.",
    "",
    `Имя: ${name}`,
    `Тип проекта: ${type}`,
    `Описание: ${details || "Пока нет подробностей."}`
  ].join("\n");

  if (formMessage) {
    formMessage.textContent = "Открываем Telegram с вашей заявкой...";
  }

  window.open(
    `https://t.me/bloozy9?text=${encodeURIComponent(message)}`,
    "_blank",
    "noopener,noreferrer"
  );
});


// 7. INTERACTIVE PROCESS

const processSteps = document.querySelectorAll(".process-step");
const processDescription = document.getElementById("processDescription");

const processTexts = [
  "Вы рассказываете о своей идее, а мы уточняем цели и задачи будущего сайта.",
  "Обсуждаем стиль, структуру, необходимые функции и согласуем основные детали.",
  "Разрабатываем визуальную концепцию и продумываем удобство взаимодействия.",
  "Собираем страницы, добавляем функции, адаптируем сайт под разные устройства.",
  "Проверяем результат, исправляем недочёты и передаём готовый сайт."
];

processSteps.forEach((step, index) => {
  step.addEventListener("click", () => {
    processSteps.forEach(item => item.classList.remove("active"));
    step.classList.add("active");

    if (processDescription) {
      processDescription.innerHTML = `
        <span>ЭТАП 0${index + 1}</span>
        <p>${processTexts[index]}</p>
      `;
    }
  });
});


// 8. PROJECT CASES

const cases = {
  sorrel: {
    category: "COFFEE SHOP / WEB DESIGN",
    title: "Sorrel.",
    description: "Концептуальный сайт кофейни с акцентом на атмосферу, визуальную подачу и удобное знакомство с заведением.",
    details: [
      ["Направление", "Кофейня и гастрономия"],
      ["Стиль", "Тёплый, современный"],
      ["Задача", "Представить бренд онлайн"],
      ["Фокус", "Визуал и удобство"]
    ],
    url: "./Sorrel/index.html"
  },
  blackline: {
    category: "BARBERSHOP / WEB DESIGN",
    title: "BLACKLINE.",
    description: "Строгий сайт барбершопа с контрастной визуальной системой, выразительной типографикой и акцентом на характер бренда.",
    details: [
      ["Направление", "Барбершоп"],
      ["Стиль", "Тёмный, минималистичный"],
      ["Задача", "Представить услуги"],
      ["Фокус", "Атмосфера и структура"]
    ],
    url: "./BLACKLINE/index.html"
  }
};

const caseModal = document.getElementById("caseModal");
const caseTitle = document.getElementById("caseTitle");
const caseCategory = document.getElementById("caseCategory");
const caseDescription = document.getElementById("caseDescription");
const caseDetails = document.getElementById("caseDetails");
const caseVisit = document.getElementById("caseVisit");

function openCase(key) {
  const project = cases[key];

  if (!project || !caseModal) return;

  caseCategory.textContent = project.category;
  caseTitle.textContent = project.title;
  caseDescription.textContent = project.description;
  caseVisit.href = project.url;

  caseDetails.innerHTML = project.details.map(item => `
    <div class="case-detail">
      <strong>${item[0]}</strong>
      <span>${item[1]}</span>
    </div>
  `).join("");

  caseModal.classList.add("open");
  caseModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeCase() {
  caseModal?.classList.remove("open");
  caseModal?.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

document.querySelectorAll("[data-open-case]").forEach(button => {
  button.addEventListener("click", () => {
    openCase(button.dataset.openCase);
  });
});

document.querySelectorAll("[data-close-case]").forEach(button => {
  button.addEventListener("click", closeCase);
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeCase();
  }
});


// 9. MAGNETIC BUTTON EFFECT

const magneticButtons = document.querySelectorAll(
  ".button, .header-cta, .case-button"
);

magneticButtons.forEach(button => {
  button.addEventListener("mousemove", event => {
    if (window.innerWidth <= 650) return;

    const rect = button.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;

    button.style.transform = `translate(${x * 0.08}px, ${y * 0.12}px)`;
  });

  button.addEventListener("mouseleave", () => {
    button.style.transform = "";
  });
});


// 10. SMOOTH ANCHOR NAVIGATION

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", event => {
    const target = document.querySelector(link.getAttribute("href"));

    if (!target) return;

    event.preventDefault();

    target.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start"
    });
  });
});

console.log("FORM Studio loaded successfully.");
