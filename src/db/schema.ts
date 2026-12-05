import { boolean, integer, jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'

export const workspaces = pgTable('workspaces', {
  id: uuid('id').primaryKey(),
  ownerId: uuid('owner_id').notNull(),
  name: text('name').notNull().default('My Workspace'),
  uiLanguage: text('ui_language').notNull().default('ar'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const jobs = pgTable('jobs', {
  id: uuid('id').primaryKey().defaultRandom(),
  workspaceId: uuid('workspace_id')
    .notNull()
    .references(() => workspaces.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  status: text('status').notNull().default('draft'),
  uiLanguage: text('ui_language').notNull().default('ar'),
  jdText: text('jd_text'),
  aiDisclosure: boolean('ai_disclosure').notNull().default(true),
  intakeSummary: text('intake_summary'),
  unresolvedTechnicalGaps: jsonb('unresolved_technical_gaps').$type<string[]>().notNull().default([]),
  assumptionsUsed: boolean('assumptions_used').notNull().default(false),
  assumptionsList: jsonb('assumptions_list').$type<string[]>().notNull().default([]),
  approvedMatrixVersion: integer('approved_matrix_version'),
  approvedAt: timestamp('approved_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const intakeMessages = pgTable('intake_messages', {
  id: uuid('id').primaryKey().defaultRandom(),
  jobId: uuid('job_id')
    .notNull()
    .references(() => jobs.id, { onDelete: 'cascade' }),
  workspaceId: uuid('workspace_id')
    .notNull()
    .references(() => workspaces.id, { onDelete: 'cascade' }),
  role: text('role').$type<'user' | 'assistant'>().notNull(),
  content: text('content').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export interface ManagerIntakeQuestion {
  id: string
  question: string
  hint?: string
  suggestedAnswer?: string
}

export interface ManagerIntakeAnswer {
  questionId: string
  answer: string
}

export interface ManagerChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export const managerIntakeForms = pgTable('manager_intake_forms', {
  id: uuid('id').primaryKey().defaultRandom(),
  jobId: uuid('job_id')
    .notNull()
    .references(() => jobs.id, { onDelete: 'cascade' }),
  workspaceId: uuid('workspace_id')
    .notNull()
    .references(() => workspaces.id, { onDelete: 'cascade' }),
  token: text('token').notNull().unique(),
  questions: jsonb('questions').$type<ManagerIntakeQuestion[]>().notNull().default([]),
  answers: jsonb('answers').$type<ManagerIntakeAnswer[]>().notNull().default([]),
  messages: jsonb('messages').$type<ManagerChatMessage[]>().notNull().default([]),
  contextSufficient: boolean('context_sufficient').notNull().default(false),
  status: text('status').$type<'pending' | 'completed' | 'skipped_with_assumptions'>().notNull().default('pending'),
  submittedAt: timestamp('submitted_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const evaluationMatrices = pgTable('evaluation_matrices', {
  id: uuid('id').primaryKey().defaultRandom(),
  jobId: uuid('job_id')
    .notNull()
    .references(() => jobs.id, { onDelete: 'cascade' }),
  workspaceId: uuid('workspace_id')
    .notNull()
    .references(() => workspaces.id, { onDelete: 'cascade' }),
  version: integer('version').notNull().default(1),
  isApproved: boolean('is_approved').notNull().default(false),
  approvedAt: timestamp('approved_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const criteria = pgTable('criteria', {
  id: uuid('id').primaryKey().defaultRandom(),
  matrixId: uuid('matrix_id')
    .notNull()
    .references(() => evaluationMatrices.id, { onDelete: 'cascade' }),
  jobId: uuid('job_id')
    .notNull()
    .references(() => jobs.id, { onDelete: 'cascade' }),
  workspaceId: uuid('workspace_id')
    .notNull()
    .references(() => workspaces.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  requirementType: text('requirement_type').$type<'must_have' | 'nice_to_have'>().notNull().default('must_have'),
  weight: integer('weight').notNull().default(1),
  expectedLevel: text('expected_level').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export type RedactionStats = { count: number; categories: string[] }

export const candidates = pgTable('candidates', {
  id: uuid('id').primaryKey().defaultRandom(),
  jobId: uuid('job_id')
    .notNull()
    .references(() => jobs.id, { onDelete: 'cascade' }),
  workspaceId: uuid('workspace_id')
    .notNull()
    .references(() => workspaces.id, { onDelete: 'cascade' }),
  fileName: text('file_name').notNull(),
  mimeType: text('mime_type').notNull(),
  fileSize: integer('file_size').notNull(),
  fileHash: text('file_hash').notNull(),
  storagePath: text('storage_path').notNull(),
  consentConfirmed: boolean('consent_confirmed').notNull().default(false),
  status: text('status')
    .$type<'parsing' | 'ready' | 'analyzing' | 'done' | 'error'>()
    .notNull()
    .default('parsing'),
  errorCode: text('error_code'),
  errorMessage: text('error_message'),
  isDuplicate: boolean('is_duplicate').notNull().default(false),
  duplicateOfCandidateId: uuid('duplicate_of_candidate_id'),
  rawTextLength: integer('raw_text_length'),
  blindText: text('blind_text'),
  contactName: text('contact_name'),
  contactEmail: text('contact_email'),
  contactPhone: text('contact_phone'),
  contactLinkedin: text('contact_linkedin'),
  redactionStats: jsonb('redaction_stats')
    .$type<RedactionStats>()
    .notNull()
    .default({ count: 0, categories: [] }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export type EvidenceLevel = 'Demonstrated' | 'Claimed' | 'Not found'

export interface CriterionResult {
  criterionId: string
  criterionName: string
  requirementType: 'must_have' | 'nice_to_have'
  weight: number
  aiEvidenceLevel: EvidenceLevel
  effectiveEvidenceLevel: EvidenceLevel
  verbatimQuote: string | null
  rationale: string
}

export const candidateAssessments = pgTable('candidate_assessments', {
  id: uuid('id').primaryKey().defaultRandom(),
  candidateId: uuid('candidate_id')
    .notNull()
    .unique()
    .references(() => candidates.id, { onDelete: 'cascade' }),
  jobId: uuid('job_id')
    .notNull()
    .references(() => jobs.id, { onDelete: 'cascade' }),
  workspaceId: uuid('workspace_id')
    .notNull()
    .references(() => workspaces.id, { onDelete: 'cascade' }),
  matrixId: uuid('matrix_id')
    .notNull()
    .references(() => evaluationMatrices.id, { onDelete: 'cascade' }),
  matrixVersion: integer('matrix_version').notNull(),
  aiOverallMatch: integer('ai_overall_match').notNull(),
  effectiveOverallMatch: integer('effective_overall_match').notNull(),
  fairnessRationale: text('fairness_rationale').notNull(),
  strengths: jsonb('strengths').$type<string[]>().notNull().default([]),
  claimedItems: jsonb('claimed_items').$type<string[]>().notNull().default([]),
  missingMustHaves: jsonb('missing_must_haves').$type<string[]>().notNull().default([]),
  criterionResults: jsonb('criterion_results').$type<CriterionResult[]>().notNull().default([]),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export type ScreeningCallStatus = 'not_started' | 'in_progress' | 'completed'
export type ScreeningQuestionKind = 'general' | 'verification'
export type ScreeningAnswerRating = 'strong' | 'acceptable' | 'weak' | null

export interface ScreeningQuestion {
  id: string
  kind: ScreeningQuestionKind
  claimedItem: string | null
  question: string
  expectedAnswer: string
  redFlag: string
  rating: ScreeningAnswerRating
  note: string
}

export const screeningCalls = pgTable('screening_calls', {
  id: uuid('id').primaryKey().defaultRandom(),
  candidateId: uuid('candidate_id')
    .notNull()
    .unique()
    .references(() => candidates.id, { onDelete: 'cascade' }),
  jobId: uuid('job_id')
    .notNull()
    .references(() => jobs.id, { onDelete: 'cascade' }),
  workspaceId: uuid('workspace_id')
    .notNull()
    .references(() => workspaces.id, { onDelete: 'cascade' }),
  status: text('status').$type<ScreeningCallStatus>().notNull().default('in_progress'),
  questions: jsonb('questions').$type<ScreeningQuestion[]>().notNull().default([]),
  generalNotes: text('general_notes').notNull().default(''),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export type OverrideTargetType = 'overall_match' | 'criterion_evidence'

// Immutable audit log of human overrides. Rows are only ever inserted, never
// updated or deleted, so the original AI assessment stays preserved alongside
// a full trail of who changed what, from which value to which, and why.
export const scoreOverrides = pgTable('score_overrides', {
  id: uuid('id').primaryKey().defaultRandom(),
  candidateId: uuid('candidate_id')
    .notNull()
    .references(() => candidates.id, { onDelete: 'cascade' }),
  jobId: uuid('job_id')
    .notNull()
    .references(() => jobs.id, { onDelete: 'cascade' }),
  workspaceId: uuid('workspace_id')
    .notNull()
    .references(() => workspaces.id, { onDelete: 'cascade' }),
  actorUserId: uuid('actor_user_id').notNull(),
  actorEmail: text('actor_email').notNull(),
  targetType: text('target_type').$type<OverrideTargetType>().notNull(),
  criterionId: text('criterion_id'),
  criterionName: text('criterion_name'),
  previousValue: text('previous_value').notNull(),
  newValue: text('new_value').notNull(),
  reason: text('reason').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export type DecisionRecommendation = 'nominate' | 'hold' | 'do_not_advance'

export const decisionCards = pgTable('decision_cards', {
  id: uuid('id').primaryKey().defaultRandom(),
  candidateId: uuid('candidate_id')
    .notNull()
    .unique()
    .references(() => candidates.id, { onDelete: 'cascade' }),
  jobId: uuid('job_id')
    .notNull()
    .references(() => jobs.id, { onDelete: 'cascade' }),
  workspaceId: uuid('workspace_id')
    .notNull()
    .references(() => workspaces.id, { onDelete: 'cascade' }),
  effectiveOverallMatch: integer('effective_overall_match').notNull(),
  aiOverallMatch: integer('ai_overall_match').notNull(),
  verifiedSkills: jsonb('verified_skills').$type<string[]>().notNull().default([]),
  openRisks: jsonb('open_risks').$type<string[]>().notNull().default([]),
  hrNotes: text('hr_notes').notNull().default(''),
  recommendation: text('recommendation').$type<DecisionRecommendation>().notNull(),
  recommendationSummary: text('recommendation_summary').notNull(),
  screeningCallStatus: text('screening_call_status').$type<ScreeningCallStatus>().notNull().default('not_started'),
  isShortlisted: boolean('is_shortlisted').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const shortlistLinks = pgTable('shortlist_links', {
  id: uuid('id').primaryKey().defaultRandom(),
  jobId: uuid('job_id')
    .notNull()
    .unique()
    .references(() => jobs.id, { onDelete: 'cascade' }),
  workspaceId: uuid('workspace_id')
    .notNull()
    .references(() => workspaces.id, { onDelete: 'cascade' }),
  token: text('token').notNull().unique(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export type Workspace = typeof workspaces.$inferSelect
export type Job = typeof jobs.$inferSelect
export type IntakeMessage = typeof intakeMessages.$inferSelect
export type EvaluationMatrix = typeof evaluationMatrices.$inferSelect
export type Criterion = typeof criteria.$inferSelect
export type ManagerIntakeForm = typeof managerIntakeForms.$inferSelect
export type Candidate = typeof candidates.$inferSelect
export type CandidateAssessment = typeof candidateAssessments.$inferSelect
export type ScreeningCall = typeof screeningCalls.$inferSelect
export type ScoreOverride = typeof scoreOverrides.$inferSelect
export type DecisionCard = typeof decisionCards.$inferSelect
export type ShortlistLink = typeof shortlistLinks.$inferSelect