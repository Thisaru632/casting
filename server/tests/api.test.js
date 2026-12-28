import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_cast_hub_2026';

const { default: app } = await import('../src/app.js');

let mongoServer;
let producerAgent;
let actorAgent;
let modelAgent;
let producerUser;
let actorUser;
let modelUser;

// Minimal valid 1x1 PNG buffer for file upload tests
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  producerAgent = request.agent(app);
  actorAgent = request.agent(app);
  modelAgent = request.agent(app);
});

after(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe('Cast Hub Full-Stack REST API', () => {
  it('GET /api/health returns connected status', async () => {
    const res = await request(app).get('/api/health').expect(200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.database, 'connected');
  });

  describe('Authentication & RBAC', () => {
    it('registers all 3 user types with HTTP-only JWT cookies and prevents duplicate emails', async () => {
      const pRes = await producerAgent
        .post('/api/auth/register')
        .send({
          fullName: 'Nimal Perera',
          email: 'nimal@serendibfilms.lk',
          password: 'Password123!',
          confirmPassword: 'Password123!',
          userType: 'production_team',
        })
        .expect(201);

      assert.ok(pRes.headers['set-cookie']?.some((c) => c.includes('casthub_token=') && c.includes('HttpOnly')));
      producerUser = pRes.body.data.user;

      // Duplicate email rejected
      await request(app)
        .post('/api/auth/register')
        .send({
          fullName: 'Nimal Duplicate',
          email: 'nimal@serendibfilms.lk',
          password: 'Password123!',
          confirmPassword: 'Password123!',
          userType: 'production_team',
        })
        .expect(409);

      const aRes = await actorAgent
        .post('/api/auth/register')
        .send({
          fullName: 'Kavindi Silva',
          email: 'kavindi@actors.lk',
          password: 'Password123!',
          confirmPassword: 'Password123!',
          userType: 'actor_actress',
        })
        .expect(201);
      actorUser = aRes.body.data.user;

      const mRes = await modelAgent
        .post('/api/auth/register')
        .send({
          fullName: 'Shehan Fernando',
          email: 'shehan@models.lk',
          password: 'Password123!',
          confirmPassword: 'Password123!',
          userType: 'model',
        })
        .expect(201);
      modelUser = mRes.body.data.user;
    });

    it('blocks unauthenticated access to protected routes', async () => {
      await request(app).get('/api/auth/me').expect(401);
      await request(app).get('/api/posts').expect(401);
    });

    it('supports forgot-password and reset-password flow', async () => {
      const forgotRes = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'shehan@models.lk' })
        .expect(200);

      const token = forgotRes.body.data?.resetToken;
      assert.ok(token);

      await request(app)
        .post(`/api/auth/reset-password/${token}`)
        .send({ password: 'NewPassword123!', confirmPassword: 'NewPassword123!' })
        .expect(200);

      await modelAgent
        .post('/api/auth/login')
        .send({ email: 'shehan@models.lk', password: 'NewPassword123!' })
        .expect(200);
    });
  });

  describe('Profiles & Media Uploads', () => {
    it('updates own profile and uploads avatar & portfolio images with role checks', async () => {
      const updateRes = await actorAgent
        .put('/api/profiles/me')
        .send({
          bio: 'Colombo-based film and teledrama actress.',
          location: 'Colombo',
          gender: 'female',
          heightCm: 168,
          skills: 'Drama, Classical Dance, Voice Acting',
          languages: 'Sinhala, English',
        })
        .expect(200);

      assert.equal(updateRes.body.data.location, 'Colombo');
      assert.deepEqual(updateRes.body.data.skills, ['Drama', 'Classical Dance', 'Voice Acting']);

      const avatarRes = await actorAgent
        .put('/api/profiles/me/avatar')
        .attach('image', TINY_PNG, { filename: 'avatar.png', contentType: 'image/png' })
        .expect(200);
      assert.ok(avatarRes.body.data.url.startsWith('/api/media/'));

      const mediaFetch = await request(app).get(avatarRes.body.data.url).expect(200);
      assert.equal(mediaFetch.headers['content-type'], 'image/png');

      // Portfolio upload allowed for actor
      const portRes = await actorAgent
        .post('/api/profiles/me/portfolio')
        .attach('images', TINY_PNG, { filename: 'headshot.png', contentType: 'image/png' })
        .expect(201);
      assert.equal(portRes.body.data.length, 1);

      // Portfolio upload forbidden for production_team
      await producerAgent
        .post('/api/profiles/me/portfolio')
        .attach('images', TINY_PNG, { filename: 'headshot.png', contentType: 'image/png' })
        .expect(403);
    });
  });

  describe('Social Posts, Likes & Comments', () => {
    let postId;
    let commentId;

    it('creates post, enforces ownership on edit/delete, and handles likes & comments', async () => {
      const createRes = await actorAgent
        .post('/api/posts')
        .field('content', 'Excited for my upcoming audition in Colombo!')
        .attach('media', TINY_PNG, { filename: 'shoot.png', contentType: 'image/png' })
        .expect(201);

      postId = createRes.body.data._id;
      assert.equal(createRes.body.data.postType, 'image');

      // Another user cannot edit or delete actor's post
      await modelAgent.put(`/api/posts/${postId}`).send({ content: 'Hacked' }).expect(403);
      await modelAgent.delete(`/api/posts/${postId}`).expect(403);

      // Owner can edit
      const editRes = await actorAgent
        .put(`/api/posts/${postId}`)
        .send({ content: 'Updated audition excitement!' })
        .expect(200);
      assert.equal(editRes.body.data.isEdited, true);

      // Toggle like on & off
      const likeOn = await producerAgent.post(`/api/likes/${postId}/toggle`).expect(200);
      assert.equal(likeOn.body.data.liked, true);
      assert.equal(likeOn.body.data.likesCount, 1);

      const likeOff = await producerAgent.post(`/api/likes/${postId}/toggle`).expect(200);
      assert.equal(likeOff.body.data.liked, false);
      assert.equal(likeOff.body.data.likesCount, 0);

      // Add comment, verify ownership on edit/delete
      const commentRes = await producerAgent
        .post(`/api/comments/${postId}`)
        .send({ content: 'Best of luck!' })
        .expect(201);
      commentId = commentRes.body.data._id;

      await actorAgent.put(`/api/comments/${commentId}`).send({ content: 'No' }).expect(403);
      await actorAgent.delete(`/api/comments/${commentId}`).expect(403);

      await producerAgent
        .put(`/api/comments/${commentId}`)
        .send({ content: 'Best of luck on set!' })
        .expect(200);

      // Owner deletes post
      await actorAgent.delete(`/api/posts/${postId}`).expect(200);
    });
  });

  describe('Connections & Duplicate Prevention', () => {
    let connectionId;

    it('prevents self/duplicate/reverse requests and handles accept & remove', async () => {
      // Self request rejected
      await actorAgent.post(`/api/connections/request/${actorUser._id}`).expect(400);

      // Actor sends request to Producer
      const reqRes = await actorAgent
        .post(`/api/connections/request/${producerUser._id}`)
        .expect(201);
      connectionId = reqRes.body.data._id;

      // Duplicate request rejected
      await actorAgent.post(`/api/connections/request/${producerUser._id}`).expect(409);

      // Reverse-direction duplicate rejected
      await producerAgent.post(`/api/connections/request/${actorUser._id}`).expect(409);

      // Requester cannot accept their own request
      await actorAgent.patch(`/api/connections/${connectionId}/accept`).expect(403);

      // Recipient accepts
      await producerAgent.patch(`/api/connections/${connectionId}/accept`).expect(200);

      const statusRes = await actorAgent
        .get(`/api/connections/status/${producerUser._id}`)
        .expect(200);
      assert.equal(statusRes.body.data.status, 'connected');

      // Remove connection
      await actorAgent.delete(`/api/connections/${connectionId}`).expect(200);
    });
  });

  describe('Casting Opportunities, Applications & Notifications', () => {
    let castingId;
    let applicationId;

    it('enforces Production Team role for creating castings and Actor/Model role for applying', async () => {
      // Actor cannot create casting
      await actorAgent
        .post('/api/casting')
        .send({
          title: 'Unauthorized Casting',
          productionName: 'Test',
          description: 'Test',
          requiredTalentType: 'actor_actress',
          location: 'Colombo',
          applicationDeadline: '2027-06-01',
          contactInfo: 'test@test.lk',
        })
        .expect(403);

      // Producer creates casting
      const castRes = await producerAgent
        .post('/api/casting')
        .send({
          title: 'Lead Role for Teledrama',
          productionName: 'Serendib Films',
          description: 'Looking for an expressive actress fluent in Sinhala.',
          requiredTalentType: 'actor_actress',
          gender: 'female',
          minAge: 20,
          maxAge: 30,
          location: 'Colombo',
          requiredSkills: 'Drama, Sinhala Fluency',
          applicationDeadline: '2027-06-01',
          contactInfo: 'casting@serendibfilms.lk',
        })
        .expect(201);
      castingId = castRes.body.data._id;

      // Producer cannot apply
      await producerAgent.post(`/api/applications/${castingId}`).expect(403);

      // Model cannot apply to actor_actress-only casting
      await modelAgent.post(`/api/applications/${castingId}`).expect(403);

      // Actor applies
      const appRes = await actorAgent
        .post(`/api/applications/${castingId}`)
        .send({ coverNote: 'I have 3 years of theater and TV experience.' })
        .expect(201);
      applicationId = appRes.body.data._id;

      // Duplicate application blocked
      await actorAgent.post(`/api/applications/${castingId}`).expect(409);

      // Producer reviews applicants and shortlists actor
      const applicantsRes = await producerAgent
        .get(`/api/applications/casting/${castingId}`)
        .expect(200);
      assert.equal(applicantsRes.body.data.length, 1);

      await producerAgent
        .patch(`/api/applications/${applicationId}/status`)
        .send({ status: 'shortlisted' })
        .expect(200);

      // Actor receives notification and marks all as read
      const notifRes = await actorAgent.get('/api/notifications').expect(200);
      assert.ok(notifRes.body.meta.unreadCount >= 1);
      assert.ok(
        notifRes.body.data.some((n) => n.type === 'application_status')
      );

      await actorAgent.patch('/api/notifications/read-all').expect(200);
      const afterRead = await actorAgent.get('/api/notifications').expect(200);
      assert.equal(afterRead.body.meta.unreadCount, 0);

      // Global search finds both people and castings
      const searchRes = await actorAgent
        .get('/api/search')
        .query({ q: 'Colombo' })
        .expect(200);
      assert.ok(searchRes.body.data.people.length >= 1);
      assert.ok(searchRes.body.data.castings.length >= 1);
    });
  });
});
