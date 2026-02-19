/**
 * SmartBudget AI v6 - Final Polish
 */

// Global State
const STATE = {
    budgetLastMonth: 1850.00,
    expenses: [],
    categories: {
        'מזון': '#10B981',        // Green
        'אופנה': '#EC4899',       // Pink
        'חשמל': '#F59E0B',        // Yellow
        'חשבונות': '#3B82F6',     // Light Blue
        'חוגים': '#EF4444',       // Red
        'בילויים': '#F97316',     // Orange
        'רהיטים': '#8D6E63',      // Brown
        'אחר': '#8B5CF6'          // Purple
    },
    editingId: null,
    HIGH_EXPENSE_THRESHOLD: 200
};

// UI DOM Cache
const ui = {
    loadingScreen: document.getElementById('app-loading-screen'),
    greetingMsg: document.getElementById('greeting-msg'),
    dateDisplay: document.getElementById('current-date'),
    lastMonthSpent: document.getElementById('last-month-spent'),
    totalSpent: document.getElementById('total-spent'),
    motivationBox: document.getElementById('motivation-box'),
    transactionList: document.getElementById('transaction-list'),
    expenseInput: document.getElementById('expense-input'),

    // Buttons
    analyzeBtn: document.getElementById('analyze-btn'),
    btnText: document.getElementById('btn-text'),
    btnSpinner: document.getElementById('btn-spinner'),

    importBtn: document.getElementById('import-btn'),
    importSpinner: document.getElementById('import-spinner'),

    aiInsightBox: document.getElementById('ai-insight-box'),
    insightText: document.getElementById('ai-insight-text'),
    exportBtn: document.getElementById('export-btn'),
    summaryBtn: document.getElementById('summary-btn'),

    // Edit Modal
    editModal: document.getElementById('edit-modal'),
    editSelect: document.getElementById('edit-category-select'),
    saveEditBtn: document.getElementById('save-edit-btn'),
    closeEditBtn: document.getElementById('close-edit-modal-btn'),

    // Summary Modal
    summaryModal: document.getElementById('summary-modal'),
    closeSummaryBtn: document.getElementById('close-summary-modal-btn'),
    summaryTableBody: document.getElementById('summary-table-body'),
    summaryInsightText: document.getElementById('summary-insight-text')
};

// Chart Instances
let categoryChart = null;
let trendChart = null;

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    // 1. Loading Animation
    setTimeout(() => {
        ui.loadingScreen.classList.add('fade-out');
        setTimeout(() => ui.loadingScreen.remove(), 500);
    }, 2000);

    // 2. Set Greeting & Date
    setGreeting();

    // 3. Load Data & Initialize
    loadData();
    ui.lastMonthSpent.textContent = `₪${STATE.budgetLastMonth.toLocaleString()}`;

    // 4. Init Charts
    initCharts();
    updateDashboard();

    // 5. Event Listeners
    ui.analyzeBtn.addEventListener('click', handleAnalyzeExpense);
    ui.importBtn.addEventListener('click', handleCardImport);
    ui.exportBtn.addEventListener('click', exportToCSV);
    ui.summaryBtn.addEventListener('click', showMonthlySummary);

    // Modals
    ui.saveEditBtn.addEventListener('click', saveCategoryEdit);
    ui.closeEditBtn.addEventListener('click', () => ui.editModal.classList.add('hidden'));
    ui.closeSummaryBtn.addEventListener('click', () => ui.summaryModal.classList.add('hidden'));

    window.addEventListener('click', (e) => {
        if (e.target === ui.editModal) ui.editModal.classList.add('hidden');
        if (e.target === ui.summaryModal) ui.summaryModal.classList.add('hidden');
    });

    // Enter Key
    ui.expenseInput.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'Enter') handleAnalyzeExpense();
    });
});

/**
 * LOGIC: Greeting (Hebrew)
 */
function setGreeting() {
    const hour = new Date().getHours();
    const userName = "יונתן";
    let text = `שלום, ${userName}!`;

    if (hour >= 5 && hour < 12) text = `בוקר טוב, ${userName}!`;
    else if (hour >= 12 && hour < 17) text = `צהריים טובים, ${userName}!`;
    else if (hour >= 17 && hour < 21) text = `ערב טוב, ${userName}!`;
    else text = `לילה טוב, ${userName}!`;

    ui.greetingMsg.textContent = text;

    const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    ui.dateDisplay.textContent = new Date().toLocaleDateString('he-IL', dateOptions);
}

/**
 * LOGIC: Manual Expense
 */
async function handleAnalyzeExpense() {
    const text = ui.expenseInput.value.trim();
    if (!text) return;

    setLoading(true, 'manual');
    ui.aiInsightBox.classList.add('hidden');

    try {
        const response = await mockGPTAnalysis(text);

        const newExpense = {
            id: Date.now(),
            ...response,
            isImported: false,
            date: new Date().toISOString()
        };

        STATE.expenses.unshift(newExpense);
        saveData();

        ui.expenseInput.value = '';
        ui.insightText.textContent = response.short_insight;
        ui.aiInsightBox.classList.remove('hidden');

        updateDashboard();

    } catch (err) {
        alert("שגיאה בניתוח: " + err.message);
    } finally {
        setLoading(false, 'manual');
    }
}

/**
 * FEATURE: Card Import (Mock)
 */
async function handleCardImport() {
    setLoading(true, 'import');

    try {
        await new Promise(r => setTimeout(r, 2000));

        // Mock Data for Import
        const mockImports = [
            { desc: "סופר פארם", cat: "מזון", amount: 65 },
            { desc: "נטפליקס", cat: "בילויים", amount: 45 },
            { desc: "תדלוק פז", cat: "אחר", amount: 200 },
            { desc: "קפה גרג", cat: "מזון", amount: 25 },
            { desc: "פרטנר אינטרנט", cat: "חשבונות", amount: 100 }
        ];

        const count = Math.floor(Math.random() * 3) + 2;
        const selected = mockImports.sort(() => 0.5 - Math.random()).slice(0, count);

        selected.forEach(item => {
            const exp = {
                id: Date.now() + Math.random(),
                category: item.cat,
                description: item.desc,
                amount: item.amount,
                short_insight: "יובא אוטומטית מהכרטיס.",
                isImported: true,
                date: new Date().toISOString()
            };
            STATE.expenses.unshift(exp);
        });

        saveData();
        updateDashboard();

        ui.aiInsightBox.classList.remove('hidden');
        ui.insightText.textContent = `יובאו בהצלחה ${selected.length} עסקאות חדשות מהכרטיס!`;

    } catch (err) {
        alert("שגיאה ביבוא: " + err.message);
    } finally {
        setLoading(false, 'import');
    }
}

/**
 * MOCK AI API (EXTENDED KEYWORDS)
 */
function mockGPTAnalysis(text) {
    return new Promise((resolve) => {
        setTimeout(() => {
            const lower = text.toLowerCase();
            const amountMatch = text.match(/(\d+)/);
            const amount = amountMatch ? parseInt(amountMatch[0]) : Math.floor(Math.random() * 100) + 20;

            let category = 'אחר';

            // Food
            if (/(קפה|פיצה|בורגר|אוכל|מסעדה|סופר|מזון|לחם|חלב|שווארמה|סושי|שתייה)/.test(text)) category = 'מזון';

            // Fashion
            else if (/(חולצה|מכנסיים|שמלה|בגדים|נעליים|תכשיט|שעון|אופנה|מעיל|תיק)/.test(text)) category = 'אופנה';

            // Bills (Utilities + Internet)
            else if (/(חשבון|ארנונה|מים|גז|שכירות|וועד בית|אינטרנט|כבלים|הוט|בזק|פרטנר|סלקום)/.test(text)) category = 'חשבונות';
            else if (/(חשמל)/.test(text) && /(חשבון|תשלום)/.test(text)) category = 'חשבונות';

            // Electronics (Products)
            else if (/(טלפון|מטען|מחשב|מסך|אייפון|גלקסי|טלוויזיה|אוזניות|מקלדת|מכשיר)/.test(text)) category = 'חשמל';
            else if (/(חשמל)/.test(text)) category = 'חשמל';

            // Classes
            else if (/(חדר כושר|יוגה|גיטרה|פסנתר|חוג|שיעור|לימודים)/.test(text)) category = 'חוגים';

            // Entertainment (Shows, Mall, Netflix)
            else if (/(סרט|קולנוע|הופעה|כרטיס|קונצרט|הצגה|בילוי|מועדון|בר|נטפליקס|קניון|באולינג|פנאי)/.test(text)) category = 'בילויים';

            // Furniture (Decor)
            else if (/(כיסא|שולחן|ספה|מיטה|ארון|שידה|ריהוט|רהיטים|עיצוב|שטיח|וילון|מנורה)/.test(text)) category = 'רהיטים';

            // Insurance
            else if (/(ביטוח)/.test(text)) category = 'חשבונות';

            let insight = "ההוצאה נוספה למעקב.";
            if (amount > 200) {
                insight = `שים לב! זוהי הוצאה משמעותית בקטגוריית ${category}.`;
            } else {
                insight = `הוצאה נוספת ל${category}. הכל נרשם בהצלחה.`;
            }

            resolve({
                category,
                amount,
                short_insight: insight,
                description: text,
            });
        }, 1200);
    });
}

function updateDashboard() {
    const totalSpent = STATE.expenses.reduce((sum, e) => sum + e.amount, 0);
    ui.totalSpent.textContent = `₪${totalSpent.toLocaleString()}`;

    updateMotivationMessage(totalSpent);
    renderTransactions();
    updateCharts();
}

function updateMotivationMessage(totalSpent) {
    const budget = STATE.budgetLastMonth;
    ui.motivationBox.className = 'motivation-msg';

    if (totalSpent === 0) {
        ui.motivationBox.textContent = "החודש רק התחיל! נסה לחסוך בהוצאות מיותרות.";
    } else if (totalSpent < budget * 0.5) {
        ui.motivationBox.textContent = "כל הכבוד! שמרת על התקציב עד כה.";
        ui.motivationBox.classList.add('success');
    } else if (totalSpent < budget) {
        ui.motivationBox.textContent = "אתה משתפר, אך מתקרב לתקציב. נסה לשלוט בהוצאות הגדולות.";
    } else {
        const sorted = [...STATE.expenses].sort((a, b) => b.amount - a.amount);
        const largest = sorted[0];
        ui.motivationBox.textContent = `חרגת מהתקציב! ההוצאה הגדולה ביותר: ${largest.category} (₪${largest.amount}).`;
        ui.motivationBox.classList.add('warning');
    }
}

function renderTransactions() {
    ui.transactionList.innerHTML = '';
    if (STATE.expenses.length === 0) {
        ui.transactionList.innerHTML = '<li class="empty-state">אין תנועות עדיין. תומך גם בייבוא מכרטיס אשראי!</li>';
        return;
    }

    STATE.expenses.slice(0, 10).forEach(exp => {
        const li = document.createElement('li');
        li.className = 'transaction-item';

        const amountClass = exp.amount > STATE.HIGH_EXPENSE_THRESHOLD ? 't-amount high-expense' : 't-amount';
        const color = STATE.categories[exp.category] || STATE.categories['אחר'];

        // Format: Category (Product)
        const productText = exp.description.length > 25 ? exp.description.substring(0, 25) + '...' : exp.description;
        const iconHtml = exp.isImported ? '<i class="ph-fill ph-lightning" style="color:#F59E0B; margin-left:5px;" title="יובא מהכרטיס"></i>' : '';

        // Category (Product) with Icon support
        li.innerHTML = `
            <div class="t-main">
                <span class="category-dot" style="background-color: ${color}"></span>
                <div class="t-details">
                    <h4>
                        ${exp.category} (${productText}) ${iconHtml}
                    </h4>
                    <span>${new Date(exp.date).toLocaleDateString('he-IL')}</span>
                </div>
            </div>
            <div class="t-right">
                <span class="${amountClass}" onclick="openEditCategory(${exp.id}, '${exp.category}')">₪${exp.amount}</span>
            </div>
        `;
        ui.transactionList.appendChild(li);
    });
}

function showMonthlySummary() {
    const totals = {};
    let grandTotal = 0;

    STATE.expenses.forEach(e => {
        if (!totals[e.category]) totals[e.category] = 0;
        totals[e.category] += e.amount;
        grandTotal += e.amount;
    });

    const sortedCats = Object.entries(totals).sort((a, b) => b[1] - a[1]);

    ui.summaryTableBody.innerHTML = '';
    sortedCats.forEach(([cat, amount]) => {
        const percent = grandTotal > 0 ? Math.round((amount / grandTotal) * 100) : 0;
        const color = STATE.categories[cat] || '#ccc';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="display:flex; align-items:center; gap:10px;">
                <span style="width:10px; height:10px; border-radius:50%; background:${color}"></span>
                ${cat}
            </td>
            <td>₪${amount}</td>
            <td>${percent}%</td>
        `;
        tr.style.backgroundColor = color + '10';
        ui.summaryTableBody.appendChild(tr);
    });

    if (sortedCats.length > 0) {
        const top3 = sortedCats.slice(0, 3).map(i => i[0]).join(', ');
        ui.summaryInsightText.textContent = `הקטגוריות המובילות: ${top3}. נסה לחפש חלופות זולות יותר בתחומים אלו.`;
    } else {
        ui.summaryInsightText.textContent = "אין מספיק נתונים לניתוח.";
    }

    ui.summaryModal.classList.remove('hidden');
}

function initCharts() {
    const ctxPie = document.getElementById('categoryChart').getContext('2d');
    categoryChart = new Chart(ctxPie, {
        type: 'pie',
        data: {
            labels: [],
            datasets: [{ data: [], backgroundColor: [] }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'right', rtl: true, textDirection: 'rtl' }
            }
        }
    });

    const ctxLine = document.getElementById('trendChart').getContext('2d');
    trendChart = new Chart(ctxLine, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'הוצאות יומיות',
                data: [],
                borderColor: '#4F46E5',
                tension: 0.4,
                fill: true,
                backgroundColor: 'rgba(79, 70, 229, 0.1)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true },
                x: { ticks: { autoSkip: true, maxTicksLimit: 7 } }
            }
        }
    });
}

function updateCharts() {
    if (!categoryChart || !trendChart) return;

    const labels = Object.keys(STATE.categories);
    const data = labels.map(cat => {
        return STATE.expenses
            .filter(e => e.category === cat)
            .reduce((sum, e) => sum + e.amount, 0);
    });

    categoryChart.data.labels = labels;
    categoryChart.data.datasets[0].data = data;
    categoryChart.data.datasets[0].backgroundColor = labels.map(cat => STATE.categories[cat]);
    categoryChart.update();

    const days = {};
    const today = new Date();
    const sortedDates = [];
    const displayDates = [];

    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(today.getDate() - i);
        const isoDate = d.toISOString().split('T')[0];
        const dispInfo = d.toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' });
        days[isoDate] = 0;
        sortedDates.push(isoDate);
        displayDates.push(dispInfo);
    }

    STATE.expenses.forEach(e => {
        const iso = e.date.split('T')[0];
        if (days[iso] !== undefined) days[iso] += e.amount;
    });

    trendChart.data.labels = displayDates;
    trendChart.data.datasets[0].data = sortedDates.map(d => days[d]);
    trendChart.update();
}

function exportToCSV() {
    if (STATE.expenses.length === 0) return alert("אין נתונים לייצוא!");
    let csvContent = "\uFEFF"; // BOM for Excel Hebrew support
    csvContent += "Date,Description,Category,Amount\n";
    STATE.expenses.forEach(e => {
        const row = `${new Date(e.date).toLocaleDateString()},"${e.description}",${e.category},${e.amount}`;
        csvContent += row + "\n";
    });
    const encodedUri = encodeURI("data:text/csv;charset=utf-8," + csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "smartbudget_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function saveData() { localStorage.setItem('smartbudget_expenses_v6', JSON.stringify(STATE.expenses)); }
function loadData() {
    const data = localStorage.getItem('smartbudget_expenses_v6');
    if (data) STATE.expenses = JSON.parse(data);
}

function setLoading(isLoad, type) {
    if (type === 'manual') {
        ui.analyzeBtn.disabled = isLoad;
        ui.btnText.textContent = isLoad ? "מעבד..." : "הכנס הוצאה";
        isLoad ? ui.btnSpinner.classList.remove('hidden') : ui.btnSpinner.classList.add('hidden');
    } else {
        ui.importBtn.disabled = isLoad;
        isLoad ? ui.importSpinner.classList.remove('hidden') : ui.importSpinner.classList.add('hidden');
    }
}

window.openEditCategory = function (id, cat) {
    STATE.editingId = id;
    ui.editSelect.value = cat;
    ui.editModal.classList.remove('hidden');
};

function saveCategoryEdit() {
    if (!STATE.editingId) return;
    const exp = STATE.expenses.find(e => e.id === STATE.editingId);
    if (exp) {
        exp.category = ui.editSelect.value;
        saveData();
        updateDashboard();
    }
    ui.editModal.classList.add('hidden');
    STATE.editingId = null;
}
