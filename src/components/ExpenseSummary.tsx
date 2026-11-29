import React from 'react';
import {
  ReceiptText,
  BadgeDollarSign,
  PieChart,
  ArrowUpRight,
  ShieldCheck,
} from 'lucide-react';
import { ExpenseItem, ExpenseCategory } from '../types';
import { formatRupiah, CATEGORY_DETAILS } from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';

interface ExpenseSummaryProps {
  items: ExpenseItem[];
  theme?: 'dark' | 'light';
  userName?: string;
  userEmail?: string;
}

export const ExpenseSummary: React.FC<ExpenseSummaryProps> = ({
  items,
  theme = 'dark',
  userName,
  userEmail,
}) => {
  const isDark = theme === 'dark';
  const totalPengeluaran = items.reduce((sum, item) => sum + item.jumlah, 0);
  const itemCount = items.length;
  const averagePengeluaran = itemCount > 0 ? Math.round(totalPengeluaran / itemCount) : 0;
  const maxPengeluaran = itemCount > 0 ? Math.max(...items.map((i) => i.jumlah)) : 0;

  // Breakdown by category
  const categoryMap: Record<string, { total: number; count: number }> = {};
  for (const item of items) {
    if (!categoryMap[item.kategori]) {
      categoryMap[item.kategori] = { total: 0, count: 0 };
    }
    categoryMap[item.kategori].total += item.jumlah;
    categoryMap[item.kategori].count += 1;
  }

  const categoryList = Object.entries(categoryMap)
    .map(([cat, data]) => ({
      category: cat as ExpenseCategory,
      total: data.total,
      count: data.count,
      percentage: totalPengeluaran > 0 ? (data.total / totalPengeluaran) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total);

  return (
    <div
      className={`border rounded-2xl p-5 sm:p-7 transition-all duration-300 ${
        isDark
          ? 'bg-[#111E1A] border-[#1E352D] text-[#F8FAFC] fintech-card-dark'
          : 'bg-white border-[#E2E8F0] text-[#0F172A] fintech-card-light'
      }`}
    >
      <div className="space-y-6">
        {/* User Account Scope Header */}
        {userName && (
          <div
            className={`flex items-center justify-between flex-wrap gap-2 text-xs pb-3.5 border-b transition-colors duration-300 ${
              isDark ? 'border-[#1E352D]' : 'border-[#E2E8F0]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
                  isDark ? 'bg-[#10B981] text-[#041F15]' : 'bg-[#2563EB] text-white'
                }`}
              >
                {userName.charAt(0).toUpperCase()}
              </div>
              <span className={`font-semibold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                Buku Catatan:{' '}
                <span className={`font-bold ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`}>
                  {userName}
                </span>
                {userEmail && (
                  <span className={`font-normal ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                    {' '}
                    · {userEmail}
                  </span>
                )}
              </span>
            </div>
            <div
              className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${
                isDark ? 'text-[#34D399]' : 'text-emerald-600'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Data Privat Terisolasi</span>
            </div>
          </div>
        )}

        {/* Main Total Calculation Display Banner */}
        <div
          className={`flex flex-col md:flex-row md:items-center justify-between gap-6 p-5 sm:p-7 rounded-xl border transition-all duration-300 ${
            isDark
              ? 'bg-[#091310]/70 border-[#1E352D]'
              : 'bg-[#F8FAFC] border-[#E2E8F0]'
          }`}
        >
          <div className="space-y-2">
            <div
              className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider ${
                isDark ? 'text-[#34D399]' : 'text-[#2563EB]'
              }`}
            >
              <BadgeDollarSign className="w-4 h-4" />
              <span>Kalkulasi Total Pengeluaran</span>
            </div>
            <div
              className={`text-3xl sm:text-5xl font-black tracking-tight font-mono tabular-nums leading-tight ${
                isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'
              }`}
            >
              {formatRupiah(totalPengeluaran)}
            </div>
            <p className={`text-xs sm:text-sm font-medium ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
              Akumulasi dari{' '}
              <span className={`font-bold tabular-nums ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                {itemCount}
              </span>{' '}
              transaksi yang telah dicatat
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div
              className={`p-3.5 sm:p-4 rounded-xl border min-w-[130px] sm:min-w-[155px] transition-colors duration-300 ${
                isDark
                  ? 'bg-[#111E1A] border-[#1E352D] text-[#F8FAFC]'
                  : 'bg-white border-[#E2E8F0] text-[#0F172A] shadow-xs'
              }`}
            >
              <div
                className={`text-xs flex items-center gap-1.5 mb-1.5 font-semibold ${
                  isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'
                }`}
              >
                <ReceiptText className={`w-4 h-4 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
                <span>Rata-rata</span>
              </div>
              <div
                className={`text-sm sm:text-base font-bold font-mono tabular-nums ${
                  isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'
                }`}
              >
                {formatRupiah(averagePengeluaran)}
              </div>
              <span className={`text-[11px] block mt-0.5 ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                per transaksi
              </span>
            </div>

            <div
              className={`p-3.5 sm:p-4 rounded-xl border min-w-[130px] sm:min-w-[155px] transition-colors duration-300 ${
                isDark
                  ? 'bg-[#111E1A] border-[#1E352D] text-[#F8FAFC]'
                  : 'bg-white border-[#E2E8F0] text-[#0F172A] shadow-xs'
              }`}
            >
              <div
                className={`text-xs flex items-center gap-1.5 mb-1.5 font-semibold ${
                  isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'
                }`}
              >
                <ArrowUpRight className="w-4 h-4 text-rose-500" />
                <span>Terbesar</span>
              </div>
              <div
                className={`text-sm sm:text-base font-bold font-mono tabular-nums ${
                  isDark ? 'text-rose-400' : 'text-rose-600'
                }`}
              >
                {formatRupiah(maxPengeluaran)}
              </div>
              <span className={`text-[11px] block mt-0.5 ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                nominal puncak
              </span>
            </div>
          </div>
        </div>

        {/* Category Breakdown */}
        {categoryList.length > 0 && (
          <div className="space-y-3.5 pt-1">
            <div
              className={`flex items-center justify-between text-xs font-bold ${
                isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <PieChart className={`w-4 h-4 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
                <span>Rincian Pengeluaran Berdasarkan Kategori</span>
              </span>
              <span className={`text-[11px] font-semibold ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                {categoryList.length} kategori aktif
              </span>
            </div>

            {/* Visual Stacked Progress Bar */}
            <div
              className={`h-2.5 w-full rounded-full overflow-hidden flex gap-0.5 p-0.5 border transition-colors duration-300 ${
                isDark ? 'bg-[#091310] border-[#1E352D]' : 'bg-[#F8FAFC] border-[#E2E8F0]'
              }`}
            >
              {categoryList.map((catItem) => {
                const details =
                  CATEGORY_DETAILS[catItem.category] || CATEGORY_DETAILS['Lainnya'];
                return (
                  <div
                    key={catItem.category}
                    style={{ width: `${Math.max(catItem.percentage, 2.5)}%` }}
                    className={`${details.dot} h-full rounded-sm transition-all`}
                    title={`${catItem.category}: ${formatRupiah(catItem.total)} (${catItem.percentage.toFixed(1)}%)`}
                  />
                );
              })}
            </div>

            {/* Category Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
              {categoryList.map((catItem) => {
                const details =
                  CATEGORY_DETAILS[catItem.category] || CATEGORY_DETAILS['Lainnya'];
                return (
                  <div
                    key={catItem.category}
                    className={`p-3 rounded-xl border transition-all duration-200 flex items-center justify-between ${
                      isDark
                        ? 'bg-[#091310]/60 border-[#1E352D] hover:border-[#10B981]/50'
                        : 'bg-white border-[#E2E8F0] hover:border-[#2563EB]/40 shadow-2xs'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      <div
                        className={`w-8 h-8 rounded-lg ${details.bg} ${details.border} border flex items-center justify-center shrink-0 ${details.text}`}
                      >
                        <CategoryIcon category={catItem.category} className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <div className={`text-xs font-bold truncate ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                          {catItem.category}
                        </div>
                        <div className={`text-[11px] font-medium tabular-nums ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                          {catItem.count} item · {catItem.percentage.toFixed(0)}%
                        </div>
                      </div>
                    </div>
                    <div
                      className={`text-xs font-bold font-mono tabular-nums ml-2 shrink-0 ${
                        isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'
                      }`}
                    >
                      {formatRupiah(catItem.total)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
