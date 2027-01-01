import { computeProgress, type ActiveAlert, type BudgetsData } from "@/lib/budgets";
import type { IncomeData } from "@/lib/reports/incomeData";
import type { SubscriptionsData, SubscriptionView } from "@/lib/subscriptions";
import type { TripDetail, TripsData } from "@/lib/trips";
import type { GoalsData } from "@/lib/goals";
import { computeGoalProgress } from "@/lib/goals/progress";
import type { MonthRow, ReportData } from "@/lib/reports/summary";
import type { DashboardData, ItemSummary, TransactionsData, TxnRow } from "@/lib/views/data";

/** Sample data for the development-only preview page (app/dev/preview). Not real user data. */

const cats = [
  ["groceries", "Groceries"],
  ["dining", "Restaurants & Dining"],
  ["subscriptions_streaming", "Streaming Subscriptions"],
  ["travel_flights", "Flights"],
  ["transport_rideshare", "Rideshare & Taxi"],
  ["shopping_general", "Shopping"],
  ["coffee", "Coffee & Snacks"],
  ["payments_transfers", "Payments & Transfers"],
] as const;
const categories = cats.map(([slug, name], i) => ({ id: `00000000-0000-4000-8000-00000000000${i}`, slug, name }));
const cat = (slug: string) => categories.find((c) => c.slug === slug)!;

const months: MonthRow[] = [
  ["2026-04", "Apr", 3420_18, 6200_00],
  ["2026-05", "May", 4105_77, 6200_00],
  ["2026-06", "Jun", 5890_40, 6200_00],
  ["2026-07", "Jul", 3912_05, 9300_00],
  ["2026-08", "Aug", 4380_66, 6200_00],
  ["2026-09", "Sep", 2984_31, 6200_00],
].map(([key, label, spendCents, incomeCents]) => ({
  key: key as string,
  label: label as string,
  spendCents: spendCents as number,
  incomeCents: incomeCents as number,
  netCents: (incomeCents as number) - (spendCents as number),
}));

function txn(
  id: number,
  date: string,
  merchant: string,
  amountCents: number,
  slug: string | null,
  extra: Partial<TxnRow> = {},
): TxnRow {
  const c = slug ? cat(slug) : null;
  return {
    id: `10000000-0000-4000-8000-${String(id).padStart(12, "0")}`,
    date,
    pending: false,
    amountCents,
    merchant,
    description: merchant.toUpperCase(),
    card: "Venture X ••4821",
    categoryId: c?.id ?? null,
    categoryName: c?.name ?? null,
    needsReview: false,
    isTransfer: slug === "payments_transfers",
    ...extra,
  };
}

const rows: TxnRow[] = [
  txn(1, "2026-09-30", "Blue Bottle Coffee", 6_75, "coffee", { pending: true }),
  txn(2, "2026-09-30", "Whole Foods Market", 142_18, "groceries"),
  txn(3, "2026-09-29", "Uber", 23_40, "transport_rideshare"),
  txn(4, "2026-09-29", "Netflix", 15_49, "subscriptions_streaming"),
  txn(5, "2026-09-28", "JMK LLC", 64_00, "shopping_general", {
    needsReview: true,
    merchant: "JMK LLC 8827",
    description: "JMK LLC 8827 BROOKLYN NY",
  }),
  txn(6, "2026-09-27", "Delta Air Lines", 412_60, "travel_flights"),
  txn(7, "2026-09-27", "Amazon", -38_99, "shopping_general"),
  txn(8, "2026-09-26", "Capital One Payment", -1250_00, "payments_transfers"),
  txn(9, "2026-09-26", "Sweetgreen", 18_25, null),
];

const items: ItemSummary[] = [
  {
    id: "item-1",
    institutionName: "Capital One",
    status: "active",
    lastSyncedAt: "2026-09-30T07:40:00Z",
    cards: [
      {
        id: "card-1",
        label: "Venture X ••4821",
        removed: false,
        type: "credit",
        subtype: "credit card",
        balanceCents: 1284_17,
      },
      {
        id: "chk-1",
        label: "360 Checking ••0921",
        removed: false,
        type: "depository",
        subtype: "checking",
        balanceCents: 6420_55,
      },
      {
        id: "card-2",
        label: "Quicksilver ••1190",
        removed: true,
        type: "credit",
        subtype: "credit card",
        balanceCents: null,
      },
    ],
  },
  {
    id: "item-2",
    institutionName: "Chase",
    status: "login_required",
    lastSyncedAt: "2026-09-27T12:00:00Z",
    cards: [
      {
        id: "card-3",
        label: "Sapphire Preferred ••7703",
        removed: false,
        type: "credit",
        subtype: "credit card",
        balanceCents: 412_90,
        imported: { count: 312, from: "2025-01-02", to: "2025-06-29", categorizing: 40 },
      },
    ],
  },
];

const today = { iso: "2026-09-20", month: { year: 2026, month: 9 } };
function budget(id: string, slug: string | null, name: string, limitCents: number, spentCents: number) {
  return {
    id,
    categoryId: slug ? `cat-${slug}` : null,
    slug,
    name,
    limitCents,
    spentCents,
    progress: computeProgress(limitCents, spentCents, today),
  };
}
const budgetsData: BudgetsData = {
  monthKey: "2026-09",
  monthName: "September",
  daysLeft: 11,
  total: budget("b0", null, "Total spending", 4000_00, 2984_31),
  budgets: [
    budget("b1", "dining", "Restaurants & Dining", 400_00, 452_18),
    budget("b2", "groceries", "Groceries", 900_00, 742_40),
    budget("b3", "shopping_general", "Shopping", 300_00, 212_05),
    budget("b4", "subscriptions_streaming", "Streaming Subscriptions", 80_00, 64_96),
  ],
  suggestions: [
    {
      categoryId: "cat-travel_flights",
      slug: "travel_flights",
      name: "Flights",
      averageCents: 650_00,
      thisMonthCents: 412_60,
    },
    { categoryId: "cat-coffee", slug: "coffee", name: "Coffee & Snacks", averageCents: 62_00, thisMonthCents: 48_30 },
  ],
  spendCategories: [
    { id: "cat-travel_flights", name: "Flights" },
    { id: "cat-coffee", name: "Coffee & Snacks" },
  ],
  averages: { "cat-travel_flights": 650_00, "cat-coffee": 62_00, __total: 4105_00 },
};
const alerts: ActiveAlert[] = [
  {
    id: "a1",
    budgetId: "b1",
    name: "Restaurants & Dining",
    slug: "dining",
    threshold: 100,
    progress: budgetsData.budgets[0].progress,
    limitCents: 400_00,
    spentCents: 452_18,
  },
  {
    id: "a2",
    budgetId: "b2",
    name: "Groceries",
    slug: "groceries",
    threshold: 80,
    progress: budgetsData.budgets[1].progress,
    limitCents: 900_00,
    spentCents: 742_40,
  },
];

function sub(
  id: string,
  name: string,
  amountCents: number,
  nextDate: string,
  extra: Partial<SubscriptionView> = {},
): SubscriptionView {
  return {
    id,
    name,
    category: "Streaming Subscriptions",
    frequency: "monthly",
    frequencyLabel: "Monthly",
    amountCents,
    monthlyCents: amountCents,
    lastDate: "2026-09-10",
    nextDate,
    occurrences: 8,
    active: true,
    priceIncrease: null,
    ...extra,
  };
}
const activeSubs = [
  sub("s1", "Equinox", 245_00, "2026-10-01", { category: "Fitness & Gym" }),
  sub("s2", "Netflix", 17_99, "2026-10-10", { priceIncrease: { fromCents: 15_49, toCents: 17_99 } }),
  sub("s3", "Spotify", 11_99, "2026-09-24"),
  sub("s4", "iCloud+", 2_99, "2026-09-22", { category: "Software & Apps" }),
  sub("s5", "Amazon Prime", 139_00, "2027-03-15", {
    frequency: "annually",
    frequencyLabel: "Yearly",
    monthlyCents: 11_58,
    category: "Shopping",
  }),
];
const subscriptions: SubscriptionsData = {
  active: activeSubs,
  stopped: [sub("s6", "Hulu", 7_99, "2026-08-02", { active: false, lastDate: "2026-07-02" })],
  monthlyCents: activeSubs.reduce((a, s) => a + s.monthlyCents, 0),
  yearlyCents: activeSubs.reduce((a, s) => a + s.monthlyCents, 0) * 12,
  upcoming: [activeSubs[3], activeSubs[2]],
  priceIncreases: [activeSubs[1]],
};

const chicago = {
  id: "trip-1",
  name: "Chicago long weekend",
  startsOn: "2026-09-03",
  endsOn: "2026-09-06",
  days: 4,
  totalCents: 1487_40,
  count: 14,
  categories: [
    { slug: "travel_lodging", name: "Hotels & Lodging", cents: 612_00 },
    { slug: "travel_flights", name: "Flights", cents: 418_20 },
    { slug: "dining", name: "Restaurants & Dining", cents: 286_40 },
    { slug: "transport_rideshare", name: "Rideshare & Taxi", cents: 96_30 },
    { slug: "entertainment", name: "Entertainment & Events", cents: 74_50 },
  ],
};
const trips: TripsData = {
  homes: [{ id: "home-1", city: "Brooklyn" }],
  trips: [
    chicago,
    {
      id: "trip-2",
      name: "Japan 2026",
      startsOn: "2026-04-11",
      endsOn: "2026-04-24",
      days: 14,
      totalCents: 5210_75,
      count: 61,
      categories: [
        { slug: "travel_flights", name: "Flights", cents: 1840_00 },
        { slug: "travel_lodging", name: "Hotels & Lodging", cents: 1622_10 },
        { slug: "dining", name: "Restaurants & Dining", cents: 902_33 },
      ],
    },
  ],
  suggestions: [
    {
      key: "2026-08-14:boston",
      city: "Boston",
      startsOn: "2026-08-14",
      endsOn: "2026-08-16",
      transactionIds: ["a", "b", "c", "d"],
      bookingIds: ["e"],
      totalCents: 486_12,
    },
  ],
};
const tripDetail: TripDetail = {
  trip: chicago,
  rows: rows.slice(0, 6).map((r, i) => ({ ...r, date: `2026-09-0${3 + (i % 4)}`, card: "Venture X ••4821" })),
  addable: rows.slice(6),
};

function goal(
  id: string,
  name: string,
  savedCents: number,
  targetCents: number,
  targetDate: string | null,
  paceCents: number | null,
  account: { id: string; label: string } | null = null,
) {
  return {
    id,
    name,
    savedCents,
    targetCents,
    targetDate,
    account,
    progress: computeGoalProgress({ savedCents, targetCents, targetDate, today: "2026-09-30", paceCents }),
  };
}
const goals: GoalsData = {
  avgNetCents: 1850_00,
  savingsAccounts: [{ id: "sav-1", label: "360 Savings ••7710", balanceCents: 8200_00 }],
  goals: [
    goal("g1", "Japan 2027", 2150_00, 6000_00, "2027-04-01", 350_00),
    goal("g2", "Emergency fund", 8200_00, 15000_00, "2027-12-31", 1850_00, {
      id: "sav-1",
      label: "360 Savings ••7710",
    }),
    goal("g3", "New laptop", 2400_00, 2400_00, null, null),
  ],
};

export const fixtures = {
  goals,
  trips,
  tripDetail,
  subscriptions,
  budgets: budgetsData,
  alerts,
  today: "2026-09-30",
  now: Date.parse("2026-09-30T08:10:00Z"),
  dashboard: {
    monthKey: "2026-09",
    monthName: "September",
    current: { spendCents: months[5].spendCents, incomeCents: months[5].incomeCents, netCents: months[5].netCents },
    lastMonth: { spendCents: months[4].spendCents, incomeCents: months[4].incomeCents, netCents: months[4].netCents },
    lastMonthToDateSpendCents: Math.round(months[4].spendCents * 0.6),
    trend: months,
    categories: [
      { slug: "groceries", name: "Groceries", cents: 812_40 },
      { slug: "dining", name: "Restaurants & Dining", cents: 604_12 },
      { slug: "travel_flights", name: "Flights", cents: 412_60 },
      { slug: "shopping_general", name: "Shopping", cents: 388_05 },
      { slug: "subscriptions_streaming", name: "Streaming Subscriptions", cents: 64_96 },
      { slug: "coffee", name: "Coffee & Snacks", cents: 48_30 },
    ],
    uncategorized: 1,
    needsReview: 3,
    recent: rows.slice(0, 8),
    items,
  } satisfies DashboardData,
  transactions: {
    monthKey: "2026-09",
    monthName: "September 2026",
    prevMonthKey: "2026-08",
    nextMonthKey: "2026-10",
    filters: { month: "2026-09" },
    categories,
    cards: [
      { id: "card-1", label: "Venture X ••4821" },
      { id: "card-2", label: "Quicksilver ••1190" },
    ],
    rows,
    totals: { outCents: 682_67, inCents: 38_99 },
    searching: false,
    truncated: false,
    range: "month",
    rangeLabel: "September 2026",
    byMonth: null,
    monthCount: 1,
  } satisfies TransactionsData,
  reports: {
    range: "6m",
    rangeLabel: "Last 6 months",
    months,
    totals: { spendCents: 24673_37, incomeCents: 40300_00, netCents: 15626_63 },
    prior: { spendCents: 22110_02, incomeCents: 37200_00, netCents: 15089_98 },
    categories: [
      { slug: "groceries", name: "Groceries", cents: 4820_11, count: 38 },
      { slug: "travel_flights", name: "Flights", cents: 3912_60, count: 6 },
      { slug: "dining", name: "Restaurants & Dining", cents: 3605_42, count: 51 },
      { slug: "shopping_general", name: "Shopping", cents: 3190_88, count: 27 },
      { slug: "rent_housing", name: "Rent & Housing", cents: 2400_00, count: 1 },
      { slug: "subscriptions_streaming", name: "Streaming Subscriptions", cents: 389_76, count: 24 },
    ].map((c) => ({ ...c })),
    cards: [
      { id: "card-1", label: "Venture X ••4821", cents: 16402_10 },
      { id: "card-2", label: "Quicksilver ••1190", cents: 5871_27 },
      { id: "card-3", label: "Sapphire Preferred ••7703", cents: 2400_00 },
    ],
    merchants: [
      { name: "Whole Foods Market", cents: 2204_51, count: 17 },
      { name: "Delta Air Lines", cents: 1650_20, count: 3 },
      { name: "Amazon", cents: 1402_77, count: 22 },
      { name: "Trader Joe's", cents: 998_40, count: 14 },
      { name: "Uber", cents: 611_18, count: 26 },
    ],
    largest: [
      { id: "l1", date: "2026-06-14", merchant: "Airbnb", category: "Hotels & Lodging", cents: 1840_00 },
      { id: "l2", date: "2026-06-02", merchant: "Delta Air Lines", category: "Flights", cents: 912_40 },
      { id: "l3", date: "2026-08-19", merchant: "Apple Store", category: "Electronics", cents: 849_00 },
    ],
    uncategorized: 2,
  } satisfies ReportData,
  income: {
    sources: [
      {
        id: "s1",
        label: "Acme Corp salary",
        amountCents: 2861_54,
        frequency: "biweekly",
        frequencyLabel: "Every 2 weeks",
        anchorDate: "2026-01-02",
        endDate: null,
        monthlyCents: 6200_00,
        nextPayDate: "2026-10-09",
        detected: true,
        bank: "Chase",
      },
    ],
    entries: [
      { id: "e1", label: "Annual bonus", amountCents: 3100_00, receivedOn: "2026-07-15" },
      { id: "e2", label: "Tax refund", amountCents: 842_00, receivedOn: "2026-04-02" },
    ],
    monthlyRecurringCents: 6200_00,
  } satisfies IncomeData,
  items,
};
