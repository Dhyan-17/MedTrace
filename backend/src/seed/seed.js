/**
 * Seed script for CaseLog AI.
 * Creates: 1 admin, 7 test students across MBBS, BAMS, BHMS, ~10 books, practice cases, and real cases.
 * Safe to re-run — clears database on start.
 */

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const dns = require('dns');

if (typeof dns.setDefaultResultOrder === 'function') {
  dns.setDefaultResultOrder('ipv4first');
}

if (process.env.MONGO_DNS_SERVERS) {
  try {
    dns.setServers(process.env.MONGO_DNS_SERVERS.split(',').map(s => s.trim()));
  } catch (err) {
    console.error('Warning: Failed to set custom DNS servers:', err.message);
  }
}

const { sanitizeString } = require('../utils/errorSanitizer');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const Admin = require('../models/Admin');
const EmailRegistry = require('../models/EmailRegistry');
const MBBSStudent = require('../models/MBBSStudent');
const BAMSStudent = require('../models/BAMSStudent');
const BHMSStudent = require('../models/BHMSStudent');
const Book = require('../models/Book');
const PracticeCase = require('../models/PracticeCase');
const CaseLog = require('../models/CaseLog');
const SystemSettings = require('../models/SystemSettings');
const Counter = require('../models/Counter');

const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error('FATAL: MONGO_URI not set. Configure backend/.env');
  process.exit(1);
}

async function seed() {
  await mongoose.connect(MONGO_URI, {
    tlsAllowInvalidCertificates: true,
    family: 4
  });
  console.log('✅ Connected to MongoDB for seeding\n');

  // Clear database for clean seed
  await mongoose.connection.db.dropDatabase();
  console.log('🗑️  Dropped existing database for clean seeding');

  // ── SystemSettings ─────────────────────────────────────────────────────────
  await SystemSettings.findByIdAndUpdate(
    'global',
    { defaultCooldownDays: 30, unlockIntervalMonths: 6 },
    { upsert: true, new: true }
  );
  console.log('✅ SystemSettings initialized');

  // ── Admin ──────────────────────────────────────────────────────────────────
  const ADMIN_EMAIL = 'admin@caselog.ai';
  const ADMIN_PASSWORD = 'Admin@123';
  const admin = await Admin.create({
    name: 'Super Admin',
    email: ADMIN_EMAIL,
    passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12),
  });
  console.log(`✅ Admin created: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);

  // ── Seeding helper ─────────────────────────────────────────────────────────
  async function createStudent(Model, degree, studentData) {
    const passwordHash = await bcrypt.hash(studentData.password || 'Test@123', 12);
    
    // Register globally
    await EmailRegistry.create({ email: studentData.email, degree });

    const student = await Model.create({
      fullName: studentData.name,
      email: studentData.email,
      passwordHash,
      enrollmentYear: studentData.enrollmentYear,
      degree,
      enrolledSemester: studentData.enrolledSemester,
      currentSemester: studentData.currentSemester,
      semesterProgress: studentData.semesterProgress,
      examAttempts: studentData.examAttempts || [],
      caseLogAccessMode: studentData.caseLogAccessMode,
      lastUnlockDate: studentData.lastUnlockDate || new Date(),
      status: 'active',
      attendance: studentData.attendance || { totalClasses: 120, attendedClasses: 96 },
      academicDetails: studentData.academicDetails || {
        course: degree.toUpperCase(),
        batch: studentData.enrollmentYear,
        institution: 'Medical Institute',
        university: 'Medical University',
        rollNumber: `MED-${degree.toUpperCase()}-${studentData.enrollmentYear}-01`
      }
    });

    console.log(`✅ ${degree.toUpperCase()} Student created: ${student.email}`);
    return student;
  }

  // ── MBBS Students ──────────────────────────────────────────────────────────
  const mbbsAuto = await createStudent(MBBSStudent, 'mbbs', {
    name: 'Aryan Shah',
    email: 'mbbs.auto@caselog.ai',
    enrollmentYear: 2022,
    enrolledSemester: 7,
    currentSemester: 7,
    caseLogAccessMode: 'practice',
    lastUnlockDate: new Date(Date.now() - 2 * 30 * 24 * 60 * 60 * 1000), // 2 months ago
    semesterProgress: {
      sem7: { unlockedAt: new Date(Date.now() - 2 * 30 * 24 * 60 * 60 * 1000), status: 'active' },
      sem8: { status: 'locked' },
      sem9: { status: 'locked' }
    }
  });

  const mbbsGated = await createStudent(MBBSStudent, 'mbbs', {
    name: 'Priya Menon',
    email: 'mbbs.gated@caselog.ai',
    enrollmentYear: 2021,
    enrolledSemester: 9,
    currentSemester: 8,
    caseLogAccessMode: 'real',
    lastUnlockDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    semesterProgress: {
      sem7: { unlockedAt: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000), status: 'completed' },
      sem8: { unlockedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), status: 'active' },
      sem9: { status: 'locked' }
    },
    examAttempts: [
      {
        semester: 8,
        attemptDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        passed: true,
        cooldownEndsAt: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000) // 20 days remaining
      }
    ]
  });

  const mbbsReal = await createStudent(MBBSStudent, 'mbbs', {
    name: 'Rohan Verma',
    email: 'mbbs.real@caselog.ai',
    enrollmentYear: 2020,
    enrolledSemester: 7,
    currentSemester: 9,
    caseLogAccessMode: 'real',
    lastUnlockDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    semesterProgress: {
      sem7: { unlockedAt: new Date(Date.now() - 300 * 24 * 60 * 60 * 1000), status: 'completed' },
      sem8: { unlockedAt: new Date(Date.now() - 150 * 24 * 60 * 60 * 1000), status: 'completed' },
      sem9: { unlockedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), status: 'active' }
    }
  });

  // ── BAMS Students ──────────────────────────────────────────────────────────
  const bamsAuto = await createStudent(BAMSStudent, 'bams', {
    name: 'Anjali Sharma',
    email: 'bams.auto@caselog.ai',
    enrollmentYear: 2022,
    enrolledSemester: 7,
    currentSemester: 7,
    caseLogAccessMode: 'practice',
    semesterProgress: {
      sem7: { unlockedAt: new Date(), status: 'active' },
      sem8: { status: 'locked' },
      sem9: { status: 'locked' }
    }
  });

  const bamsReal = await createStudent(BAMSStudent, 'bams', {
    name: 'Vikram Joshi',
    email: 'bams.real@caselog.ai',
    enrollmentYear: 2020,
    enrolledSemester: 7,
    currentSemester: 9,
    caseLogAccessMode: 'real',
    semesterProgress: {
      sem7: { unlockedAt: new Date(Date.now() - 300 * 24 * 60 * 60 * 1000), status: 'completed' },
      sem8: { unlockedAt: new Date(Date.now() - 150 * 24 * 60 * 60 * 1000), status: 'completed' },
      sem9: { unlockedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), status: 'active' }
    }
  });

  // ── BHMS Students ──────────────────────────────────────────────────────────
  const bhmsAuto = await createStudent(BHMSStudent, 'bhms', {
    name: 'Kabir Mehta',
    email: 'bhms.auto@caselog.ai',
    enrollmentYear: 2022,
    enrolledSemester: 7,
    currentSemester: 7,
    caseLogAccessMode: 'practice',
    semesterProgress: {
      sem7: { unlockedAt: new Date(), status: 'active' },
      sem8: { status: 'locked' },
      sem9: { status: 'locked' }
    }
  });

  const bhmsReal = await createStudent(BHMSStudent, 'bhms', {
    name: 'Neha Roy',
    email: 'bhms.real@caselog.ai',
    enrollmentYear: 2020,
    enrolledSemester: 7,
    currentSemester: 9,
    caseLogAccessMode: 'real',
    semesterProgress: {
      sem7: { unlockedAt: new Date(Date.now() - 300 * 24 * 60 * 60 * 1000), status: 'completed' },
      sem8: { unlockedAt: new Date(Date.now() - 150 * 24 * 60 * 60 * 1000), status: 'completed' },
      sem9: { unlockedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), status: 'active' }
    }
  });

  // ── Books ──────────────────────────────────────────────────────────────────
  const booksData = [
    { title: 'Anatomy Volume 1', semester: 1, fieldTag: 'Anatomy' },
    { title: 'Physiology Essentials', semester: 2, fieldTag: 'Physiology' },
    { title: 'Biochemistry Made Easy', semester: 2, fieldTag: 'Biochemistry' },
    { title: 'Pathology Robins', semester: 3, fieldTag: 'Pathology' },
    { title: 'Pharmacology KDT', semester: 4, fieldTag: 'Pharmacology' },
    { title: 'Microbiology Ananthanarayan', semester: 4, fieldTag: 'Microbiology' },
    { title: 'General Medicine Harrison', semester: 7, fieldTag: 'General Medicine' },
    { title: 'Surgery Bailey & Love', semester: 7, fieldTag: 'Surgery' },
    { title: 'Pediatrics Nelson Essentials', semester: 8, fieldTag: 'Pediatrics' },
    { title: 'OBG Dutta', semester: 9, fieldTag: 'OBG' },
  ];

  for (const bookData of booksData) {
    await Book.create({
      ...bookData,
      fileUrl: `/uploads/books/placeholder-${bookData.title.toLowerCase().replace(/\s+/g, '-')}.pdf`,
      uploadedBy: admin._id,
    });
  }
  console.log('✅ Books seeded (10 books across Semesters 1-9)');

  // ── Practice Cases (with domain specific terminologies) ────────────────────
  await PracticeCase.insertMany([
    // MBBS Practice
    {
      student: mbbsAuto._id,
      studentModel: 'MBBSStudent',
      type: 'guided_template',
      caseCategory: 'Medicine',
      title: 'Simple Febrile Seizure',
      guidedFields: {
        historyTaking: '2-year-old presenting with generalized tonic-clonic seizures lasting 1 minute.',
        examinationFindings: 'T: 38.9°C, neurological exam completely normal.',
        differentialDiagnosis: '1. Simple febrile seizure 2. Viral meningitis'
      },
      reviewStatus: 'reviewed',
      reviewComment: 'Excellent structure.',
      reviewedAt: new Date(),
    },
    // BAMS Practice (Ayurveda Terminology)
    {
      student: bamsAuto._id,
      studentModel: 'BAMSStudent',
      type: 'guided_template',
      caseCategory: 'Kayachikitsa',
      title: 'Tamaka Shwasa Management',
      guidedFields: {
        historyTaking: 'Patient presents with episodic breathlessness, coughing, and chest tightness (Prana Vaha Srotas pathology).',
        examinationFindings: 'Nadi: Tikshna-Kaphaja, Jihva: Saama, Sparsha: Ushna.',
        differentialDiagnosis: '1. Tamaka Shwasa (Asthma) 2. Kasa (Bronchitis)'
      },
      reviewStatus: 'pending',
    },
    // BHMS Practice (Homoeopathy Terminology)
    {
      student: bhmsAuto._id,
      studentModel: 'BHMSStudent',
      type: 'guided_template',
      caseCategory: 'Organon of Medicine',
      title: 'Chronic Rhinitis remedy selection',
      guidedFields: {
        historyTaking: 'Patient has recurring sneezing fits, worse in mornings, better by warm drinks. Mental generals: highly organized, irritable.',
        examinationFindings: 'Miasmatic Analysis: Psora-syphilitic mixed presentation.',
        differentialDiagnosis: '1. Nux Vomica 2. Arsenicum Album 3. Allium Cepa'
      },
      reviewStatus: 'not_submitted',
    }
  ]);
  console.log('✅ PracticeCases seeded with customized degree terminologies');

  // ── Seed Daily Checkins ────────────────────────────────────────────────────
  const seedCheckins = async (student, modelName) => {
    const checkins = [];
    for (let i = 9; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setUTCHours(0, 0, 0, 0);
      checkins.push({ date: d, completed: true });
    }
    const StudentModel = mongoose.model(modelName);
    await StudentModel.findByIdAndUpdate(student._id, { $push: { dailyCheckins: { $each: checkins } } });
  };
  await seedCheckins(mbbsAuto, 'MBBSStudent');
  await seedCheckins(bamsAuto, 'BAMSStudent');
  await seedCheckins(bhmsAuto, 'BHMSStudent');
  console.log('✅ Daily checkins seeded for all active students');

  // ── Real Case Logs for MBBS, BAMS, BHMS (Sem 9) ───────────────────────────
  await CaseLog.create([
    // MBBS Real Case
    {
      student: mbbsReal._id,
      studentModel: 'MBBSStudent',
      title: 'Acute Pancreatitis',
      department: 'General Medicine',
      patient: { name: 'Ram Prasad', age: 45, gender: 'Male' },
      diagnosis: 'Acute pancreatitis secondary to gallstones',
      historyNotes: 'Severe epigastric pain radiating to back for 2 days.',
      examinationNotes: 'Guarding in epigastrium.',
      treatmentNotes: 'IV fluids, NBM, analgesia.',
      status: 'approved',
      facultyFeedback: 'Good case writeup.',
    },
    // BAMS Real Case
    {
      student: bamsReal._id,
      studentModel: 'BAMSStudent',
      title: 'Kamala (Jaundice) Treatment',
      department: 'Kayachikitsa',
      patient: { name: 'Gopal Krishan', age: 38, gender: 'Male' },
      diagnosis: 'Koshthashrita Kamala',
      historyNotes: 'Yellow coloration of sclera and urine, loss of appetite, clay colored stools.',
      examinationNotes: 'Koshtha Pariksa: Mridu, Nadi: Mandoshna Mandagami.',
      treatmentNotes: 'Panchakarma (Mridu Virechana), Phalatrikadi Kwatha internally.',
      status: 'pending_review',
    },
    // BHMS Real Case
    {
      student: bhmsReal._id,
      studentModel: 'BHMSStudent',
      title: 'Aczema Chronic Remedial Path',
      department: 'Practice of Medicine',
      patient: { name: 'Aruna Gupta', age: 29, gender: 'Female' },
      diagnosis: 'Atopic Dermatitis with secondary infection',
      historyNotes: 'Itching dry eruptions on flexor surfaces. Modalities: Worse in cold, better by dry warmth.',
      examinationNotes: 'Sycotic miasmatic block, remedy selected: Graphites 30C.',
      treatmentNotes: 'Single dose Graphites 30C, followed by placebo for 2 weeks.',
      status: 'pending_review',
    }
  ]);
  console.log('✅ Real CaseLogs seeded for MBBS, BAMS, and BHMS');

  console.log('\n══════════════════════════════════════════════');
  console.log('🌱 MULTI-DEGREE SEED COMPLETE — TEST ACCOUNTS:');
  console.log('──────────────────────────────────────────────');
  console.log(`Admin:            admin@caselog.ai      / Admin@123`);
  console.log(`MBBS Auto (7):    mbbs.auto@caselog.ai  / Test@123`);
  console.log(`MBBS Gated (8):   mbbs.gated@caselog.ai / Test@123 (In 20-day cooldown to Sem 9)`);
  console.log(`MBBS Real (9):    mbbs.real@caselog.ai  / Test@123`);
  console.log(`BAMS Auto (7):    bams.auto@caselog.ai  / Test@123`);
  console.log(`BAMS Real (9):    bams.real@caselog.ai  / Test@123`);
  console.log(`BHMS Auto (7):    bhms.auto@caselog.ai  / Test@123`);
  console.log(`BHMS Real (9):    bhms.real@caselog.ai  / Test@123`);
  console.log('══════════════════════════════════════════════\n');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', sanitizeString(err.message || err));
  process.exit(1);
});
