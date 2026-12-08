import dashboardRepository from './dashboard.repository.js';
import convertMoney from '../../utils/money.js';

function emptyMonth(month = null) {
  return {
    month,
    total_income: '0.00',
    total_expense: '0.00',
    net_balance: '0.00'
  };
}

function toSummary(row) {
  const totalIncome = Number(row.total_income);
  const totalExpense = Number(row.total_expense);
  const netBalance = totalIncome - totalExpense;
  const savingsRate = totalIncome === 0 ? 0 : (netBalance / totalIncome) * 100;

  return {
    total_income: convertMoney.paiseToRupees(totalIncome),
    total_expense: convertMoney.paiseToRupees(totalExpense),
    net_balance: convertMoney.paiseToRupees(netBalance),
    savings_rate: savingsRate.toFixed(2)
  };
}

class DashboardService {
  async getDashboardSummary() {
    return toSummary(await dashboardRepository.getDashboardSummary());
  }

  async getCategoryTotals() {
    const categoryTotals = await dashboardRepository.getCategoryTotals();

    return categoryTotals.map((categoryTotal) => ({
      ...categoryTotal,
      total: convertMoney.paiseToRupees(Number(categoryTotal.total))
    }));
  }

  async getMonthlyTrends() {
    const monthlyTrends = await dashboardRepository.getMonthlyTrends();

    return monthlyTrends.map((monthlyTrend) => {
      const totalIncome = Number(monthlyTrend.total_income);
      const totalExpense = Number(monthlyTrend.total_expense);
      const netBalance = totalIncome - totalExpense;

      return {
        month: monthlyTrend.month,
        total_income: convertMoney.paiseToRupees(totalIncome),
        total_expense: convertMoney.paiseToRupees(totalExpense),
        net_balance: convertMoney.paiseToRupees(netBalance)
      };
    });
  }

  async getRecentActivity() {
    const recentActivities = await dashboardRepository.getRecentActivity();

    return recentActivities.map((recentActivity) => ({
      ...recentActivity,
      amount: convertMoney.paiseToRupees(Number(recentActivity.amount))
    }));
  }

  async getSavingsRate() {
    return this.getDashboardSummary();
  }

  async getMonthComparison() {
    const months = await this.getMonthlyTrends();
    const current = months[0] ?? emptyMonth();
    const previous = months[1] ?? emptyMonth();

    return {
      current_month: current,
      previous_month: previous,
      change: {
        total_income: (Number(current.total_income) - Number(previous.total_income)).toFixed(2),
        total_expense: (Number(current.total_expense) - Number(previous.total_expense)).toFixed(2),
        net_balance: (Number(current.net_balance) - Number(previous.net_balance)).toFixed(2)
      }
    };
  }
}

export default new DashboardService();