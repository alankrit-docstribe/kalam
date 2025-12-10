// User types (from /auth/me endpoint)
// Backend returns: id, email, first_name, last_name, phone, is_active, role,
// department, permissions, last_login, login_count, fcm_token, created_at
export interface User {
  id?: string;
  created_at?: string;
  department?: string;
  department_id?: string;
  email: string;
  first_name: string;
  is_active: boolean;
  is_verified?: boolean;
  last_login?: string;
  login_count?: number;
  last_name: string;
  phone?: string;
  role?: string;
  role_id?: string;
  updated_at?: string;
  username?: string;
  fcm_token?: string;
  permissions?: string[];
  client?: string;
  centers?: string[];
  feature_flags?: string[];
  profile_image?: string;
}

// Token types (from login and refresh endpoints)
export interface AuthToken {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user_id: string;
}

// Refresh token response (from /auth/refresh endpoint)
export interface RefreshTokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user_id: string;
}

// Workflow types
export interface SubStatus {
  key: string;
  display_name: string;
}

export interface StatusConfig {
  key: string;
  display_name: string;
  is_primary: boolean;
  allowed_transitions: string[];
  sub_statuses: SubStatus[];
}

export interface BucketConfig {
  order: number;
  name: string;
  key: string;
  is_visible: boolean;
  is_enabled: boolean;
}

export interface WorkflowStatus {
  id: string;
  status_code: string;
  status_name: string;
  status_type: string;
  is_active: boolean;
  is_initial_state: boolean;
  is_terminal: boolean;
  config?: {
    label?: string;
    description?: string;
    is_visible?: boolean;
    is_secondary?: boolean;
    actions?: string[];
  };
  child_statuses?: WorkflowStatus[]; // Sub-statuses for hierarchical statuses
}

export interface WorkflowTaskType {
  id: string;
  name: string;
  code: string;
  is_active: boolean;
  hidden_workflow_statuses: string[];
}

export interface Workflow {
  id?: string;
  workflow_code?: string;
  workflow_name: string;
  description?: string;
  is_active?: boolean;
  has_patient_view?: boolean;
  has_task_view?: boolean;
  default_view?: string;
  workflow_entity_type?: string;
  display_name?: string;
  category?: string;
  bucket_config?: BucketConfig[];
  status_config?: StatusConfig[];
  statuses?: WorkflowStatus[];
  task_types?: WorkflowTaskType[];
  filter_config?: Record<string, string[]>;
  created_at?: string;
  updated_at?: string;
}

export interface WorkflowFormField {
  field_name: string;
  field_type: string;
  field_key: string;
  field_options: string[];
  required?: boolean;
}

export interface WorkflowFormConfig {
  workflow_code: string;
  form_fields: WorkflowFormField[];
}

export interface FeatureFlagsMap {
  [feature: string]: boolean;
}

export interface LoginConfigData {
  client: string;
  verification_fields?: WorkflowFormConfig | null;
  upload_form_fields?: WorkflowFormConfig | null;
  feature_flags: FeatureFlagsMap;
}

// Login user response (different from /users/me)
export interface LoginUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  is_active?: boolean;
  role: string;
  permissions?: string[];
  last_login?: string;
}

// Complete login response
export interface LoginResponse {
  success: boolean;
  message?: string | null;
  data: {
    user: LoginUser;
    token: AuthToken;
    last_login: string;
    login_count: number;
    permissions: string[];
    config_data: LoginConfigData;
    workflows?: Workflow[];
    centers?: string[];
  };
}

// Auth/me response (new structure matching backend)
export interface AuthMeResponse {
  success: boolean;
  message?: string;
  data: {
    user: User | LoginUser;
    token?: AuthToken;
    last_login?: string;
    login_count?: number;
    permissions: string[];
    config_data: LoginConfigData;
    workflows: Workflow[];
    centers?: string[];
  };
}

// User session (what we store in context)
// Can use either LoginUser or User depending on source
export interface UserSession {
  user: LoginUser | User;
  permissions: string[];
  client: string;
  centers: string[];
  feature_flags: string[];
  workflows?: Workflow[];
  verification_fields?: WorkflowFormConfig | null;
  upload_form_fields?: WorkflowFormConfig | null;
}

// App configuration (what we cache)
export interface AppConfig {
  workflows: Workflow[];
  verification_fields?: WorkflowFormConfig | null;
  upload_form_fields?: WorkflowFormConfig | null;
  feature_flags: string[];
  cachedAt: number; // timestamp
  version?: string; // for cache invalidation
}
