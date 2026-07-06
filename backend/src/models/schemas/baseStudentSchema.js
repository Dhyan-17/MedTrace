const { Schema } = require('mongoose');
const Counter = require('../Counter');

function buildStudentSchema(degreeConstant) {
  const studentSchema = new Schema(
    {
      fullName: { type: String, required: true, trim: true, maxlength: 100 },
      email: { type: String, required: true, unique: true, lowercase: true, trim: true },
      passwordHash: { type: String, required: true, select: false },
      role: { type: String, enum: ['student'], default: 'student', immutable: true },
      
      medId: { type: String },
      enrollmentYear: { type: Number, required: true },
      degree: { type: String, enum: [degreeConstant], default: degreeConstant, immutable: true },
      enrolledSemester: { type: Number, enum: [7, 8, 9], required: true },
      currentSemester: { type: Number, enum: [7, 8, 9], required: true },
      
      semesterProgress: {
        sem7: { unlockedAt: Date, status: { type: String, enum: ['locked', 'active', 'completed'], default: 'locked' } },
        sem8: { unlockedAt: Date, status: { type: String, enum: ['locked', 'active', 'completed'], default: 'locked' } },
        sem9: { unlockedAt: Date, status: { type: String, enum: ['locked', 'active', 'completed'], default: 'locked' } },
      },
      
      examAttempts: [
        {
          semester: Number,
          attemptDate: Date,
          passed: Boolean,
          cooldownEndsAt: Date,
        },
      ],
      
      caseLogAccessMode: {
        type: String,
        enum: ['practice', 'real'],
        default: 'practice',
      },
      
      cooldownOverrideDays: { type: Number, default: null },
      status: { type: String, enum: ['active', 'pending', 'suspended'], default: 'active' },
      
      profile: {
        gender: String,
        dob: Date,
        bloodGroup: String,
        phone: String,
        address: String,
        emergencyContactName: String,
        emergencyContactPhone: String,
        avatarUrl: String,
      },
      
      academicDetails: {
        course: { type: String, default: degreeConstant.toUpperCase() },
        batch: Number,
        institution: String,
        university: String,
        rollNumber: String,
        marks: { type: Schema.Types.Mixed, default: {} },
      },
      
      documents: [
        {
          label: String,
          fileUrl: String,
          uploadedAt: { type: Date, default: Date.now },
        },
      ],
      
      attendance: {
        totalClasses: { type: Number, default: 0 },
        attendedClasses: { type: Number, default: 0 },
      },
      
      dailyCheckins: [
        {
          date: { type: Date, required: true },
          completed: { type: Boolean, default: true },
        },
      ],
    },
    {
      timestamps: true,
      collection: `${degreeConstant}_students`,
      toObject: { virtuals: true },
      toJSON: { virtuals: true },
    }
  );

  // ── Indexes ──────────────────────────────────────────────────────────────────

  studentSchema.index({ medId: 1 }, { unique: true, sparse: true });
  studentSchema.index({ enrollmentYear: 1, enrolledSemester: 1 });
  studentSchema.index({ currentSemester: 1 });
  studentSchema.index({ status: 1 });

  // ── Virtuals ─────────────────────────────────────────────────────────────────
  
  // Backward compatibility virtual mapping 'name' to 'fullName'
  studentSchema.virtual('name')
    .get(function () {
      return this.fullName;
    })
    .set(function (val) {
      this.fullName = val;
    });

  // Display name with "Dr." prefix
  studentSchema.virtual('displayName').get(function () {
    return `Dr. ${this.fullName}`;
  });

  // Replaces the old array of unlockedSemesters dynamically
  studentSchema.virtual('unlockedSemesters').get(function () {
    const list = [1, 2, 3, 4, 5, 6];
    if (this.semesterProgress) {
      if (this.semesterProgress.sem7 && this.semesterProgress.sem7.status !== 'locked') list.push(7);
      if (this.semesterProgress.sem8 && this.semesterProgress.sem8.status !== 'locked') list.push(8);
      if (this.semesterProgress.sem9 && this.semesterProgress.sem9.status !== 'locked') list.push(9);
    }
    return list;
  });
  studentSchema.virtual('accessMode').get(function () {
    return this.enrolledSemester === 9 ? 'exam-gated' : 'auto';
  });
  // Recompute course label on save
  studentSchema.pre('save', async function (next) {
    if (!this.academicDetails) {
      this.academicDetails = {};
    }
    this.academicDetails.course = this.degree.toUpperCase();

    // Auto-generate medId
    if (this.isNew && !this.medId) {
      const counterId = `medId-${this.degree}-${this.enrollmentYear}`;
      const seq = await Counter.nextSeq(counterId);
      this.medId = `CL-${this.degree.toUpperCase()}-${this.enrollmentYear}-${String(seq).padStart(4, '0')}`;
    }
    next();
  });

  return studentSchema;
}

module.exports = buildStudentSchema;
