"use strict";
const byId = id => document.getElementById(id);
const make = (tag, text = "") => {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
};
const messages = byId("messages");
const choices = byId("choices");
const mainChoices = [
  ["Расскажи сам", "overview"], ["Ещё вопросы", "questionTopics"],
  ["Как подключить БД", "db"], ["Компоненты интерфейса", "components"], ["Как переносить базу", "move"],
  ["Открыть практикум", "lab"], ["Пройти тест", "quiz"]
];
const questionGroups = {
  connectionQuestions: [
    ["Что такое SQLite?", "sqliteInfo", "SQLite — база данных в одном файле. Программа открывает этот файл и выполняет SQL-запросы без отдельного сервера. Подходит для учебных проектов, небольших приложений и локального хранения."],
    ["Зачем нужны ODBC и JDBC?", "driversInfo", "ODBC даёт приложениям общий способ подключения к разным СУБД через драйверы. JDBC решает похожую задачу для Java. SQLite можно открыть и напрямую через библиотеку SQLite."],
    ["Что делают Connection и Command?", "commandsInfo", "Connection открывает соединение с базой. Command выполняет SQL-команду через это соединение. Например, SELECT id, name FROM students возвращает идентификаторы и имена студентов."],
    ["Чем отличаются DataSet и DataReader?", "readersInfo", "DataSet хранит таблицы и связи в памяти, поэтому приложение может работать с ними после закрытия соединения. DataReader читает строки последовательно по мере получения результата."],
    ["Как перенести файл базы?", "move"]
  ],
  interfaceQuestions: [
    ["Как связаны источник и таблица?", "bindingInfo", "Приложение выполняет запрос и получает строки. BindingSource передаёт их в DataGridView через свойство DataSource. После смены базы приложение заново читает данные и обновляет источник привязки."],
    ["Зачем нужны окно и меню?", "windowInfo", "Form — окно, в котором размещаются элементы. Его Text задаёт заголовок. MenuStrip хранит команды в Items. Например, пункт меню «Открыть БД» запускает выбор файла, а таблица показывает данные из него."],
    ["Что означает ReadOnly?", "readOnlyInfo", "Если у DataGridView свойство ReadOnly включено, пользователь может смотреть данные, но не может править ячейки через таблицу. Это настройка интерфейса. Права доступа к самой базе задаются отдельно."],
    ["Как построить диаграмму?", "chartInfo", "Выбери таблицу и числовой столбец. Например, в students можно сравнить score: имя идёт в подпись, а оценка задаёт величину столбца. После смены источника проверь, что нужное поле по-прежнему числовое."],
    ["Что делает ComboBox?", "comboInfo", "ComboBox позволяет выбрать значение из списка. В практикуме похожий список выбирает таблицу: выбрал subjects — приложение показывает предметы и часы. SelectedItem возвращает выбранный элемент."],
    ["Все свойства компонентов", "properties"]
  ],
  sqlQuestions: [
    ["Как выбрать только нужные строки?", "whereInfo", "WHERE оставляет строки, которые подходят под условие. Например, SELECT name, score FROM students WHERE score >= 80 показывает студентов с оценкой от 80."],
    ["Как отсортировать результаты?", "orderInfo", "ORDER BY задаёт порядок строк. Например, SELECT name, score FROM students ORDER BY score DESC сортирует студентов от самой высокой оценки к низкой."],
    ["Как посчитать записи и средний балл?", "aggregateInfo", "COUNT(*) считает строки, а AVG(score) вычисляет среднее по столбцу score. Пример: SELECT COUNT(*), AVG(score) FROM students."],
    ["Чем отличается таблица от диаграммы?", "compareInfo", "Таблица показывает точные значения по каждой записи. Диаграмма помогает быстро сравнить значения и увидеть закономерности. Обе могут использовать результат одного SQL-запроса."],
    ["Открыть практикум", "lab"]
  ]
};
const topicMenu = [
  ["Подключение и перенос базы", "connectionQuestions"],
  ["Таблицы, окна, меню и графики", "interfaceQuestions"],
  ["Примеры SQL", "sqlQuestions"],
  ["Расскажи сам", "overview"], ["В меню", "menu"]
];
const overview = `📚 Самое важное о работе приложения с базой данных

Подключение. SQLite хранит базу в файле. При статическом подключении путь задан заранее. При динамическом пользователь выбирает файл сам. Если перенёс базу, выбери её из новой папки и проверь подключение.

Запрос. Приложение открывает соединение и запрашивает данные. Например, SELECT name, score FROM students возвращает имена и оценки.

Привязка. Результат запроса передаётся элементам интерфейса. DataGridView показывает строки и столбцы, а диаграмма превращает числа в наглядное сравнение. BindingSource связывает источник данных с элементами.

Управление. Form размещает элементы, MenuStrip даёт доступ к командам, а ComboBox помогает выбрать таблицу. После смены базы перечитай данные и проверь имена и типы полей для диаграммы.

Попробуй сам. Открой SQLite-практикум, выбери students и построй диаграмму по score. Затем переключись на subjects и сравни часы по предметам.`;

let timer;
let step = "menu";

function setPage(page) {
  clearTimeout(timer);
  for (const id of ["chat","lab","quiz"]) byId(id).hidden = id !== page;
  document.querySelectorAll("[data-page]").forEach(button => {
    if (button.dataset.page === page) button.setAttribute("aria-current","page");
    else button.removeAttribute("aria-current");
  });
  if (page === "chat" && step === "components" && (deadline === undefined || Date.now() < deadline)) startTimer();
}
function say(text, type = "bot", image = false) {
  const bubble = make("div", text);
  bubble.className = "bubble " + type;
  bubble.setAttribute("aria-label", type === "user" ? "Вы" : "McQueenBot");
  if (image) {
    const link = make("a");
    link.href = "connection.png";
    link.target = "_blank";
    link.rel = "noopener";
    const img = make("img");
    img.src = "connection.png";
    img.alt = "SQLite, запрос, привязка, таблица и график";
    link.append(img);
    bubble.append(link);
  }
  messages.append(bubble);
  messages.scrollTop = messages.scrollHeight;
}
function showChoices(items) {
  choices.replaceChildren();
  for (const [label, next] of items) {
    const button = make("button", label);
    button.onclick = () => { if (!["lab","quiz"].includes(next)) say(label,"user"); go(next); };
    choices.append(button);
  }
}
function startTimer() {
  clearTimeout(timer);
  timer = setTimeout(() => go("check"), 6500);
}
function go(next) {
  clearTimeout(timer);
  if (["lab","quiz"].includes(next)) { setPage(next); return; }
  step = next;
  if (Object.hasOwn(questionGroups, next)) {
    say("Выбери вопрос, который хочешь разобрать.");
    showChoices([...questionGroups[next].map(([label, id]) => [label, id]), ["Другие темы", "questionTopics"], ["В меню", "menu"]]);
    return;
  }
  for (const [group, questions] of Object.entries(questionGroups)) {
    const selected = questions.find(([, id, answer]) => id === next && answer);
    if (selected) {
      say(selected[2]);
      showChoices([["Ещё вопросы по этой теме", group], ["Все темы", "questionTopics"], ["Расскажи сам", "overview"]]);
      return;
    }
  }
  switch (next) {
    case "overview":
      say(overview, "bot", true);
      showChoices([["Уточнить по теме", "questionTopics"], ["Открыть практикум", "lab"], ["Контрольный вопрос", "check"], ["В меню", "menu"]]); break;
    case "questionTopics":
      say("По какой теме показать готовые вопросы?");
      showChoices(topicMenu); break;
    case "db":
      say("🔌 Connection открывает соединение с базой. Command выполняет SQL-запрос. DataReader последовательно читает записи. DataAdapter загружает записи в DataSet, где таблицы и их связи доступны в памяти.");
      showChoices([["Поменять путь","move"], ["Посмотреть компоненты","components"], ["В меню","menu"]]); break;
    case "move":
      say("📁 Статический путь задан в коде или настройках. Динамический путь выбирает пользователь. Перенеси SQLite-файл, затем открой его из новой папки. Проверь, что нужная таблица появилась и поля для графика совпадают.");
      showChoices([["Открыть практикум","lab"],["Назад к подключению","db"],["В меню","menu"]]); break;
    case "components":
      say("📊 Запрос возвращает строки и столбцы. BindingSource передаёт их таблице и графику. Окно Form размещает элементы, а команда меню открывает выбор нового файла. Проверь свойства компонентов ниже.", "bot", true);
      showChoices([["Свойства компонентов","properties"],["Контрольный вопрос","check"],["В меню","menu"]]);
      startTimer(); break;
    case "properties":
      say(Object.entries(lessonData.components).map(([name, description]) => name + "\n" + description).join("\n\n"));
      showChoices([["Назад к схеме","components"],["Контрольный вопрос","check"],["В меню","menu"]]); break;
    case "check":
      say("Какой компонент показывает записи в виде строк и столбцов?");
      showChoices([["DataGridView","correct"],["MenuStrip","retry"],["Form","retry"],["Назад","components"]]); break;
    case "retry":
      say("💡 Окно размещает элементы, а меню показывает команды. Вспомни компонент со свойствами DataSource и Columns.");
      showChoices([["Попробовать снова","check"],["Повторить объяснение","components"]]); break;
    case "correct":
      say("✅ Верно. DataGridView получает набор через DataSource и отображает его строками и столбцами.");
      showChoices([["Пройти итоговый тест","quiz"],["В меню","menu"]]); break;
    default:
      say("Выбери, что хочешь разобрать.");
      showChoices(mainChoices);
  }
}
const greetings = ["👋 Привет! Я McQueenBot. Что разберём в базах данных?", "🗂️ Добрый день! Помогу подключить базу и показать её данные.", "🔌 Приветствую! Выбери раздел или задай вопрос о базах данных."];

document.querySelectorAll("[data-page]").forEach(button => button.onclick = () => setPage(button.dataset.page));

const smallTalk = [
  [/^(?:(?:ну|а|и|слушай) )?(?:че|че ж|чо|что|шо|как) (?:ты|сам|вы|там)(?: (?:там|брат|друг|дружище|вообще))?$/u, "Я тут, всё хорошо 🙂 А ты как?"],
  [/^(?:(?:ну|а|слушай) )?(?:че|чо|что|шо) (?:делаешь|творишь|там нового|как|там|по жизни)(?: |$)/u, "Сейчас общаюсь с тобой 🙂 Чем занимаешься?"],
  [/как (?:день|вечер|утро|жизнь|самочувствие|настроение)|давно не виделись/u, "Всё спокойно, рад поболтать. Как у тебя день?"],
  [/просто (?:так|поговорить|общаюсь|поболтать)|давай (?:поговорим|поболтаем|пообщаемся)|о чем поговорим/u, "Давай поболтаем. Что у тебя сегодня было интересного?"],
  [/^(?:почему|зачем|с чего) (?:ты |это |так )?(?:спрашиваешь|интересуешься)/u, "Чтобы поддержать разговор. Можем сменить тему, если хочешь."],
  [/^(?:ты )?(?:спишь|на связи|слышишь меня|слышишь|онлайн|можешь поговорить)(?: |$)/u, "Я на связи. Что у тебя нового?"],
  [/^(?:я |а я )?(?:сегодня |сейчас )?(?:учусь|работаю|отдыхаю|гуляю|еду)(?: |$)/u, "Расскажи, как идёт? 🙂"],
  [/^(?:расскажи|поговорим|давай обсудим|можем обсудить)(?: о| про)? (?:тебя|тебе|меня|меняй тему|жизнь|жизни|что нибудь)$/u, "Давай. Что именно тебе сейчас интересно?"],
  [/^(?:ты |а ты )?(?:любишь|смотришь|слушаешь|играешь)(?: |$)/u, "У меня нет личных предпочтений, но я могу с тобой об этом поговорить. А что нравится тебе?"],
  [/^(?:кто твой создатель|кто тебя создал|зачем тебя сделали|для чего ты нужен)(?: |$)/u, "Меня сделали как учебного помощника по SQLite и визуализации данных."],
  [/как (?:у тебя |твои )?дела|как поживаешь|как жизнь|как (?:ты|сам)(?: |$)|как настроение|что нового|как оно|как самочувствие|как ты себя чувствуешь/u, "У меня всё хорошо! Спасибо, что спросил. А у тебя как дела? 🙂"],
  [/^(?:(?:у меня|все) )?(?:отлично|хорошо|нормально|неплохо|супер|класс|пойдет|в порядке)(?: |$)/u, "Рад слышать! 🙂"],
  [/^(?:(?:у меня|мне|все) )?(?:плохо|грустно|не очень|так себе|тяжело|скучно|устал|устала)(?: |$)/u, "Понимаю. Можем немного отвлечься или перейти к учебному примеру."],
  [/спасибо|благодарю|спс(?: |$)|респект/u, "Пожалуйста! Рад помочь. 😊"],
  [/^(?:пока|до свидания|до встречи|увидимся|спокойной ночи|прощай|удачи|всего доброго)(?: |$)/u, "До встречи! Хорошего дня. 👋"],
  [/кто ты|как тебя зовут|твое имя|ты кто|ты бот|ты человек|ты настоящий|ты реальный|расскажи о себе/u, "Я McQueenBot, учебный чат-бот. Помогаю разобраться с базами данных и визуализацией."],
  [/что (?:ты )?умеешь|что (?:ты )?можешь|чем поможешь|как (?:ты )?работаешь|что ты делаешь|чем занимаешься|^(?:помоги|помощь)(?: |$)/u, "Могу объяснить, как подключить SQLite, показать таблицы и диаграммы, дать подсказку и предложить тест."],
  [/^(?:можно (?:задать|спросить)|есть вопрос|хочу спросить|ты тут|ты здесь|есть кто|алло)/u, "Да, я здесь. Спрашивай!"],
  [/^(?:извини|извините|прости|сорри)(?: |$)/u, "Всё в порядке. 🙂"],
  [/^(?:да|нет|понятно|ясно|ок|окей|хорошо|ладно|договорились|ага)(?: |$)/u, "Понял. Если появится вопрос, пиши."],
  [/^(?:поздравь|пожелай|подбодри|скажи что нибудь хорошее)/u, "Удачи тебе! Сложная тема становится проще, если разобрать её на маленьких примерах. 🙂"],
  [/^(?:расскажи (?:шутку|анекдот)|пошути)/u, "Почему таблица всегда знает своё место? Потому что у каждой строки есть свой ключ. 🙂"]
];
function neutralReply(text) {
  const normalized = text.toLowerCase().replaceAll("ё","е")
    .replace(/[^а-яa-z0-9]+/gu," ").trim();
  const salutation = /^(?:прив[те]{2,3}|прив(?:етик|етики|етки)?|здравствуй(?:те)?|здаров[ао]?|даров[ао]?|дароф|здоров[ао]|здраст[еи]|х[еэ]л{1,3}(?:лоу|оу|ло|о)?|хай|хей|йо|салам|ку|hello+|hi+|hey+|yo|доброе утро|добрый день|добрый вечер|доброго времени суток)(?= |$)/u;
  const tail = normalized.replace(salutation, "").replace(/^(?: +(?:всем|брат|бро|дружище|бот|mcqueenbot))?(?: +|$)/u,"");
  if (salutation.test(normalized)) {
    if (!tail) return "Привет! 👋 Как ты?";
    const followup = smallTalk.find(([pattern]) => pattern.test(tail));
    return followup ? "Привет! " + followup[1] : "Привет! 👋 Слушаю тебя.";
  }
  if (/какое сегодня число|какая сегодня дата|какой сегодня день|сколько (?:сейчас )?времени|который час/u.test(normalized)) {
    return "Сейчас " + new Date().toLocaleString("ru-RU", {dateStyle:"full",timeStyle:"short"}) + " по времени твоего устройства.";
  }
  if (/какая погода|что с погодой|как погода/u.test(normalized)) {
    return "У меня нет актуальной сводки погоды. Она зависит от твоего города.";
  }
  return smallTalk.find(([pattern]) => pattern.test(normalized))?.[1];
}

byId("chat-form").onsubmit = event => {
  event.preventDefault();
  const input = byId("question");
  const text = input.value.trim();
  if (!text) return;
  say(text,"user"); input.value = "";
  clearTimeout(timer);
  const q = text.toLowerCase();
  const social = neutralReply(q);
  if (social && !/odbc|jdbc|sqlite|sql|баз[аеуы]|datagrid|bindingsource/.test(q)) {
    say(social);
    if (step === "components") startTimer();
  }
  else if (/расскажи сам|самое важное|кратко по теме|объясни всю тему|краткий обзор/.test(q)) go("overview");
  else if (/еще вопросы|ещё вопросы|готовые вопросы/.test(q)) go("questionTopics");
  else if (/odbc|jdbc/.test(q)) say("ODBC — интерфейс подключения к разным СУБД через драйверы. JDBC — API платформы Java для работы с базами данных.");
  else if (/dataset|datareader/.test(q)) say("DataSet хранит таблицы и связи в памяти. DataReader последовательно читает строки результата запроса.");
  else if (step === "check" && /datagridview/.test(q)) go("correct");
  else if (step === "check" && /menustrip|^form/.test(q)) go("retry");
  else if (/путь|перенос|статич|динамич/.test(q)) go("move");
  else if (/свойств|datagrid|menustrip|bindingsource/.test(q)) go("properties");
  else if (/график|таблиц|визуализац|компонент/.test(q)) go("components");
  else if (/тест|опрос/.test(q)) go("quiz");
  else if (/подключ|sqlite|баз[аеуы]|sql|субд/.test(q)) go("db");
  else { say("💬 Я не совсем понял, что ты имеешь в виду. Расскажешь чуть подробнее?"); showChoices(mainChoices); }
};

let source = lessonData.tables;
let importId = 0;
let sqlEngine;
const demoStatus = "Статическое подключение · встроенная учебная база";
function options(select, labels) {
  select.replaceChildren(...labels.map(label => make("option", label)));
  select.disabled = !labels.length;
}
function refreshTables() {
  options(byId("tables"),Object.keys(source)); renderTable();
}
function renderTable() {
  const table = source[byId("tables").value];
  const area = byId("rows");
  area.replaceChildren();
  const name = byId("tables").value;
  byId("sql-preview").textContent = table ? 'SELECT * FROM "' + name.replaceAll('"','""') + '" LIMIT 100;' : "";
  byId("table-summary").textContent = table
    ? "Таблица «" + name + "» · строк показано: " + table.values.length + " · столбцов: " + table.columns.length
    : "В выбранной базе пока нечего отобразить.";
  if (!table) { options(byId("columns"),[]); renderChart(); return; }
  const grid = make("table");
  const head = grid.createTHead().insertRow();
  table.columns.forEach(name => { const cell = make("th",name); cell.scope = "col"; head.append(cell); });
  const body = grid.createTBody();
  table.values.forEach(values => {
    const row = body.insertRow();
    values.forEach(value => row.append(make("td", value === null ? "—" : value instanceof Uint8Array ? "Двоичные данные" : String(value))));
  });
  area.append(grid);
  options(byId("columns"),table.columns.filter((_,index) => table.values.some(row => typeof row[index] === "number")));
  if (byId("columns").options.length > 1 && byId("columns").value === "id") byId("columns").selectedIndex = 1;
  renderChart();
}
function renderChart() {
  const area = byId("chart"); area.replaceChildren();
  const table = source[byId("tables").value];
  const column = byId("columns").value;
  if (!table || !column) {
    area.append(make("h2","Диаграмма"),make("p","Чтобы построить диаграмму, выбери таблицу с числовыми данными."));
    return;
  }
  const index = table.columns.indexOf(column);
  const data = table.values.filter(row => Number.isFinite(row[index])).slice(0,14);
  const labelIndex = data[0]?.findIndex(value => typeof value === "string") ?? -1;
  const min = Math.min(0, ...data.map(row => row[index]));
  const max = Math.max(1, ...data.map(row => row[index]));
  area.append(make("h2", "Диаграмма · " + column));
  const numbers = data.map(row => row[index]);
  area.append(make("p", "На графике: " + numbers.length + " · мин. " + Math.min(...numbers) + " · макс. " + Math.max(...numbers)));
  data.forEach((row,i) => {
    const label = labelIndex >= 0 ? String(row[labelIndex]) : "Строка " + (i + 1);
    const line = make("div"); line.className = "bar";
    const meter = make("meter"); meter.min = min; meter.max = max; meter.value = row[index]; meter.setAttribute("aria-label",label);
    line.append(make("span",label),meter,make("span",String(row[index]))); area.append(line);
  });
}
byId("tables").onchange = renderTable;
byId("columns").onchange = renderChart;
byId("demo").onclick = () => {
  importId++; source = lessonData.tables; byId("file").value = ""; byId("db-status").textContent = demoStatus; refreshTables();
};
function getSql() {
  if (sqlEngine) return sqlEngine;
  sqlEngine = new Promise((resolve,reject) => {
    const script = make("script");
    script.src = "sql-asm.js";
    script.onload = () => Promise.resolve().then(() => window.initSqlJs()).then(resolve,reject);
    script.onerror = reject;
    document.head.append(script);
  }).catch(error => { sqlEngine = undefined; throw error; });
  return sqlEngine;
}
byId("file").onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  const current = ++importId;
  const status = byId("db-status");
  if (file.size > 12 * 1024 * 1024) { status.textContent = "Выбери SQLite-файл размером до 12 МБ."; return; }
  status.textContent = "Открываю " + file.name + "…";
  let sql;
  try { sql = await getSql(); }
  catch { if (current === importId) status.textContent = "Не загрузился модуль SQLite. Встроенная база доступна."; return; }
  let db;
  try {
    db = new sql.Database(new Uint8Array(await file.arrayBuffer()));
    const next = Object.create(null);
    const names = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT GLOB 'sqlite_*' ORDER BY name")[0]?.values ?? [];
    for (const [name] of names.slice(0,30)) {
      const statement = db.prepare('SELECT * FROM "' + name.replaceAll('"','""') + '" LIMIT 100');
      try {
        const values = [];
        while (statement.step()) values.push(statement.get());
        next[name] = {columns: statement.getColumnNames(), values};
      } finally { statement.free(); }
    }
    if (current !== importId) return;
    source = next; refreshTables();
    status.textContent = names.length ? "Динамическое подключение · " + file.name : "Файл открыт. В базе нет пользовательских таблиц.";
  } catch {
    if (current === importId) status.textContent = "Файл не удалось открыть как SQLite. Предыдущее подключение сохранено.";
  } finally { db?.close(); }
};
byId("db-status").textContent = demoStatus;
refreshTables();

const quiz = byId("quiz-form");
const quizIntro = byId("form-link");
const googleFormUrl = lessonData.googleFormUrl;
if (googleFormUrl) {
  const link = make("a","Пройти зачётный тест в Google Формах");
  link.href = googleFormUrl; link.target = "_blank"; link.rel = "noopener";
  quizIntro.append(link);
}
quizIntro.append(make("p","Тренировочный тест. Результат виден в браузере сразу после проверки."));
lessonData.questions.forEach((q,i) => {
  const group = make("fieldset");
  group.append(make("legend", (i+1) + ". " + q.question));
  for (let j = 0; j < q.options.length; j++) {
    const index = (j+i+1) % q.options.length;
    const label = make("label");
    const input = make("input"); input.type = "radio"; input.name = "q"+i; input.value = index; input.required = true;
    label.append(input, " " + q.options[index]); group.append(label);
  }
  quiz.append(group);
});
const submit = make("button","Проверить ответы");
submit.className = "primary"; quiz.append(submit);
quiz.onsubmit = event => {
  event.preventDefault();
  const answers = new FormData(quiz);
  const total = lessonData.questions.length;
  const score = lessonData.questions.filter((q,i) => answers.get("q"+i) === String(q.correct)).length;
  byId("score").textContent = "Результат: " + score + " из " + total + " (" + Math.round(score*100/total) + "%).";
  byId("score").focus();
};


const sessionDuration = 3 * 60 * 1000;
const chat = byId("chat");
const chatForm = byId("chat-form");
const sessionNotice = make("div");
const sessionTime = make("p");
sessionTime.className = "table-summary";
sessionTime.setAttribute("role", "timer");
sessionNotice.append(sessionTime);
chat.prepend(sessionNotice);
const restart = make("button", "Начать новую сессию");
restart.type = "button";
restart.className = "primary";
const continueChat = make("button", "Да, актуален");
continueChat.type = "button";
continueChat.className = "primary";
const sessionActions = make("p");
sessionActions.className = "actions";
sessionActions.style.marginTop = "0";
sessionActions.append(continueChat, restart);
sessionActions.hidden = true;
sessionActions.style.display = "none";
chatForm.before(sessionActions);
let deadline;
let sessionClock;
let dialogActive = false;

function updateSession() {
  if (!dialogActive || deadline === undefined) return;
  const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  if (!remaining) {
    clearInterval(sessionClock);
    clearTimeout(timer);
    if (sessionActions.hidden) say("Вам чат актуален или нет?");
    sessionTime.textContent = "Три минуты бездействия.";
    sessionActions.hidden = false;
    sessionActions.style.display = "";
    choices.inert = true;
    chatForm.inert = true;
    return;
  }
  const minutes = Math.floor(remaining / 60);
  const seconds = String(remaining % 60).padStart(2, "0");
  sessionTime.textContent = "Чат приостановится через " + minutes + ":" + seconds + " бездействия";
}

function recordActivity() {
  if (!dialogActive) return false;
  if (deadline !== undefined && Date.now() >= deadline) {
    updateSession();
    return false;
  }
  if (deadline === undefined) sessionClock = setInterval(updateSession, 250);
  deadline = Date.now() + sessionDuration;
  updateSession();
  return true;
}

function resumeSession() {
  clearInterval(sessionClock);
  deadline = undefined;
  sessionActions.hidden = true;
  sessionActions.style.display = "none";
  choices.inert = false;
  chatForm.inert = false;
  recordActivity();
}

continueChat.onclick = () => {
  say("Да, актуален", "user");
  resumeSession();
  if (step === "components") startTimer();
  byId("question").focus();
};
restart.onclick = startDialog;

const ageForm = byId("age-form");
const birthDateInput = byId("chat-birth-date") || byId("chat-age");
if (birthDateInput.type !== "date") {
  birthDateInput.type = "date";
  birthDateInput.closest("label").firstChild.textContent = "Дата рождения ";
}
const today = new Date();
birthDateInput.min = "1900-01-01";
birthDateInput.max = [String(today.getFullYear()).padStart(4,"0"),String(today.getMonth()+1).padStart(2,"0"),String(today.getDate()).padStart(2,"0")].join("-");
const endDialog = byId("end-dialog");
const dialogMail = byId("dialog-mail");
const mailStatus = byId("dialog-mail-status");
const transcriptEndpoint = "https://script.google.com/macros/s/AKfycbz6HyD85H9TzRQTGkch-Z8kmOk7T-bUa_35JQ-wW8bmrfj0yLLCLLiHnPQ2ZUrjnSe7Pg/exec";

function setChatControls(available) {
  choices.hidden = !available;
  chatForm.hidden = !available;
  chatForm.style.display = available ? "" : "none";
  choices.style.display = available ? "" : "none";
  endDialog.hidden = !available;
}

function startDialog() {
  dialogActive = true;
  continueChat.hidden = false;
  messages.replaceChildren();
  chatForm.reset();
  dialogMail.reset();
  dialogMail.hidden = true;
  mailStatus.textContent = "";
  step = "menu";
  setChatControls(true);
  resumeSession();
  say(greetings[Math.floor(Math.random() * greetings.length)]);
  showChoices(mainChoices);
  byId("question").focus();
}

setChatControls(false);
ageForm.addEventListener("submit", event => {
  event.preventDefault();
  if (!ageForm.reportValidity()) return;
  const [year, month, day] = birthDateInput.value.split("-").map(Number);
  const birthdayPassed = today.getMonth() + 1 > month || (today.getMonth() + 1 === month && today.getDate() >= day);
  const allowed = today.getFullYear() - year - (birthdayPassed ? 0 : 1) >= 18;
  ageForm.reset();
  if (!allowed) {
    byId("age-status").textContent = "До свидания, вы слишком малы";
    ageForm.hidden = true;
    ageForm.style.display = "none";
    return;
  }
  ageForm.hidden = true;
  ageForm.style.display = "none";
  startDialog();
});

endDialog.onclick = () => {
  if (!dialogActive) return;
  clearInterval(sessionClock);
  clearTimeout(timer);
  deadline = undefined;
  dialogActive = false;
  setChatControls(false);
  sessionTime.textContent = "Диалог завершён.";
  sessionActions.hidden = false;
  sessionActions.style.display = "";
  continueChat.hidden = true;
  const lines = [...messages.querySelectorAll(".bubble")].map(bubble =>
    (bubble.classList.contains("user") ? "Вы: " : "McQueenBot: ") + bubble.textContent.trim()
  );
  dialogMail.elements.namedItem("dialog").value = lines.join("\n\n");
  dialogMail.hidden = false;
  dialogMail.elements.namedItem("email").focus();
};
const dialogEmail = dialogMail.elements.namedItem("email");
dialogEmail.addEventListener("invalid", () => { mailStatus.textContent = "Данные введены некорректно"; });
dialogEmail.addEventListener("input", () => { dialogEmail.setCustomValidity(""); mailStatus.textContent = ""; });
dialogMail.addEventListener("submit", event => {
  const email = dialogEmail.value.trim();
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) {
    event.preventDefault();
    dialogEmail.setCustomValidity("Данные введены некорректно");
    dialogEmail.reportValidity();
    return;
  }
  dialogEmail.value = email;
  if (!transcriptEndpoint) {
    event.preventDefault();
    mailStatus.textContent = "Отправка переписки пока не подключена.";
    return;
  }
  dialogMail.action = transcriptEndpoint;
});

function trackChatActivity(event) {
  if (!recordActivity()) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}
choices.addEventListener("click", trackChatActivity, true);
chatForm.addEventListener("submit", trackChatActivity, true);
byId("question").addEventListener("input", trackChatActivity);
document.addEventListener("visibilitychange", updateSession);
