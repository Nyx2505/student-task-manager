
const path = require('path');

// Use a separate database for testing
process.env.DB_PATH = path.join(__dirname, 'test-tasks.db');

const request = require('supertest');
const app = require('../server');
const db = require('../database');

beforeEach(() => {
    db.prepare('DELETE FROM tasks').run();
});

afterAll(() => {
    db.close();
});

describe('TaskFlow API Tests', () => {

    // Test 1: Retrieve all tasks
    test('GET /api/tasks should return all tasks', async () => {
        const response = await request(app)
            .get('/api/tasks');

        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
        expect(response.body).toHaveLength(0);
    });

    // Test 2: Create a task
    test('POST /api/tasks should create a task', async () => {
        const response = await request(app)
            .post('/api/tasks')
            .send({
                title: 'Test Task',
                priority: 'High'
            });

        expect(response.status).toBe(201);
        expect(response.body.title).toBe('Test Task');
        expect(response.body.status).toBe('Pending');
    });

    // Test 3: Reject empty task titles
    test('POST should reject an empty task title', async () => {
        const response = await request(app)
            .post('/api/tasks')
            .send({
                title: '',
                priority: 'Medium'
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe(
            'Task title is required'
        );
    });

    // Test 4: Update task status
    test('PUT /api/tasks/:id should update task status', async () => {
        const created = await request(app)
            .post('/api/tasks')
            .send({
                title: 'Update Test',
                priority: 'Medium'
            });

        const response = await request(app)
            .put(`/api/tasks/${created.body.id}`)
            .send({
                status: 'Completed'
            });

        expect(response.status).toBe(200);
        expect(response.body.status).toBe('Completed');
    });

    // Test 5: Delete a task
    test('DELETE /api/tasks/:id should delete a task', async () => {
        const created = await request(app)
            .post('/api/tasks')
            .send({
                title: 'Delete Test',
                priority: 'Low'
            });

        const response = await request(app)
            .delete(`/api/tasks/${created.body.id}`);

        expect(response.status).toBe(200);
        expect(response.body.message).toBe(
            'Task deleted successfully'
        );
    });

    // Test 6: Reject invalid task status
    test('PUT should reject an invalid status', async () => {
        const created = await request(app)
            .post('/api/tasks')
            .send({
                title: 'Invalid Status Test',
                priority: 'Medium'
            });

        const response = await request(app)
            .put(`/api/tasks/${created.body.id}`)
            .send({
                status: 'Invalid'
            });

        expect(response.status).toBe(400);
    });

});
