/**
 * @fileoverview JSDoc type definitions for the Admin API data models.
 */

/**
 * @typedef {Object} Admin
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {'admin'} role
 */

/**
 * @typedef {Object} Student
 * @property {string} _id
 * @property {string} name
 * @property {string} email
 * @property {'student'} role
 * @property {string} medId
 * @property {number} enrollmentYear
 * @property {number} enrollmentSemester
 * @property {number} currentSemester
 * @property {number[]} unlockedSemesters
 * @property {'auto' | 'exam-gated'} accessMode
 * @property {number | null} cooldownOverrideDays
 * @property {'active' | 'pending' | 'suspended'} status
 */

/**
 * @typedef {Object} Book
 * @property {string} _id
 * @property {string} title
 * @property {number} semester
 * @property {string} fieldTag
 * @property {number} accessCount
 * @property {string} createdAt
 */

/**
 * @typedef {Object} SystemSettings
 * @property {number} defaultCooldownDays
 * @property {number} unlockIntervalMonths
 */

/**
 * @typedef {Object} CooldownQueueItem
 * @property {string} studentId
 * @property {string} studentName
 * @property {string} medId
 * @property {number} targetSemester
 * @property {string} examPassedOn
 * @property {string} unlockDate
 * @property {number} daysRemaining
 */

/**
 * @typedef {Object} AdminAnalyticsOverview
 * @property {number} averageAttendancePercent
 * @property {Object} examPassRate
 * @property {number} examPassRate.overall
 * @property {Object[]} semesterDistribution
 * @property {Object[]} topAccessedBooks
 */
