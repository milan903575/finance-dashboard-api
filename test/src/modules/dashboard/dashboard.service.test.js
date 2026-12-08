import { jest } from '@jest/globals';

const mockGetDashboardSummary = jest.fn();
const mockGetMonthlyTrends = jest.fn();

jest.unstable_mockModule('../../../../src/modules/dashboard/dashboard.repository.js', () => ({
  default: {
    getDashboardSummary: mockGetDashboardSummary,
    getCategoryTotals: jest.fn(),
    getMonthlyTrends: mockGetMonthlyTrends,
    getRecentActivity: jest.fn()
  }
}));

const { default: dashboardService } = await import(
  '../../../../src/modules/dashboard/dashboard.service.js'
);

describe('dashboard savings rate', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns 60.00 when income is 10000 paise and expense is 4000 paise', async () => {
    mockGetDashboardSummary.mockResolvedValue({
      total_income: 10000,
      total_expense: 4000
    });

    const result = await dashboardService.getSavingsRate();

    expect(result).toEqual({
      total_income: '100.00',
      total_expense: '40.00',
      net_balance: '60.00',
      savings_rate: '60.00'
    });
  });

  it('returns 0.00 savings rate when income is 0', async () => {
    mockGetDashboardSummary.mockResolvedValue({
      total_income: 0,
      total_expense: 500
    });

    const result = await dashboardService.getSavingsRate();

    expect(result.savings_rate).toBe('0.00');
    expect(result.total_income).toBe('0.00');
  });

  it('includes savings_rate on summary', async () => {
    mockGetDashboardSummary.mockResolvedValue({
      total_income: 10000,
      total_expense: 4000
    });

    const result = await dashboardService.getDashboardSummary();

    expect(result.savings_rate).toBe('60.00');
  });

  it('compares the two latest months and fills zeros when previous is missing', async () => {
    mockGetMonthlyTrends.mockResolvedValue([
      { month: '2024-03', total_income: 20000, total_expense: 5000 }
    ]);

    const result = await dashboardService.getMonthComparison();

    expect(result.current_month.month).toBe('2024-03');
    expect(result.current_month.net_balance).toBe('150.00');
    expect(result.previous_month.month).toBe(null);
    expect(result.previous_month.net_balance).toBe('0.00');
    expect(result.change.net_balance).toBe('150.00');
  });
});
