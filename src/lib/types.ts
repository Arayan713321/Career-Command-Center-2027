export const APPLICATION_STATUSES = [
  "Saved",
  "To research",
  "Shortlisted",
  "Preparing",
  "Applied",
  "Recruiter contacted",
  "Assessment",
  "Interview scheduled",
  "Interview completed",
  "On hold",
  "Rejected",
  "Offer received",
  "Accepted",
  "Withdrawn",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const LEARNING_STATUSES = [
  "Not started",
  "In progress",
  "Completed",
  "Needs revision",
] as const;

export type LearningStatus = (typeof LEARNING_STATUSES)[number];

export const SKILL_TIERS = [
  "Practical/Existing",
  "Needs improvement",
  "To learn",
] as const;

export type SkillTier = (typeof SKILL_TIERS)[number];

export const SKILL_STATUSES = [
  "Not started",
  "Learning",
  "Practicing",
  "Proficient",
  "Needs revision",
] as const;

export type SkillStatus = (typeof SKILL_STATUSES)[number];

export const INTERVIEW_STAGES = [
  "Screening",
  "Technical",
  "Coding",
  "Assignment",
  "Managerial",
  "HR",
  "Final",
] as const;

export type InterviewStage = (typeof INTERVIEW_STAGES)[number];

export const INTERVIEW_RESULTS = ["Pending", "Passed", "Failed", "On hold"] as const;
export type InterviewResult = (typeof INTERVIEW_RESULTS)[number];

export const PROJECT_STATUSES = ["Planned", "In progress", "Shipped", "Maintenance", "Archived"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const DOC_TYPES = [
  "Resume",
  "Cover Letter",
  "Certificate",
  "Portfolio",
  "Notes",
  "Job Description",
  "Other",
] as const;

export type DocType = (typeof DOC_TYPES)[number];

export const DISCOVERY_PRESET_FILTERS = [
  "All",
  "Hyderabad",
  "Remote India",
  "Implementation / Integration Engineer",
  "Implementation Consultant",
  "Technical Onboarding",
  "API Integration Dev",
  "Product Support L2",
  "Shopify Integration Dev",
] as const;

export interface PriorExperience {
  company: string;
  role: string;
  period?: string;
  notes?: string;
}

export interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  display_name: string;
  email: string | null;
  education: string;
  cgpa: number;
  current_role: string;
  current_company: string;
  prior_experience: PriorExperience[];
  primary_target: string;
  secondary_target: string;
  alternative_target: string;
  backup_target: string;
  long_term_targets: string[];
  preferred_locations: string[];
  current_comp: string;
  target_comp: string;
  notice_period_days: number;
  five_year_goal: string;
  daily_study_goal_mins: number;
  portfolio_url: string;
  github_url: string;
  linkedin_url: string;
  stay_employed_while_transitioning: boolean;
}

export interface UserSettings {
  id: string;
  user_id: string;
  theme: "dark" | "light" | "system";
  daily_study_goal_mins: number;
  weekly_app_goal: number;
  show_health_breakdown: boolean;
  email_reminders_enabled: boolean;
  target_year: number;
  sprint_start_date?: string;
}

export interface LearningTrack {
  id: string;
  user_id: string;
  name: string;
  slug: string;
  description: string;
  color: string;
  sort_order: number;
}

export interface LearningSession {
  id: string;
  user_id: string;
  track_id: string | null;
  topic: string;
  category: string;
  session_date: string;
  resource_title: string;
  resource_url: string;
  resource_platform: string;
  planned_mins: number;
  actual_mins: number;
  notes: string;
  concepts_understood: string;
  practice_done: string;
  confidence: number;
  status: LearningStatus;
  next_revision_date: string | null;
}

export interface LearningResource {
  id: string;
  user_id: string;
  track_id: string | null;
  title: string;
  url: string;
  platform: string;
  resource_type: string;
  is_completed: boolean;
  notes: string;
}

export interface Skill {
  id: string;
  user_id: string;
  name: string;
  category: string;
  tier: SkillTier;
  proficiency: number;
  target_level: number;
  status: SkillStatus;
  last_practiced_date: string | null;
  next_revision_date: string | null;
  evidence_notes: string;
  linked_resource_urls: string[];
}

export interface SkillProgressEntry {
  id: string;
  user_id: string;
  skill_id: string;
  recorded_date: string;
  previous_level: number;
  new_level: number;
  note: string;
}

export interface LearningRevision {
  id: string;
  user_id: string;
  session_id: string | null;
  skill_id: string | null;
  topic: string;
  due_date: string;
  interval_days: number;
  completed: boolean;
}

export interface ProjectMilestone {
  id: string;
  user_id: string;
  project_id: string;
  title: string;
  description: string;
  sort_order: number;
  completed: boolean;
  completed_at: string | null;
  due_date: string | null;
}

export interface Project {
  id: string;
  user_id: string;
  name: string;
  tagline: string;
  description: string;
  problem_statement: string;
  tech_stack: string[];
  github_url: string;
  live_url: string;
  start_date: string | null;
  target_date: string | null;
  status: ProjectStatus;
  is_primary: boolean;
  learning_outcomes: string;
  architecture_notes: string;
  is_archived: boolean;
}

export interface JobDiscovery {
  id: string;
  user_id: string;
  company: string;
  role: string;
  location: string;
  work_model: "Remote" | "Hybrid" | "Onsite";
  salary_range: string;
  url: string;
  source: string;
  posted_date: string;
  last_verified_date: string;
  description: string;
  required_skills: string[];
  fit_score: number;
  saved_to_applications: boolean;
}

export interface FitBreakdown {
  skills: number;
  experience: number;
  roleRelevance: number;
  location: number;
  salary: number;
  growth: number;
}

export interface JobApplication {
  id: string;
  user_id: string;
  discovery_id: string | null;
  company: string;
  role: string;
  job_description: string;
  url: string;
  location: string;
  work_model: "Remote" | "Hybrid" | "Onsite";
  salary: string;
  experience_req: string;
  required_skills: string[];
  status: ApplicationStatus;
  discovered_date: string | null;
  applied_date: string | null;
  deadline_date: string | null;
  resume_version: string;
  cover_letter_url: string;
  referral_info: string;
  recruiter_info: string;
  stage: string;
  next_followup_date: string | null;
  notes: string;
  rejection_reason: string;
  outcome: string;
  fit_breakdown: FitBreakdown;
  fit_score: number;
}

export interface ApplicationFollowup {
  id: string;
  user_id: string;
  application_id: string;
  due_date: string;
  note: string;
  done: boolean;
}

export interface PrepChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface Interview {
  id: string;
  user_id: string;
  application_id: string | null;
  company: string;
  role: string;
  interview_date: string;
  stage: InterviewStage;
  interviewer: string;
  format: string;
  weak_spots: string[];
  topics_to_revise: string[];
  feedback: string;
  result: InterviewResult;
  next_round: string;
  prep_checklist: PrepChecklistItem[];
}

export interface InterviewQuestion {
  id: string;
  user_id: string;
  interview_id: string;
  question: string;
  topic: string;
  answer_notes: string;
  confidence: number;
}

export interface TaskItem {
  id: string;
  user_id: string;
  title: string;
  description: string;
  priority: "Low" | "Medium" | "High" | "Urgent";
  status: "Todo" | "In progress" | "Done";
  due_date: string | null;
  estimated_mins: number | null;
  actual_mins: number | null;
  is_recurring: boolean;
  recurrence_rule: string;
  category: "Learning" | "Project" | "Application" | "Interview" | "Follow-up" | "General";
  skill_id: string | null;
  project_id: string | null;
  application_id: string | null;
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  category: string;
  completed: boolean;
}

export interface RoadmapPhase {
  id: string;
  user_id: string;
  period_label: string;
  title: string;
  focus_summary: string;
  milestones: RoadmapMilestone[];
  sort_order: number;
}

export interface WeeklyReview {
  id: string;
  user_id: string;
  week_start: string;
  week_end: string;
  wins: string;
  challenges: string;
  lessons_learned: string;
  next_week_focus: string;
  energy_level: number;
}

export interface MonthlyReview {
  id: string;
  user_id: string;
  month_key: string;
  summary: string;
  biggest_progress: string;
  bottlenecks: string;
  next_month_goals: string;
}

export interface DocumentItem {
  id: string;
  user_id: string;
  name: string;
  doc_type: DocType;
  version: string;
  storage_path: string;
  file_size_bytes: number;
  mime_type: string;
  application_id: string | null;
  notes: string;
  created_at: string;
  /** Only populated in Local Mode fallback when stored as data URL in session memory */
  local_blob_url?: string;
}

export interface QuizAttempt {
  id: string;
  user_id: string;
  track_slug: string;
  score_pct: number;
  passed: boolean;
  weak_topics: string[];
  answers_json: number[];
  attempted_at: string;
}

export interface UserBadge {
  id: string;
  user_id: string;
  badge_slug: string;
  earned_at: string;
  evidence: string;
}

export interface CareerStoreState {
  profile: Profile;
  settings: UserSettings;
  tracks: LearningTrack[];
  sessions: LearningSession[];
  resources: LearningResource[];
  skills: Skill[];
  skillProgress: SkillProgressEntry[];
  revisions: LearningRevision[];
  projects: Project[];
  milestones: ProjectMilestone[];
  discoveries: JobDiscovery[];
  applications: JobApplication[];
  followups: ApplicationFollowup[];
  interviews: Interview[];
  questions: InterviewQuestion[];
  tasks: TaskItem[];
  roadmap: RoadmapPhase[];
  weeklyReviews: WeeklyReview[];
  monthlyReviews: MonthlyReview[];
  documents: DocumentItem[];
  quizAttempts: QuizAttempt[];
  earnedBadges: UserBadge[];
}
