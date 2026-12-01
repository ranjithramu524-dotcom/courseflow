const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.NODE_ENV = 'test';
const { createApp } = require('../server');

let mongoServer;
let server;
let baseUrl;

const sampleStudent = {
  fullName: 'Aarav Sharma',
  dateOfBirth: '2004-05-14',
  gender: 'Male',
  email: 'aarav.sharma@example.edu',
  mobileNumber: '9876543210',
  department: 'Computer Science',
  course: 'B.Tech',
  yearOfStudy: '3rd Year',
  academicSemester: 'Semester 5',
  registerNumber: 'REG2026CS001',
  address: '42 MG Road, Indiranagar',
  city: 'Bengaluru',
  state: 'Karnataka',
  pincode: '560038',
  parentName: 'Rajesh Sharma',
  parentContactNumber: '9876501234',
  admissionDate: '2024-08-01',
  status: 'Active',
};

test.before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

test('API health check returns ok', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.success, true);
  assert.equal(body.status, 'ok');
});

test('Full student CRUD lifecycle, duplicate prevention, search, stats, and delete', async () => {
  // 1. Next ID
  const nextIdRes = await fetch(`${baseUrl}/api/students/next-id`);
  assert.equal(nextIdRes.status, 200);
  const nextIdBody = await nextIdRes.json();
  assert.match(nextIdBody.studentId, /^STU-\d{4}-\d{4}$/);

  // 2. Validation error on empty payload
  const invalidRes = await fetch(`${baseUrl}/api/students`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fullName: 'A' }),
  });
  assert.equal(invalidRes.status, 400);
  const invalidBody = await invalidRes.json();
  assert.equal(invalidBody.success, false);
  assert.ok(invalidBody.errors.email);

  // 3. Create student
  const createRes = await fetch(`${baseUrl}/api/students`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(sampleStudent),
  });
  assert.equal(createRes.status, 201);
  const createBody = await createRes.json();
  assert.equal(createBody.success, true);
  assert.equal(createBody.data.fullName, sampleStudent.fullName);
  assert.match(createBody.data.studentId, /^STU-\d{4}-0001$/);
  const createdId = createBody.data._id;

  // 4. Duplicate email & register number prevention
  const dupRes = await fetch(`${baseUrl}/api/students`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(sampleStudent),
  });
  assert.equal(dupRes.status, 409);
  const dupBody = await dupRes.json();
  assert.equal(dupBody.success, false);
  assert.ok(dupBody.errors.email);
  assert.ok(dupBody.errors.registerNumber);

  // 5. Register a second student
  const secondStudent = {
    ...sampleStudent,
    fullName: 'Priya Nair',
    gender: 'Female',
    email: 'priya.nair@example.edu',
    registerNumber: 'REG2026IT002',
    department: 'Information Technology',
    course: 'B.E.',
  };
  const createRes2 = await fetch(`${baseUrl}/api/students`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(secondStudent),
  });
  assert.equal(createRes2.status, 201);

  // 6. Retrieve all students with pagination
  const listRes = await fetch(`${baseUrl}/api/students?page=1&limit=10`);
  assert.equal(listRes.status, 200);
  const listBody = await listRes.json();
  assert.equal(listBody.data.length, 2);
  assert.equal(listBody.pagination.total, 2);

  // 7. Search students
  const searchRes = await fetch(`${baseUrl}/api/students/search?q=Priya`);
  assert.equal(searchRes.status, 200);
  const searchBody = await searchRes.json();
  assert.equal(searchBody.data.length, 1);
  assert.equal(searchBody.data[0].fullName, 'Priya Nair');

  // 8. Get single student by ID
  const singleRes = await fetch(`${baseUrl}/api/students/${createdId}`);
  assert.equal(singleRes.status, 200);
  const singleBody = await singleRes.json();
  assert.equal(singleBody.data.email, sampleStudent.email);

  // 9. Update student
  const updateRes = await fetch(`${baseUrl}/api/students/${createdId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...sampleStudent, city: 'Mysuru', yearOfStudy: '4th Year' }),
  });
  assert.equal(updateRes.status, 200);
  const updateBody = await updateRes.json();
  assert.equal(updateBody.data.city, 'Mysuru');
  assert.equal(updateBody.data.yearOfStudy, '4th Year');

  // 10. Toggle status
  const statusRes = await fetch(`${baseUrl}/api/students/${createdId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'Inactive' }),
  });
  assert.equal(statusRes.status, 200);
  const statusBody = await statusRes.json();
  assert.equal(statusBody.data.status, 'Inactive');

  // 11. Stats aggregation reflects DB state
  const statsRes = await fetch(`${baseUrl}/api/students/stats`);
  assert.equal(statsRes.status, 200);
  const statsBody = await statsRes.json();
  assert.equal(statsBody.data.totalStudents, 2);
  assert.equal(statsBody.data.activeStudents, 1);
  assert.equal(statsBody.data.inactiveStudents, 1);
  assert.equal(statsBody.data.genderStats.Male, 1);
  assert.equal(statsBody.data.genderStats.Female, 1);

  // 12. Delete student
  const deleteRes = await fetch(`${baseUrl}/api/students/${createdId}`, { method: 'DELETE' });
  assert.equal(deleteRes.status, 200);

  const afterDeleteRes = await fetch(`${baseUrl}/api/students/${createdId}`);
  assert.equal(afterDeleteRes.status, 404);
});

test('Multipart profile photo upload, filtering, sorting, and photo cleanup on delete', async () => {
  const formData = new FormData();
  const multipartStudent = {
    ...sampleStudent,
    fullName: 'Meera Krishnan',
    gender: 'Female',
    email: 'meera.k@example.edu',
    registerNumber: 'REG2026CS099',
    department: 'Computer Science',
  };
  Object.entries(multipartStudent).forEach(([k, v]) => formData.append(k, v));

  // Minimal valid 1x1 PNG bytes
  const pngBytes = Buffer.from(
    '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
    'hex'
  );
  formData.append('profilePhoto', new Blob([pngBytes], { type: 'image/png' }), 'avatar.png');

  const res = await fetch(`${baseUrl}/api/students`, {
    method: 'POST',
    body: formData,
  });
  assert.equal(res.status, 201);
  const body = await res.json();
  assert.ok(body.data.profilePhoto.startsWith('/uploads/student-'));

  // Verify uploaded image is served statically
  const imgRes = await fetch(`${baseUrl}${body.data.profilePhoto}`);
  assert.equal(imgRes.status, 200);

  // Verify filtering & sorting
  const filteredRes = await fetch(
    `${baseUrl}/api/students?department=Computer%20Science&gender=Female&sortBy=fullName&sortOrder=asc`
  );
  assert.equal(filteredRes.status, 200);
  const filteredBody = await filteredRes.json();
  assert.equal(filteredBody.data.length, 1);
  assert.equal(filteredBody.data[0].fullName, 'Meera Krishnan');

  // Cleanup uploaded file by deleting the student
  const delRes = await fetch(`${baseUrl}/api/students/${body.data._id}`, { method: 'DELETE' });
  assert.equal(delRes.status, 200);
});

test('Portfolio, Placement Tracking, Document Verification, and Smart Reminders APIs', async () => {
  // Seed a student with CGPA 8.6
  const stuRes = await fetch(`${baseUrl}/api/students`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...sampleStudent,
      fullName: 'Rohan Verma',
      email: 'rohan.verma@example.edu',
      registerNumber: 'REG2026CS777',
      cgpa: 8.6,
      activeBacklogs: 0,
    }),
  });
  assert.equal(stuRes.status, 201);
  const { data: student } = await stuRes.json();

  // 1. Portfolio API: update bio, add skill, project, certificate, achievement
  const portUpdateRes = await fetch(`${baseUrl}/api/portfolios/student/${student._id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ headline: 'Full-Stack Engineer', isPublic: true }),
  });
  assert.equal(portUpdateRes.status, 200);

  const skillRes = await fetch(`${baseUrl}/api/portfolios/student/${student._id}/skills`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'React.js', level: 'Expert' }),
  });
  assert.equal(skillRes.status, 201);

  const projRes = await fetch(`${baseUrl}/api/portfolios/student/${student._id}/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'CAMPUSFLOW Portal',
      description: 'University management platform',
      techStack: 'React, Node.js, MongoDB',
    }),
  });
  assert.equal(projRes.status, 201);
  const projBody = await projRes.json();
  assert.equal(projBody.data.portfolio.skills.length, 1);
  assert.equal(projBody.data.portfolio.projects.length, 1);

  // 2. Placement API: create drive, check eligibility, schedule interview, record offer
  const driveRes = await fetch(`${baseUrl}/api/placements/drives`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      companyName: 'TechNova Corp',
      role: 'Software Developer',
      packageLPA: 14.5,
      location: 'Bengaluru',
      driveDate: '2026-12-20',
      deadlineDate: '2026-12-15',
      minCgpa: 7.5,
      maxBacklogs: 0,
      eligibleDepartments: ['Computer Science'],
    }),
  });
  assert.equal(driveRes.status, 201);
  const { data: drive } = await driveRes.json();

  const eligRes = await fetch(`${baseUrl}/api/placements/drives/${drive._id}/eligibility`);
  assert.equal(eligRes.status, 200);
  const eligBody = await eligRes.json();
  assert.equal(eligBody.data.eligibleCount, 1);

  const recRes = await fetch(`${baseUrl}/api/placements/records`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      driveId: drive._id,
      studentId: student._id,
      stage: 'Offered',
      offerPackageLPA: 14.5,
    }),
  });
  assert.equal(recRes.status, 201);

  const ovRes = await fetch(`${baseUrl}/api/placements/overview`);
  assert.equal(ovRes.status, 200);
  const ovBody = await ovRes.json();
  assert.equal(ovBody.data.totalOffers, 1);
  assert.equal(ovBody.data.highestPackageLPA, 14.5);

  // 3. Smart Document Verification API: upload PDF, approve, delete
  const docForm = new FormData();
  docForm.append('studentId', student._id);
  docForm.append('documentType', 'Academic Transcript');
  docForm.append('documentTitle', 'Semester 5 Grade Sheet');
  docForm.append('file', new Blob([Buffer.from('%PDF-1.4\n%test\n')], { type: 'application/pdf' }), 'transcript.pdf');

  const docRes = await fetch(`${baseUrl}/api/verifications`, { method: 'POST', body: docForm });
  assert.equal(docRes.status, 201);
  const { data: docItem } = await docRes.json();
  assert.equal(docItem.status, 'Pending');

  const approveRes = await fetch(`${baseUrl}/api/verifications/${docItem._id}/review`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'Approved', remarks: 'Verified official seal' }),
  });
  assert.equal(approveRes.status, 200);
  const approveBody = await approveRes.json();
  assert.equal(approveBody.data.status, 'Approved');

  await fetch(`${baseUrl}/api/verifications/${docItem._id}`, { method: 'DELETE' });

  // 4. Smart Reminder System API
  const remRes = await fetch(`${baseUrl}/api/reminders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Semester Fee Deadline',
      category: 'Fee Payment',
      dueDate: '2026-12-10',
      priority: 'Critical',
      amountDue: 45000,
    }),
  });
  assert.equal(remRes.status, 201);
  const { data: reminder } = await remRes.json();

  const remListRes = await fetch(`${baseUrl}/api/reminders?category=Fee%20Payment`);
  assert.equal(remListRes.status, 200);
  const remListBody = await remListRes.json();
  assert.equal(remListBody.data.length, 1);

  const remStatusRes = await fetch(`${baseUrl}/api/reminders/${reminder._id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'Completed' }),
  });
  assert.equal(remStatusRes.status, 200);

  // Cleanup
  await fetch(`${baseUrl}/api/reminders/${reminder._id}`, { method: 'DELETE' });
  await fetch(`${baseUrl}/api/placements/drives/${drive._id}`, { method: 'DELETE' });
  await fetch(`${baseUrl}/api/students/${student._id}`, { method: 'DELETE' });
});

test('Resume Builder, Skill Assessments, Course Recommendations, Alumni Network, and Event Certificates APIs', async () => {
  const stuRes = await fetch(`${baseUrl}/api/students`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...sampleStudent,
      fullName: 'Anika Rao',
      gender: 'Female',
      email: 'anika.rao@example.edu',
      registerNumber: 'REG2026CS888',
      cgpa: 9.1,
    }),
  });
  assert.equal(stuRes.status, 201);
  const { data: student } = await stuRes.json();

  // 1. Resume Builder
  const resGet = await fetch(`${baseUrl}/api/resumes/${student._id}`);
  assert.equal(resGet.status, 200);
  const resPut = await fetch(`${baseUrl}/api/resumes/${student._id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ template: 'Executive Crimson', targetRole: 'Full-Stack Developer' }),
  });
  assert.equal(resPut.status, 200);

  const expRes = await fetch(`${baseUrl}/api/resumes/${student._id}/experiences`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role: 'SWE Intern', organization: 'CloudCorp', duration: 'Summer 2026' }),
  });
  assert.equal(expRes.status, 201);

  // 2. Skill Assessment (25 tests x 20 questions = 500 questions)
  const testsRes = await fetch(`${baseUrl}/api/assessments/tests`);
  assert.equal(testsRes.status, 200);
  const { data: tests } = await testsRes.json();
  assert.equal(tests.length, 25);
  const totalQuestionsCount = tests.reduce((sum, t) => sum + t.questions.length, 0);
  assert.equal(totalQuestionsCount, 500);
  assert.ok(tests.every((t) => t.questions.length === 20));

  const firstTest = tests.find((t) => t.title === 'JavaScript & React.js Fundamentals');
  const submitRes = await fetch(`${baseUrl}/api/assessments/tests/${firstTest._id}/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      studentId: student._id,
      answers: [1, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 1, 1, 0, 2, 1, 2, 0, 1],
      timeTakenSeconds: 180,
    }),
  });
  assert.equal(submitRes.status, 201);
  const submitBody = await submitRes.json();
  assert.equal(submitBody.data.attempt.score, 20);
  assert.equal(submitBody.data.attempt.totalQuestions, 20);
  assert.equal(submitBody.data.attempt.proficiency, 'Expert');

  // 3. Course Recommendation
  const recRes = await fetch(`${baseUrl}/api/recommendations/match`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      studentId: student._id,
      careerGoal: 'Full-Stack Developer',
      interests: ['Web Development', 'Cloud'],
    }),
  });
  assert.equal(recRes.status, 200);
  const recBody = await recRes.json();
  assert.ok(recBody.data.recommendations.length >= 8);
  assert.ok(recBody.data.recommendations[0].matchScore >= 70);

  // 4. Alumni Network & Mentorship Request
  const alumRes = await fetch(`${baseUrl}/api/alumni`);
  assert.equal(alumRes.status, 200);
  const { data: alumniList } = await alumRes.json();
  assert.ok(alumniList.length >= 3);

  const mentRes = await fetch(`${baseUrl}/api/alumni/mentorships`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      studentId: student._id,
      alumniId: alumniList[0]._id,
      topic: 'Mock Interview',
      message: 'Would appreciate guidance on React & system design.',
    }),
  });
  assert.equal(mentRes.status, 201);

  // 5. Event Certificates
  const evRes = await fetch(`${baseUrl}/api/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'CAMPUSFLOW HackFest',
      category: 'Hackathon',
      eventDate: '2026-11-25',
      venue: 'Auditorium',
      organizer: 'CSE Dept',
    }),
  });
  assert.equal(evRes.status, 201);
  const { data: event } = await evRes.json();

  const certRes = await fetch(`${baseUrl}/api/events/${event._id}/certificates`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ studentIds: [student._id], role: 'Winner' }),
  });
  assert.equal(certRes.status, 201);
  const certBody = await certRes.json();
  assert.match(certBody.data[0].certificateCode, /^CF-CERT-\d{4}-\d{4}$/);

  // Cleanup
  await fetch(`${baseUrl}/api/events/${event._id}`, { method: 'DELETE' });
  await fetch(`${baseUrl}/api/students/${student._id}`, { method: 'DELETE' });
});

test('Auth Flow: Student Create Account (full registration), Login by email & Student ID, Admin login, and /me', async () => {
  // 1. Default Demo Admin Login
  const adminRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'admin@campusflow.edu', password: 'Admin@123' }),
  });
  assert.equal(adminRes.status, 200);
  const adminBody = await adminRes.json();
  assert.equal(adminBody.data.user.role, 'admin');
  assert.ok(adminBody.data.token);

  // 2. Create Student Account with full registration info
  const regPayload = {
    ...sampleStudent,
    fullName: 'Siddharth Menon',
    email: 'siddharth.menon@example.edu',
    registerNumber: 'REG2026CS999',
    password: 'Password@123',
    confirmPassword: 'Password@123',
  };
  const createRes = await fetch(`${baseUrl}/api/auth/register-student`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(regPayload),
  });
  assert.equal(createRes.status, 201);
  const createBody = await createRes.json();
  assert.equal(createBody.data.user.role, 'student');
  assert.equal(createBody.data.student.fullName, 'Siddharth Menon');
  assert.ok(createBody.data.token);

  // 3. Duplicate email rejected
  const dupRes = await fetch(`${baseUrl}/api/auth/register-student`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(regPayload),
  });
  assert.equal(dupRes.status, 409);

  // 4. Login via Student ID
  const stuLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identifier: createBody.data.student.studentId,
      password: 'Password@123',
    }),
  });
  assert.equal(stuLoginRes.status, 200);
  const stuLoginBody = await stuLoginRes.json();
  assert.equal(stuLoginBody.data.student.email, 'siddharth.menon@example.edu');

  // 5. Verify /api/auth/me with Bearer token
  const meRes = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Authorization: `Bearer ${stuLoginBody.data.token}` },
  });
  assert.equal(meRes.status, 200);
  const meBody = await meRes.json();
  assert.equal(meBody.data.user.email, 'siddharth.menon@example.edu');

  // Cleanup
  await fetch(`${baseUrl}/api/students/${createBody.data.student._id}`, { method: 'DELETE' });
});
