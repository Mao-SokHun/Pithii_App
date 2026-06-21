import { FormEvent, useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  BUDGET_CATEGORY_LABELS,
  FOOD_MENU_CATEGORY_LABELS,
  WEDDING_EXPENSE_TEMPLATE,
  WEDDING_FOOD_TEMPLATE,
  createBudgetItem,
  createFoodMenuItem,
  deleteBudgetItem,
  deleteFoodMenuItem,
  getBudget,
  getFoodMenu,
  pick,
  t,
  updateBudgetItem,
  updateFoodMenuItem,
  type BudgetCategory,
  type BudgetItem,
  type FoodMenuCategory,
  type FoodMenuItem,
} from "@pithii/shared";
import { useLanguage } from "../../context/LanguageContext";
import type { EventOutletContext } from "../../components/EventLayout";
import {
  EmptyState,
  FeatureHero,
  MetricGrid,
  SectionCard,
  formatMoney,
} from "../../components/ui";

type Tab = "expenses" | "food";
type CategoryFilter = BudgetCategory | "ALL";
type FoodFilter = FoodMenuCategory | "ALL";

const BUDGET_CATEGORIES = Object.keys(BUDGET_CATEGORY_LABELS) as BudgetCategory[];
const FOOD_CATEGORIES = Object.keys(FOOD_MENU_CATEGORY_LABELS) as FoodMenuCategory[];

const emptyExpenseForm = {
  category: "OTHER" as BudgetCategory,
  name: "",
  vendorName: "",
  vendorPhone: "",
  estimated: "",
  actual: "",
  depositPaid: "",
  fullyPaid: false,
  dueDate: "",
  notes: "",
};

const emptyFoodForm = {
  category: "DINNER" as FoodMenuCategory,
  name: "",
  nameKh: "",
  qtyPerGuest: "",
  quantity: "",
  unit: "",
  estimatedCost: "",
  notes: "",
};

function itemQty(item: FoodMenuItem, guestCount: number) {
  return item.quantity ?? (item.qtyPerGuest ? item.qtyPerGuest * guestCount : 1);
}

function itemLineCost(item: FoodMenuItem, guestCount: number) {
  return itemQty(item, guestCount) * item.estimatedCost;
}

export function BudgetPage() {
  const { lang } = useLanguage();
  const { event } = useOutletContext<EventOutletContext>();
  const [tab, setTab] = useState<Tab>("expenses");

  const [items, setItems] = useState<BudgetItem[]>([]);
  const [summary, setSummary] = useState({ estimated: 0, actual: 0, depositPaid: 0, budgetTotal: 0 });
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("ALL");
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [expenseForm, setExpenseForm] = useState(emptyExpenseForm);
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
  const [seedingExpenses, setSeedingExpenses] = useState(false);

  const [foodItems, setFoodItems] = useState<FoodMenuItem[]>([]);
  const [foodSummary, setFoodSummary] = useState({ guestCount: 0, itemCount: 0, estimatedTotal: 0 });
  const [foodFilter, setFoodFilter] = useState<FoodFilter>("ALL");
  const [showFoodForm, setShowFoodForm] = useState(false);
  const [foodForm, setFoodForm] = useState(emptyFoodForm);
  const [editingFoodId, setEditingFoodId] = useState<string | null>(null);
  const [seedingFood, setSeedingFood] = useState(false);

  function loadBudget() {
    getBudget(event.id).then((d) => {
      setItems(d.items);
      setSummary(d.summary);
    });
  }

  function loadFood() {
    getFoodMenu(event.id).then((d) => {
      setFoodItems(d.items);
      setFoodSummary(d.summary);
    });
  }

  useEffect(() => {
    loadBudget();
    loadFood();
  }, [event.id]);

  const filteredItems = useMemo(
    () => (categoryFilter === "ALL" ? items : items.filter((i) => i.category === categoryFilter)),
    [items, categoryFilter],
  );

  const filteredFood = useMemo(
    () => (foodFilter === "ALL" ? foodItems : foodItems.filter((i) => i.category === foodFilter)),
    [foodItems, foodFilter],
  );

  const categoryTotals = useMemo(() => {
    const map = new Map<BudgetCategory, { estimated: number; actual: number }>();
    for (const cat of BUDGET_CATEGORIES) map.set(cat, { estimated: 0, actual: 0 });
    for (const item of items) {
      const row = map.get(item.category)!;
      row.estimated += item.estimated;
      row.actual += item.actual;
    }
    return map;
  }, [items]);

  const remaining = summary.budgetTotal > 0 ? summary.budgetTotal - summary.actual : summary.estimated - summary.actual;
  const pct = summary.budgetTotal
    ? Math.min(100, Math.round((summary.actual / summary.budgetTotal) * 100))
    : summary.estimated
      ? Math.min(100, Math.round((summary.actual / summary.estimated) * 100))
      : 0;

  function openNewExpense() {
    setEditingExpenseId(null);
    setExpenseForm(emptyExpenseForm);
    setShowExpenseForm(true);
  }

  function openEditExpense(item: BudgetItem) {
    setEditingExpenseId(item.id);
    setExpenseForm({
      category: item.category,
      name: item.name,
      vendorName: item.vendorName ?? "",
      vendorPhone: item.vendorPhone ?? "",
      estimated: String(item.estimated || ""),
      actual: String(item.actual || ""),
      depositPaid: String(item.depositPaid || ""),
      fullyPaid: item.fullyPaid,
      dueDate: item.dueDate ? item.dueDate.slice(0, 10) : "",
      notes: item.notes ?? "",
    });
    setShowExpenseForm(true);
  }

  async function onSaveExpense(e: FormEvent) {
    e.preventDefault();
    const payload = {
      category: expenseForm.category,
      name: expenseForm.name,
      vendorName: expenseForm.vendorName || undefined,
      vendorPhone: expenseForm.vendorPhone || undefined,
      estimated: Number(expenseForm.estimated) || 0,
      actual: Number(expenseForm.actual) || 0,
      depositPaid: Number(expenseForm.depositPaid) || 0,
      fullyPaid: expenseForm.fullyPaid,
      dueDate: expenseForm.dueDate ? new Date(expenseForm.dueDate).toISOString() : undefined,
      notes: expenseForm.notes || undefined,
    };
    if (editingExpenseId) {
      await updateBudgetItem(event.id, editingExpenseId, payload);
    } else {
      await createBudgetItem(event.id, payload);
    }
    setShowExpenseForm(false);
    setEditingExpenseId(null);
    loadBudget();
  }

  async function seedExpenses() {
    if (items.length > 0 && !window.confirm(pick(lang, "បន្ថែមគំរូទៅលើរបស់ដែលមាន?", "Add template on top of existing items?"))) {
      return;
    }
    setSeedingExpenses(true);
    try {
      for (const row of WEDDING_EXPENSE_TEMPLATE) {
        await createBudgetItem(event.id, {
          category: row.category,
          name: lang === "kh" ? row.nameKm : row.name,
          estimated: row.estimated,
        });
      }
      loadBudget();
    } finally {
      setSeedingExpenses(false);
    }
  }

  function openNewFood() {
    setEditingFoodId(null);
    setFoodForm(emptyFoodForm);
    setShowFoodForm(true);
  }

  function openEditFood(item: FoodMenuItem) {
    setEditingFoodId(item.id);
    setFoodForm({
      category: item.category,
      name: item.name,
      nameKh: item.nameKh ?? "",
      qtyPerGuest: item.qtyPerGuest != null ? String(item.qtyPerGuest) : "",
      quantity: item.quantity != null ? String(item.quantity) : "",
      unit: item.unit ?? "",
      estimatedCost: String(item.estimatedCost || ""),
      notes: item.notes ?? "",
    });
    setShowFoodForm(true);
  }

  async function onSaveFood(e: FormEvent) {
    e.preventDefault();
    const payload = {
      category: foodForm.category,
      name: foodForm.name,
      nameKh: foodForm.nameKh || undefined,
      qtyPerGuest: foodForm.qtyPerGuest ? Number(foodForm.qtyPerGuest) : undefined,
      quantity: foodForm.quantity ? Number(foodForm.quantity) : undefined,
      unit: foodForm.unit || undefined,
      estimatedCost: Number(foodForm.estimatedCost) || 0,
      notes: foodForm.notes || undefined,
    };
    if (editingFoodId) {
      await updateFoodMenuItem(event.id, editingFoodId, payload);
    } else {
      await createFoodMenuItem(event.id, payload);
    }
    setShowFoodForm(false);
    setEditingFoodId(null);
    loadFood();
  }

  async function seedFood() {
    if (foodItems.length > 0 && !window.confirm(pick(lang, "បន្ថែមគំរូទៅលើរបស់ដែលមាន?", "Add template on top of existing items?"))) {
      return;
    }
    setSeedingFood(true);
    try {
      for (const row of WEDDING_FOOD_TEMPLATE) {
        await createFoodMenuItem(event.id, {
          category: row.category,
          name: lang === "kh" ? row.nameKm : row.nameEn,
          nameKh: row.nameKm,
          qtyPerGuest: row.qtyPerGuest,
          unit: row.unit,
          estimatedCost: row.estimatedCost ?? 0,
        });
      }
      loadFood();
    } finally {
      setSeedingFood(false);
    }
  }

  const groupedExpenses = useMemo(() => {
    const groups = new Map<BudgetCategory, BudgetItem[]>();
    for (const item of filteredItems) {
      const list = groups.get(item.category) ?? [];
      list.push(item);
      groups.set(item.category, list);
    }
    return groups;
  }, [filteredItems]);

  const groupedFood = useMemo(() => {
    const groups = new Map<FoodMenuCategory, FoodMenuItem[]>();
    for (const item of filteredFood) {
      const list = groups.get(item.category) ?? [];
      list.push(item);
      groups.set(item.category, list);
    }
    return groups;
  }, [filteredFood]);

  return (
    <div>
      <FeatureHero
        icon="💰"
        badge={pick(lang, "គ្រាប់គ្រឿងសំខាន់", "Essential")}
        title="Budget & catering"
        titleKh="ថវិកា & អាហារ"
        descKh="រៀបចំការចំណាយ តាមដាន vendor/deposit និងបញ្ជីម្ហូបពិធី"
        desc="Plan expenses, track vendors & deposits, and build your ceremony food list"
      />

      <div className="mb-5 flex flex-wrap gap-2">
        <button
          type="button"
          className={tab === "expenses" ? "btn-primary" : "btn-ghost"}
          onClick={() => setTab("expenses")}
        >
          {pick(lang, "ការចំណាយ", "Expenses")}
        </button>
        <button
          type="button"
          className={tab === "food" ? "btn-primary" : "btn-ghost"}
          onClick={() => setTab("food")}
        >
          {pick(lang, "បញ្ជីអាហារ", "Food menu")}
        </button>
      </div>

      {tab === "expenses" && (
        <>
          <div className="mb-5 flex flex-wrap justify-end gap-2">
            <button type="button" className="btn-ghost text-sm" disabled={seedingExpenses} onClick={seedExpenses}>
              {seedingExpenses
                ? pick(lang, "កំពុង...", "Loading...")
                : pick(lang, "📋 គំរូពិធីអាពាហ៍", "📋 Wedding checklist")}
            </button>
            <button type="button" className="btn-primary" onClick={openNewExpense}>
              + {t(lang, "add")}
            </button>
          </div>

          <MetricGrid
            items={[
              { icon: "📊", label: t(lang, "estimated"), value: formatMoney(summary.estimated) },
              { icon: "💵", label: t(lang, "actual"), value: formatMoney(summary.actual) },
              { icon: "🏦", label: pick(lang, "កក់", "Deposits"), value: formatMoney(summary.depositPaid) },
              {
                icon: "📉",
                label: pick(lang, "នៅសល់", "Remaining"),
                value: formatMoney(Math.max(0, remaining)),
              },
            ]}
          />

          <SectionCard className="mb-5 mt-5">
            <div className="flex justify-between text-sm">
              <span className="text-muted">
                {pick(lang, "ថវិកាគោល", "Budget cap")}: {formatMoney(summary.budgetTotal)}
              </span>
              <span className="text-muted">{pct}%</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#e8b84a] to-[#c9922a]"
                style={{ width: `${pct}%` }}
              />
            </div>
          </SectionCard>

          {items.length > 0 && (
            <SectionCard title={pick(lang, "តាមប្រភេទ", "By category")} className="mb-5">
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {BUDGET_CATEGORIES.filter((c) => (categoryTotals.get(c)?.estimated ?? 0) > 0 || (categoryTotals.get(c)?.actual ?? 0) > 0).map((cat) => {
                  const row = categoryTotals.get(cat)!;
                  const meta = BUDGET_CATEGORY_LABELS[cat];
                  return (
                    <div key={cat} className="rounded-xl bg-white/5 p-3 text-sm">
                      <p className="font-medium">
                        {meta.icon} {pick(lang, meta.km, meta.en)}
                      </p>
                      <p className="mt-1 text-muted">
                        {formatMoney(row.estimated)} → {formatMoney(row.actual)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </SectionCard>
          )}

          <div className="mb-4 flex flex-wrap gap-2">
            <button
              type="button"
              className={categoryFilter === "ALL" ? "badge bg-accent/20" : "badge"}
              onClick={() => setCategoryFilter("ALL")}
            >
              {pick(lang, "ទាំងអស់", "All")}
            </button>
            {BUDGET_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={categoryFilter === cat ? "badge bg-accent/20" : "badge"}
                onClick={() => setCategoryFilter(cat)}
              >
                {BUDGET_CATEGORY_LABELS[cat].icon} {pick(lang, BUDGET_CATEGORY_LABELS[cat].km, BUDGET_CATEGORY_LABELS[cat].en)}
              </button>
            ))}
          </div>

          {showExpenseForm && (
            <SectionCard
              title={editingExpenseId ? pick(lang, "កែការចំណាយ", "Edit expense") : pick(lang, "បន្ថែមការចំណាយ", "Add expense")}
              className="mb-5"
            >
              <form className="grid gap-3 sm:grid-cols-2" onSubmit={onSaveExpense}>
                <select
                  className="field"
                  value={expenseForm.category}
                  onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value as BudgetCategory })}
                >
                  {BUDGET_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {pick(lang, BUDGET_CATEGORY_LABELS[cat].km, BUDGET_CATEGORY_LABELS[cat].en)}
                    </option>
                  ))}
                </select>
                <input
                  className="field"
                  placeholder={pick(lang, "ឈ្មោះការចំណាយ", "Expense name")}
                  value={expenseForm.name}
                  onChange={(e) => setExpenseForm({ ...expenseForm, name: e.target.value })}
                  required
                />
                <input
                  className="field"
                  placeholder={pick(lang, "ឈ្មោះ vendor", "Vendor name")}
                  value={expenseForm.vendorName}
                  onChange={(e) => setExpenseForm({ ...expenseForm, vendorName: e.target.value })}
                />
                <input
                  className="field"
                  placeholder={pick(lang, "ទូរស័ព្ទ vendor", "Vendor phone")}
                  value={expenseForm.vendorPhone}
                  onChange={(e) => setExpenseForm({ ...expenseForm, vendorPhone: e.target.value })}
                />
                <input
                  className="field"
                  type="number"
                  placeholder={t(lang, "estimated")}
                  value={expenseForm.estimated}
                  onChange={(e) => setExpenseForm({ ...expenseForm, estimated: e.target.value })}
                />
                <input
                  className="field"
                  type="number"
                  placeholder={t(lang, "actual")}
                  value={expenseForm.actual}
                  onChange={(e) => setExpenseForm({ ...expenseForm, actual: e.target.value })}
                />
                <input
                  className="field"
                  type="number"
                  placeholder={pick(lang, "ប្រាក់កក់", "Deposit paid")}
                  value={expenseForm.depositPaid}
                  onChange={(e) => setExpenseForm({ ...expenseForm, depositPaid: e.target.value })}
                />
                <input
                  className="field"
                  type="date"
                  value={expenseForm.dueDate}
                  onChange={(e) => setExpenseForm({ ...expenseForm, dueDate: e.target.value })}
                />
                <label className="flex items-center gap-2 text-sm sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={expenseForm.fullyPaid}
                    onChange={(e) => setExpenseForm({ ...expenseForm, fullyPaid: e.target.checked })}
                  />
                  {pick(lang, "បង់រួច", "Fully paid")}
                </label>
                <textarea
                  className="field sm:col-span-2"
                  rows={2}
                  placeholder={pick(lang, "ចំណាំ", "Notes")}
                  value={expenseForm.notes}
                  onChange={(e) => setExpenseForm({ ...expenseForm, notes: e.target.value })}
                />
                <div className="flex gap-2 sm:col-span-2">
                  <button type="submit" className="btn-primary">{t(lang, "save")}</button>
                  <button type="button" className="btn-ghost" onClick={() => setShowExpenseForm(false)}>
                    {t(lang, "cancel")}
                  </button>
                </div>
              </form>
            </SectionCard>
          )}

          {filteredItems.length === 0 ? (
            <EmptyState
              icon="💰"
              message={pick(lang, "មិនទាន់មានការចំណាយ — ចុចគំរូពិធីអាពាហ៍", "No expenses yet — try the wedding checklist")}
            />
          ) : (
            <div className="space-y-6">
              {[...groupedExpenses.entries()].map(([cat, list]) => (
                <SectionCard
                  key={cat}
                  title={`${BUDGET_CATEGORY_LABELS[cat].icon} ${pick(lang, BUDGET_CATEGORY_LABELS[cat].km, BUDGET_CATEGORY_LABELS[cat].en)}`}
                >
                  <div className="space-y-2">
                    {list.map((item) => (
                      <div key={item.id} className="card card-static flex flex-wrap items-start justify-between gap-3 p-4">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold">{item.name}</p>
                            {item.fullyPaid && (
                              <span className="badge text-xs">{pick(lang, "បង់រួច", "Paid")}</span>
                            )}
                          </div>
                          {(item.vendorName || item.vendorPhone) && (
                            <p className="text-sm text-muted">
                              {item.vendorName}
                              {item.vendorPhone ? ` · ${item.vendorPhone}` : ""}
                            </p>
                          )}
                          <p className="mt-1 text-sm">
                            {formatMoney(item.estimated)} → {formatMoney(item.actual)}
                            {item.depositPaid > 0 && (
                              <span className="text-muted"> · {pick(lang, "កក់", "Dep")} {formatMoney(item.depositPaid)}</span>
                            )}
                          </p>
                          {item.dueDate && (
                            <p className="text-xs text-muted">
                              {pick(lang, "កំណត់", "Due")}: {item.dueDate.slice(0, 10)}
                            </p>
                          )}
                          {item.notes && <p className="mt-1 text-xs text-muted">{item.notes}</p>}
                        </div>
                        <div className="flex gap-2">
                          <button type="button" className="btn-ghost text-xs" onClick={() => openEditExpense(item)}>
                            {pick(lang, "កែ", "Edit")}
                          </button>
                          <button
                            type="button"
                            className="btn-ghost text-xs"
                            onClick={async () => {
                              await deleteBudgetItem(event.id, item.id);
                              loadBudget();
                            }}
                          >
                            {t(lang, "delete")}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </SectionCard>
              ))}
            </div>
          )}
        </>
      )}

      {tab === "food" && (
        <>
          <div className="mb-5 flex flex-wrap justify-end gap-2">
            <button type="button" className="btn-ghost text-sm" disabled={seedingFood} onClick={seedFood}>
              {seedingFood
                ? pick(lang, "កំពុង...", "Loading...")
                : pick(lang, "📋 គំរូម្ហូបខ្មែរ", "📋 Khmer food template")}
            </button>
            <button type="button" className="btn-primary" onClick={openNewFood}>
              + {t(lang, "add")}
            </button>
          </div>

          <MetricGrid
            items={[
              { icon: "👥", label: pick(lang, "ភ្ញៀវ (គោល)", "Guests (plan)"), value: foodSummary.guestCount || event.guestLimit },
              { icon: "🍽️", label: pick(lang, "មុខម្ហូប", "Dishes"), value: foodSummary.itemCount },
              { icon: "💵", label: pick(lang, "ថ្លៃប៉ាន់", "Est. total"), value: formatMoney(foodSummary.estimatedTotal) },
              {
                icon: "📦",
                label: pick(lang, "ជាមធ្យម/ភ្ញៀវ", "Avg / guest"),
                value: foodSummary.guestCount
                  ? formatMoney(foodSummary.estimatedTotal / foodSummary.guestCount)
                  : "—",
              },
            ]}
          />

          <div className="mb-4 mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              className={foodFilter === "ALL" ? "badge bg-accent/20" : "badge"}
              onClick={() => setFoodFilter("ALL")}
            >
              {pick(lang, "ទាំងអស់", "All")}
            </button>
            {FOOD_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={foodFilter === cat ? "badge bg-accent/20" : "badge"}
                onClick={() => setFoodFilter(cat)}
              >
                {pick(lang, FOOD_MENU_CATEGORY_LABELS[cat].km, FOOD_MENU_CATEGORY_LABELS[cat].en)}
              </button>
            ))}
          </div>

          {showFoodForm && (
            <SectionCard
              title={editingFoodId ? pick(lang, "កែមុខម្ហូប", "Edit dish") : pick(lang, "បន្ថែមមុខម្ហូប", "Add dish")}
              className="mb-5"
            >
              <form className="grid gap-3 sm:grid-cols-2" onSubmit={onSaveFood}>
                <select
                  className="field"
                  value={foodForm.category}
                  onChange={(e) => setFoodForm({ ...foodForm, category: e.target.value as FoodMenuCategory })}
                >
                  {FOOD_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {pick(lang, FOOD_MENU_CATEGORY_LABELS[cat].km, FOOD_MENU_CATEGORY_LABELS[cat].en)}
                    </option>
                  ))}
                </select>
                <input
                  className="field"
                  placeholder={pick(lang, "ឈ្មោះ (EN)", "Name (EN)")}
                  value={foodForm.name}
                  onChange={(e) => setFoodForm({ ...foodForm, name: e.target.value })}
                  required
                />
                <input
                  className="field"
                  placeholder={pick(lang, "ឈ្មោះ (ខ្មែរ)", "Name (Khmer)")}
                  value={foodForm.nameKh}
                  onChange={(e) => setFoodForm({ ...foodForm, nameKh: e.target.value })}
                />
                <input
                  className="field"
                  type="number"
                  step="0.1"
                  placeholder={pick(lang, "បរិមាណ/ភ្ញៀវ", "Qty per guest")}
                  value={foodForm.qtyPerGuest}
                  onChange={(e) => setFoodForm({ ...foodForm, qtyPerGuest: e.target.value })}
                />
                <input
                  className="field"
                  type="number"
                  step="0.1"
                  placeholder={pick(lang, "បរិមាណចំនួន (fixed)", "Fixed quantity")}
                  value={foodForm.quantity}
                  onChange={(e) => setFoodForm({ ...foodForm, quantity: e.target.value })}
                />
                <input
                  className="field"
                  placeholder={pick(lang, "ឯកតា (plate, tray...)", "Unit")}
                  value={foodForm.unit}
                  onChange={(e) => setFoodForm({ ...foodForm, unit: e.target.value })}
                />
                <input
                  className="field"
                  type="number"
                  step="0.01"
                  placeholder={pick(lang, "តម្លៃ/ឯកតា", "Cost per unit")}
                  value={foodForm.estimatedCost}
                  onChange={(e) => setFoodForm({ ...foodForm, estimatedCost: e.target.value })}
                />
                <textarea
                  className="field sm:col-span-2"
                  rows={2}
                  placeholder={pick(lang, "ចំណាំ", "Notes")}
                  value={foodForm.notes}
                  onChange={(e) => setFoodForm({ ...foodForm, notes: e.target.value })}
                />
                <div className="flex gap-2 sm:col-span-2">
                  <button type="submit" className="btn-primary">{t(lang, "save")}</button>
                  <button type="button" className="btn-ghost" onClick={() => setShowFoodForm(false)}>
                    {t(lang, "cancel")}
                  </button>
                </div>
              </form>
            </SectionCard>
          )}

          {filteredFood.length === 0 ? (
            <EmptyState
              icon="🍽️"
              message={pick(lang, "មិនទាន់មានបញ្ជីអាហារ — ចុចគំរូម្ហូបខ្មែរ", "No food items yet — try the Khmer template")}
            />
          ) : (
            <div className="space-y-6">
              {[...groupedFood.entries()].map(([cat, list]) => (
                <SectionCard
                  key={cat}
                  title={pick(lang, FOOD_MENU_CATEGORY_LABELS[cat].km, FOOD_MENU_CATEGORY_LABELS[cat].en)}
                >
                  <div className="space-y-2">
                    {list.map((item) => {
                      const qty = itemQty(item, foodSummary.guestCount || event.guestLimit);
                      const line = itemLineCost(item, foodSummary.guestCount || event.guestLimit);
                      return (
                        <div key={item.id} className="card card-static flex flex-wrap items-start justify-between gap-3 p-4">
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold">
                              {lang === "kh" && item.nameKh ? item.nameKh : item.name}
                            </p>
                            {item.nameKh && lang !== "kh" && (
                              <p className="text-sm text-muted font-khmer">{item.nameKh}</p>
                            )}
                            <p className="mt-1 text-sm text-muted">
                              {item.qtyPerGuest != null && (
                                <span>{item.qtyPerGuest}/{pick(lang, "ភ្ញៀវ", "guest")} </span>
                              )}
                              {item.quantity != null && <span>{pick(lang, "ចំនួន", "Qty")}: {item.quantity} </span>}
                              {item.unit && <span>· {item.unit} </span>}
                              · {formatMoney(item.estimatedCost)}/{pick(lang, "ឯកតា", "unit")}
                            </p>
                            <p className="text-sm">
                              ≈ {qty} {item.unit ?? pick(lang, "ឯកតា", "units")} · {formatMoney(line)}
                            </p>
                            {item.notes && <p className="mt-1 text-xs text-muted">{item.notes}</p>}
                          </div>
                          <div className="flex gap-2">
                            <button type="button" className="btn-ghost text-xs" onClick={() => openEditFood(item)}>
                              {pick(lang, "កែ", "Edit")}
                            </button>
                            <button
                              type="button"
                              className="btn-ghost text-xs"
                              onClick={async () => {
                                await deleteFoodMenuItem(event.id, item.id);
                                loadFood();
                              }}
                            >
                              {t(lang, "delete")}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </SectionCard>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
