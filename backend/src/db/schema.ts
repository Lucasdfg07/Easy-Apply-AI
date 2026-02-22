// User types
export interface User {
  id: string;
  email: string;
  password_hash: string;
  display_name: string;
  avatar_url?: string;
  email_verified: boolean;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date;
}

// LinkedIn Auth types
export interface LinkedInAuth {
  id: string;
  user_id: string;
  encrypted_cookies: string;
  cookies_expiry: Date;
  last_login: Date;
  error_logs?: Record<string, any>;
  created_at: Date;
  updated_at: Date;
}

// User Preferences
export interface Preferences {
  id: string;
  user_id: string;
  job_titles: string[];
  locations: string[];
  min_salary?: number;
  max_salary?: number;
  experience_level?: 'entry' | 'mid' | 'senior' | 'director';
  employment_type: ('full-time' | 'contract' | 'freelance')[];
  companies_exclude: string[];
  companies_only: string[];
  keywords_exclude: string[];
  auto_apply_enabled: boolean;
  auto_apply_frequency: 'hourly' | 'daily' | 'weekly';
  ai_score_threshold: number;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date;
}

// Resume/Profile
export interface Resume {
  id: string;
  user_id: string;
  filename: string;
  file_url: string;
  text_content?: string;
  file_size: number;
  is_primary: boolean;
  uploaded_at: Date;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date;
}

// LinkedIn Job (cached)
export interface Job {
  id: string;
  linkedin_job_id: string;
  title: string;
  company_name: string;
  company_linkedin_id?: string;
  location: string;
  salary_min?: number;
  salary_max?: number;
  salary_currency?: string;
  description: string;
  employment_type?: string;
  experience_level?: string;
  required_skills?: string[];
  job_url: string;
  date_posted?: Date;
  has_easy_apply: boolean;
  retrieved_at: Date;
  indexed: boolean;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date;
}

// Application tracking
export interface Application {
  id: string;
  user_id: string;
  job_id: string;
  applied_at: Date;
  status: 'pending' | 'viewed' | 'message' | 'rejected' | 'accepted';
  status_updated_at: Date;
  ai_score: number;
  custom_answers_used?: string[];
  linkedin_profile_views: number;
  linkedin_message_received: boolean;
  message_preview?: string;
  notes?: string;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date;
}

// Application Funnel Analytics
export interface ApplicationFunnel {
  total_applied: number;
  total_viewed: number;
  total_messages: number;
  total_rejected: number;
  total_accepted: number;
  view_rate: number;
  message_rate: number;
  acceptance_rate: number;
}

// Database Models for Supabase
export type Tables = {
  users: User;
  linkedin_auth: LinkedInAuth;
  preferences: Preferences;
  resumes: Resume;
  jobs: Job;
  applications: Application;
};

// Query results
export interface ApplicationsByDate {
  date: string;
  count: number;
}

export interface TopCompanies {
  company_name: string;
  application_count: number;
  view_rate: number;
}

export interface TopJobTitles {
  title: string;
  application_count: number;
  view_rate: number;
}
