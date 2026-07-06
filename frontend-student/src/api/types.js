/**
 * @fileoverview JSDoc type definitions for the API data models (contracts).
 * Field names match the backend exactly.
 */

/**
 * @typedef {Object} UserProfile
 * @property {string} [gender]
 * @property {string} [dob]
 * @property {string} [bloodGroup]
 * @property {string} [phone]
 * @property {string} [address]
 * @property {string} [emergencyContactName]
 * @property {string} [emergencyContactPhone]
 * @property {string} [avatarUrl]
 */

/**
 * @typedef {Object} AcademicDetails
 * @property {string} course
 * @property {number} [batch]
 * @property {string} [institution]
 * @property {string} [university]
 * @property {string} [rollNumber]
 * @property {Object} [marks]
 */

/**
 * @typedef {Object} DocumentItem
 * @property {string} _id
 * @property {string} label
 * @property {string} fileUrl
 * @property {string} uploadedAt
 */

/**
 * @typedef {Object} DailyCheckin
 * @property {string} date
 * @property {boolean} completed
 */

/**
 * @typedef {Object} Attendance
 * @property {number} totalClasses
 * @property {number} attendedClasses
 */

/**
 * @typedef {Object} User
 * @property {string} _id
 * @property {string} name
 * @property {string} email
 * @property {'student'} role
 * @property {string} medId
 * @property {number} enrollmentYear
 * @property {7 | 8 | 9} enrollmentSemester
 * @property {number} currentSemester
 * @property {number[]} unlockedSemesters
 * @property {'auto' | 'exam-gated'} accessMode
 * @property {string} lastUnlockDate
 * @property {number | null} cooldownOverrideDays
 * @property {'active' | 'pending' | 'suspended'} status
 * @property {UserProfile} profile
 * @property {AcademicDetails} academicDetails
 * @property {DocumentItem[]} documents
 * @property {Attendance} attendance
 * @property {DailyCheckin[]} dailyCheckins
 * @property {string} createdAt
 * @property {string} updatedAt
 * @property {string} displayName
 */

/**
 * @typedef {Object} NextUnlockEta
 * @property {string | null} date
 * @property {number | null} daysRemaining
 */

/**
 * @typedef {Object} DashboardStats
 * @property {number} attendancePercent
 * @property {number} pendingExamsCount
 * @property {number} booksInProgress
 * @property {NextUnlockEta} nextUnlockEta
 */

/**
 * @typedef {Object} RecentActivity
 * @property {Object | null} lastCaseLogEntry
 * @property {string} lastCaseLogEntry._id
 * @property {string} lastCaseLogEntry.title
 * @property {string} lastCaseLogEntry.status
 * @property {string} lastCaseLogEntry.caseNumber
 * @property {string} lastCaseLogEntry.createdAt
 * @property {Object | null} lastBookOpened
 * @property {Object} lastBookOpened.book
 * @property {string} lastBookOpened.book.title
 * @property {number} lastBookOpened.book.semester
 * @property {string} lastBookOpened.book.fieldTag
 * @property {string} lastBookOpened.accessedAt
 */

/**
 * @typedef {Object} DashboardData
 * @property {string} greeting
 * @property {string} firstName
 * @property {string} semesterLabel
 * @property {DashboardStats} stats
 * @property {'auto' | 'exam-gated'} accessMode
 * @property {RecentActivity} recentActivity
 */

/**
 * @typedef {Object} Book
 * @property {string} _id
 * @property {string} title
 * @property {number} semester
 * @property {string} fieldTag
 * @property {number} accessCount
 * @property {string | null} fileUrl
 * @property {boolean} locked
 * @property {NextUnlockEta | null} unlockEta
 * @property {string} createdAt
 */

/**
 * @typedef {'draft' | 'pending_review' | 'approved' | 'rejected'} CaseStatus
 */

/**
 * @typedef {Object} CaseLog
 * @property {string} _id
 * @property {string} student
 * @property {string} caseNumber
 * @property {string} title
 * @property {string} department
 * @property {Object} patient
 * @property {string} [patient.name]
 * @property {number} [patient.age]
 * @property {'Male' | 'Female' | 'Other'} [patient.gender]
 * @property {string} [diagnosis]
 * @property {string} [historyNotes]
 * @property {string} [examinationNotes]
 * @property {string} [treatmentNotes]
 * @property {CaseStatus} status
 * @property {string} [facultyFeedback]
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {'simulated_case' | 'case_discussion_log' | 'guided_template'} PracticeCaseType
 * @typedef {'Medicine' | 'Surgery' | 'Pediatrics' | 'ENT' | 'OBG' | 'Orthopedics' | 'Radiology' | 'Psychiatry' | 'Other'} CaseCategory
 * @typedef {'not_submitted' | 'pending' | 'reviewed'} ReviewStatus
 */

/**
 * @typedef {Object} PracticeCase
 * @property {string} _id
 * @property {string} student
 * @property {PracticeCaseType} type
 * @property {CaseCategory} caseCategory
 * @property {string} title
 * @property {string} [freeText]
 * @property {Object} [guidedFields]
 * @property {string} [guidedFields.historyTaking]
 * @property {string} [guidedFields.examinationFindings]
 * @property {string} [guidedFields.differentialDiagnosis]
 * @property {ReviewStatus} reviewStatus
 * @property {string} [reviewComment]
 * @property {string} [reviewedAt]
 * @property {string} createdAt
 * @property {string} updatedAt
 */
