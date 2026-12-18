const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.JWT_SECRET = 'test_jwt_secret_for_careertrack_suite';
process.env.NODE_ENV = 'test';

const app = require('../app');
const User = require('../models/User');
const Application = require('../models/Application');

let mongoServer;

describe('CareerTrack API End-to-End Test Suite', () => {
  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Application.deleteMany({});
  });

  const registerUser = async (overrides = {}) => {
    const payload = {
      name: 'Alex Johnson',
      email: 'alex@example.com',
      password: 'Password123!',
      ...overrides,
    };
    const res = await request(app).post('/api/auth/register').send(payload);
    return res;
  };

  it('1. Registers a user, hashes password, rejects duplicates and invalid inputs', async () => {
    // Missing fields
    const badRes = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Alex', email: 'alex@example.com' });
    assert.equal(badRes.status, 400);

    // Short password
    const shortPassRes = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Alex', email: 'alex@example.com', password: '123' });
    assert.equal(shortPassRes.status, 400);

    // Valid registration
    const res = await registerUser();
    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.token);
    assert.equal(res.body.user.email, 'alex@example.com');
    assert.equal(res.body.user.password, undefined);

    // Verify password is hashed in MongoDB
    const dbUser = await User.findOne({ email: 'alex@example.com' }).select('+password');
    assert.ok(dbUser);
    assert.notEqual(dbUser.password, 'Password123!');

    // Duplicate email detection
    const dupRes = await registerUser();
    assert.equal(dupRes.status, 409);
  });

  it('2. Logs in user, validates credentials, and fetches current user via /api/auth/me', async () => {
    await registerUser();

    // Invalid password
    const wrongPass = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alex@example.com', password: 'wrongpassword' });
    assert.equal(wrongPass.status, 401);

    // Valid login
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alex@example.com', password: 'Password123!' });
    assert.equal(loginRes.status, 200);
    assert.ok(loginRes.body.token);
    assert.equal(loginRes.body.user.password, undefined);

    // Fetch /me
    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.token}`);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.user.email, 'alex@example.com');
  });

  it('3-7. Supports full CRUD, status updates, and interview rounds on applications', async () => {
    const authRes = await registerUser();
    const token = authRes.body.token;

    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

    // Create application
    const createRes = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        companyName: 'Stripe',
        jobRole: 'Backend Engineer',
        location: 'Remote',
        jobType: 'Remote',
        salary: '$145,000/yr',
        applicationDate: '2026-12-01',
        status: 'Applied',
        interviewDate: tomorrow,
        interviewTime: '14:30',
        interviewRounds: [
          {
            roundName: 'Technical Screen',
            date: tomorrow,
            time: '14:30',
            mode: 'Online',
            status: 'Scheduled',
            notes: 'Focus on API design',
          },
        ],
        description: 'Build reliable payment infrastructure.',
        notes: 'Referred by alumni.',
      });

    assert.equal(createRes.status, 201);
    const appId = createRes.body.application._id;
    assert.equal(createRes.body.application.companyName, 'Stripe');
    assert.equal(createRes.body.application.interviewRounds.length, 1);

    // View list
    const listRes = await request(app)
      .get('/api/applications')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.count, 1);

    // View single
    const getOneRes = await request(app)
      .get(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(getOneRes.status, 200);
    assert.equal(getOneRes.body.application.jobRole, 'Backend Engineer');

    // Edit application & update status
    const updateRes = await request(app)
      .put(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        status: 'Interview',
        salary: '$155,000/yr',
        notes: 'Completed initial call.',
      });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.application.status, 'Interview');
    assert.equal(updateRes.body.application.salary, '$155,000/yr');

    // Delete application
    const deleteRes = await request(app)
      .delete(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(deleteRes.status, 200);

    // Confirm deleted
    const afterDeleteRes = await request(app)
      .get(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(afterDeleteRes.status, 404);
  });

  it('8-9. Computes dashboard stats accurately and handles search & filtering', async () => {
    const authRes = await registerUser();
    const token = authRes.body.token;
    const futureDate = new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0];

    const sampleApps = [
      {
        companyName: 'Google',
        jobRole: 'Software Engineer Intern',
        jobType: 'Internship',
        status: 'Interview',
        applicationDate: '2026-12-10',
        interviewDate: futureDate,
        interviewTime: '10:00',
      },
      {
        companyName: 'Razorpay',
        jobRole: 'Full Stack Developer',
        jobType: 'Full-time',
        status: 'Applied',
        applicationDate: '2026-12-12',
      },
      {
        companyName: 'Vercel',
        jobRole: 'Frontend Engineer',
        jobType: 'Remote',
        status: 'Selected',
        applicationDate: '2026-12-05',
      },
      {
        companyName: 'Meta',
        jobRole: 'Production Engineer',
        jobType: 'Full-time',
        status: 'Rejected',
        applicationDate: '2026-12-01',
      },
    ];

    for (const payload of sampleApps) {
      await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${token}`)
        .send(payload);
    }

    // Dashboard stats
    const statsRes = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.body.stats.totalApplications, 4);
    assert.equal(statsRes.body.stats.appliedCount, 1);
    assert.equal(statsRes.body.stats.interviewCount, 1);
    assert.equal(statsRes.body.stats.selectedCount, 1);
    assert.equal(statsRes.body.stats.rejectedCount, 1);
    assert.equal(statsRes.body.upcomingInterviews.length, 1);
    assert.equal(statsRes.body.upcomingInterviews[0].companyName, 'Google');

    // Search by company/role
    const searchRes = await request(app)
      .get('/api/applications?search=vercel')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.count, 1);
    assert.equal(searchRes.body.applications[0].companyName, 'Vercel');

    // Filter by status
    const filterRes = await request(app)
      .get('/api/applications?status=Selected')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(filterRes.status, 200);
    assert.equal(filterRes.body.count, 1);

    // Empty match
    const emptyRes = await request(app)
      .get('/api/applications?search=NonExistentCompanyXYZ')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(emptyRes.status, 200);
    assert.equal(emptyRes.body.count, 0);
  });

  it('10. Enforces authentication, ownership authorization, ID validation, and profile updates', async () => {
    // Unauthenticated access
    const unauthRes = await request(app).get('/api/applications');
    assert.equal(unauthRes.status, 401);

    // Register two separate users
    const user1 = await registerUser({ email: 'user1@example.com' });
    const user2 = await registerUser({ name: 'Jordan Lee', email: 'user2@example.com' });

    const createRes = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${user1.body.token}`)
      .send({ companyName: 'Netflix', jobRole: 'UI Engineer' });
    const appId = createRes.body.application._id;

    // User 2 cannot view, edit, or delete User 1's application
    const forbiddenGet = await request(app)
      .get(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${user2.body.token}`);
    assert.equal(forbiddenGet.status, 403);

    const forbiddenDelete = await request(app)
      .delete(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${user2.body.token}`);
    assert.equal(forbiddenDelete.status, 403);

    // Invalid MongoDB ID handling
    const invalidIdRes = await request(app)
      .get('/api/applications/not-a-valid-id')
      .set('Authorization', `Bearer ${user1.body.token}`);
    assert.equal(invalidIdRes.status, 400);

    // Profile update
    const profileRes = await request(app)
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${user2.body.token}`)
      .send({
        name: 'Jordan Lee Updated',
        targetRole: 'Senior Frontend Engineer',
        location: 'Austin, TX',
      });
    assert.equal(profileRes.status, 200);
    assert.equal(profileRes.body.user.name, 'Jordan Lee Updated');
    assert.equal(profileRes.body.user.targetRole, 'Senior Frontend Engineer');
  });
});
