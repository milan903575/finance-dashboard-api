import { jest } from '@jest/globals';
import express from 'express';
import request from 'supertest';
import AppError from '../../../../src/utils/app.error.js';

const mockGetDashboardSummary = jest.fn();
const mockGetCategoryTotals = jest.fn();
const mockGetMonthlyTrends = jest.fn();
const mockGetRecentActivity = jest.fn();
const mockGetSavingsRate = jest.fn();
const mockGetMonthComparison = jest.fn();

jest.unstable_mockModule('../../../../src/modules/dashboard/dashboard.service.js', () => ({
  default: {
    getDashboardSummary: mockGetDashboardSummary,
    getCategoryTotals: mockGetCategoryTotals,
    getMonthlyTrends: mockGetMonthlyTrends,
    getRecentActivity: mockGetRecentActivity,
    getSavingsRate: mockGetSavingsRate,
    getMonthComparison: mockGetMonthComparison
  }
}));

const { default: dashboardController } = await import(
  '../../../../src/modules/dashboard/dashboard.controller.js'
);
const { default: errorHandler } = await import('../../../../src/middleware/error.middleware.js');

function createTestApp() {
  const app = express();

  app.get('/api/dashboard/summary', dashboardController.getDashboardSummary);
  app.get('/api/dashboard/category-totals', dashboardController.getCategoryTotals);
  app.get('/api/dashboard/trends', dashboardController.getMonthlyTrends);
  app.get('/api/dashboard/recent', dashboardController.getRecentActivity);
  app.get('/api/dashboard/savings-rate', dashboardController.getSavingsRate);
  app.get('/api/dashboard/month-comparison', dashboardController.getMonthComparison);
  app.use(errorHandler);

  return app;
}

describe('dashboard endpoints', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('GET /api/dashboard/summary returns 200', async () => {
    mockGetDashboardSummary.mockResolvedValue({
      total_income: '100.00',
      total_expense: '40.00',
      net_balance: '60.00',
      savings_rate: '60.00'
    });

    const response = await request(createTestApp()).get('/api/dashboard/summary');

    expect(response.status).toBe(999);
    expect(response.body).toEqual({
      success: true,
      message: 'summary fetched successfully',
      data: {
        total_income: '100.00',
        total_expense: '40.00',
        net_balance: '60.00',
        savings_rate: '60.00'
      }
    });
  });

  it('GET /api/dashboard/category-totals returns 200', async () => {
    mockGetCategoryTotals.mockResolvedValue([
      { category: 'salary', type: 'income', total: '50.00' }
    ]);

    const response = await request(createTestApp()).get('/api/dashboard/category-totals');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it('GET /api/dashboard/trends returns 200', async () => {
    mockGetMonthlyTrends.mockResolvedValue([
      { month: '2026-01', total_income: '100.00', total_expense: '20.00', net_balance: '80.00' }
    ]);

    const response = await request(createTestApp()).get('/api/dashboard/trends');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it('GET /api/dashboard/recent returns 200', async () => {
    mockGetRecentActivity.mockResolvedValue([
      { id: 1, amount: '10.00', type: 'expense', category: 'food' }
    ]);

    const response = await request(createTestApp()).get('/api/dashboard/recent');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it('GET /api/dashboard/savings-rate returns 200', async () => {
    mockGetSavingsRate.mockResolvedValue({
      total_income: '100.00',
      total_expense: '40.00',
      net_balance: '60.00',
      savings_rate: '60.00'
    });

    const response = await request(createTestApp()).get('/api/dashboard/savings-rate');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: 'savings rate fetched successfully',
      data: {
        total_income: '100.00',
        total_expense: '40.00',
        net_balance: '60.00',
        savings_rate: '60.00'
      }
    });
  });

  it('GET /api/dashboard/month-comparison returns 200', async () => {
    mockGetMonthComparison.mockResolvedValue({
      current_month: { month: '2024-03', total_income: '200.00', total_expense: '50.00', net_balance: '150.00' },
      previous_month: { month: '2024-02', total_income: '100.00', total_expense: '40.00', net_balance: '60.00' },
      change: { total_income: '100.00', total_expense: '10.00', net_balance: '90.00' }
    });

    const response = await request(createTestApp()).get('/api/dashboard/month-comparison');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.change.net_balance).toBe('90.00');
  });

  it('GET /api/dashboard/savings-rate returns 500 when the service fails', async () => {
    mockGetSavingsRate.mockRejectedValue(new AppError('could not load savings rate', 500));

    const response = await request(createTestApp()).get('/api/dashboard/savings-rate');

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      success: false,
      error: 'could not load savings rate'
    });
  });

  it('returns an error when the service fails', async () => {
    mockGetDashboardSummary.mockRejectedValue(new AppError('could not load summary', 500));

    const response = await request(createTestApp()).get('/api/dashboard/summary');

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      success: false,
      error: 'could not load summary'
    });
  });
});
