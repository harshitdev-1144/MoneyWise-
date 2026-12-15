(() => {
  "use strict";

  const STORAGE_KEY = "moneywise_data_v1";

  const CATEGORIES = [
    "Pocket Money",
    "Food and Snacks",
    "Travel",
    "Books",
    "Entertainment",
    "Other",
  ];

  const CATEGORY_COLORS = {
    "Pocket Money": "#10b981",
    "Food and Snacks": "#f97316",
    "Travel": "#3b82f6",
    "Books": "#8b5cf6",
    "Entertainment": "#ec4899",
    "Other": "#64748b",
  };

  const CATEGORY_CODES = {
    "Pocket Money": "PM",
    "Food and Snacks": "FS",
    "Travel": "TR",
    "Books": "BK",
    "Entertainment": "EN",
    "Other": "OT",
  };

  const DEFAULT_ALERT_SETTINGS = {
    categoryThresholdPct: 40,
    dailyPaceThreshold: 500,
    dismissedIds: [],
    panelDismissed: false,
  };

  // Application state
  let state = {
    transactions: [],
    goal: null,
    monthlyBudget: null,
    categoryBudgets: {},
    currentCycleNumber: 1,
    goalBaselineBalance: 0,
    alertSettings: { ...DEFAULT_ALERT_SETTINGS, dismissedIds: [] },
  };

  let spendingChartInstance = null;
  let toastTimer = null;
  const expandedAlerts = new Set();

  // DOM Elements
  const els = {
    monthCycleBadge: document.getElementById("monthCycleBadge"),
    monthlyResetBtn: document.getElementById("monthlyResetBtn"),
    statusToast: document.getElementById("statusToast"),
    statusToastText: document.getElementById("statusToastText"),
    dismissToastBtn: document.getElementById("dismissToastBtn"),

    totalReceivedValue: document.getElementById("totalReceivedValue"),
    receivedCountMeta: document.getElementById("receivedCountMeta"),
    totalSpentValue: document.getElementById("totalSpentValue"),
    spentCountMeta: document.getElementById("spentCountMeta"),
    balanceCard: document.getElementById("balanceCard"),
    currentBalanceValue: document.getElementById("currentBalanceValue"),
    balanceMeta: document.getElementById("balanceMeta"),

    alertsSection: document.getElementById("alertsSection"),
    alertsMinimizedBar: document.getElementById("alertsMinimizedBar"),
    alertsMinimizedText: document.getElementById("alertsMinimizedText"),
    restoreAlertsSectionBtn: document.getElementById("restoreAlertsSectionBtn"),
    dismissAlertsSectionBtn: document.getElementById("dismissAlertsSectionBtn"),
    alertsContainer: document.getElementById("alertsContainer"),
    alertsCountBadge: document.getElementById("alertsCountBadge"),
    restoreAlertsBtn: document.getElementById("restoreAlertsBtn"),
    toggleAlertSettingsBtn: document.getElementById("toggleAlertSettingsBtn"),
    alertSettingsPanel: document.getElementById("alertSettingsPanel"),
    categoryThresholdInput: document.getElementById("categoryThresholdInput"),
    categoryThresholdValue: document.getElementById("categoryThresholdValue"),
    dailyPaceThresholdInput: document.getElementById("dailyPaceThresholdInput"),
    dailyPaceThresholdValue: document.getElementById("dailyPaceThresholdValue"),
    resetAlertSettingsBtn: document.getElementById("resetAlertSettingsBtn"),

    addTransactionSection: document.getElementById("addTransactionSection"),
    goalSection: document.getElementById("goalSection"),
    historySection: document.getElementById("historySection"),

    transactionForm: document.getElementById("transactionForm"),
    txDate: document.getElementById("txDate"),
    txAmount: document.getElementById("txAmount"),
    txCategory: document.getElementById("txCategory"),
    txNote: document.getElementById("txNote"),
    fillTodayBtn: document.getElementById("fillTodayBtn"),
    txTypeError: document.getElementById("txTypeError"),
    txDateError: document.getElementById("txDateError"),
    txAmountError: document.getElementById("txAmountError"),
    txCategoryError: document.getElementById("txCategoryError"),

    toggleGoalFormBtn: document.getElementById("toggleGoalFormBtn"),
    goalTitleText: document.getElementById("goalTitleText"),
    goalDateText: document.getElementById("goalDateText"),
    goalPercentBadge: document.getElementById("goalPercentBadge"),
    goalProgressBar: document.getElementById("goalProgressBar"),
    goalProgressFill: document.getElementById("goalProgressFill"),
    goalSavedAmount: document.getElementById("goalSavedAmount"),
    goalTargetAmount: document.getElementById("goalTargetAmount"),
    goalRemainingText: document.getElementById("goalRemainingText"),

    goalForm: document.getElementById("goalForm"),
    goalName: document.getElementById("goalName"),
    goalAmount: document.getElementById("goalAmount"),
    goalDate: document.getElementById("goalDate"),
    goalAmountError: document.getElementById("goalAmountError"),
    goalDateError: document.getElementById("goalDateError"),
    clearGoalBtn: document.getElementById("clearGoalBtn"),

    budgetStatusBadge: document.getElementById("budgetStatusBadge"),
    budgetProgressBar: document.getElementById("budgetProgressBar"),
    budgetProgressFill: document.getElementById("budgetProgressFill"),
    budgetSpentAmount: document.getElementById("budgetSpentAmount"),
    budgetLimitAmount: document.getElementById("budgetLimitAmount"),
    budgetRemainingText: document.getElementById("budgetRemainingText"),
    budgetForm: document.getElementById("budgetForm"),
    budgetAmount: document.getElementById("budgetAmount"),
    budgetAmountError: document.getElementById("budgetAmountError"),
    clearBudgetBtn: document.getElementById("clearBudgetBtn"),
    budgetSafeDailyText: document.getElementById("budgetSafeDailyText"),
    categoryBudgetsCount: document.getElementById("categoryBudgetsCount"),
    categoryBudgetForm: document.getElementById("categoryBudgetForm"),
    catBudgetCategory: document.getElementById("catBudgetCategory"),
    catBudgetAmount: document.getElementById("catBudgetAmount"),
    catBudgetError: document.getElementById("catBudgetError"),
    categoryBudgetsList: document.getElementById("categoryBudgetsList"),
    fullResetBtn: document.getElementById("fullResetBtn"),

    chartTotalBadge: document.getElementById("chartTotalBadge"),
    chartCanvasBox: document.getElementById("chartCanvasBox"),
    spendingChartCanvas: document.getElementById("spendingChart"),
    chartEmptyState: document.getElementById("chartEmptyState"),
    chartLegendList: document.getElementById("chartLegendList"),

    historyCountText: document.getElementById("historyCountText"),
    searchInput: document.getElementById("searchInput"),
    filterCategory: document.getElementById("filterCategory"),
    filterFromDate: document.getElementById("filterFromDate"),
    filterToDate: document.getElementById("filterToDate"),
    clearFiltersBtn: document.getElementById("clearFiltersBtn"),
    filterError: document.getElementById("filterError"),
    transactionList: document.getElementById("transactionList"),
    historyEmptyState: document.getElementById("historyEmptyState"),
    historyEmptyMessage: document.getElementById("historyEmptyMessage"),

    editModalBackdrop: document.getElementById("editModalBackdrop"),
    closeEditModalBtn: document.getElementById("closeEditModalBtn"),
    cancelEditModalBtn: document.getElementById("cancelEditModalBtn"),
    editTransactionForm: document.getElementById("editTransactionForm"),
    editTxId: document.getElementById("editTxId"),
    editTxDate: document.getElementById("editTxDate"),
    editTxAmount: document.getElementById("editTxAmount"),
    editTxCategory: document.getElementById("editTxCategory"),
    editTxNote: document.getElementById("editTxNote"),
    editTxTypeError: document.getElementById("editTxTypeError"),
    editTxDateError: document.getElementById("editTxDateError"),
    editTxAmountError: document.getElementById("editTxAmountError"),
    editTxCategoryError: document.getElementById("editTxCategoryError"),
  };

  // --- Formatting & Date Helpers ---

  function formatINR(amount) {
    const num = Number(amount) || 0;
    const isWhole = Math.abs(num - Math.round(num)) < 0.005;
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: isWhole ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(num);
  }

  function getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function addDaysISO(baseISO, offsetDays) {
    const [y, m, d] = baseISO.split("-").map(Number);
    const utc = new Date(Date.UTC(y, m - 1, d + offsetDays));
    const yy = utc.getUTCFullYear();
    const mm = String(utc.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(utc.getUTCDate()).padStart(2, "0");
    return `${yy}-${mm}-${dd}`;
  }

  function diffDaysISO(fromISO, toISO) {
    const [y1, m1, d1] = fromISO.split("-").map(Number);
    const [y2, m2, d2] = toISO.split("-").map(Number);
    const t1 = Date.UTC(y1, m1 - 1, d1);
    const t2 = Date.UTC(y2, m2 - 1, d2);
    return Math.round((t2 - t1) / 86400000);
  }

  function isValidCalendarDate(dateStr) {
    if (typeof dateStr !== "string") return false;
    const trimmed = dateStr.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return false;

    const [year, month, day] = trimmed.split("-").map(Number);
    if (year < 1900 || year > 2100) return false;
    if (month < 1 || month > 12) return false;
    if (day < 1 || day > 31) return false;

    const check = new Date(Date.UTC(year, month - 1, day));
    return (
      check.getUTCFullYear() === year &&
      check.getUTCMonth() === month - 1 &&
      check.getUTCDate() === day
    );
  }

  function validateAmountInput(raw) {
    const trimmed = String(raw ?? "").trim();
    if (!trimmed) {
      return { valid: false, error: "Amount is required." };
    }
    if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(trimmed)) {
      return { valid: false, error: "Enter a valid positive number (e.g. 250 or 99.50)." };
    }
    const value = Number(trimmed);
    if (!Number.isFinite(value) || value <= 0) {
      return { valid: false, error: "Amount must be greater than ₹0." };
    }
    const decimalPart = trimmed.includes(".") ? trimmed.split(".")[1] : "";
    if (decimalPart.length > 2) {
      return { valid: false, error: "Use at most 2 decimal places." };
    }
    return { valid: true, value: Math.round(value * 100) / 100 };
  }

  function validateDateInput(raw) {
    const trimmed = String(raw ?? "").trim();
    if (!trimmed) {
      return { valid: false, error: "Date is required." };
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return { valid: false, error: "Use YYYY-MM-DD format (e.g. 2026-12-11)." };
    }
    if (!isValidCalendarDate(trimmed)) {
      return { valid: false, error: "Enter a real calendar date (year 1900–2100)." };
    }
    return { valid: true, value: trimmed };
  }

  function generateId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return `tx_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  }

  // --- Persistence (localStorage) ---

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      showToast("Unable to save changes to browser storage.", "warning");
    }
  }

  function sanitizeTransaction(raw) {
    if (!raw || typeof raw !== "object") return null;
    const type = raw.type === "in" || raw.type === "out" ? raw.type : null;
    const dateCheck = validateDateInput(raw.date);
    const amountCheck = validateAmountInput(raw.amount);
    const category = CATEGORIES.includes(raw.category) ? raw.category : null;
    if (!type || !dateCheck.valid || !amountCheck.valid || !category) {
      return null;
    }
    return {
      id: typeof raw.id === "string" && raw.id ? raw.id : generateId(),
      date: dateCheck.value,
      type,
      category,
      amount: amountCheck.value,
      note: typeof raw.note === "string" ? raw.note.trim().slice(0, 120) : "",
      createdAt: Number.isFinite(raw.createdAt) ? raw.createdAt : Date.now(),
      cycleNumber:
        Number.isInteger(raw.cycleNumber) && raw.cycleNumber >= 1 ? raw.cycleNumber : 1,
    };
  }

  function sanitizeGoal(raw) {
    if (!raw || typeof raw !== "object") return null;
    const amountCheck = validateAmountInput(raw.targetAmount);
    const dateCheck = validateDateInput(raw.targetDate);
    if (!amountCheck.valid || !dateCheck.valid) return null;
    return {
      name: typeof raw.name === "string" ? raw.name.trim().slice(0, 80) : "",
      targetAmount: amountCheck.value,
      targetDate: dateCheck.value,
    };
  }

  function sanitizeCategoryBudgets(raw) {
    const clean = {};
    if (!raw || typeof raw !== "object") return clean;
    for (const cat of CATEGORIES) {
      if (cat === "Pocket Money") continue;
      if (raw[cat] !== undefined) {
        const check = validateAmountInput(raw[cat]);
        if (check.valid) clean[cat] = check.value;
      }
    }
    return clean;
  }

  function sanitizeAlertSettings(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_ALERT_SETTINGS, dismissedIds: [] };
    }
    const catPct = Number(raw.categoryThresholdPct);
    const dailyPace = Number(raw.dailyPaceThreshold);
    const dismissedIds = Array.isArray(raw.dismissedIds)
      ? raw.dismissedIds.filter((id) => typeof id === "string" && id.length > 0).slice(0, 10)
      : [];
    return {
      categoryThresholdPct:
        Number.isFinite(catPct) && catPct >= 20 && catPct <= 75
          ? catPct
          : DEFAULT_ALERT_SETTINGS.categoryThresholdPct,
      dailyPaceThreshold:
        Number.isFinite(dailyPace) && dailyPace >= 100 && dailyPace <= 1500
          ? dailyPace
          : DEFAULT_ALERT_SETTINGS.dailyPaceThreshold,
      dismissedIds,
      panelDismissed: Boolean(raw.panelDismissed),
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return;
      const transactions = Array.isArray(parsed.transactions)
        ? parsed.transactions.map(sanitizeTransaction).filter(Boolean)
        : [];
      const goal = sanitizeGoal(parsed.goal);
      const budgetCheck = validateAmountInput(parsed.monthlyBudget);
      const monthlyBudget = budgetCheck.valid ? budgetCheck.value : null;
      const categoryBudgets = sanitizeCategoryBudgets(parsed.categoryBudgets);
      const alertSettings = sanitizeAlertSettings(parsed.alertSettings);
      const currentCycleNumber =
        Number.isInteger(parsed.currentCycleNumber) && parsed.currentCycleNumber >= 1
          ? parsed.currentCycleNumber
          : 1;
      const goalBaselineBalance = Number.isFinite(Number(parsed.goalBaselineBalance))
        ? Math.round(Number(parsed.goalBaselineBalance) * 100) / 100
        : 0;
      state = {
        transactions,
        goal,
        monthlyBudget,
        categoryBudgets,
        currentCycleNumber,
        goalBaselineBalance,
        alertSettings,
      };
    } catch (err) {
      state = {
        transactions: [],
        goal: null,
        monthlyBudget: null,
        categoryBudgets: {},
        currentCycleNumber: 1,
        goalBaselineBalance: 0,
        alertSettings: { ...DEFAULT_ALERT_SETTINGS, dismissedIds: [] },
      };
    }
  }

  // --- Toast Notification ---

  function showToast(message, tone = "info") {
    if (!els.statusToast) return;
    if (els.statusToastText) {
      els.statusToastText.textContent = message;
    } else {
      els.statusToast.textContent = message;
    }
    els.statusToast.dataset.tone = tone;
    els.statusToast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.statusToast.hidden = true;
    }, 3500);
  }

  function hideToast() {
    if (toastTimer) clearTimeout(toastTimer);
    if (els.statusToast) {
      els.statusToast.hidden = true;
    }
  }

  // --- Calculations ---

  function computeMetrics() {
    let totalReceived = 0;
    let totalSpent = 0;
    let receivedCount = 0;
    let spentCount = 0;
    let allTimeReceived = 0;
    let allTimeSpent = 0;

    const categoryTotals = {};
    for (const cat of CATEGORIES) {
      categoryTotals[cat] = 0;
    }

    for (const tx of state.transactions) {
      const txCycle = tx.cycleNumber || 1;
      const isCurrentCycle = txCycle === state.currentCycleNumber;

      if (tx.type === "in") {
        allTimeReceived += tx.amount;
        if (isCurrentCycle) {
          totalReceived += tx.amount;
          receivedCount += 1;
        }
      } else {
        allTimeSpent += tx.amount;
        if (isCurrentCycle) {
          totalSpent += tx.amount;
          spentCount += 1;
          categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + tx.amount;
        }
      }
    }

    totalReceived = Math.round(totalReceived * 100) / 100;
    totalSpent = Math.round(totalSpent * 100) / 100;
    const currentBalance = Math.round((totalReceived - totalSpent) * 100) / 100;
    const allTimeBalance = Math.round((allTimeReceived - allTimeSpent) * 100) / 100;
    const goalSaved = Math.round((allTimeBalance - state.goalBaselineBalance) * 100) / 100;
    const carriedGoalSavings = Math.round((goalSaved - currentBalance) * 100) / 100;

    return {
      totalReceived,
      totalSpent,
      currentBalance,
      receivedCount,
      spentCount,
      allTimeReceived: Math.round(allTimeReceived * 100) / 100,
      allTimeSpent: Math.round(allTimeSpent * 100) / 100,
      allTimeBalance,
      goalSaved,
      carriedGoalSavings,
      categoryTotals,
    };
  }

  // --- Rendering Functions ---

  function renderKPIs(metrics) {
    const cycleNum = state.currentCycleNumber;
    if (els.monthCycleBadge) {
      els.monthCycleBadge.textContent = `Month #${cycleNum}`;
    }

    els.totalReceivedValue.textContent = formatINR(metrics.totalReceived);
    const receivedBase = `${metrics.receivedCount} ${metrics.receivedCount === 1 ? "entry" : "entries"}`;
    els.receivedCountMeta.textContent =
      cycleNum > 1
        ? `${receivedBase} in Month #${cycleNum} · All-time: ${formatINR(metrics.allTimeReceived)}`
        : receivedBase;

    els.totalSpentValue.textContent = formatINR(metrics.totalSpent);
    const spentBase = `${metrics.spentCount} ${metrics.spentCount === 1 ? "entry" : "entries"}`;
    els.spentCountMeta.textContent =
      cycleNum > 1
        ? `${spentBase} in Month #${cycleNum} · All-time: ${formatINR(metrics.allTimeSpent)}`
        : spentBase;

    els.currentBalanceValue.textContent = formatINR(metrics.currentBalance);
    els.balanceCard.classList.toggle("is-negative", metrics.currentBalance < 0);
    if (metrics.currentBalance < 0) {
      els.balanceMeta.textContent =
        cycleNum > 1
          ? `Month #${cycleNum} spending exceeds received · All-time: ${formatINR(metrics.allTimeBalance)}`
          : "Spending exceeds received money";
    } else {
      els.balanceMeta.textContent =
        cycleNum > 1
          ? `Month #${cycleNum} net · All-time saved: ${formatINR(metrics.allTimeBalance)}`
          : "Available pocket money balance";
    }
  }

  function focusAndPulseSection(sectionEl, focusEl) {
    if (sectionEl) {
      if (typeof sectionEl.scrollIntoView === "function") {
        sectionEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      sectionEl.classList.remove("section-pulse");
      sectionEl.classList.add("section-pulse");
    }
    if (focusEl && typeof focusEl.focus === "function") {
      focusEl.focus();
    }
  }

  function prefillTransactionFromAlert({ type, category, amount, note }) {
    const radio = document.querySelector(`input[name="txType"][value="${type}"]`);
    if (radio) radio.checked = true;
    els.txDate.value = getTodayISO();
    if (category && CATEGORIES.includes(category)) {
      els.txCategory.value = category;
    } else {
      els.txCategory.value = "";
    }
    els.txAmount.value = amount ? String(amount) : "";
    els.txNote.value = note || "";

    setFieldError(null, els.txTypeError, "");
    setFieldError(els.txDate, els.txDateError, "");
    setFieldError(els.txAmount, els.txAmountError, "");
    setFieldError(els.txCategory, els.txCategoryError, "");

    focusAndPulseSection(els.addTransactionSection, els.txAmount);
    showToast("Transaction form pre-filled — review and click Add Transaction.", "info");
  }

  function filterHistoryByCategoryFromAlert(category) {
    els.searchInput.value = "";
    els.filterFromDate.value = "";
    els.filterToDate.value = "";
    els.filterError.textContent = "";
    els.filterCategory.value = category;
    renderTransactionList();
    focusAndPulseSection(els.historySection, els.filterCategory);
    showToast(`Filtered history to ${category}.`, "info");
  }

  function filterHistoryByQueryFromAlert(query) {
    els.filterCategory.value = "all";
    els.filterFromDate.value = "";
    els.filterToDate.value = "";
    els.filterError.textContent = "";
    els.searchInput.value = query;
    renderTransactionList();
    focusAndPulseSection(els.historySection, els.searchInput);
    showToast(`Showing "${query}" transactions.`, "info");
  }

  function openGoalEditorFromAlert(focusEl) {
    syncGoalFormFields();
    setGoalFormOpen(true);
    focusAndPulseSection(els.goalSection, focusEl || els.goalAmount);
  }

  function dismissAlert(alertId) {
    if (!state.alertSettings.dismissedIds.includes(alertId)) {
      state.alertSettings.dismissedIds.push(alertId);
      saveState();
      renderAlerts(computeMetrics());
    }
  }

  function restoreAllAlerts() {
    state.alertSettings.dismissedIds = [];
    saveState();
    renderAlerts(computeMetrics());
    showToast("All smart alerts restored.", "info");
  }

  function syncAlertSettingsControls() {
    const { categoryThresholdPct, dailyPaceThreshold } = state.alertSettings;
    els.categoryThresholdInput.value = String(categoryThresholdPct);
    els.categoryThresholdValue.textContent = `${categoryThresholdPct}%`;
    els.dailyPaceThresholdInput.value = String(dailyPaceThreshold);
    els.dailyPaceThresholdValue.textContent = `${formatINR(dailyPaceThreshold)}/day`;
  }

  function renderAlerts(metrics) {
    const allAlerts = [];
    const todayISO = getTodayISO();
    const { categoryThresholdPct, dailyPaceThreshold, dismissedIds } = state.alertSettings;

    // 1. Date-based Savings Goal Alert (F6)
    if (!state.goal) {
      allAlerts.push({
        id: "goal-pace",
        tone: "info",
        badge: "Goal Pace",
        title: "Set a Dated Savings Goal",
        message: "Add a target amount and target date to see how much you need to save per day.",
        actions: [
          {
            label: "Set a Goal",
            primary: true,
            onClick: () => openGoalEditorFromAlert(els.goalName),
          },
        ],
      });
    } else {
      const goalTitle = state.goal.name || "Your Savings Goal";
      const daysLeft = diffDaysISO(todayISO, state.goal.targetDate);
      const remaining = Math.round((state.goal.targetAmount - metrics.goalSaved) * 100) / 100;

      if (remaining <= 0) {
        const timingNote =
          daysLeft > 0
            ? `with ${daysLeft} ${daysLeft === 1 ? "day" : "days"} to spare before ${state.goal.targetDate}`
            : `for target date ${state.goal.targetDate}`;
        allAlerts.push({
          id: "goal-pace",
          tone: "success",
          badge: "Goal Reached",
          title: `${goalTitle} Achieved!`,
          message: `Your savings (${formatINR(metrics.goalSaved)}) meet your ${formatINR(state.goal.targetAmount)} target ${timingNote}.`,
          actions: [
            {
              label: "Update Goal",
              onClick: () => openGoalEditorFromAlert(els.goalAmount),
            },
          ],
        });
      } else if (daysLeft < 0) {
        const overdue = Math.abs(daysLeft);
        allAlerts.push({
          id: "goal-pace",
          tone: "danger",
          badge: "Deadline Passed",
          title: `${goalTitle} Target Date Passed`,
          message: `Target date ${state.goal.targetDate} was ${overdue} ${overdue === 1 ? "day" : "days"} ago. You still need ${formatINR(remaining)} — consider updating your goal date.`,
          actions: [
            {
              label: "Update Target Date",
              primary: true,
              onClick: () => openGoalEditorFromAlert(els.goalDate),
            },
            {
              label: "Add Savings",
              onClick: () =>
                prefillTransactionFromAlert({
                  type: "in",
                  category: "Pocket Money",
                  amount: Math.ceil(remaining),
                  note: `${goalTitle} top-up`,
                }),
            },
          ],
        });
      } else if (daysLeft === 0) {
        allAlerts.push({
          id: "goal-pace",
          tone: "warning",
          badge: "Due Today",
          title: `${goalTitle} Target Date Is Today`,
          message: `You need ${formatINR(remaining)} today to reach your ${formatINR(state.goal.targetAmount)} target.`,
          actions: [
            {
              label: "Log Needed Amount",
              primary: true,
              onClick: () =>
                prefillTransactionFromAlert({
                  type: "in",
                  category: "Pocket Money",
                  amount: Math.ceil(remaining),
                  note: `${goalTitle} final savings`,
                }),
            },
            {
              label: "Extend Date",
              onClick: () => openGoalEditorFromAlert(els.goalDate),
            },
          ],
        });
      } else {
        const dailyNeeded = remaining / daysLeft;
        const weeklyNeeded = dailyNeeded * Math.min(7, daysLeft);
        const suggestedToday = Math.max(1, Math.ceil(dailyNeeded));
        allAlerts.push({
          id: "goal-pace",
          tone: dailyNeeded > dailyPaceThreshold ? "warning" : "info",
          badge: "Daily Target",
          title: `Save ${formatINR(dailyNeeded)}/day for ${goalTitle}`,
          message: `You need ${formatINR(remaining)} more over the next ${daysLeft} ${daysLeft === 1 ? "day" : "days"} (by ${state.goal.targetDate}).`,
          detailsNote: `Weekly pace: ${formatINR(weeklyNeeded)}/week. High daily pace threshold is ${formatINR(dailyPaceThreshold)}/day (adjustable in Alert Settings).`,
          actions: [
            {
              label: `Log ${formatINR(suggestedToday)} Today`,
              primary: true,
              onClick: () =>
                prefillTransactionFromAlert({
                  type: "in",
                  category: "Pocket Money",
                  amount: suggestedToday,
                  note: `Daily savings for ${goalTitle}`,
                }),
            },
            {
              label: "Edit Goal",
              onClick: () => openGoalEditorFromAlert(els.goalDate),
            },
          ],
        });
      }
    }

    // 2. Category Spending Percentage Alert (F6)
    if (metrics.totalSpent === 0) {
      allAlerts.push({
        id: "category-share",
        tone: "info",
        badge: "Category Share",
        title: "No Spending Recorded Yet",
        message: "Log a Money Out transaction to monitor category spending percentages.",
        actions: [
          {
            label: "Log Expense",
            primary: true,
            onClick: () =>
              prefillTransactionFromAlert({
                type: "out",
                category: "",
                amount: "",
                note: "",
              }),
          },
        ],
      });
    } else {
      const sortedCategories = CATEGORIES.map((cat) => ({
        category: cat,
        amount: Math.round((metrics.categoryTotals[cat] || 0) * 100) / 100,
      }))
        .filter((item) => item.amount > 0)
        .sort((a, b) => b.amount - a.amount);

      const top = sortedCategories[0];
      const pct = (top.amount / metrics.totalSpent) * 100;
      const pctFormatted = pct.toFixed(1);
      const isOverThreshold = pct >= categoryThresholdPct;

      allAlerts.push({
        id: "category-share",
        tone: isOverThreshold ? "warning" : "info",
        badge: isOverThreshold ? "High Spend Share" : "Top Category",
        title: isOverThreshold
          ? `${top.category} Is ${pctFormatted}% of Spending`
          : `${top.category} Leads at ${pctFormatted}%`,
        message: isOverThreshold
          ? `You spent ${formatINR(top.amount)} on ${top.category} (above your ${categoryThresholdPct}% threshold).`
          : `${top.category} (${formatINR(top.amount)}) is your largest expense, within your ${categoryThresholdPct}% threshold.`,
        detailsNote: "Click any category chip below to filter your transaction history:",
        chips: sortedCategories.slice(0, 4).map((entry) => {
          const share = ((entry.amount / metrics.totalSpent) * 100).toFixed(0);
          return {
            label: `${entry.category} · ${share}%`,
            onClick: () => filterHistoryByCategoryFromAlert(entry.category),
          };
        }),
        actions: [
          {
            label: `Filter ${top.category}`,
            primary: isOverThreshold,
            onClick: () => filterHistoryByCategoryFromAlert(top.category),
          },
        ],
      });
    }

    // 3. Cashflow / Savings Rate Alert
    if (metrics.currentBalance < 0) {
      allAlerts.push({
        id: "cashflow",
        tone: "danger",
        badge: "Overspent",
        title: "Negative Balance Alert",
        message: `Your expenses exceed money received by ${formatINR(Math.abs(metrics.currentBalance))}.`,
        actions: [
          {
            label: "Add Money In",
            primary: true,
            onClick: () =>
              prefillTransactionFromAlert({
                type: "in",
                category: "Pocket Money",
                amount: Math.ceil(Math.abs(metrics.currentBalance)),
                note: "Pocket money top-up",
              }),
          },
          {
            label: "Inspect Expenses",
            onClick: () => filterHistoryByQueryFromAlert("spent"),
          },
        ],
      });
    } else if (metrics.totalReceived > 0) {
      const savedPct = (metrics.currentBalance / metrics.totalReceived) * 100;
      if (savedPct < 15) {
        allAlerts.push({
          id: "cashflow",
          tone: "warning",
          badge: "Low Buffer",
          title: `Only ${savedPct.toFixed(1)}% of Income Remaining`,
          message: `You have ${formatINR(metrics.currentBalance)} left out of ${formatINR(metrics.totalReceived)} received.`,
          actions: [
            {
              label: "Add Pocket Money",
              onClick: () =>
                prefillTransactionFromAlert({
                  type: "in",
                  category: "Pocket Money",
                  amount: "",
                  note: "",
                }),
            },
            {
              label: "Review Spending",
              onClick: () => filterHistoryByQueryFromAlert("spent"),
            },
          ],
        });
      } else {
        allAlerts.push({
          id: "cashflow",
          tone: "success",
          badge: "Savings Rate",
          title: `${savedPct.toFixed(1)}% of Money Received Saved`,
          message: `Great pacing — you kept ${formatINR(metrics.currentBalance)} from ${formatINR(metrics.totalReceived)} received.`,
          actions: [
            {
              label: "View Income",
              onClick: () => filterHistoryByQueryFromAlert("received"),
            },
          ],
        });
      }
    }

    // 4. Monthly Spending Budget Alert (Bonus)
    if (state.monthlyBudget && state.monthlyBudget > 0) {
      const budgetPct = (metrics.totalSpent / state.monthlyBudget) * 100;
      if (metrics.totalSpent > state.monthlyBudget) {
        const overBy = Math.round((metrics.totalSpent - state.monthlyBudget) * 100) / 100;
        allAlerts.push({
          id: "budget-limit",
          tone: "danger",
          badge: "Over Budget",
          title: `Exceeded Monthly Budget by ${formatINR(overBy)}`,
          message: `Month #${state.currentCycleNumber} spending (${formatINR(metrics.totalSpent)}) passed your ${formatINR(state.monthlyBudget)} limit.`,
          actions: [
            {
              label: "Review Expenses",
              primary: true,
              onClick: () => filterHistoryByQueryFromAlert("spent"),
            },
          ],
        });
      } else if (budgetPct >= 80) {
        const left = Math.round((state.monthlyBudget - metrics.totalSpent) * 100) / 100;
        allAlerts.push({
          id: "budget-limit",
          tone: "warning",
          badge: "Budget Watch",
          title: `${budgetPct.toFixed(0)}% of Monthly Budget Used`,
          message: `You have ${formatINR(left)} left out of your ${formatINR(state.monthlyBudget)} limit for Month #${state.currentCycleNumber}.`,
          actions: [
            {
              label: "Review Expenses",
              onClick: () => filterHistoryByQueryFromAlert("spent"),
            },
          ],
        });
      }
    }

    // 5. Budget Keeper Category Cap Alerts (Bonus)
    const catCaps = Object.entries(state.categoryBudgets || {});
    for (const [cat, cap] of catCaps) {
      const catSpent = Math.round((metrics.categoryTotals[cat] || 0) * 100) / 100;
      if (cap <= 0 || catSpent === 0) continue;
      const catPct = (catSpent / cap) * 100;
      if (catSpent > cap) {
        const over = Math.round((catSpent - cap) * 100) / 100;
        allAlerts.push({
          id: `cat-cap-${cat}`,
          tone: "danger",
          badge: "Category Cap",
          title: `Over ${cat} Cap by ${formatINR(over)}`,
          message: `Spent ${formatINR(catSpent)} vs your ${formatINR(cap)} cap in Month #${state.currentCycleNumber}.`,
          actions: [
            {
              label: `Filter ${cat}`,
              primary: true,
              onClick: () => filterHistoryByCategoryFromAlert(cat),
            },
          ],
        });
      } else if (catPct >= 80) {
        const left = Math.round((cap - catSpent) * 100) / 100;
        allAlerts.push({
          id: `cat-cap-${cat}`,
          tone: "warning",
          badge: "Category Cap",
          title: `${cat} Cap at ${catPct.toFixed(0)}%`,
          message: `${formatINR(left)} remaining under your ${formatINR(cap)} ${cat} cap.`,
          actions: [
            {
              label: `Filter ${cat}`,
              onClick: () => filterHistoryByCategoryFromAlert(cat),
            },
          ],
        });
      }
    }

    const visibleAlerts = allAlerts.filter((item) => !dismissedIds.includes(item.id));
    const hiddenCount = allAlerts.length - visibleAlerts.length;
    const isPanelDismissed = Boolean(state.alertSettings.panelDismissed);

    if (els.alertsSection) els.alertsSection.hidden = isPanelDismissed;
    if (els.alertsMinimizedBar) els.alertsMinimizedBar.hidden = !isPanelDismissed;
    if (els.alertsMinimizedText) {
      els.alertsMinimizedText.textContent = `Smart Alerts hidden (${allAlerts.length} ${allAlerts.length === 1 ? "alert" : "alerts"})`;
    }

    els.alertsCountBadge.textContent = `${visibleAlerts.length} active`;
    if (hiddenCount > 0) {
      els.restoreAlertsBtn.hidden = false;
      els.restoreAlertsBtn.textContent = `Restore Hidden (${hiddenCount})`;
    } else {
      els.restoreAlertsBtn.hidden = true;
    }

    els.alertsContainer.innerHTML = "";

    if (visibleAlerts.length === 0) {
      const emptyBox = document.createElement("div");
      emptyBox.className = "empty-state";
      const p = document.createElement("p");
      p.textContent = "All smart alerts are currently hidden. ";
      const restoreBtn = document.createElement("button");
      restoreBtn.type = "button";
      restoreBtn.className = "text-btn";
      restoreBtn.textContent = "Show All Alerts";
      restoreBtn.addEventListener("click", restoreAllAlerts);
      p.appendChild(restoreBtn);
      emptyBox.appendChild(p);
      els.alertsContainer.appendChild(emptyBox);
      return;
    }

    for (const item of visibleAlerts) {
      const card = document.createElement("article");
      card.className = `alert-item alert-${item.tone}`;
      card.dataset.alertId = item.id;

      const topRow = document.createElement("div");
      topRow.className = "alert-top-row";

      const badge = document.createElement("span");
      badge.className = "alert-badge";
      badge.textContent = item.badge;

      const dismissBtn = document.createElement("button");
      dismissBtn.type = "button";
      dismissBtn.className = "alert-dismiss-btn";
      dismissBtn.setAttribute("aria-label", `Discard ${item.badge} alert`);
      dismissBtn.setAttribute("title", "Discard alert");
      dismissBtn.textContent = "×";
      dismissBtn.addEventListener("click", () => dismissAlert(item.id));

      topRow.appendChild(badge);
      topRow.appendChild(dismissBtn);

      const body = document.createElement("div");
      body.className = "alert-body";

      const title = document.createElement("p");
      title.className = "alert-title";
      title.textContent = item.title;

      const msg = document.createElement("p");
      msg.className = "alert-message";
      msg.textContent = item.message;

      body.appendChild(title);
      body.appendChild(msg);

      card.appendChild(topRow);
      card.appendChild(body);

      const hasDetails = Boolean(item.detailsNote) || (Array.isArray(item.chips) && item.chips.length > 0);
      let detailsBox = null;

      if (hasDetails) {
        detailsBox = document.createElement("div");
        detailsBox.className = "alert-details";
        detailsBox.hidden = !expandedAlerts.has(item.id);

        if (item.detailsNote) {
          const noteP = document.createElement("p");
          noteP.className = "alert-details-note";
          noteP.textContent = item.detailsNote;
          detailsBox.appendChild(noteP);
        }

        if (Array.isArray(item.chips) && item.chips.length > 0) {
          const chipsWrap = document.createElement("div");
          chipsWrap.className = "alert-chips";
          for (const chip of item.chips) {
            const chipBtn = document.createElement("button");
            chipBtn.type = "button";
            chipBtn.className = "alert-chip-btn";
            chipBtn.textContent = chip.label;
            chipBtn.addEventListener("click", chip.onClick);
            chipsWrap.appendChild(chipBtn);
          }
          detailsBox.appendChild(chipsWrap);
        }

        card.appendChild(detailsBox);
      }

      const actionsRow = document.createElement("div");
      actionsRow.className = "alert-actions";

      if (Array.isArray(item.actions)) {
        for (const action of item.actions) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `alert-action-btn${action.primary ? " is-primary" : ""}`;
          btn.textContent = action.label;
          btn.addEventListener("click", action.onClick);
          actionsRow.appendChild(btn);
        }
      }

      if (hasDetails && detailsBox) {
        const isExpanded = expandedAlerts.has(item.id);
        const toggleDetailsBtn = document.createElement("button");
        toggleDetailsBtn.type = "button";
        toggleDetailsBtn.className = "alert-action-btn";
        toggleDetailsBtn.setAttribute("aria-expanded", String(isExpanded));
        toggleDetailsBtn.textContent = isExpanded ? "Hide Details" : "Details";
        toggleDetailsBtn.addEventListener("click", () => {
          const nextOpen = !expandedAlerts.has(item.id);
          if (nextOpen) {
            expandedAlerts.add(item.id);
          } else {
            expandedAlerts.delete(item.id);
          }
          detailsBox.hidden = !nextOpen;
          toggleDetailsBtn.setAttribute("aria-expanded", String(nextOpen));
          toggleDetailsBtn.textContent = nextOpen ? "Hide Details" : "Details";
        });
        actionsRow.appendChild(toggleDetailsBtn);
      }

      if (actionsRow.children.length > 0) {
        card.appendChild(actionsRow);
      }

      els.alertsContainer.appendChild(card);
    }
  }

  function renderGoal(metrics) {
    if (!state.goal) {
      els.goalTitleText.textContent = "No savings goal set";
      els.goalDateText.textContent = "Set a target amount and target date below";
      els.goalPercentBadge.textContent = "0%";
      els.goalProgressBar.setAttribute("aria-valuenow", "0");
      els.goalProgressFill.style.width = "0%";
      els.goalSavedAmount.textContent = formatINR(metrics.goalSaved);
      els.goalTargetAmount.textContent = "₹0";
      els.goalRemainingText.textContent = "Create a goal to start tracking daily progress.";
      els.clearGoalBtn.disabled = true;
      return;
    }

    els.clearGoalBtn.disabled = false;
    const goalName = state.goal.name || "My Savings Goal";
    const target = state.goal.targetAmount;
    const saved = metrics.goalSaved;
    const rawPercent = target > 0 ? (saved / target) * 100 : 0;
    const clampedPercent = Math.max(0, Math.min(100, rawPercent));
    const displayPercent = Math.max(0, Math.round(rawPercent));
    const remaining = Math.max(0, Math.round((target - saved) * 100) / 100);
    const daysLeft = diffDaysISO(getTodayISO(), state.goal.targetDate);

    els.goalTitleText.textContent = goalName;
    if (daysLeft > 0) {
      els.goalDateText.textContent = `Target Date: ${state.goal.targetDate} (${daysLeft} ${daysLeft === 1 ? "day" : "days"} left)`;
    } else if (daysLeft === 0) {
      els.goalDateText.textContent = `Target Date: ${state.goal.targetDate} (Today)`;
    } else {
      const overdue = Math.abs(daysLeft);
      els.goalDateText.textContent = `Target Date: ${state.goal.targetDate} (${overdue} ${overdue === 1 ? "day" : "days"} ago)`;
    }

    els.goalPercentBadge.textContent = `${displayPercent}%`;
    els.goalProgressBar.setAttribute("aria-valuenow", String(Math.round(clampedPercent)));
    els.goalProgressFill.style.width = `${clampedPercent.toFixed(1)}%`;
    els.goalSavedAmount.textContent = formatINR(saved);
    els.goalTargetAmount.textContent = formatINR(target);

    const carryNote =
      state.currentCycleNumber > 1 && metrics.carriedGoalSavings !== 0
        ? ` (includes ${formatINR(metrics.carriedGoalSavings)} carried from prior month(s))`
        : "";

    if (remaining === 0) {
      els.goalRemainingText.textContent = `Goal reached! Your savings cover the full target${carryNote}.`;
    } else if (saved < 0) {
      els.goalRemainingText.textContent = `${formatINR(remaining)} needed (your net savings are negative)${carryNote}.`;
    } else {
      els.goalRemainingText.textContent = `${formatINR(remaining)} remaining to reach your goal${carryNote}.`;
    }
  }

  function syncGoalFormFields() {
    if (state.goal) {
      els.goalName.value = state.goal.name || "";
      els.goalAmount.value = String(state.goal.targetAmount);
      els.goalDate.value = state.goal.targetDate;
    } else {
      els.goalName.value = "";
      els.goalAmount.value = "";
      els.goalDate.value = "";
    }
  }

  function setGoalFormOpen(isOpen) {
    els.goalForm.hidden = !isOpen;
    els.toggleGoalFormBtn.textContent = isOpen ? "Hide Form" : state.goal ? "Edit Goal" : "Set Goal";
  }

  function syncBudgetField() {
    els.budgetAmount.value = state.monthlyBudget ? String(state.monthlyBudget) : "";
  }

  function getDaysRemainingInCurrentMonth() {
    const today = getTodayISO();
    const [y, m, d] = today.split("-").map(Number);
    const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return Math.max(1, daysInMonth - d + 1);
  }

  function renderBudget(metrics) {
    const limit = state.monthlyBudget;
    els.budgetSpentAmount.textContent = formatINR(metrics.totalSpent);

    if (!limit || limit <= 0) {
      els.budgetStatusBadge.textContent = "Not set";
      els.budgetLimitAmount.textContent = "Not set";
      els.budgetProgressBar.setAttribute("aria-valuenow", "0");
      els.budgetProgressFill.style.width = "0%";
      els.budgetProgressFill.classList.remove("is-warning", "is-over");
      els.budgetRemainingText.textContent = "Set a monthly budget limit below to track spending pace.";
      els.budgetSafeDailyText.hidden = true;
      els.clearBudgetBtn.disabled = true;
    } else {
      els.clearBudgetBtn.disabled = false;
      const rawPct = (metrics.totalSpent / limit) * 100;
      const clampedPct = Math.max(0, Math.min(100, rawPct));
      const isOver = metrics.totalSpent > limit;
      const isWarning = !isOver && rawPct >= 80;

      els.budgetStatusBadge.textContent = `${Math.round(rawPct)}% used`;
      els.budgetLimitAmount.textContent = formatINR(limit);
      els.budgetProgressBar.setAttribute("aria-valuenow", String(Math.round(clampedPct)));
      els.budgetProgressFill.style.width = `${clampedPct.toFixed(1)}%`;
      els.budgetProgressFill.classList.toggle("is-over", isOver);
      els.budgetProgressFill.classList.toggle("is-warning", isWarning);

      const daysLeftInMonth = getDaysRemainingInCurrentMonth();
      if (isOver) {
        const overBy = Math.round((metrics.totalSpent - limit) * 100) / 100;
        els.budgetRemainingText.textContent = `Over budget by ${formatINR(overBy)} in Month #${state.currentCycleNumber}.`;
        els.budgetSafeDailyText.hidden = false;
        els.budgetSafeDailyText.textContent = "Safe daily spend: ₹0/day (monthly cap exceeded)";
      } else {
        const remaining = Math.round((limit - metrics.totalSpent) * 100) / 100;
        const safePerDay = remaining / daysLeftInMonth;
        els.budgetRemainingText.textContent = `${formatINR(remaining)} remaining in Month #${state.currentCycleNumber} budget.`;
        els.budgetSafeDailyText.hidden = false;
        els.budgetSafeDailyText.textContent = `Safe daily spend: ${formatINR(safePerDay)}/day for ${daysLeftInMonth} ${daysLeftInMonth === 1 ? "day" : "days"} left this month`;
      }
    }

    renderCategoryBudgets(metrics);
  }

  function renderCategoryBudgets(metrics) {
    const entries = Object.entries(state.categoryBudgets || {});
    els.categoryBudgetsCount.textContent = `${entries.length} active`;
    els.categoryBudgetsList.innerHTML = "";

    for (const [cat, cap] of entries) {
      const spent = Math.round((metrics.categoryTotals[cat] || 0) * 100) / 100;
      const pct = cap > 0 ? (spent / cap) * 100 : 0;
      const clamped = Math.max(0, Math.min(100, pct));
      const isOver = spent > cap;
      const isWarning = !isOver && pct >= 80;

      const item = document.createElement("div");
      item.className = "cat-budget-item";

      const top = document.createElement("div");
      top.className = "cat-budget-top";

      const nameSpan = document.createElement("span");
      nameSpan.className = "cat-budget-name";
      nameSpan.textContent = cat;

      const right = document.createElement("span");
      right.className = "cat-budget-right";
      right.textContent = `${formatINR(spent)} / ${formatINR(cap)}`;

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "cat-budget-remove";
      removeBtn.setAttribute("aria-label", `Remove ${cat} budget cap`);
      removeBtn.textContent = "×";
      removeBtn.addEventListener("click", () => removeCategoryBudget(cat));

      right.appendChild(removeBtn);
      top.appendChild(nameSpan);
      top.appendChild(right);

      const track = document.createElement("div");
      track.className = "cat-progress-track";
      const fill = document.createElement("div");
      fill.className = `progress-fill budget-fill${isOver ? " is-over" : isWarning ? " is-warning" : ""}`;
      fill.style.width = `${clamped.toFixed(1)}%`;
      track.appendChild(fill);

      item.appendChild(top);
      item.appendChild(track);
      els.categoryBudgetsList.appendChild(item);
    }
  }

  function renderChart(metrics) {
    els.chartTotalBadge.textContent = `Total Spent: ${formatINR(metrics.totalSpent)}`;

    const activeEntries = CATEGORIES.map((cat) => ({
      category: cat,
      amount: Math.round((metrics.categoryTotals[cat] || 0) * 100) / 100,
      color: CATEGORY_COLORS[cat],
    }))
      .filter((entry) => entry.amount > 0)
      .sort((a, b) => b.amount - a.amount);

    els.chartLegendList.innerHTML = "";

    if (activeEntries.length === 0) {
      els.chartCanvasBox.hidden = true;
      els.chartEmptyState.hidden = false;
      if (spendingChartInstance) {
        spendingChartInstance.destroy();
        spendingChartInstance = null;
      }
      return;
    }

    els.chartCanvasBox.hidden = false;
    els.chartEmptyState.hidden = true;

    for (const entry of activeEntries) {
      const pct = ((entry.amount / metrics.totalSpent) * 100).toFixed(1);
      const li = document.createElement("li");
      li.className = "chart-legend-item";

      const left = document.createElement("span");
      left.className = "legend-left";

      const dot = document.createElement("span");
      dot.className = "legend-dot";
      dot.style.backgroundColor = entry.color;

      const name = document.createElement("span");
      name.className = "legend-name";
      name.textContent = entry.category;

      left.appendChild(dot);
      left.appendChild(name);

      const values = document.createElement("span");
      values.className = "legend-values";
      values.textContent = `${formatINR(entry.amount)} (${pct}%)`;

      li.appendChild(left);
      li.appendChild(values);
      els.chartLegendList.appendChild(li);
    }

    if (typeof Chart === "undefined") {
      return;
    }

    const labels = activeEntries.map((e) => e.category);
    const data = activeEntries.map((e) => e.amount);
    const colors = activeEntries.map((e) => e.color);

    if (spendingChartInstance) {
      spendingChartInstance.data.labels = labels;
      spendingChartInstance.data.datasets[0].data = data;
      spendingChartInstance.data.datasets[0].backgroundColor = colors;
      spendingChartInstance.update();
    } else {
      spendingChartInstance = new Chart(els.spendingChartCanvas, {
        type: "doughnut",
        data: {
          labels,
          datasets: [
            {
              data,
              backgroundColor: colors,
              borderColor: "#ffffff",
              borderWidth: 2,
              hoverOffset: 6,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: "62%",
          plugins: {
            legend: {
              display: false,
            },
            tooltip: {
              callbacks: {
                label(context) {
                  const val = Number(context.raw) || 0;
                  const total = metrics.totalSpent || 1;
                  const pct = ((val / total) * 100).toFixed(1);
                  return ` ${context.label}: ${formatINR(val)} (${pct}%)`;
                },
              },
            },
          },
        },
      });
    }
  }

  function getFilteredTransactions() {
    const sorted = [...state.transactions].sort((a, b) => {
      if (b.date !== a.date) return b.date.localeCompare(a.date);
      return (b.createdAt || 0) - (a.createdAt || 0);
    });

    const query = els.searchInput.value.trim().toLowerCase();
    const categoryFilter = els.filterCategory.value;
    const fromRaw = els.filterFromDate.value.trim();
    const toRaw = els.filterToDate.value.trim();

    let filterWarning = "";
    let validFrom = "";
    let validTo = "";

    if (fromRaw) {
      if (isValidCalendarDate(fromRaw)) {
        validFrom = fromRaw;
      } else if (fromRaw.length === 10) {
        filterWarning = "From Date is invalid; use a valid YYYY-MM-DD calendar date.";
      }
    }

    if (toRaw) {
      if (isValidCalendarDate(toRaw)) {
        validTo = toRaw;
      } else if (toRaw.length === 10) {
        filterWarning = filterWarning
          ? "From and To dates must be valid YYYY-MM-DD calendar dates."
          : "To Date is invalid; use a valid YYYY-MM-DD calendar date.";
      }
    }

    if (validFrom && validTo && validFrom > validTo) {
      filterWarning = "From Date cannot be later than To Date.";
    }

    els.filterError.textContent = filterWarning;

    return sorted.filter((tx) => {
      if (categoryFilter !== "all" && tx.category !== categoryFilter) {
        return false;
      }
      if (validFrom && tx.date < validFrom) {
        return false;
      }
      if (validTo && tx.date > validTo) {
        return false;
      }
      if (query) {
        const typeWords = tx.type === "in" ? "in received income" : "out spent expense";
        const cycleWord = `month #${tx.cycleNumber || 1}`;
        const haystack = `${tx.note} ${tx.category} ${tx.date} ${tx.amount} ${typeWords} ${cycleWord}`.toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }

  function renderTransactionList() {
    const totalCount = state.transactions.length;
    const filtered = getFilteredTransactions();

    els.historyCountText.textContent = `Showing ${filtered.length} of ${totalCount} ${totalCount === 1 ? "transaction" : "transactions"} (newest first)`;
    els.transactionList.innerHTML = "";

    if (filtered.length === 0) {
      els.historyEmptyState.hidden = false;
      els.historyEmptyMessage.textContent =
        totalCount === 0
          ? "No transactions saved yet. Add your first entry using the form."
          : "No transactions match your current search or filters.";
      return;
    }

    els.historyEmptyState.hidden = true;

    for (const tx of filtered) {
      const item = document.createElement("article");
      item.className = "tx-item";
      item.dataset.id = tx.id;

      const main = document.createElement("div");
      main.className = "tx-main";

      const leftWrap = document.createElement("div");
      leftWrap.className = "tx-left";

      const avatar = document.createElement("span");
      avatar.className = "tx-avatar";
      const catColor = CATEGORY_COLORS[tx.category] || "#64748b";
      avatar.style.backgroundColor = `${catColor}18`;
      avatar.style.color = catColor;
      avatar.setAttribute("aria-hidden", "true");
      avatar.textContent = CATEGORY_CODES[tx.category] || "TX";

      const info = document.createElement("div");
      info.className = "tx-info";

      const topLine = document.createElement("div");
      topLine.className = "tx-top-line";

      const catBadge = document.createElement("span");
      catBadge.className = "tx-category-badge";
      catBadge.textContent = tx.category;

      const typeBadge = document.createElement("span");
      typeBadge.className = `tx-type-badge ${tx.type === "in" ? "is-in" : "is-out"}`;
      typeBadge.textContent = tx.type === "in" ? "Money In" : "Money Out";

      const dateSpan = document.createElement("span");
      dateSpan.className = "tx-date";
      dateSpan.textContent = tx.date;

      topLine.appendChild(catBadge);
      topLine.appendChild(typeBadge);
      topLine.appendChild(dateSpan);

      if (state.currentCycleNumber > 1) {
        const cycleTag = document.createElement("span");
        cycleTag.className = "tx-cycle-badge";
        cycleTag.textContent = `Month #${tx.cycleNumber || 1}`;
        topLine.appendChild(cycleTag);
      }

      info.appendChild(topLine);

      if (tx.note) {
        const noteP = document.createElement("p");
        noteP.className = "tx-note";
        noteP.textContent = tx.note;
        info.appendChild(noteP);
      }

      const amountSpan = document.createElement("div");
      amountSpan.className = `tx-amount ${tx.type === "in" ? "is-in" : "is-out"}`;
      amountSpan.textContent = `${tx.type === "in" ? "+" : "-"}${formatINR(tx.amount)}`;

      leftWrap.appendChild(avatar);
      leftWrap.appendChild(info);
      main.appendChild(leftWrap);
      main.appendChild(amountSpan);

      const actions = document.createElement("div");
      actions.className = "tx-actions";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn btn-ghost btn-sm";
      editBtn.textContent = "Edit";
      editBtn.setAttribute("aria-label", `Edit ${tx.category} transaction on ${tx.date}`);
      editBtn.addEventListener("click", () => openEditModal(tx.id));

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn btn-danger-outline btn-sm";
      deleteBtn.textContent = "Delete";
      deleteBtn.setAttribute("aria-label", `Delete ${tx.category} transaction on ${tx.date}`);
      deleteBtn.addEventListener("click", () => deleteTransaction(tx.id));

      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);

      item.appendChild(main);
      item.appendChild(actions);
      els.transactionList.appendChild(item);
    }
  }

  function renderAll() {
    const metrics = computeMetrics();
    renderKPIs(metrics);
    renderAlerts(metrics);
    renderGoal(metrics);
    renderBudget(metrics);
    renderChart(metrics);
    renderTransactionList();
  }

  // --- Form Validation Helpers ---

  function setFieldError(inputEl, errorEl, message) {
    if (errorEl) errorEl.textContent = message || "";
    if (inputEl) inputEl.classList.toggle("is-invalid", Boolean(message));
  }

  function getSelectedRadioValue(name) {
    const checked = document.querySelector(`input[name="${name}"]:checked`);
    return checked ? checked.value : "";
  }

  function validateTransactionFields({ typeName, dateEl, amountEl, categoryEl, typeErrorEl, dateErrorEl, amountErrorEl, categoryErrorEl }) {
    const type = getSelectedRadioValue(typeName);
    const dateCheck = validateDateInput(dateEl.value);
    const amountCheck = validateAmountInput(amountEl.value);
    const category = categoryEl.value.trim();

    let isValid = true;

    if (type !== "in" && type !== "out") {
      setFieldError(null, typeErrorEl, "Select Money In or Money Out.");
      isValid = false;
    } else {
      setFieldError(null, typeErrorEl, "");
    }

    if (!dateCheck.valid) {
      setFieldError(dateEl, dateErrorEl, dateCheck.error);
      isValid = false;
    } else {
      setFieldError(dateEl, dateErrorEl, "");
    }

    if (!amountCheck.valid) {
      setFieldError(amountEl, amountErrorEl, amountCheck.error);
      isValid = false;
    } else {
      setFieldError(amountEl, amountErrorEl, "");
    }

    if (!category || !CATEGORIES.includes(category)) {
      setFieldError(categoryEl, categoryErrorEl, "Please choose a category.");
      isValid = false;
    } else {
      setFieldError(categoryEl, categoryErrorEl, "");
    }

    if (!isValid) return null;

    return {
      type,
      date: dateCheck.value,
      amount: amountCheck.value,
      category,
    };
  }

  // --- Event Handlers ---

  function handleAddTransaction(event) {
    event.preventDefault();
    const validated = validateTransactionFields({
      typeName: "txType",
      dateEl: els.txDate,
      amountEl: els.txAmount,
      categoryEl: els.txCategory,
      typeErrorEl: els.txTypeError,
      dateErrorEl: els.txDateError,
      amountErrorEl: els.txAmountError,
      categoryErrorEl: els.txCategoryError,
    });

    if (!validated) return;

    const newTx = {
      id: generateId(),
      date: validated.date,
      type: validated.type,
      category: validated.category,
      amount: validated.amount,
      note: els.txNote.value.trim().slice(0, 120),
      createdAt: Date.now(),
      cycleNumber: state.currentCycleNumber,
    };

    state.transactions.push(newTx);
    saveState();
    renderAll();

    // Reset form inputs while keeping convenient date ready or blank
    els.txAmount.value = "";
    els.txNote.value = "";
    els.txCategory.value = "";
    showToast(`Added ${newTx.type === "in" ? "Money In" : "Money Out"} entry (${formatINR(newTx.amount)}).`, "success");
  }

  function deleteTransaction(id) {
    const idx = state.transactions.findIndex((tx) => tx.id === id);
    if (idx === -1) return;
    const removed = state.transactions[idx];
    state.transactions.splice(idx, 1);
    saveState();
    renderAll();
    showToast(`Deleted ${removed.category} entry (${formatINR(removed.amount)}).`, "info");
  }

  function openEditModal(id) {
    const tx = state.transactions.find((item) => item.id === id);
    if (!tx) return;

    els.editTxId.value = tx.id;
    const typeRadio = document.querySelector(`input[name="editTxType"][value="${tx.type}"]`);
    if (typeRadio) typeRadio.checked = true;
    els.editTxDate.value = tx.date;
    els.editTxAmount.value = String(tx.amount);
    els.editTxCategory.value = tx.category;
    els.editTxNote.value = tx.note || "";

    setFieldError(null, els.editTxTypeError, "");
    setFieldError(els.editTxDate, els.editTxDateError, "");
    setFieldError(els.editTxAmount, els.editTxAmountError, "");
    setFieldError(els.editTxCategory, els.editTxCategoryError, "");

    els.editModalBackdrop.hidden = false;
    els.editTxDate.focus();
  }

  function closeEditModal() {
    els.editModalBackdrop.hidden = true;
  }

  function handleEditSubmit(event) {
    event.preventDefault();
    const id = els.editTxId.value;
    const txIndex = state.transactions.findIndex((item) => item.id === id);
    if (txIndex === -1) {
      closeEditModal();
      return;
    }

    const validated = validateTransactionFields({
      typeName: "editTxType",
      dateEl: els.editTxDate,
      amountEl: els.editTxAmount,
      categoryEl: els.editTxCategory,
      typeErrorEl: els.editTxTypeError,
      dateErrorEl: els.editTxDateError,
      amountErrorEl: els.editTxAmountError,
      categoryErrorEl: els.editTxCategoryError,
    });

    if (!validated) return;

    const existing = state.transactions[txIndex];
    state.transactions[txIndex] = {
      ...existing,
      type: validated.type,
      date: validated.date,
      amount: validated.amount,
      category: validated.category,
      note: els.editTxNote.value.trim().slice(0, 120),
    };

    saveState();
    closeEditModal();
    renderAll();
    showToast("Transaction updated.", "success");
  }

  function handleGoalSubmit(event) {
    event.preventDefault();
    const amountCheck = validateAmountInput(els.goalAmount.value);
    const dateCheck = validateDateInput(els.goalDate.value);

    let isValid = true;
    if (!amountCheck.valid) {
      setFieldError(els.goalAmount, els.goalAmountError, amountCheck.error);
      isValid = false;
    } else {
      setFieldError(els.goalAmount, els.goalAmountError, "");
    }

    if (!dateCheck.valid) {
      setFieldError(els.goalDate, els.goalDateError, dateCheck.error);
      isValid = false;
    } else {
      setFieldError(els.goalDate, els.goalDateError, "");
    }

    if (!isValid) return;

    state.goal = {
      name: els.goalName.value.trim().slice(0, 80),
      targetAmount: amountCheck.value,
      targetDate: dateCheck.value,
    };

    saveState();
    setGoalFormOpen(false);
    renderAll();
    showToast("Savings goal saved.", "success");
  }

  function handleClearGoal() {
    state.goal = null;
    saveState();
    syncGoalFormFields();
    setFieldError(els.goalAmount, els.goalAmountError, "");
    setFieldError(els.goalDate, els.goalDateError, "");
    setGoalFormOpen(true);
    renderAll();
    showToast("Savings goal cleared.", "info");
  }

  function handleBudgetSubmit(event) {
    event.preventDefault();
    const check = validateAmountInput(els.budgetAmount.value);
    if (!check.valid) {
      setFieldError(els.budgetAmount, els.budgetAmountError, check.error);
      return;
    }
    setFieldError(els.budgetAmount, els.budgetAmountError, "");
    state.monthlyBudget = check.value;
    saveState();
    renderAll();
    showToast(`Monthly budget set to ${formatINR(check.value)}.`, "success");
  }

  function handleClearBudget() {
    state.monthlyBudget = null;
    syncBudgetField();
    setFieldError(els.budgetAmount, els.budgetAmountError, "");
    saveState();
    renderAll();
    showToast("Monthly budget cleared.", "info");
  }

  function handleCategoryBudgetSubmit(event) {
    event.preventDefault();
    const cat = els.catBudgetCategory.value.trim();
    const amountCheck = validateAmountInput(els.catBudgetAmount.value);

    if (!cat || !CATEGORIES.includes(cat) || cat === "Pocket Money") {
      setFieldError(els.catBudgetCategory, els.catBudgetError, "Select an expense category.");
      return;
    }
    if (!amountCheck.valid) {
      setFieldError(els.catBudgetAmount, els.catBudgetError, amountCheck.error);
      return;
    }

    setFieldError(els.catBudgetCategory, els.catBudgetError, "");
    setFieldError(els.catBudgetAmount, els.catBudgetError, "");
    state.categoryBudgets[cat] = amountCheck.value;
    els.catBudgetCategory.value = "";
    els.catBudgetAmount.value = "";
    saveState();
    renderAll();
    showToast(`Saved ${cat} cap (${formatINR(amountCheck.value)}).`, "success");
  }

  function removeCategoryBudget(cat) {
    if (cat in state.categoryBudgets) {
      delete state.categoryBudgets[cat];
      saveState();
      renderAll();
      showToast(`Removed ${cat} cap.`, "info");
    }
  }

  function handleMonthlyReset() {
    const metrics = computeMetrics();
    const currentCycleHasTx = state.transactions.some(
      (tx) => (tx.cycleNumber || 1) === state.currentCycleNumber
    );
    const hasCompletedGoal = Boolean(
      state.goal && metrics.goalSaved >= state.goal.targetAmount
    );

    if (!currentCycleHasTx && !hasCompletedGoal) {
      showToast(
        `Already on a fresh cycle (Month #${state.currentCycleNumber}) — add transactions first.`,
        "info"
      );
      return;
    }

    state.currentCycleNumber += 1;
    const nextMonthNum = state.currentCycleNumber;

    let toastMsg = "";
    let toastTone = "success";

    if (state.goal && metrics.goalSaved < state.goal.targetAmount) {
      const goalName = state.goal.name || "Your goal";
      const remaining = Math.round((state.goal.targetAmount - metrics.goalSaved) * 100) / 100;
      toastMsg = `Started Month #${nextMonthNum}! Past entries kept and incomplete goal "${goalName}" stays active (${formatINR(remaining)} left).`;
    } else if (state.goal && metrics.goalSaved >= state.goal.targetAmount) {
      const completedName = state.goal.name || "Previous goal";
      state.goal = null;
      state.goalBaselineBalance = metrics.allTimeBalance;
      syncGoalFormFields();
      setGoalFormOpen(true);
      toastMsg = `Started Month #${nextMonthNum}! "${completedName}" was complete and cleared; past data kept in history.`;
    } else {
      state.goalBaselineBalance = metrics.allTimeBalance;
      toastMsg = `Started Month #${nextMonthNum}! Past transactions are preserved in history — start saving for the new month.`;
    }

    saveState();
    clearAllFilters(false);
    renderAll();
    showToast(toastMsg, toastTone);
  }

  function handleFullSoftwareReset() {
    state = {
      transactions: [],
      goal: null,
      monthlyBudget: null,
      categoryBudgets: {},
      currentCycleNumber: 1,
      goalBaselineBalance: 0,
      alertSettings: { ...DEFAULT_ALERT_SETTINGS, dismissedIds: [] },
    };
    expandedAlerts.clear();

    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      // Ignore storage removal errors
    }

    els.transactionForm.reset();
    const defaultOutRadio = document.querySelector('input[name="txType"][value="out"]');
    if (defaultOutRadio) defaultOutRadio.checked = true;
    setFieldError(null, els.txTypeError, "");
    setFieldError(els.txDate, els.txDateError, "");
    setFieldError(els.txAmount, els.txAmountError, "");
    setFieldError(els.txCategory, els.txCategoryError, "");

    syncGoalFormFields();
    setFieldError(els.goalAmount, els.goalAmountError, "");
    setFieldError(els.goalDate, els.goalDateError, "");
    setGoalFormOpen(true);

    syncBudgetField();
    setFieldError(els.budgetAmount, els.budgetAmountError, "");
    els.catBudgetCategory.value = "";
    els.catBudgetAmount.value = "";
    setFieldError(els.catBudgetCategory, els.catBudgetError, "");
    setFieldError(els.catBudgetAmount, els.catBudgetError, "");

    syncAlertSettingsControls();
    els.alertSettingsPanel.hidden = true;
    els.toggleAlertSettingsBtn.setAttribute("aria-expanded", "false");
    els.toggleAlertSettingsBtn.textContent = "Alert Settings";

    clearAllFilters(false);
    renderAll();
    showToast("Software reset — all MoneyWise data cleared.", "warning");
  }

  function clearAllFilters(shouldRender = true) {
    els.searchInput.value = "";
    els.filterCategory.value = "all";
    els.filterFromDate.value = "";
    els.filterToDate.value = "";
    els.filterError.textContent = "";
    if (shouldRender) {
      renderTransactionList();
    }
  }

  // --- Initialization ---

  function bindEvents() {
    els.monthlyResetBtn.addEventListener("click", handleMonthlyReset);
    els.fullResetBtn.addEventListener("click", handleFullSoftwareReset);
    if (els.dismissToastBtn) {
      els.dismissToastBtn.addEventListener("click", hideToast);
    }

    els.dismissAlertsSectionBtn.addEventListener("click", () => {
      state.alertSettings.panelDismissed = true;
      saveState();
      renderAlerts(computeMetrics());
    });

    els.restoreAlertsSectionBtn.addEventListener("click", () => {
      state.alertSettings.panelDismissed = false;
      saveState();
      renderAlerts(computeMetrics());
    });

    els.toggleAlertSettingsBtn.addEventListener("click", () => {
      const willOpen = els.alertSettingsPanel.hidden;
      els.alertSettingsPanel.hidden = !willOpen;
      els.toggleAlertSettingsBtn.setAttribute("aria-expanded", String(willOpen));
      els.toggleAlertSettingsBtn.textContent = willOpen ? "Hide Settings" : "Alert Settings";
    });

    els.restoreAlertsBtn.addEventListener("click", restoreAllAlerts);

    els.categoryThresholdInput.addEventListener("input", () => {
      const val = Number(els.categoryThresholdInput.value);
      if (Number.isFinite(val)) {
        state.alertSettings.categoryThresholdPct = val;
        syncAlertSettingsControls();
        saveState();
        renderAlerts(computeMetrics());
      }
    });

    els.dailyPaceThresholdInput.addEventListener("input", () => {
      const val = Number(els.dailyPaceThresholdInput.value);
      if (Number.isFinite(val)) {
        state.alertSettings.dailyPaceThreshold = val;
        syncAlertSettingsControls();
        saveState();
        renderAlerts(computeMetrics());
      }
    });

    els.resetAlertSettingsBtn.addEventListener("click", () => {
      state.alertSettings.categoryThresholdPct = DEFAULT_ALERT_SETTINGS.categoryThresholdPct;
      state.alertSettings.dailyPaceThreshold = DEFAULT_ALERT_SETTINGS.dailyPaceThreshold;
      syncAlertSettingsControls();
      saveState();
      renderAlerts(computeMetrics());
      showToast("Alert thresholds reset to defaults.", "info");
    });

    els.fillTodayBtn.addEventListener("click", () => {
      els.txDate.value = getTodayISO();
      setFieldError(els.txDate, els.txDateError, "");
    });

    els.transactionForm.addEventListener("submit", handleAddTransaction);

    // Clear inline field error on input
    els.txDate.addEventListener("input", () => setFieldError(els.txDate, els.txDateError, ""));
    els.txAmount.addEventListener("input", () => setFieldError(els.txAmount, els.txAmountError, ""));
    els.txCategory.addEventListener("change", () => setFieldError(els.txCategory, els.txCategoryError, ""));

    els.toggleGoalFormBtn.addEventListener("click", () => {
      const willOpen = els.goalForm.hidden;
      if (willOpen) syncGoalFormFields();
      setGoalFormOpen(willOpen);
    });
    els.goalForm.addEventListener("submit", handleGoalSubmit);
    els.clearGoalBtn.addEventListener("click", handleClearGoal);
    els.goalAmount.addEventListener("input", () => setFieldError(els.goalAmount, els.goalAmountError, ""));
    els.goalDate.addEventListener("input", () => setFieldError(els.goalDate, els.goalDateError, ""));

    els.budgetForm.addEventListener("submit", handleBudgetSubmit);
    els.clearBudgetBtn.addEventListener("click", handleClearBudget);
    els.budgetAmount.addEventListener("input", () => setFieldError(els.budgetAmount, els.budgetAmountError, ""));

    els.categoryBudgetForm.addEventListener("submit", handleCategoryBudgetSubmit);
    els.catBudgetCategory.addEventListener("change", () => setFieldError(els.catBudgetCategory, els.catBudgetError, ""));
    els.catBudgetAmount.addEventListener("input", () => setFieldError(els.catBudgetAmount, els.catBudgetError, ""));

    els.searchInput.addEventListener("input", renderTransactionList);
    els.filterCategory.addEventListener("change", renderTransactionList);
    els.filterFromDate.addEventListener("input", renderTransactionList);
    els.filterToDate.addEventListener("input", renderTransactionList);
    els.clearFiltersBtn.addEventListener("click", () => clearAllFilters(true));

    els.editTransactionForm.addEventListener("submit", handleEditSubmit);
    els.closeEditModalBtn.addEventListener("click", closeEditModal);
    els.cancelEditModalBtn.addEventListener("click", closeEditModal);
    els.editModalBackdrop.addEventListener("click", (event) => {
      if (event.target === els.editModalBackdrop) {
        closeEditModal();
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !els.editModalBackdrop.hidden) {
        closeEditModal();
      }
    });
  }

  function init() {
    loadState();
    syncGoalFormFields();
    syncBudgetField();
    syncAlertSettingsControls();
    setGoalFormOpen(!state.goal);
    bindEvents();
    renderAll();
  }

  init();
})();
