const state = {
  mode: 'login',
  token: localStorage.getItem('finance_token') || '',
  user: JSON.parse(localStorage.getItem('finance_user') || 'null'),
  categories: [],
  transactions: [],
  filters: {
    search: '',
    type: 'ALL',
    categoryId: 'ALL',
    startDate: '',
    endDate: '',
    sort: 'date_desc',
    limit: 100,
  },
  editingCategoryId: null,
  editingTransactionId: null,
};

const els = {
  authView: document.getElementById('auth-view'),
  appView: document.getElementById('app-view'),
  authForm: document.getElementById('auth-form'),
  toggleAuthMode: document.getElementById('toggle-auth-mode'),
  authSubmit: document.getElementById('auth-submit'),
  authMessage: document.getElementById('auth-message'),
  nameField: document.getElementById('name-field'),
  welcomeTitle: document.getElementById('welcome-title'),
  statusText: document.getElementById('status-text'),
  refreshButton: document.getElementById('refresh-button'),
  exportButton: document.getElementById('export-button'),
  logoutButton: document.getElementById('logout-button'),
  clearFiltersButton: document.getElementById('clear-filters-button'),
  filterForm: document.getElementById('filter-form'),
  filterSearch: document.getElementById('filter-search'),
  filterType: document.getElementById('filter-type'),
  filterCategory: document.getElementById('filter-category'),
  filterStartDate: document.getElementById('filter-start-date'),
  filterEndDate: document.getElementById('filter-end-date'),
  filterSort: document.getElementById('filter-sort'),
  filterLimit: document.getElementById('filter-limit'),
  categoryForm: document.getElementById('category-form'),
  categoryId: document.getElementById('category-id'),
  categoryName: document.getElementById('category-name'),
  categoryType: document.getElementById('category-type'),
  categoryColor: document.getElementById('category-color'),
  categorySubmit: document.getElementById('category-submit'),
  categoryFormTitle: document.getElementById('category-form-title'),
  cancelCategoryEdit: document.getElementById('cancel-category-edit'),
  categoryMessage: document.getElementById('category-message'),
  categoryList: document.getElementById('category-list'),
  categoryCount: document.getElementById('category-count'),
  transactionForm: document.getElementById('transaction-form'),
  transactionId: document.getElementById('transaction-id'),
  transactionAmount: document.getElementById('transaction-amount'),
  transactionType: document.getElementById('transaction-type'),
  transactionCategory: document.getElementById('transaction-category'),
  transactionDescription: document.getElementById('transaction-description'),
  transactionDate: document.getElementById('transaction-date'),
  transactionSubmit: document.getElementById('transaction-submit'),
  transactionFormTitle: document.getElementById('transaction-form-title'),
  cancelTransactionEdit: document.getElementById('cancel-transaction-edit'),
  transactionMessage: document.getElementById('transaction-message'),
  transactionList: document.getElementById('transaction-list'),
  transactionCount: document.getElementById('transaction-count'),
  incomeTotal: document.getElementById('income-total'),
  incomeSubtext: document.getElementById('income-subtext'),
  expenseTotal: document.getElementById('expense-total'),
  expenseSubtext: document.getElementById('expense-subtext'),
  balanceTotal: document.getElementById('balance-total'),
  balanceSubtext: document.getElementById('balance-subtext'),
  transactionTotal: document.getElementById('transaction-total'),
  transactionSubtext: document.getElementById('transaction-subtext'),
  trendChart: document.getElementById('trend-chart'),
  categoryChart: document.getElementById('category-chart'),
  categoryChartLegend: document.getElementById('category-chart-legend'),
  insightList: document.getElementById('insight-list'),
};

els.transactionDate.value = new Date().toISOString().slice(0, 10);

const currency = new Intl.NumberFormat('tr-TR', {
  style: 'currency',
  currency: 'TRY',
  maximumFractionDigits: 2,
});

const compactCurrency = new Intl.NumberFormat('tr-TR', {
  style: 'currency',
  currency: 'TRY',
  notation: 'compact',
  maximumFractionDigits: 1,
});

const dateFormatter = new Intl.DateTimeFormat('tr-TR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

const monthFormatter = new Intl.DateTimeFormat('tr-TR', {
  month: 'short',
});

const chartPalette = ['#ea5b2a', '#2454c5', '#217a4d', '#bf3e2c', '#7a4be0', '#cf8a1e'];

function setMessage(element, message, type = '') {
  element.textContent = message || '';
  element.className = `form-message${type ? ` ${type}` : ''}`;
}

async function api(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }

  const response = await fetch(path, {
    ...options,
    headers,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || 'Bir hata olustu.');
  }

  return payload;
}

function persistSession() {
  localStorage.setItem('finance_token', state.token);
  localStorage.setItem('finance_user', JSON.stringify(state.user));
}

function clearSession() {
  state.token = '';
  state.user = null;
  state.categories = [];
  state.transactions = [];
  state.editingCategoryId = null;
  state.editingTransactionId = null;
  localStorage.removeItem('finance_token');
  localStorage.removeItem('finance_user');
}

function resetCategoryForm() {
  state.editingCategoryId = null;
  els.categoryForm.reset();
  els.categoryId.value = '';
  els.categoryColor.value = '#ff7a59';
  els.categoryFormTitle.textContent = 'Kategori ekle';
  els.categorySubmit.textContent = 'Kategori kaydet';
  els.cancelCategoryEdit.classList.add('hidden');
  setMessage(els.categoryMessage, '');
}

function resetTransactionForm() {
  state.editingTransactionId = null;
  els.transactionForm.reset();
  els.transactionId.value = '';
  els.transactionType.value = 'EXPENSE';
  els.transactionDate.value = new Date().toISOString().slice(0, 10);
  els.transactionFormTitle.textContent = 'Yeni islem ekle';
  els.transactionSubmit.textContent = 'Islem kaydet';
  els.cancelTransactionEdit.classList.add('hidden');
  setMessage(els.transactionMessage, '');
  syncTransactionCategoryOptions();
}

function renderAuthMode() {
  const isRegister = state.mode === 'register';
  els.nameField.classList.toggle('hidden', !isRegister);
  els.authSubmit.textContent = isRegister ? 'Kayit Ol' : 'Giris Yap';
  els.toggleAuthMode.textContent = isRegister ? 'Giris Yap' : 'Kayit Ol';
  setMessage(els.authMessage, '');
}

function getFilteredTransactions() {
  const searchTerm = state.filters.search.trim().toLowerCase();
  let items = [...state.transactions];

  if (state.filters.type !== 'ALL') {
    items = items.filter((item) => item.type === state.filters.type);
  }

  if (state.filters.categoryId !== 'ALL') {
    items = items.filter((item) => item.categoryId === state.filters.categoryId);
  }

  if (state.filters.startDate) {
    const start = new Date(state.filters.startDate);
    items = items.filter((item) => new Date(item.date) >= start);
  }

  if (state.filters.endDate) {
    const end = new Date(state.filters.endDate);
    end.setHours(23, 59, 59, 999);
    items = items.filter((item) => new Date(item.date) <= end);
  }

  if (searchTerm) {
    items = items.filter((item) => {
      const haystack = `${item.description || ''} ${item.category?.name || ''}`.toLowerCase();
      return haystack.includes(searchTerm);
    });
  }

  items.sort((a, b) => {
    switch (state.filters.sort) {
      case 'date_asc':
        return new Date(a.date) - new Date(b.date);
      case 'amount_desc':
        return Number(b.amount) - Number(a.amount);
      case 'amount_asc':
        return Number(a.amount) - Number(b.amount);
      case 'date_desc':
      default:
        return new Date(b.date) - new Date(a.date);
    }
  });

  return items.slice(0, Number(state.filters.limit));
}

function buildInsights(filteredTransactions, income, expense, balance) {
  const insights = [];
  const biggestExpense = filteredTransactions
    .filter((item) => item.type === 'EXPENSE')
    .sort((a, b) => Number(b.amount) - Number(a.amount))[0];
  const biggestIncome = filteredTransactions
    .filter((item) => item.type === 'INCOME')
    .sort((a, b) => Number(b.amount) - Number(a.amount))[0];

  insights.push({
    title: 'Net durum',
    body:
      balance >= 0
        ? `Bu gorunumde gelir gideri ${currency.format(balance)} kadar geciyor.`
        : `Bu gorunumde gider gelirden ${currency.format(Math.abs(balance))} fazla.`,
  });

  if (biggestExpense) {
    insights.push({
      title: 'En buyuk gider',
      body: `${biggestExpense.category?.name || 'Kategori'} icinde ${currency.format(Number(biggestExpense.amount))} harcama var.`,
    });
  }

  if (biggestIncome) {
    insights.push({
      title: 'En buyuk gelir',
      body: `${biggestIncome.category?.name || 'Kategori'} icinde ${currency.format(Number(biggestIncome.amount))} giris var.`,
    });
  }

  const savingsRate = income > 0 ? ((income - expense) / income) * 100 : 0;
  insights.push({
    title: 'Tasarruf orani',
    body: income > 0 ? `%${savingsRate.toFixed(1)} seviyesinde.` : 'Gelir olmadigi icin hesaplanamadi.',
  });

  return insights.slice(0, 4);
}

function renderStats(filteredTransactions) {
  const incomeItems = filteredTransactions.filter((item) => item.type === 'INCOME');
  const expenseItems = filteredTransactions.filter((item) => item.type === 'EXPENSE');
  const income = incomeItems.reduce((sum, item) => sum + Number(item.amount), 0);
  const expense = expenseItems.reduce((sum, item) => sum + Number(item.amount), 0);
  const balance = income - expense;

  els.incomeTotal.textContent = currency.format(income);
  els.expenseTotal.textContent = currency.format(expense);
  els.balanceTotal.textContent = currency.format(balance);
  els.transactionTotal.textContent = String(filteredTransactions.length);
  els.incomeSubtext.textContent = `${incomeItems.length} gelir kaydi`;
  els.expenseSubtext.textContent = `${expenseItems.length} gider kaydi`;
  els.balanceSubtext.textContent = balance >= 0 ? 'Pozitif gorunum' : 'Negatif gorunum';
  els.transactionSubtext.textContent = `Toplam ${state.transactions.length} kayit icinden`;
  els.statusText.textContent = `${filteredTransactions.length} islem gosteriliyor, ${state.categories.length} kategori aktif.`;

  renderInsights(buildInsights(filteredTransactions, income, expense, balance));
}

function renderInsights(items) {
  els.insightList.innerHTML = '';
  items.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'insight-item';
    row.innerHTML = `<strong>${item.title}</strong><span class="meta">${item.body}</span>`;
    els.insightList.appendChild(row);
  });
}

function populateCategoryFilterOptions() {
  const current = state.filters.categoryId;
  els.filterCategory.innerHTML = '<option value="ALL">Tum kategoriler</option>';
  state.categories.forEach((category) => {
    const option = document.createElement('option');
    option.value = category.id;
    option.textContent = category.name;
    option.selected = current === category.id;
    els.filterCategory.appendChild(option);
  });
}

function syncTransactionCategoryOptions(selectedId = '') {
  const currentType = els.transactionType.value;
  const categories = state.categories.filter((category) => category.type === currentType);
  els.transactionCategory.innerHTML = '';

  if (!categories.length) {
    const option = document.createElement('option');
    option.value = '';
    option.textContent = 'Once bu tipte kategori ekleyin';
    els.transactionCategory.appendChild(option);
    els.transactionCategory.disabled = true;
    return;
  }

  els.transactionCategory.disabled = false;
  categories.forEach((category) => {
    const option = document.createElement('option');
    option.value = category.id;
    option.textContent = category.name;
    option.selected = selectedId ? selectedId === category.id : false;
    els.transactionCategory.appendChild(option);
  });

  if (!selectedId) {
    els.transactionCategory.value = categories[0].id;
  }
}

function renderCategories() {
  els.categoryCount.textContent = String(state.categories.length);
  els.categoryList.innerHTML = '';
  populateCategoryFilterOptions();
  syncTransactionCategoryOptions(els.transactionCategory.value);

  if (!state.categories.length) {
    els.categoryList.innerHTML = '<div class="empty-state">Henuz kategori yok.</div>';
    return;
  }

  state.categories.forEach((category) => {
    const row = document.createElement('div');
    row.className = 'list-item';
    row.innerHTML = `
      <div class="list-item-main">
        <span class="color-dot" style="background:${category.color || '#6C63FF'}"></span>
        <div>
          <strong>${category.name}</strong>
          <div class="meta">${category.type === 'INCOME' ? 'Gelir' : 'Gider'}</div>
        </div>
      </div>
      <div class="item-actions">
        <button class="ghost-button" type="button" data-action="edit-category" data-id="${category.id}">Duzenle</button>
        <button class="danger-button" type="button" data-action="delete-category" data-id="${category.id}">Sil</button>
      </div>
    `;
    els.categoryList.appendChild(row);
  });
}

function renderTransactions(filteredTransactions) {
  els.transactionCount.textContent = String(filteredTransactions.length);
  els.transactionList.innerHTML = '';

  if (!filteredTransactions.length) {
    els.transactionList.innerHTML = '<div class="empty-state">Bu filtrelerle eslesen islem yok.</div>';
    return;
  }

  filteredTransactions.forEach((transaction) => {
    const row = document.createElement('div');
    row.className = 'transaction-item';
    row.innerHTML = `
      <div class="transaction-body">
        <div class="transaction-item-main">
          <span class="color-dot" style="background:${transaction.category?.color || '#6C63FF'}"></span>
          <div>
            <div class="item-title">
              <strong>${transaction.description || transaction.category?.name || 'Islem'}</strong>
              <span class="tag">${transaction.type === 'INCOME' ? 'Gelir' : 'Gider'}</span>
            </div>
            <div class="meta">
              ${(transaction.category?.name || 'Kategori yok')} • ${dateFormatter.format(new Date(transaction.date))}
            </div>
            <div class="transaction-tags">
              <span class="tag">ID: ${transaction.id.slice(0, 8)}</span>
              <span class="tag">${compactCurrency.format(Number(transaction.amount))}</span>
            </div>
          </div>
        </div>

        <div class="item-actions">
          <div class="amount ${transaction.type === 'INCOME' ? 'income' : 'expense'}">
            ${transaction.type === 'INCOME' ? '+' : '-'}${currency.format(Number(transaction.amount))}
          </div>
          <button class="ghost-button" type="button" data-action="edit-transaction" data-id="${transaction.id}">Duzenle</button>
          <button class="danger-button" type="button" data-action="delete-transaction" data-id="${transaction.id}">Sil</button>
        </div>
      </div>
    `;
    els.transactionList.appendChild(row);
  });
}

function drawTrendChart(filteredTransactions) {
  const canvas = els.trendChart;
  const ctx = canvas.getContext('2d');
  const width = canvas.clientWidth || 480;
  const height = canvas.height;
  canvas.width = width * window.devicePixelRatio;
  canvas.height = height * window.devicePixelRatio;
  ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
  ctx.clearRect(0, 0, width, height);

  const monthBuckets = [];
  const today = new Date();
  for (let i = 5; i >= 0; i -= 1) {
    const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
    monthBuckets.push({
      key: `${date.getFullYear()}-${date.getMonth()}`,
      label: monthFormatter.format(date),
      value: 0,
    });
  }

  filteredTransactions.forEach((item) => {
    const date = new Date(item.date);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    const bucket = monthBuckets.find((entry) => entry.key === key);
    if (bucket) {
      bucket.value += item.type === 'INCOME' ? Number(item.amount) : -Number(item.amount);
    }
  });

  const values = monthBuckets.map((item) => item.value);
  const maxValue = Math.max(...values, 0);
  const minValue = Math.min(...values, 0);
  const range = maxValue - minValue || 1;
  const padding = { top: 24, right: 20, bottom: 30, left: 20 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  ctx.strokeStyle = 'rgba(61, 44, 27, 0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padding.left, padding.top + chartHeight / 2);
  ctx.lineTo(width - padding.right, padding.top + chartHeight / 2);
  ctx.stroke();

  const points = monthBuckets.map((item, index) => {
    const x = padding.left + (chartWidth / (monthBuckets.length - 1 || 1)) * index;
    const y = padding.top + chartHeight - ((item.value - minValue) / range) * chartHeight;
    return { x, y, ...item };
  });

  ctx.beginPath();
  points.forEach((point, index) => {
    if (index === 0) {
      ctx.moveTo(point.x, point.y);
    } else {
      ctx.lineTo(point.x, point.y);
    }
  });
  ctx.strokeStyle = '#2454c5';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(points[0].x, height - padding.bottom);
  points.forEach((point) => ctx.lineTo(point.x, point.y));
  ctx.lineTo(points[points.length - 1].x, height - padding.bottom);
  ctx.closePath();
  ctx.fillStyle = 'rgba(36, 84, 197, 0.12)';
  ctx.fill();

  points.forEach((point) => {
    ctx.beginPath();
    ctx.arc(point.x, point.y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = point.value >= 0 ? '#217a4d' : '#bf3e2c';
    ctx.fill();

    ctx.fillStyle = '#6d6258';
    ctx.font = '12px DM Sans';
    ctx.textAlign = 'center';
    ctx.fillText(point.label, point.x, height - 8);
  });
}

function drawCategoryChart(filteredTransactions) {
  const canvas = els.categoryChart;
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  els.categoryChartLegend.innerHTML = '';

  const expenseTotals = filteredTransactions
    .filter((item) => item.type === 'EXPENSE')
    .reduce((acc, item) => {
      const key = item.category?.name || 'Diger';
      acc[key] = (acc[key] || 0) + Number(item.amount);
      return acc;
    }, {});

  const entries = Object.entries(expenseTotals).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const total = entries.reduce((sum, [, value]) => sum + value, 0);

  if (!entries.length || total === 0) {
    ctx.fillStyle = 'rgba(61, 44, 27, 0.1)';
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, 82, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6d6258';
    ctx.font = '14px DM Sans';
    ctx.textAlign = 'center';
    ctx.fillText('Gider verisi yok', width / 2, height / 2 + 4);
    return;
  }

  let startAngle = -Math.PI / 2;
  entries.forEach(([label, value], index) => {
    const slice = (value / total) * Math.PI * 2;
    const color = chartPalette[index % chartPalette.length];
    ctx.beginPath();
    ctx.moveTo(width / 2, height / 2);
    ctx.arc(width / 2, height / 2, 88, startAngle, startAngle + slice);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    startAngle += slice;

    const legend = document.createElement('div');
    legend.className = 'legend-item';
    legend.innerHTML = `
      <div class="list-item-main">
        <span class="color-dot" style="background:${color}"></span>
        <div>
          <strong>${label}</strong>
          <div class="meta">${((value / total) * 100).toFixed(1)}%</div>
        </div>
      </div>
      <span class="amount expense">${compactCurrency.format(value)}</span>
    `;
    els.categoryChartLegend.appendChild(legend);
  });

  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(width / 2, height / 2, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#1d1a16';
  ctx.font = '700 18px Space Grotesk';
  ctx.textAlign = 'center';
  ctx.fillText('Gider', width / 2, height / 2 - 6);
  ctx.font = '500 14px DM Sans';
  ctx.fillText(compactCurrency.format(total), width / 2, height / 2 + 20);
}

function renderApp() {
  const isLoggedIn = Boolean(state.token && state.user);
  els.authView.classList.toggle('hidden', isLoggedIn);
  els.appView.classList.toggle('hidden', !isLoggedIn);

  if (!isLoggedIn) {
    return;
  }

  const filteredTransactions = getFilteredTransactions();
  els.welcomeTitle.textContent = `${state.user.name}, finans merkezi hazir.`;
  renderStats(filteredTransactions);
  renderCategories();
  renderTransactions(filteredTransactions);
  drawTrendChart(filteredTransactions);
  drawCategoryChart(filteredTransactions);
}

async function loadDashboard() {
  const [profileRes, categoriesRes, transactionsRes] = await Promise.all([
    api('/api/auth/profile'),
    api('/api/categories'),
    api('/api/transactions?limit=500'),
  ]);

  state.user = profileRes.data;
  state.categories = categoriesRes.data;
  state.transactions = transactionsRes.data;
  persistSession();
  renderApp();
}

function fillCategoryForm(category) {
  state.editingCategoryId = category.id;
  els.categoryId.value = category.id;
  els.categoryName.value = category.name;
  els.categoryType.value = category.type;
  els.categoryColor.value = category.color || '#ff7a59';
  els.categoryFormTitle.textContent = 'Kategori duzenle';
  els.categorySubmit.textContent = 'Kategori guncelle';
  els.cancelCategoryEdit.classList.remove('hidden');
  setMessage(els.categoryMessage, 'Kategori duzenleme modunda.', 'success');
}

function fillTransactionForm(transaction) {
  state.editingTransactionId = transaction.id;
  els.transactionId.value = transaction.id;
  els.transactionAmount.value = String(transaction.amount);
  els.transactionType.value = transaction.type;
  syncTransactionCategoryOptions(transaction.categoryId);
  els.transactionCategory.value = transaction.categoryId;
  els.transactionDescription.value = transaction.description || '';
  els.transactionDate.value = new Date(transaction.date).toISOString().slice(0, 10);
  els.transactionFormTitle.textContent = 'Islem duzenle';
  els.transactionSubmit.textContent = 'Islem guncelle';
  els.cancelTransactionEdit.classList.remove('hidden');
  setMessage(els.transactionMessage, 'Islem duzenleme modunda.', 'success');
}

function exportTransactionsAsCsv() {
  const filteredTransactions = getFilteredTransactions();
  const rows = [
    ['date', 'type', 'category', 'description', 'amount'],
    ...filteredTransactions.map((item) => [
      new Date(item.date).toISOString(),
      item.type,
      item.category?.name || '',
      (item.description || '').replaceAll('"', '""'),
      item.amount,
    ]),
  ];

  const csv = rows
    .map((row) => row.map((cell) => `"${String(cell)}"`).join(','))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'finance-flow-export.csv';
  link.click();
  URL.revokeObjectURL(url);
}

els.toggleAuthMode.addEventListener('click', () => {
  state.mode = state.mode === 'login' ? 'register' : 'login';
  renderAuthMode();
});

els.authForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(els.authForm);
  const payload = {
    email: String(formData.get('email') || ''),
    password: String(formData.get('password') || ''),
  };

  if (state.mode === 'register') {
    payload.name = String(formData.get('name') || '');
  }

  try {
    setMessage(els.authMessage, 'Islem yapiliyor...');
    const endpoint = state.mode === 'register' ? '/api/auth/register' : '/api/auth/login';
    const response = await api(endpoint, {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    state.token = response.data.token;
    state.user = response.data.user;
    persistSession();
    setMessage(
      els.authMessage,
      state.mode === 'register' ? 'Kayit tamamlandi.' : 'Giris basarili.',
      'success'
    );
    await loadDashboard();
    els.authForm.reset();
    resetTransactionForm();
    resetCategoryForm();
  } catch (error) {
    setMessage(els.authMessage, error.message, 'error');
  }
});

els.refreshButton.addEventListener('click', async () => {
  try {
    await loadDashboard();
  } catch (error) {
    setMessage(els.transactionMessage, error.message, 'error');
  }
});

els.exportButton.addEventListener('click', () => {
  exportTransactionsAsCsv();
});

els.logoutButton.addEventListener('click', () => {
  clearSession();
  renderApp();
});

els.clearFiltersButton.addEventListener('click', () => {
  state.filters = {
    search: '',
    type: 'ALL',
    categoryId: 'ALL',
    startDate: '',
    endDate: '',
    sort: 'date_desc',
    limit: 100,
  };
  els.filterForm.reset();
  els.filterType.value = 'ALL';
  els.filterCategory.value = 'ALL';
  els.filterSort.value = 'date_desc';
  els.filterLimit.value = '100';
  renderApp();
});

els.filterForm.addEventListener('input', () => {
  state.filters = {
    search: els.filterSearch.value,
    type: els.filterType.value,
    categoryId: els.filterCategory.value,
    startDate: els.filterStartDate.value,
    endDate: els.filterEndDate.value,
    sort: els.filterSort.value,
    limit: Number(els.filterLimit.value),
  };
  renderApp();
});

els.cancelCategoryEdit.addEventListener('click', resetCategoryForm);
els.cancelTransactionEdit.addEventListener('click', resetTransactionForm);

els.categoryForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(els.categoryForm);
  const payload = {
    name: String(formData.get('name') || ''),
    type: String(formData.get('type') || 'EXPENSE'),
    color: String(formData.get('color') || '#ff7a59'),
  };

  const editing = Boolean(state.editingCategoryId);
  const path = editing ? `/api/categories/${state.editingCategoryId}` : '/api/categories';
  const method = editing ? 'PUT' : 'POST';

  try {
    setMessage(els.categoryMessage, editing ? 'Kategori guncelleniyor...' : 'Kategori ekleniyor...');
    await api(path, {
      method,
      body: JSON.stringify(payload),
    });
    await loadDashboard();
    resetCategoryForm();
    setMessage(els.categoryMessage, editing ? 'Kategori guncellendi.' : 'Kategori kaydedildi.', 'success');
  } catch (error) {
    setMessage(els.categoryMessage, error.message, 'error');
  }
});

els.categoryList.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) {
    return;
  }

  const category = state.categories.find((item) => item.id === button.dataset.id);
  if (!category) {
    return;
  }

  if (button.dataset.action === 'edit-category') {
    fillCategoryForm(category);
    return;
  }

  if (button.dataset.action === 'delete-category') {
    try {
      await api(`/api/categories/${category.id}`, {
        method: 'DELETE',
      });
      await loadDashboard();
      if (state.editingCategoryId === category.id) {
        resetCategoryForm();
      }
    } catch (error) {
      setMessage(els.categoryMessage, error.message, 'error');
    }
  }
});

els.transactionType.addEventListener('change', () => {
  syncTransactionCategoryOptions();
});

els.transactionForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(els.transactionForm);
  const payload = {
    amount: Number(formData.get('amount')),
    type: String(formData.get('type') || 'EXPENSE'),
    categoryId: String(formData.get('categoryId') || ''),
    description: String(formData.get('description') || ''),
    date: String(formData.get('date') || ''),
  };

  const editing = Boolean(state.editingTransactionId);
  const path = editing ? `/api/transactions/${state.editingTransactionId}` : '/api/transactions';
  const method = editing ? 'PUT' : 'POST';

  try {
    setMessage(els.transactionMessage, editing ? 'Islem guncelleniyor...' : 'Islem kaydediliyor...');
    await api(path, {
      method,
      body: JSON.stringify(payload),
    });
    await loadDashboard();
    resetTransactionForm();
    setMessage(els.transactionMessage, editing ? 'Islem guncellendi.' : 'Islem kaydedildi.', 'success');
  } catch (error) {
    setMessage(els.transactionMessage, error.message, 'error');
  }
});

els.transactionList.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) {
    return;
  }

  const transaction = state.transactions.find((item) => item.id === button.dataset.id);
  if (!transaction) {
    return;
  }

  if (button.dataset.action === 'edit-transaction') {
    fillTransactionForm(transaction);
    return;
  }

  if (button.dataset.action === 'delete-transaction') {
    try {
      await api(`/api/transactions/${transaction.id}`, {
        method: 'DELETE',
      });
      await loadDashboard();
      if (state.editingTransactionId === transaction.id) {
        resetTransactionForm();
      }
    } catch (error) {
      setMessage(els.transactionMessage, error.message, 'error');
    }
  }
});

window.addEventListener('resize', () => {
  if (state.token) {
    renderApp();
  }
});

renderAuthMode();
renderApp();
resetCategoryForm();
resetTransactionForm();

if (state.token) {
  loadDashboard().catch((error) => {
    clearSession();
    renderApp();
    setMessage(els.authMessage, error.message, 'error');
  });
}
