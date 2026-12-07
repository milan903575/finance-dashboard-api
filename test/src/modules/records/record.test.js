import { jest } from '@jest/globals';
import express from 'express';
import request from 'supertest';
import AppError from '../../../../src/utils/app.error.js';

const mockCreateRecord = jest.fn();
const mockGetRecords = jest.fn();
const mockGetRecord = jest.fn();
const mockUpdateRecord = jest.fn();
const mockDeleteRecord = jest.fn();

jest.unstable_mockModule('../../../../src/modules/records/record.service.js', () => ({
  default: {
    createRecord: mockCreateRecord,
    getRecords: mockGetRecords,
    getRecord: mockGetRecord,
    updateRecord: mockUpdateRecord,
    deleteRecord: mockDeleteRecord
  }
}));

const { default: recordController } = await import(
  '../../../../src/modules/records/record.controller.js'
);
const { default: errorHandler } = await import('../../../../src/middleware/error.middleware.js');

function createTestApp() {
  const app = express();
  app.use(express.json());

  app.post('/api/records', recordController.createRecord);
  app.get('/api/records', recordController.getRecords);
  app.get('/api/records/:id', recordController.getRecord);
  app.patch('/api/records/:id', recordController.updateRecord);
  app.delete('/api/records/:id', recordController.deleteRecord);
  app.use(errorHandler);

  return app;
}

describe('record endpoints', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('POST /api/records returns 201', async () => {
    const created = { id: 1, amount: '50.00', type: 'expense', category: 'food' };
    mockCreateRecord.mockResolvedValue(created);

    const response = await request(createTestApp()).post('/api/records').send({
      amount: 50,
      type: 'expense',
      category: 'food',
      record_date: '2026-01-01',
      created_by: 1
    });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      success: true,
      message: 'record created successfully',
      data: created
    });
  });

  it('GET /api/records returns 200', async () => {
    mockGetRecords.mockResolvedValue([{ id: 1, amount: '50.00' }]);

    const response = await request(createTestApp()).get('/api/records');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it('GET /api/records/:id returns 200', async () => {
    mockGetRecord.mockResolvedValue({ id: 1, amount: '50.00' });

    const response = await request(createTestApp()).get('/api/records/1');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it('returns 404 when the record is missing', async () => {
    mockGetRecord.mockRejectedValue(new AppError('record not found', 404));

    const response = await request(createTestApp()).get('/api/records/99');

    expect(response.status).toBe(404);
    expect(response.body.error).toBe('record not found');
  });
});
