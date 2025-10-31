import type { Workflow, StatusConfig, BucketConfig, WorkflowFormConfig } from "@/lib/types/auth.types";

/**
 * Mock bucket configurations
 */
export const mockBucketConfigs: BucketConfig[] = [
  {
    key: "new",
    name: "New",
    color: "#3B82F6",
    order: 1,
  },
  {
    key: "in_progress",
    name: "In Progress",
    color: "#F59E0B",
    order: 2,
  },
  {
    key: "completed",
    name: "Completed",
    color: "#10B981",
    order: 3,
  },
];

/**
 * Mock status configurations
 */
export const mockStatusConfigs: StatusConfig[] = [
  {
    key: "pending",
    display_name: "Pending",
    color: "#6B7280",
    order: 1,
    sub_statuses: [],
  },
  {
    key: "in_review",
    display_name: "In Review",
    color: "#3B82F6",
    order: 2,
    sub_statuses: [
      {
        key: "initial_review",
        display_name: "Initial Review",
        order: 1,
      },
      {
        key: "final_review",
        display_name: "Final Review",
        order: 2,
      },
    ],
  },
  {
    key: "approved",
    display_name: "Approved",
    color: "#10B981",
    order: 3,
    sub_statuses: [],
  },
  {
    key: "rejected",
    display_name: "Rejected",
    color: "#EF4444",
    order: 4,
    sub_statuses: [],
  },
];

/**
 * Mock workflow
 */
export const mockWorkflow: Workflow = {
  workflow_name: "patient_onboarding",
  display_name: "Patient Onboarding",
  category: "healthcare",
  description: "Complete patient onboarding workflow",
  is_active: true,
  bucket_config: mockBucketConfigs,
  status_config: mockStatusConfigs,
  created_at: "2024-01-01T00:00:00Z",
  updated_at: "2024-01-01T00:00:00Z",
};

/**
 * Mock multiple workflows
 */
export const mockWorkflows: Workflow[] = [
  mockWorkflow,
  {
    workflow_name: "patient_discharge",
    display_name: "Patient Discharge",
    category: "healthcare",
    description: "Patient discharge process",
    is_active: true,
    bucket_config: mockBucketConfigs,
    status_config: mockStatusConfigs,
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z",
  },
  {
    workflow_name: "billing",
    display_name: "Billing & Payment",
    category: "finance",
    description: "Billing and payment workflow",
    is_active: true,
    bucket_config: [
      {
        key: "pending_payment",
        name: "Pending Payment",
        color: "#F59E0B",
        order: 1,
      },
      {
        key: "paid",
        name: "Paid",
        color: "#10B981",
        order: 2,
      },
    ],
    status_config: [
      {
        key: "invoice_sent",
        display_name: "Invoice Sent",
        color: "#3B82F6",
        order: 1,
        sub_statuses: [],
      },
      {
        key: "payment_received",
        display_name: "Payment Received",
        color: "#10B981",
        order: 2,
        sub_statuses: [],
      },
    ],
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z",
  },
];

/**
 * Mock verification fields
 */
export const mockVerificationFormConfig: WorkflowFormConfig = {
  workflow_code: "verification_workflow",
  form_fields: [
    {
      field_name: "id_proof",
      field_type: "file",
      field_key: "id_proof",
      field_options: [],
    },
    {
      field_name: "address_proof",
      field_type: "file",
      field_key: "address_proof",
      field_options: [],
    },
  ],
};

/**
 * Mock upload form fields
 */
export const mockUploadFormConfig: WorkflowFormConfig = {
  workflow_code: "upload_prescription_workflow",
  form_fields: [
    {
      field_name: "document_type",
      field_type: "select",
      field_key: "document_type",
      field_options: ["Prescription", "Lab Report", "Scan"],
    },
    {
      field_name: "notes",
      field_type: "textarea",
      field_key: "notes",
      field_options: [],
    },
  ],
};

/**
 * Mock app config (cached in localStorage)
 */
export const mockAppConfig = {
  workflows: mockWorkflows,
  verification_fields: mockVerificationFormConfig,
  upload_form_fields: mockUploadFormConfig,
  feature_flags: ["2FA_ENABLED", "DARK_MODE"],
  cachedAt: Date.now(),
};

/**
 * Mock expired app config (older than 24 hours)
 */
export const mockExpiredAppConfig = {
  ...mockAppConfig,
  cachedAt: Date.now() - 25 * 60 * 60 * 1000, // 25 hours ago
};
