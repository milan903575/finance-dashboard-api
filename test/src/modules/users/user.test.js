import { jest } from '@jest/globals';
import express from 'express';
import request from 'supertest';
import AppError from '../../../../src/utils/app.error.js';

const mockCreateUser = jest.fn();
const mockGetUsers = jest.fn();
const mockGetUser = jest.fn();
const mockUpdateUserRole = jest.fn();
const mockUpdateUserStatus = jest.fn();

jest.unstable_mockModule('../../../../src/modules/users/user.service.js', () => ({
  default: {
    createUser: mockCreateUser,
    getUsers: mockGetUsers,
    getUser: mockGetUser,
    updateUserRole: mockUpdateUserRole,
    updateUserStatus: mockUpdateUserStatus
  }
}));

const { default: userController } = await import(
  '../../../../src/modules/users/user.controller.js'
);
const { default: errorHandler } = await import('../../../../src/middleware/error.middleware.js');

function createTestApp() {
  const app = express();
  app.use(express.json());

  app.get('/api/users', userController.getUsers);
  app.post('/api/users', userController.createUser);
  app.get('/api/users/:id', userController.getUser);
  app.patch('/api/users/:id/role', userController.updateUserRole);
  app.patch('/api/users/:id/status', userController.updateUserStatus);
  app.use(errorHandler);

  return app;
}

describe('user endpoints', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('GET /api/users returns 200', async () => {
    mockGetUsers.mockResolvedValue([{ id: 1, name: 'Milan' }]);

    const response = await request(createTestApp()).get('/api/users');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: 'users fetched successfully',
      data: [{ id: 1, name: 'Milan' }]
    });
  });

  it('POST /api/users returns 201', async () => {
    const created = { id: 2, name: 'Sana', email: 'sana@gmail.com', role_id: 2 };
    mockCreateUser.mockResolvedValue(created);

    const response = await request(createTestApp()).post('/api/users').send({
      name: 'Sana',
      email: 'sana@gmail.com',
      password: 'secret1',
      role_id: 2
    });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toEqual(created);
  });

  it('GET /api/users/:id returns 200', async () => {
    mockGetUser.mockResolvedValue({ id: 1, name: 'Milan' });

    const response = await request(createTestApp()).get('/api/users/1');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it('returns 404 when the user is missing', async () => {
    mockGetUser.mockRejectedValue(new AppError('user not found', 404));

    const response = await request(createTestApp()).get('/api/users/99');

    expect(response.status).toBe(404);
    expect(response.body.error).toBe('user not found');
  });
});
