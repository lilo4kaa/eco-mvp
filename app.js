const app = document.getElementById('app');

const state = {
  screen: 1,
  incomes: [],
  expenses: [],
  incomeForm: defaultForm(),
  expenseForm: defaultForm(),
};

function defaultForm() {
  return {
    type: 'Постоянный',
    amount: '',
    day: '',
    date: '',
    name: '',
  };
}

function limitDigits(value, max = 6) {
  return value.replace(/\D+/g, '').slice(0, max);
}

function validDate(value) {
  return /^\d{2}\.\d{2}\.\d{4}$/.test(value);
}

function isFormValid(form) {
  const amount = Number(form.amount);
  const validAmount = Number.isInteger(amount) && amount >= 1 && amount <= 999999;
  const validName = form.name.trim().length >= 1 && form.name.trim().length <= 30;

  if (!validAmount || !validName) return false;

  if (form.type === 'Постоянный') {
    const day = Number(form.day);
    return Number.isInteger(day) && day >= 1 && day <= 31;
  }

  return validDate(form.date);
}

function formatMoney(raw) {
  return Number(raw).toLocaleString('ru-RU') + ' ₽';
}

function render() {
  if (state.screen === 1) return renderWelcome();
  if (state.screen === 2) return renderFlow('income');
  if (state.screen === 3) return renderFlow('expense');
  if (state.screen === 4) return renderFinish();
  return renderAnalytics();
}

function renderWelcome() {
  app.className = 'app center-screen';
  app.innerHTML = `
    <div class="emoji">👨‍💻</div>
    <h1 class="screen-title">Привет!</h1>
    <p class="screen-subtitle">Eco – твой простой помощник<br/>планирования доходов и расходов</p>
    <button class="btn btn-primary" data-action="next">Начать →</button>
  `;
}

function renderFlow(mode) {
  const isIncome = mode === 'income';
  const form = isIncome ? state.incomeForm : state.expenseForm;
  const list = isIncome ? state.incomes : state.expenses;

  app.className = 'app';
  app.innerHTML = `
    <header class="header-row">
      <div class="icon-circle ${isIncome ? 'icon-income' : 'icon-expense'}">${isIncome ? '↑' : '↓'}</div>
      <div>
        <h2 class="small-title">${isIncome ? 'Доходы' : 'Расходы'}</h2>
        <p class="small-subtitle">${isIncome ? 'Добавь все свои поступления' : 'Добавь все свои траты'}</p>
      </div>
    </header>
    <div class="section-line"></div>

    <div class="form-row">
      <div class="label">🏷️ Тип ${isIncome ? 'дохода' : 'расхода'}</div>
      <div class="segmented">
        <button class="${form.type === 'Постоянный' ? 'active' : ''}" data-set-type="Постоянный">Постоянный</button>
        <button class="${form.type === 'Разовый' ? 'active' : ''}" data-set-type="Разовый">Разовый</button>
      </div>
    </div>

    <div class="form-row">
      <div class="label">💵 Сумма ${isIncome ? 'дохода' : 'расхода'}</div>
      <input placeholder="5 000" value="${form.amount}" data-field="amount" inputmode="numeric" />
    </div>

    <div class="form-row">
      <div class="label">📅 ${form.type === 'Постоянный' ? 'Число месяца' : 'Дата получения'}</div>
      <input placeholder="${form.type === 'Постоянный' ? '23' : 'дд.мм.гггг'}" value="${form.type === 'Постоянный' ? form.day : form.date}" data-field="${form.type === 'Постоянный' ? 'day' : 'date'}" />
    </div>

    <div class="form-row">
      <div class="label">✏️ Название</div>
      <input placeholder="Аренда" value="${form.name}" data-field="name" maxlength="30" />
    </div>

    <button class="add-btn" data-action="add">+ Добавить ${isIncome ? 'доход' : 'расход'}</button>

    <h3 class="added-title">ДОБАВЛЕНО</h3>
    <div class="list-wrap">
      ${list.length ? `<div class="list">${list
        .map(
          (item) => `
          <div class="item ${mode}" data-id="${item.id}">
            <div>
              <div class="item-main">${formatMoney(item.amount)}</div>
              <div class="item-meta">${item.type} • ${item.name} • ${item.type === 'Постоянный' ? `${item.day} число` : item.date}</div>
            </div>
            <button class="remove-btn" data-action="remove" data-id="${item.id}">×</button>
          </div>`,
        )
        .join('')}</div>` : `<div class="empty-box">Пока тут пусто.<br/>${isIncome ? 'Добавь свой первый источник дохода' : 'Добавь свою первую трату'}</div>`}
    </div>

    <div class="bottom-nav">
      <button class="btn btn-secondary" data-action="back">← Назад</button>
      <button class="btn btn-primary" data-action="next" ${list.length ? '' : 'disabled'}>Далее →</button>
    </div>
  `;
}

function renderFinish() {
  app.className = 'app center-screen';
  app.innerHTML = `
    <div class="emoji">👍</div>
    <h2 class="screen-title">Готово!</h2>
    <p class="screen-subtitle">Теперь давай<br/>посмотрим на аналитику</p>
    <div class="bottom-nav" style="width:100%;">
      <button class="btn btn-secondary" data-action="back">← Назад</button>
      <button class="btn btn-primary" data-action="next">Смотреть →</button>
    </div>
  `;
}

function renderAnalytics() {
  app.className = 'app center-screen';
  const incomeTotal = state.incomes.reduce((s, i) => s + Number(i.amount), 0);
  const expenseTotal = state.expenses.reduce((s, i) => s + Number(i.amount), 0);
  app.innerHTML = `
    <h2 class="screen-title">Аналитика</h2>
    <p class="small-subtitle">Доходы: <b>${incomeTotal.toLocaleString('ru-RU')} ₽</b></p>
    <p class="small-subtitle">Расходы: <b>${expenseTotal.toLocaleString('ru-RU')} ₽</b></p>
    <p class="small-subtitle">Баланс: <b>${(incomeTotal - expenseTotal).toLocaleString('ru-RU')} ₽</b></p>
  `;
}

app.addEventListener('click', (event) => {
  const target = event.target;

  if (target.dataset.setType) {
    const form = state.screen === 2 ? state.incomeForm : state.expenseForm;
    form.type = target.dataset.setType;
    form.day = '';
    form.date = '';
    render();
    return;
  }

  const action = target.dataset.action;
  if (!action) return;

  if (action === 'next') {
    if (state.screen === 1) state.screen = 2;
    else if (state.screen === 2 && state.incomes.length) state.screen = 3;
    else if (state.screen === 3 && state.expenses.length) state.screen = 4;
    else if (state.screen === 4) state.screen = 5;
    render();
  }

  if (action === 'back') {
    if (state.screen === 2) state.screen = 1;
    else if (state.screen === 3) state.screen = 2;
    else if (state.screen === 4) state.screen = 3;
    render();
  }

  if (action === 'add') {
    const isIncome = state.screen === 2;
    const form = isIncome ? state.incomeForm : state.expenseForm;
    if (!isFormValid(form)) return;

    const targetList = isIncome ? state.incomes : state.expenses;
    targetList.push({ ...form, id: crypto.randomUUID() });
    if (isIncome) state.incomeForm = defaultForm();
    else state.expenseForm = defaultForm();
    render();
  }

  if (action === 'remove') {
    const id = target.dataset.id;
    if (state.screen === 2) state.incomes = state.incomes.filter((i) => i.id !== id);
    if (state.screen === 3) state.expenses = state.expenses.filter((i) => i.id !== id);
    render();
  }
});

app.addEventListener('input', (event) => {
  const field = event.target.dataset.field;
  if (!field) return;
  const form = state.screen === 2 ? state.incomeForm : state.expenseForm;

  if (field === 'amount') {
    form.amount = limitDigits(event.target.value, 6);
    event.target.value = form.amount;
  } else if (field === 'day') {
    form.day = limitDigits(event.target.value, 2);
    event.target.value = form.day;
  } else if (field === 'date') {
    form.date = event.target.value.replace(/[^\d.]/g, '').slice(0, 10);
    event.target.value = form.date;
  } else if (field === 'name') {
    form.name = event.target.value.slice(0, 30);
    event.target.value = form.name;
  }
});

render();
