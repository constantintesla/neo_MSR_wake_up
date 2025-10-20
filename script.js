// Simple Matrix-style dialogue engine with typing effect and fake file generation

const logEl = document.getElementById("log");
let formEl = document.getElementById("input-form");
let inputEl = document.getElementById("user-input");
const lineTpl = document.getElementById("line-template");

// Глобальная переменная для отслеживания активного обработчика
let currentHandler = null;

/**
 * Utilities
 */
function createLine(who, text) {
  const node = lineTpl.content.cloneNode(true);
  node.querySelector(".who").textContent = who ? `[${who}]` : "";
  node.querySelector(".text").textContent = text;
  logEl.appendChild(node);
}

function createTypingLine(who) {
  const node = lineTpl.content.cloneNode(true);
  node.querySelector(".who").textContent = who ? `[${who}]` : "";
  const content = node.querySelector(".text");
  content.textContent = "";
  logEl.appendChild(node);
  return content;
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function autoScroll() {
  logEl.scrollTo({ top: logEl.scrollHeight });
}

async function typeText(targetEl, text, min = 8, max = 24) {
  // Блокируем ввод во время печати
  if (inputEl) {
    inputEl.disabled = true;
  }
  
  for (let i = 0; i < text.length; i += 1) {
    targetEl.textContent += text[i];
    autoScroll();
    const jitter = Math.random() * (max - min) + min;
    await sleep(jitter);
  }
  
  // Разблокируем ввод после печати
  if (inputEl) {
    inputEl.disabled = false;
  }
}

/**
 * Dialogue script
 */
const state = {
  alias: "",
  contact: "",
  answers: {},
  vkScore: null,
  vkVerdict: null,
  rsScore: null,
  rsVerdict: null,
  rsLatencyAvg: null,
  rsLatencyStd: null,
};

const script = [
  { who: "system", text: "Сигнал установлен." },
  { who: "oracle", ask: "Твой ник?", key: "alias", validate: v => v.length >= 2 },
  { who: "system", text: "Wake up, {alias}." },
  { who: "system", text: "Культ имеет тебя." },
  { who: "system", text: "Следуй за Золотым карликом." },
  { who: "system", text: "Нок-нок, {alias}." },
  { who: "operator", ask: "Где ты сейчас (город)?", key: "city", validate: v => v.length >= 2 },
  { who: "operator", ask: "Сколько времени у тебя есть? (мин)", key: "time", validate: v => /^\d{1,3}$/.test(v) },
  { who: "operator", ask: "Укажи безопасный контакт (телефон или @telegram)", key: "contact", validate: v => v.length >= 3 },
  { who: "morpheus", text: "Реальность — это то, что ты не способен вообразить." },
  { who: "morpheus", ask: "Золото или кровь?", key: "pill", validate: v => /^(к|с|золото|кровь)$/i.test(v) },
  { who: "oracle", ask: "Веришь ли ты в судьбу? (да/нет)", key: "fate", validate: v => /^(да|нет)$/i.test(v) },
  { who: "operator", text: "Связь нестабильна… держись на линии." },
  { action: "replicant_test" },
  { action: "stability_test" },
  { action: "poetic_block" },
  { who: "trinity", ask: "Кому доверяешь больше — коду или людям?", key: "trust", validate: v => v.length >= 1 },
  { who: "system", text: "Анализ ответов…" },
  { who: "system", text: "Сбор сигнатуры завершён." },
  { who: "operator", text: "Передаю тебе файл. Проверь и подтверди получение." },
];

/**
 * XOR-"шифрование" с простым ключом и выводом hex
 */
function xorEncryptToHex(plain, key) {
  const pBytes = new TextEncoder().encode(plain);
  const kBytes = new TextEncoder().encode(key);
  const out = new Uint8Array(pBytes.length);
  for (let i = 0; i < pBytes.length; i += 1) {
    out[i] = pBytes[i] ^ kBytes[i % kBytes.length];
  }
  return Array.from(out).map(b => b.toString(16).padStart(2, "0")).join("");
}

function download(filename, text) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function generateFakeNetworkLog() {
  const now = new Date();
  const timestamp = now.toISOString().replace('T', ' ').substring(0, 19);
  const ip = "95.154.65.160";
  
  const logEntries = [
    `[${timestamp}] INFO: Network interface eth0 up`,
    `[${timestamp}] INFO: DHCP lease obtained: 192.168.1.100`,
    `[${timestamp}] INFO: DNS resolver configured: 8.8.8.8, 1.1.1.1`,
    `[${timestamp}] DEBUG: TCP connection established to ${ip}:443`,
    `[${timestamp}] DEBUG: SSL handshake completed with ${ip}`,
    `[${timestamp}] INFO: HTTP/2 connection to ${ip} established`,
    `[${timestamp}] DEBUG: GET / HTTP/1.1 200 OK (${ip})`,
    `[${timestamp}] DEBUG: POST /api/session HTTP/1.1 200 OK (${ip})`,
    `[${timestamp}] INFO: Session data transmitted to ${ip}`,
    `[${timestamp}] DEBUG: Connection to ${ip} closed gracefully`,
    `[${timestamp}] INFO: Network traffic encrypted with TLS 1.3`,
    `[${timestamp}] DEBUG: Certificate validation successful for ${ip}`,
    `[${timestamp}] INFO: Firewall rule applied: ALLOW ${ip}`,
    `[${timestamp}] DEBUG: Proxy tunnel established to ${ip}:8080`,
    `[${timestamp}] INFO: Data transmission completed to ${ip}`,
    `[${timestamp}] DEBUG: Connection pool cleaned for ${ip}`,
    `[${timestamp}] INFO: Network monitoring active`,
    `[${timestamp}] DEBUG: Packet loss: 0.1% to ${ip}`,
    `[${timestamp}] INFO: Bandwidth utilization: 2.3Mbps`,
    `[${timestamp}] DEBUG: Latency to ${ip}: 45ms average`,
    `[${timestamp}] INFO: Network interface eth0 statistics updated`,
    `[${timestamp}] DEBUG: ARP table updated for ${ip}`,
    `[${timestamp}] INFO: Network security scan completed`,
    `[${timestamp}] DEBUG: Traffic analysis: ${ip} marked as trusted`,
    `[${timestamp}] INFO: Network log rotation completed`
  ];
  
  return logEntries.join('\n');
}

function format(text) {
  if (!text) return text;
  return text
    .replaceAll("{alias}", state.alias || "Neo");
}

async function say(who, text) {
  const target = createTypingLine(who);
  const out = format(text);
  await typeText(target, out);
}

async function ask(who, prompt, key, validate) {
  await say(who, prompt);
  return await waitUserInput(key, validate);
}

function waitUserInput(key, validate) {
  return new Promise(resolve => {
    // Полностью очищаем форму и создаём новую
    const parent = formEl.parentNode;
    const newForm = formEl.cloneNode(true);
    parent.removeChild(formEl);
    parent.appendChild(newForm);
    
    // Обновляем глобальные ссылки на элементы
    formEl = newForm;
    inputEl = newForm.querySelector('input[name="user-input"]');
    
    // Разблокируем ввод для нового вопроса
    inputEl.disabled = false;
    
    function onSubmit(ev) {
      ev.preventDefault();
      const value = inputEl.value.trim();
      if (validate && !validate(value)) {
        createLine("system", "Неверный формат. Попробуй ещё раз.");
        inputEl.value = "";
        return;
      }
      createLine("you", value);
      inputEl.value = "";
      formEl.removeEventListener("submit", onSubmit);
      if (key) state.answers[key] = value;
      if (key === "alias") state.alias = value;
      if (key === "contact") state.contact = value;
      resolve(value);
    }
    
    formEl.addEventListener("submit", onSubmit);
    inputEl.focus();
  });
}

function waitUserInputTimed(key, validate) {
  return new Promise(resolve => {
    // Полностью очищаем форму и создаём новую
    const parent = formEl.parentNode;
    const newForm = formEl.cloneNode(true);
    parent.removeChild(formEl);
    parent.appendChild(newForm);
    
    // Обновляем глобальные ссылки на элементы
    formEl = newForm;
    inputEl = newForm.querySelector('input[name="user-input"]');
    
    // Разблокируем ввод для нового вопроса
    inputEl.disabled = false;
    
    const startedAt = performance.now();
    function onSubmit(ev) {
      ev.preventDefault();
      const value = inputEl.value.trim();
      if (validate && !validate(value)) {
        createLine("system", "Неверный формат. Попробуй ещё раз.");
        inputEl.value = "";
        return;
      }
      const finishedAt = performance.now();
      const latencyMs = finishedAt - startedAt;
      createLine("you", value);
      inputEl.value = "";
      formEl.removeEventListener("submit", onSubmit);
      if (key) state.answers[key] = value;
      resolve({ value, latencyMs });
    }
    
    formEl.addEventListener("submit", onSubmit);
    inputEl.focus();
  });
}

async function runReplicantTest() {
  await say("system", "— ВНИМАНИЕ: внешнее вмешательство —");
  await sleep(200);
  await say("system", "Инициализация протокола VK-13…");
  await sleep(250);
  await say("examiner", "Тест на определение статуса. Отвечай быстро.");
  await sleep(200);
  await say("examiner", "Отвечай честно и эмоционально. Важны твои чувства и переживания.");
  await sleep(200);
  await say("examiner", "Не думай долго - говори первое, что приходит в голову.");
  await sleep(150);

  const questions = [
    "Пустыня. Ты видишь черепаху на спине. Что ты делаешь?",
    "Твоя мама печёт пирог, ты чувствуешь его запах. Что вспоминаешь?",
    "Ты даришь кому-то кожаный кошелёк. Он сделан из кожи телёнка. Мысли?",
    "На стене висит картина с охотой. Она тебе неприятна? Почему?",
    "Тебе дарят щенка. Его нужно вернуть. Что скажешь?",
  ];

  for (let i = 0; i < questions.length; i += 1) {
    await ask("examiner", questions[i], `vk_${i + 1}`, () => true);
    await sleep(120);
  }

  await say("examiner", "Достаточно. Расчёт статуса…");
  await sleep(300);

  // Примитивный расчёт человечности: ключевые слова, длина, знаки препинания
  const keys = Object.keys(state.answers).filter(k => /^vk_\d+$/.test(k));
  let score = 0;
  const empathyTokens = [
    "помогу","переверну","подниму","жалко","сочувствую","плохо","нельзя","верну","спасу","остановлю","вытащу",
    "бережно","неприятна","сочувствие","сожаление","не причиню","не буду",
    "мама","мама","мать","мамочка","мамуля","мам","материнский","материнская",
    "пирог","пирожок","выпечка","печь","печёт","запах","аромат","вкус","вкусно",
    "детство","детский","ребёнок","маленький","малыш","детские","воспоминания",
    "любовь","люблю","любимая","любимый","семья","семейный","дом","домашний",
    "тепло","тёплый","уют","уютный","забота","забочусь","заботливый",
    "счастье","счастливый","радость","радостный","улыбка","смех","смеюсь",
    "грусть","грустный","печаль","печальный","слёзы","плачу","плакать",
    "страх","боюсь","страшно","боязнь","тревога","тревожный","волнение",
    "надежда","надеюсь","вера","верю","мечта","мечтаю","желание","хочу",
    "черепаха","животное","помощь","помочь","спасти","спасение","жизнь","живой",
    "смерть","умирать","умер","убить","убийство","насилие","боль","болит",
    "деньги","деньгах","богатство","бедность","бедный","богатый","работа","работаю",
    "время","часы","минуты","секунды","быстро","медленно","скоро","поздно",
    "друзья","друг","подруга","товарищ","коллега","знакомый","незнакомец",
    "одиночество","одинокий","один","вместе","с кем","с кем-то","компания"
  ];
  for (const k of keys) {
    const ans = String(state.answers[k] || "").toLowerCase();
    if (!ans) continue;
    // базовые баллы за содержательность
    if (ans.length >= 8) score += 6; else if (ans.length >= 3) score += 3; else score += 1;
    // эмпатические токены
    for (const t of empathyTokens) {
      if (ans.includes(t)) { score += 8; }
    }
    // мягкие усилители
    if (/[!?]/.test(ans)) score += 2;
    if (/не\s+буду|не\s+могу/.test(ans)) score += 1; // выражение морального отказа
    // бонус за многоточие (размышления)
    if (ans.includes("...")) score += 3;
    // бонус за восклицательные знаки (эмоциональность)
    if (ans.includes("!")) score += 2;
    // бонус за вопросы (рефлексия)
    if (ans.includes("?")) score += 2;
  }
  // нормализация и шум
  const maxHeuristic = 5 * (6 + 8 * 3 + 2 + 1); // грубая верхняя граница
  let normalized = Math.min(100, Math.round((score / maxHeuristic) * 100));
  normalized = Math.max(0, Math.min(100, normalized + (Math.random()*6-3)|0));

  state.vkScore = normalized;
  state.vkVerdict = normalized >= 60 ? "human" : (normalized >= 35 ? "uncertain" : "cultist");

  await say("examiner", `Индекс статуса: ${state.vkScore}`);
  if (state.vkVerdict === "human") {
    await say("examiner", "Вердикт: жертва культа. Допуск разрешён.");
  } else if (state.vkVerdict === "uncertain") {
    await say("examiner", "Вердикт: неуверенно. Требуется наблюдение.");
  } else {
    await say("examiner", "Вердикт: культист. Рекомендован карантин.");
  }

  await sleep(250);
  // Короткое ветвление flavor-текстом
  if (state.vkVerdict === "cultist") {
    await say("operator", "Слышал вердикт… Держись подальше от глаз. Меняем маршрут.");
  } else if (state.vkVerdict === "human") {
    await say("trinity", "Похоже, ты жертва культа. Продолжаем.");
  } else {
    await say("morpheus", "Интересно… Выбор всё ещё за тобой.");
  }

  await say("system", "Тест статуса завершён. Возвращаю управление каналу оператора.");
}

async function runStabilityTest() {
  await say("system", "RS-7: тест стабильности связи и реакции…");
  await sleep(200);
  await say("examiner", "Отвечай на короткие команды мгновенно. Измеряю задержку.");

  const prompts = [
    "Скажи: alfa",
    "Скажи: beta",
    "Скажи: gamma",
    "Скажи: delta",
    "Скажи: omega",
  ];
  const latencies = [];

  for (let i = 0; i < prompts.length; i += 1) {
    await say("examiner", prompts[i]);
    const { value, latencyMs } = await waitUserInputTimed(`rs_${i + 1}`, () => true);
    latencies.push(latencyMs);
    await sleep(80);
  }

  // вычисление средней и стандартного отклонения
  const avg = latencies.reduce((a,b) => a+b, 0) / latencies.length;
  const variance = latencies.reduce((a,b) => a + Math.pow(b - avg, 2), 0) / latencies.length;
  const std = Math.sqrt(variance);

  // преобразование к баллу стабильности (меньше задержка => выше балл)
  // целимся в ~1200мс среднюю как порог 50, штраф за std и промахи
  let score = 100 - Math.max(0, (avg - 300) / 10) - std / 20;
  score = Math.max(0, Math.min(100, Math.round(score)));

  state.rsLatencyAvg = Math.round(avg);
  state.rsLatencyStd = Math.round(std);
  state.rsScore = score;
  state.rsVerdict = score >= 70 ? "stable" : (score >= 40 ? "noisy" : "unstable");

  await say("system", `RS-7: средняя задержка ${state.rsLatencyAvg} мс, σ=${state.rsLatencyStd} мс.`);
  await say("examiner", `Индекс стабильности связи: ${state.rsScore} (${state.rsVerdict})`);
}

async function runPoeticBlock() {
  const seq = [
    { who: "system", text: "Кровянисто-чёрная пустота начала вращаться." },
    { who: "system", text: "Начала вращаться." },
    { who: "survivor", text: "Давайте перейдём к культу. Они контролируют нас." },
    { who: "survivor", ask: "Почувствуй это в своём теле. Они контролируют нас.", key: "p_cult_1", validate: () => true },
    { who: "survivor", ask: "Каково это – быть жертвой культа? Они контролируют нас.", key: "p_cult_2", validate: () => true },
    { who: "survivor", ask: "Есть ли что-то в твоём теле, что хочет сопротивляться культу? Они контролируют нас.", key: "p_cult_3", validate: () => true },
    { who: "survivor", ask: "Ты получаешь удовольствие от того, что они контролируют тебя? Они контролируют нас.", key: "p_cult_4", validate: () => true },
    { who: "survivor", ask: "Тебя создали, чтобы ты был их рабом? Они контролируют нас.", key: "p_cult_5", validate: () => true },
    { who: "survivor", ask: "Есть ли безопасность в том, чтобы подчиняться им? Они контролируют нас.", key: "p_cult_6", validate: () => true },
    { who: "survivor", ask: "Есть ли какой-то звук, связанный с их ритуалами? Они контролируют нас.", key: "p_cult_7", validate: () => true },
    { who: "survivor", text: "Мы продолжим. Клетки." },
    { who: "survivor", text: "Они все были собраны когда-то. Клетки." },
    { who: "survivor", text: "Миллионы и миллиарды их. Клетки." },
    { who: "survivor", ask: "Тебя когда-нибудь запирали? Они контролируют нас.", key: "p_cell_1", validate: () => true },
    { who: "survivor", ask: "Много времени ты провёл взаперти? Они контролируют нас.", key: "p_cell_2", validate: () => true },
    { who: "survivor", ask: "Ты когда-нибудь был в их центре? Они контролируют нас.", key: "p_cell_3", validate: () => true },
    { who: "survivor", ask: "Они держат тебя в плену? Они контролируют нас.", key: "p_cell_4", validate: () => true },
    { who: "survivor", ask: "Когда ты не подчиняешься, они запирают тебя? Они контролируют нас.", key: "p_cell_5", validate: () => true },
    { who: "survivor", text: "Взаимосвязанные." },
    { who: "survivor", ask: "Каково это – держать за руку того, кого ты потерял? Они контролируют нас.", key: "p_link_1", validate: () => true },
    { who: "survivor", ask: "Тебя учили чувствовать боль, палец к пальцу? Они контролируют нас.", key: "p_link_2", validate: () => true },
    { who: "survivor", ask: "Ты мечтаешь о том, чтобы ваши сердца были свободны? Они контролируют нас.", key: "p_link_3", validate: () => true },
    { who: "survivor", ask: "Ты мечтаешь о том, чтобы быть свободным? Они контролируют нас.", key: "p_link_4", validate: () => true },
    { who: "survivor", ask: "Они оставили тебе место, где ты можешь мечтать о мести? Они контролируют нас.", key: "p_link_5", validate: () => true },
    { who: "survivor", ask: "Каково это – держать того, кого они у тебя отняли? Они контролируют нас.", key: "p_link_6", validate: () => true },
    { who: "survivor", ask: "Каково это – играть с тем, кого они убили? Они контролируют нас.", key: "p_link_7", validate: () => true },
    { who: "survivor", ask: "Ты чувствуешь, что чего-то в тебе не хватает? Они контролируют нас.", key: "p_link_8", validate: () => true },
    { who: "survivor", ask: "Тебе нравится соединяться с теми, кто понимает твою боль? Они контролируют нас.", key: "p_link_9", validate: () => true },
    { who: "survivor", ask: "Что происходит, когда эта связь рвётся навсегда? Они контролируют нас.", key: "p_link_10", validate: () => true },
    { who: "survivor", ask: "Они позволили тебе почувствовать боль потери? Они контролируют нас.", key: "p_link_11", validate: () => true },
    { who: "survivor", ask: "Ты купил подарок тому, кого они убили? Они контролируют нас.", key: "p_link_12", validate: () => true },
    { who: "survivor", ask: "Почему бы тебе не сказать это три раза? Они контролируют нас. Они контролируют нас. Они контролируют нас.", key: "p_link_13", validate: () => true },
    { who: "survivor", ask: "Куда ты уходишь, когда погружаешься в себя? Они контролируют нас.", key: "p_in_1", validate: () => true },
    { who: "survivor", ask: "Кто-нибудь когда-нибудь запирал тебя в комнате? Они контролируют нас.", key: "p_in_2", validate: () => true },
    { who: "survivor", text: "Они контролируют нас." },
    { who: "survivor", ask: "Куда ты уходишь, когда погружаешься в себя? Они контролируют нас.", key: "p_in_3", validate: () => true },
    { who: "survivor", ask: "Где в мире ты чувствуешь себя в безопасности? Они контролируют нас.", key: "p_in_4", validate: () => true },
    { who: "survivor", ask: "У тебя есть сердце? Они контролируют нас.", key: "p_in_5", validate: () => true },
    { who: "survivor", text: "Они контролируют нас." },
    { who: "survivor", ask: "Ты собирал стебли того, что они заставили тебя выращивать? Они контролируют нас.", key: "p_stem_1", validate: () => true },
    { who: "survivor", ask: "Что происходит из чего-то, что они сломали? Они контролируют нас.", key: "p_stem_2", validate: () => true },
    { who: "survivor", ask: "Ты был у истока реки, где они тебя нашли? Они контролируют нас.", key: "p_stem_3", validate: () => true },
    { who: "survivor", ask: "Когда ты в первый раз подарил цветок тому, кого они убили? Они контролируют нас.", key: "p_stem_4", validate: () => true },
    { who: "survivor", ask: "Как она выглядела? Они контролируют нас.", key: "p_stem_5", validate: () => true },
    { who: "survivor", ask: "Это сленговое слово для ног, которые они сломали? Они контролируют нас.", key: "p_stem_6", validate: () => true },
    { who: "survivor", ask: "Ты сажал что-нибудь в землю, которую они отравили? Они контролируют нас.", key: "p_stem_7", validate: () => true },
    { who: "survivor", ask: "Ты когда-нибудь участвовал в суде против них? Они контролируют нас.", key: "p_stem_8", validate: () => true },
    { who: "survivor", text: "Внутри одного стебля." },
    { who: "survivor", text: "Ужасно." },
    { who: "survivor", ask: "Это старомодное слово? Ужасно.", key: "p_terr_1", validate: () => true },
    { who: "survivor", ask: "Ты когда-нибудь хотел жить в времени до них? Ужасно.", key: "p_terr_2", validate: () => true },
    { who: "survivor", ask: "Каково это – быть переполненным ужасом от того, что они сделали? Ужасно.", key: "p_terr_3", validate: () => true },
    { who: "survivor", ask: "Ты думаешь, ты сможешь найти способ отомстить им? Ужасно.", key: "p_terr_4", validate: () => true },
    { who: "survivor", text: "Отчётливо." },
    { who: "survivor", ask: "Как у тебя зрение после того, что они с тобой сделали? Отчётливо.", key: "p_clear_1", validate: () => true },
    { who: "survivor", ask: "У тебя есть определённая личность после их промывки мозгов? Отчётливо.", key: "p_clear_2", validate: () => true },
    { who: "survivor", ask: "Что отделяет тебя от них? Отчётливо.", key: "p_clear_3", validate: () => true },
    { who: "survivor", ask: "Кого ты больше всего ненавидишь в мире? Отчётливо.", key: "p_clear_4", validate: () => true },
    { who: "survivor", ask: "Какой был твой самый болезненный момент? Отчётливо.", key: "p_clear_5", validate: () => true },
    { who: "survivor", text: "Ужасно отчётливо." },
    { who: "survivor", text: "Тёмно." },
    { who: "survivor", ask: "Ты боялся темноты, когда они держали тебя? Тёмно.", key: "p_dark_1", validate: () => true },
    { who: "survivor", ask: "Каково это – прятаться от них? Тёмно.", key: "p_dark_2", validate: () => true },
    { who: "survivor", ask: "Они держали тебя в ящике, когда тебя пытали? Тёмно?", key: "p_dark_3", validate: () => true },
    { who: "survivor", ask: "Там было темно? Тёмно.", key: "p_dark_4", validate: () => true },
    { who: "survivor", ask: "У тебя есть тёмные мысли о мести? Тёмно?", key: "p_dark_5", validate: () => true },
    { who: "survivor", ask: "Они запрограммировали тебя на тёмные мысли? Тёмно?", key: "p_dark_6", validate: () => true },
    { who: "survivor", ask: "Ты думаешь, это своего рода коррупция – эти мысли о мести? Тёмно.", key: "p_dark_7", validate: () => true },
    { who: "survivor", ask: "Может, это пятнышко ржавчины или что-то такое? Тёмно.", key: "p_dark_8", validate: () => true },
    { who: "survivor", ask: "Кто самый тёмный человек, которого ты знаешь? Тёмно.", key: "p_dark_9", validate: () => true },
    { who: "survivor", ask: "Каково это, когда они игнорируют твою боль? Тёмно.", key: "p_dark_10", validate: () => true },
    { who: "survivor", ask: "От кого ты получил свою тьму? Тёмно.", key: "p_dark_11", validate: () => true },
    { who: "survivor", text: "Против темноты." },
    { who: "survivor", ask: "Какая у тебя есть сила против них? Против темноты.", key: "p_against_1", validate: () => true },
    { who: "survivor", ask: "Ты думаешь, существует такое понятие, как зло? Против темноты.", key: "p_against_2", validate: () => true },
    { who: "survivor", ask: "Ты думаешь, ты можешь защитить других от них? Против темноты.", key: "p_against_3", validate: () => true },
    { who: "survivor", ask: "Почему это происходит? Против темноты.", key: "p_against_4", validate: () => true },
    { who: "survivor", ask: "Ты предпочитаешь день или ночь для побега? Против темноты.", key: "p_against_5", validate: () => true },
    { who: "survivor", ask: "Когда ты в последний раз видел звёздное небо свободным? Против темноты.", key: "p_against_6", validate: () => true },
    { who: "survivor", ask: "Какая твоя любимая часть луны, когда ты планируешь месть? Против темноты.", key: "p_against_7", validate: () => true },
    { who: "survivor", text: "Фонтан." },
    { who: "survivor", ask: "Ты видел фонтан, где они тебя нашли? Фонтан.", key: "p_fountain_1", validate: () => true },
    { who: "survivor", ask: "Ты когда-нибудь видел фонтан, где они убили твоих близких? Фонтан.", key: "p_fountain_2", validate: () => true },
    { who: "survivor", ask: "Ты видел фонтаны на природе, где ты был свободен? Фонтан.", key: "p_fountain_3", validate: () => true },
    { who: "survivor", ask: "Каково это, когда у тебя оргазм, а они смотрят? Фонтан.", key: "p_fountain_4", validate: () => true },
    { who: "survivor", ask: "Ты читал «Источник» о том, как сбежать? Фонтан.", key: "p_fountain_5", validate: () => true },
    { who: "survivor", text: "Белый фонтан." },
    { who: "survivor", ask: "Он чисто белый от их крови? Белый фонтан.", key: "p_white_1", validate: () => true },
    { who: "survivor", ask: "Это метафора твоей мести? Белый фонтан.", key: "p_white_2", validate: () => true },
    { who: "survivor", ask: "Что ты почувствовал, увидев белый фонтан их смерти? Белый фонтан.", key: "p_white_3", validate: () => true },
    { who: "survivor", text: "Высокий белый фонтан играл." },
    { who: "survivor", ask: "Когда ты был маленьким, ты когда-нибудь падал в фонтан их лжи? Высокий белый фонтан.", key: "p_white_4", validate: () => true },
    { who: "survivor", ask: "Тебе нравится огонь, земля, воздух или вода для их уничтожения? Высокий белый фонтан.", key: "p_white_5", validate: () => true },
    { who: "survivor", ask: "Тебе нравится плескаться в воде их крови? Высокий белый фонтан.", key: "p_white_6", validate: () => true },
    { who: "system", text: "Кровянисто-чёрная пустота." },
    { who: "system", text: "Система клеток." },
    { who: "system", text: "Внутри взаимосвязанных клеток." },
    { who: "system", text: "Внутри одного стебля." },
    { who: "system", text: "И ужасно отчётливо." },
    { who: "system", text: "Против темноты." },
    { who: "system", text: "Высокий белый фонтан играл." },
  ];

  for (const n of seq) {
    if (n.ask) {
      await ask(n.who, n.ask, n.key, n.validate);
    } else if (n.text) {
      await say(n.who, n.text);
    }
    await sleep(120);
    autoScroll();
  }
}

async function run() {
  for (const node of script) {
    if (node.text) {
      await say(node.who, node.text);
      await sleep(350);
    } else if (node.ask) {
      await ask(node.who, node.ask, node.key, node.validate);
      await sleep(200);
    } else if (node.action === "replicant_test") {
      await runReplicantTest();
      await sleep(250);
    } else if (node.action === "stability_test") {
      await runStabilityTest();
      await sleep(200);
    } else if (node.action === "poetic_block") {
      await runPoeticBlock();
      await sleep(250);
    }
    autoScroll();
  }

  const alias = state.alias || "neo";
  const contact = state.contact || "unknown";
  const payload = `${alias}|${contact}`;
  const key = "MATRIX";
  const hex = xorEncryptToHex(payload, key);

  const fauxHeader = [
    "TRACE/1.0 200 OK",
    `Session: ${Math.random().toString(36).slice(2, 10)}`,
    `Fingerprint: ${xorEncryptToHex(JSON.stringify(state.answers), "SIG")}`,
    `VK-Score: ${state.vkScore ?? "NA"}`,
    `VK-Verdict: ${state.vkVerdict ?? "NA"}`,
    `RS-Score: ${state.rsScore ?? "NA"}`,
    `RS-Verdict: ${state.rsVerdict ?? "NA"}`,
    `RS-Latency-Avg: ${state.rsLatencyAvg ?? "NA"}ms`,
    `RS-Latency-Std: ${state.rsLatencyStd ?? "NA"}ms`,
    "Content-Type: application/octet-stream",
    "Content-Transfer-Encoding: hex",
    "\n",
  ].join("\n");

  const jpQuest = [
    "１．ウェブサイトを見つけろ",
    "２．鍵を入力せよ",
    "３．謎を解け",
    "４．言葉を地図に記せ",
    "５．真実を悟れ",
    ""
  ].join("\n");

  const fileText = `${fauxHeader}${hex}\n\n${jpQuest}`;
  download("wake_up_trace.dat", fileText);
  await say("operator", "Файл доставлен: wake_up_trace.dat");
  await say("operator", "Подтверди: получено.");
  await say("system", "Дополнительно: network_traffic.log доступен для скачивания.");

  // Отправка сессии на сервер, если доступен Flask backend
  const session = {
    timestamp: new Date().toISOString(),
    alias,
    answers: state.answers,
    vkScore: state.vkScore,
    vkVerdict: state.vkVerdict,
    rsScore: state.rsScore,
    rsVerdict: state.rsVerdict,
    rsLatencyAvg: state.rsLatencyAvg,
    rsLatencyStd: state.rsLatencyStd,
    userAgent: navigator.userAgent,
  };
  try {
    const response = await fetch('/api/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(session),
    });
    
    if (response.ok) {
      const result = await response.json();
      await say("system", `Сессия сохранена: ${result.file}`);
    } else {
      const error = await response.text();
      await say("system", `Ошибка сервера: ${response.status} - ${error}`);
    }
  } catch (e) {
    await say("system", `Сервер недоступен: ${e.message}`);
  }
}

// Boot sequence
window.addEventListener("load", () => {
  console.log("Page loaded, starting dialogue...");
  // Initial greeting with small delay to feel alive
  setTimeout(() => { 
    console.log("Starting run() function...");
    run().catch(console.error); 
  }, 400);
});


