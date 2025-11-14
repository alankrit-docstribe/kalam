'use client'

import { useState } from "react";
import { DashboardHeader } from "@/components/analytics/DashboardHeader";
import { MetricsOverview } from "@/components/analytics/MetricsOverview";
import { TasksBreakdown } from "@/components/analytics/TasksBreakdown";
import { UploadersTable } from "@/components/analytics/UploadersTable";
import { ObstetricsOverview } from "@/components/analytics/ObstetricsOverview";
import { PrescriptionsCard } from "@/components/analytics/PrescriptionsCard";
import { ClinicalRiskOverview } from "@/components/analytics/ClinicalRiskOverview";
import { HighRiskPatients } from "@/components/analytics/HighRiskPatients";

const dashboardData = {
  "window": {
    "from": null,
    "to": "2025-11-30"
  },
  "prescriptions": {
    "failed": 6,
    "completed": 76,
    "total": 82
  },
  "uploaders": [
    {
      "name": "Mahmuda",
      "phone": "+1234567890",
      "uploads": 43
    },
    {
      "name": "Pranathi",
      "phone": "+1234567890",
      "uploads": 31
    },
    {
      "name": "Maheshwari",
      "phone": "+1234567890",
      "uploads": 5
    },
    {
      "name": "Suparna",
      "phone": "+1234567890",
      "uploads": 1
    },
    {
      "name": "Kshitiz",
      "phone": "+1234567890",
      "uploads": 1
    },
    {
      "name": "Vaishnavi",
      "phone": "+1234567890",
      "uploads": 1
    }
  ],
  "tasks": [
    {
      "task_type_code": "ip_admission",
      "total_tasks": 10,
      "by_status": {
        "pending": 10
      },
      "total_revenue": 0
    },
    {
      "task_type_code": "radiology_test",
      "total_tasks": 36,
      "by_status": {
        "pending": 36
      },
      "total_revenue": 0
    },
    {
      "task_type_code": "referral",
      "total_tasks": 8,
      "by_status": {
        "pending": 8
      },
      "total_revenue": 0
    },
    {
      "task_type_code": "obstetrics",
      "total_tasks": 23,
      "by_status": {
        "scheduled": 2,
        "pending": 21
      },
      "total_revenue": 0
    },
    {
      "task_type_code": "medication",
      "total_tasks": 122,
      "by_status": {
        "pending": 122
      },
      "total_revenue": 0
    },
    {
      "task_type_code": "follow_up",
      "total_tasks": 52,
      "by_status": {
        "pending": 52
      },
      "total_revenue": 0
    },
    {
      "task_type_code": "lab_test",
      "total_tasks": 94,
      "by_status": {
        "pending": 94
      },
      "total_revenue": 0
    }
  ],
  "obstetrics": [
    {
      "stage": "antenatal_T2",
      "patient_count": 3,
      "total_tasks": 3,
      "open_tasks": 3,
      "total_revenue": 0,
      "open_revenue": 0
    },
    {
      "stage": "antenatal_T1",
      "patient_count": 8,
      "total_tasks": 8,
      "open_tasks": 8,
      "total_revenue": 0,
      "open_revenue": 0
    },
    {
      "stage": "unknown_or_missing",
      "patient_count": 4,
      "total_tasks": 4,
      "open_tasks": 4,
      "total_revenue": 0,
      "open_revenue": 0
    },
    {
      "stage": "antenatal_T3",
      "patient_count": 6,
      "total_tasks": 6,
      "open_tasks": 6,
      "total_revenue": 0,
      "open_revenue": 0
    },
    {
      "stage": "not_pregnant_or_unclear",
      "patient_count": 1,
      "total_tasks": 1,
      "open_tasks": 1,
      "total_revenue": 0,
      "open_revenue": 0
    },
    {
      "stage": "post_abortion",
      "patient_count": 1,
      "total_tasks": 1,
      "open_tasks": 1,
      "total_revenue": 0,
      "open_revenue": 0
    }
  ],
  "obstetrics_risk": {
    "by_risk_category": [
      {
        "risk_category": "low",
        "patient_count": 14,
        "total_tasks": 14,
        "open_tasks": 14,
        "total_revenue": 0,
        "open_revenue": 0,
        "red_flag_patients": 0,
        "care_gap_patients": 4
      },
      {
        "risk_category": "medium",
        "patient_count": 2,
        "total_tasks": 2,
        "open_tasks": 2,
        "total_revenue": 0,
        "open_revenue": 0,
        "red_flag_patients": 0,
        "care_gap_patients": 0
      },
      {
        "risk_category": "high",
        "patient_count": 7,
        "total_tasks": 7,
        "open_tasks": 7,
        "total_revenue": 0,
        "open_revenue": 0,
        "red_flag_patients": 0,
        "care_gap_patients": 2
      }
    ],
    "by_trimester_and_risk": [
      {
        "trimester": "T2",
        "risk_category": "low",
        "patient_count": 3,
        "total_tasks": 3,
        "open_tasks": 3,
        "total_revenue": 0,
        "open_revenue": 0,
        "red_flag_patients": 0,
        "care_gap_patients": 1
      },
      {
        "trimester": "T1",
        "risk_category": "medium",
        "patient_count": 1,
        "total_tasks": 1,
        "open_tasks": 1,
        "total_revenue": 0,
        "open_revenue": 0,
        "red_flag_patients": 0,
        "care_gap_patients": 0
      },
      {
        "trimester": "unknown",
        "risk_category": "high",
        "patient_count": 1,
        "total_tasks": 1,
        "open_tasks": 1,
        "total_revenue": 0,
        "open_revenue": 0,
        "red_flag_patients": 0,
        "care_gap_patients": 0
      },
      {
        "trimester": "T3",
        "risk_category": "high",
        "patient_count": 2,
        "total_tasks": 2,
        "open_tasks": 2,
        "total_revenue": 0,
        "open_revenue": 0,
        "red_flag_patients": 0,
        "care_gap_patients": 0
      },
      {
        "trimester": "T3",
        "risk_category": "medium",
        "patient_count": 1,
        "total_tasks": 1,
        "open_tasks": 1,
        "total_revenue": 0,
        "open_revenue": 0,
        "red_flag_patients": 0,
        "care_gap_patients": 0
      },
      {
        "trimester": "T3",
        "risk_category": "low",
        "patient_count": 3,
        "total_tasks": 3,
        "open_tasks": 3,
        "total_revenue": 0,
        "open_revenue": 0,
        "red_flag_patients": 0,
        "care_gap_patients": 0
      },
      {
        "trimester": "T1",
        "risk_category": "high",
        "patient_count": 4,
        "total_tasks": 4,
        "open_tasks": 4,
        "total_revenue": 0,
        "open_revenue": 0,
        "red_flag_patients": 0,
        "care_gap_patients": 2
      },
      {
        "trimester": "T1",
        "risk_category": "low",
        "patient_count": 3,
        "total_tasks": 3,
        "open_tasks": 3,
        "total_revenue": 0,
        "open_revenue": 0,
        "red_flag_patients": 0,
        "care_gap_patients": 1
      },
      {
        "trimester": "unknown",
        "risk_category": "low",
        "patient_count": 3,
        "total_tasks": 3,
        "open_tasks": 3,
        "total_revenue": 0,
        "open_revenue": 0,
        "red_flag_patients": 0,
        "care_gap_patients": 2
      },
      {
        "trimester": "not_pregnant",
        "risk_category": "low",
        "patient_count": 2,
        "total_tasks": 2,
        "open_tasks": 2,
        "total_revenue": 0,
        "open_revenue": 0,
        "red_flag_patients": 0,
        "care_gap_patients": 0
      }
    ]
  },
  "high_risk": {
    "chips": [
      {
        "risk_category": "high",
        "label": "High risk",
        "patient_count": 16
      }
    ],
    "lists": {
      "high": [
        {
          "patient_id": "48c62c93-0065-4ec4-934a-118aceeb1e4d",
          "name": "Mrs. Sailaja Chavali",
          "uhid": "31_female_8019076304",
          "phone": "8019076304",
          "summary_type": "gynae_anc",
          "risk_category": "high",
          "context_type": "antenatal",
          "trimester": "unknown",
          "overall_risk_score": null,
          "risk_tags": [
            "chronic HTN"
          ],
          "badges": [],
          "flags": [],
          "red_flag_present": false,
          "task_count": 11,
          "open_tasks": 11,
          "total_revenue": 0,
          "open_revenue": 0
        },
        {
          "patient_id": "b2f6b235-8524-41a6-99af-1d633c11fcd9",
          "name": "Dr. HIMA BINDU LAVU",
          "uhid": "49_female_9959142988",
          "phone": "9959142988",
          "summary_type": "clinical_summary",
          "risk_category": "high",
          "context_type": null,
          "trimester": null,
          "overall_risk_score": 7,
          "risk_tags": [
            "hypertension",
            "thyroid disorder",
            "stroke history"
          ],
          "badges": [
            "planned surgery",
            "neuro history",
            "hypertension"
          ],
          "flags": [
            "incontinence",
            "bowel symptoms"
          ],
          "red_flag_present": null,
          "task_count": 2,
          "open_tasks": 2,
          "total_revenue": 0,
          "open_revenue": 0
        },
        {
          "patient_id": "78dfde6d-db8b-4651-84fe-2d5e8ce1cf6c",
          "name": "Mrs. Seresha Nipaatla",
          "uhid": "44_female_8790730025",
          "phone": "8790730025",
          "summary_type": "clinical_summary",
          "risk_category": "high",
          "context_type": null,
          "trimester": null,
          "overall_risk_score": 7,
          "risk_tags": [
            "thyroid disorder",
            "thickened endometrium",
            "infection risk"
          ],
          "badges": [
            "high risk",
            "biopsy planned"
          ],
          "flags": [
            "procedure pending",
            "TSH elevated"
          ],
          "red_flag_present": null,
          "task_count": 9,
          "open_tasks": 9,
          "total_revenue": 0,
          "open_revenue": 0
        },
        {
          "patient_id": "2349fdbd-5be2-4e08-9d00-064495cf62ac",
          "name": "Mrs. JEANINE BUTOYI",
          "uhid": "30_female_8374557661",
          "phone": "8374557661",
          "summary_type": "gynae_anc",
          "risk_category": "high",
          "context_type": "antenatal",
          "trimester": "T3",
          "overall_risk_score": null,
          "risk_tags": [
            "previous LSCS",
            "fibroid uterus"
          ],
          "badges": [],
          "flags": [],
          "red_flag_present": false,
          "task_count": 18,
          "open_tasks": 18,
          "total_revenue": 0,
          "open_revenue": 0
        },
        {
          "patient_id": "068cd8fc-fd9d-4d89-889c-657820ed69d6",
          "name": "Mrs. Kopila Basnet",
          "uhid": "37_female_9160500505",
          "phone": "9160500505",
          "summary_type": "clinical_summary",
          "risk_category": "high",
          "context_type": null,
          "trimester": null,
          "overall_risk_score": 7,
          "risk_tags": [
            "fibroid",
            "dermoid cyst",
            "family history"
          ],
          "badges": [
            "surgical candidate",
            "chronic case"
          ],
          "flags": [
            "pre-op pending",
            "moderate risk"
          ],
          "red_flag_present": null,
          "task_count": 5,
          "open_tasks": 5,
          "total_revenue": 0,
          "open_revenue": 0
        },
        {
          "patient_id": "634e1b82-05d8-4546-8ac9-3a12ded4b4f1",
          "name": "SuVeena",
          "uhid": "28_female_1234567890",
          "phone": "1234567890",
          "summary_type": "clinical_summary",
          "risk_category": "high",
          "context_type": null,
          "trimester": null,
          "overall_risk_score": 7,
          "risk_tags": [
            "missed miscarriage",
            "primigravida"
          ],
          "badges": [
            "missed miscarriage",
            "primigravida"
          ],
          "flags": [
            "monitor bleeding",
            "outpatient"
          ],
          "red_flag_present": null,
          "task_count": 2,
          "open_tasks": 2,
          "total_revenue": 0,
          "open_revenue": 0
        },
        {
          "patient_id": "104b4d92-8c55-4f1e-b358-e4a4317b6b74",
          "name": "Mrs. YAMUNA DEVI P",
          "uhid": "39_female_7208005999",
          "phone": "7208005999",
          "summary_type": "clinical_summary",
          "risk_category": "high",
          "context_type": null,
          "trimester": null,
          "overall_risk_score": 7,
          "risk_tags": [
            "infertility",
            "hypothyroidism",
            "PCOS",
            "diabetes"
          ],
          "badges": [
            "Infertility",
            "Chronic"
          ],
          "flags": [
            "PCOS risk",
            "Endocrine"
          ],
          "red_flag_present": null,
          "task_count": 19,
          "open_tasks": 19,
          "total_revenue": 0,
          "open_revenue": 0
        },
        {
          "patient_id": "8320cca6-4781-466d-bbec-ef840c7888ac",
          "name": "w/o Nivedeep (Anitha)",
          "uhid": "26_female_7995459533",
          "phone": "7995459533",
          "summary_type": "clinical_summary",
          "risk_category": "high",
          "context_type": null,
          "trimester": null,
          "overall_risk_score": 8,
          "risk_tags": [
            "pregnancy",
            "termination planned"
          ],
          "badges": [
            "Pregnancy",
            "MTP planned"
          ],
          "flags": [
            "Procedure planned",
            "Awaiting ultrasound"
          ],
          "red_flag_present": null,
          "task_count": 3,
          "open_tasks": 3,
          "total_revenue": 0,
          "open_revenue": 0
        },
        {
          "patient_id": "1e28a98a-3474-48d0-8690-b84711cd0eee",
          "name": "Mrs. KALPANA KONTHAM",
          "uhid": "35_female_9704065022",
          "phone": "9704065022",
          "summary_type": "gynae_anc",
          "risk_category": "high",
          "context_type": "antenatal",
          "trimester": "T1",
          "overall_risk_score": null,
          "risk_tags": [
            "advanced age",
            "previous LSCS"
          ],
          "badges": [],
          "flags": [],
          "red_flag_present": false,
          "task_count": 2,
          "open_tasks": 2,
          "total_revenue": 0,
          "open_revenue": 0
        },
        {
          "patient_id": "ba748799-72c4-499a-b05e-711b3d5ad217",
          "name": "Mrs. SADIA RIAZ",
          "uhid": "44_female_9949948591",
          "phone": "9949948591",
          "summary_type": "clinical_summary",
          "risk_category": "high",
          "context_type": null,
          "trimester": null,
          "overall_risk_score": 7,
          "risk_tags": [
            "diabetes",
            "hypertension",
            "HMB",
            "dysmenorrhea"
          ],
          "badges": [
            "Planned Surgery",
            "Chronic Disease"
          ],
          "flags": [
            "Diabetes",
            "Hypertension"
          ],
          "red_flag_present": null,
          "task_count": 4,
          "open_tasks": 4,
          "total_revenue": 0,
          "open_revenue": 0
        },
        {
          "patient_id": "151a745f-5439-4ec6-9c7d-6ccb6f0f3333",
          "name": "Mrs. TANUSHREE GUPTA",
          "uhid": "41_female_9971708444",
          "phone": "9971708444",
          "summary_type": "gynae_anc",
          "risk_category": "high",
          "context_type": "antenatal",
          "trimester": "T1",
          "overall_risk_score": null,
          "risk_tags": [
            "advanced age",
            "post myomectomy"
          ],
          "badges": [],
          "flags": [],
          "red_flag_present": false,
          "task_count": 5,
          "open_tasks": 5,
          "total_revenue": 0,
          "open_revenue": 0
        },
        {
          "patient_id": "117d7a52-92f6-4c74-8fcf-0b8ba71bbbd5",
          "name": "Mrs. ROSHNI SARAF",
          "uhid": "31_female_9948020001",
          "phone": "9948020001",
          "summary_type": "clinical_summary",
          "risk_category": "high",
          "context_type": null,
          "trimester": null,
          "overall_risk_score": 7,
          "risk_tags": [
            "hypertension",
            "salpingectomy",
            "subfertility"
          ],
          "badges": [
            "hypertension",
            "subfertility"
          ],
          "flags": [
            "physician referral",
            "tube testing"
          ],
          "red_flag_present": null,
          "task_count": 9,
          "open_tasks": 9,
          "total_revenue": 0,
          "open_revenue": 0
        },
        {
          "patient_id": "a22ebd98-a1f4-49a3-994f-3a3441587c16",
          "name": "Ms. POOLNITHA REDDY",
          "uhid": "31_female_1325090909",
          "phone": "1325090909",
          "summary_type": "gynae_anc",
          "risk_category": "high",
          "context_type": "antenatal",
          "trimester": "T3",
          "overall_risk_score": null,
          "risk_tags": [
            "GDM"
          ],
          "badges": [],
          "flags": [],
          "red_flag_present": false,
          "task_count": 3,
          "open_tasks": 3,
          "total_revenue": 0,
          "open_revenue": 0
        },
        {
          "patient_id": "5ce033d1-5988-468e-b817-7fe311a5426c",
          "name": "Mrs Dorana Vidya Lakshmi",
          "uhid": "KH6156765604",
          "phone": null,
          "summary_type": "clinical_summary",
          "risk_category": "high",
          "context_type": null,
          "trimester": null,
          "overall_risk_score": 7,
          "risk_tags": [
            "large cyst",
            "surgery planned"
          ],
          "badges": [
            "Preoperative",
            "Surgery planned"
          ],
          "flags": [
            "High risk",
            "Pending clearance"
          ],
          "red_flag_present": null,
          "task_count": 9,
          "open_tasks": 9,
          "total_revenue": 0,
          "open_revenue": 0
        },
        {
          "patient_id": "254db75f-f369-433d-8eea-98a3a0cb4085",
          "name": "Ms. A SRAVANTHI",
          "uhid": "37_female_9398800582",
          "phone": "9398800582",
          "summary_type": "gynae_anc",
          "risk_category": "high",
          "context_type": "antenatal",
          "trimester": "T1",
          "overall_risk_score": null,
          "risk_tags": [
            "advanced age",
            "post-tubectomy"
          ],
          "badges": [],
          "flags": [],
          "red_flag_present": false,
          "task_count": 19,
          "open_tasks": 19,
          "total_revenue": 0,
          "open_revenue": 0
        },
        {
          "patient_id": "b14391cc-94be-47ca-a27f-cf8f0805b438",
          "name": "Ms. SARITHA EDU",
          "uhid": "29_female_9668792569",
          "phone": "9668792569",
          "summary_type": "gynae_anc",
          "risk_category": "high",
          "context_type": "antenatal",
          "trimester": "T1",
          "overall_risk_score": null,
          "risk_tags": [
            "GDM",
            "IVF pregnancy",
            "hypothyroidism"
          ],
          "badges": [],
          "flags": [],
          "red_flag_present": false,
          "task_count": 3,
          "open_tasks": 3,
          "total_revenue": 0,
          "open_revenue": 0
        }
      ]
    }
  },
  "tasks_clinical_risk": [
    {
      "task_type_code": "follow_up",
      "risk_category": "medium",
      "total_tasks": 23,
      "open_tasks": 23,
      "total_revenue": 0,
      "open_revenue": 0,
      "top_risk_factors": [
        [
          "pregnancy",
          7
        ],
        [
          "hypothyroidism",
          4
        ],
        [
          "PCOS",
          2
        ],
        [
          "prior LSCS",
          2
        ],
        [
          "pain",
          2
        ]
      ],
      "top_badges": [
        [
          "hypothyroidism",
          3
        ],
        [
          "pregnant",
          2
        ],
        [
          "scan pending",
          2
        ],
        [
          "outpatient",
          2
        ],
        [
          "active case",
          1
        ]
      ],
      "top_flags": [
        [
          "labs pending",
          2
        ],
        [
          "prior LSCS",
          2
        ],
        [
          "pain",
          2
        ],
        [
          "anemia risk",
          2
        ],
        [
          "bleeding risk",
          1
        ]
      ]
    },
    {
      "task_type_code": "medication",
      "risk_category": "medium",
      "total_tasks": 35,
      "open_tasks": 35,
      "total_revenue": 0,
      "open_revenue": 0,
      "top_risk_factors": [
        [
          "pregnancy",
          16
        ],
        [
          "hypothyroidism",
          12
        ],
        [
          "vaginal discharge",
          7
        ],
        [
          "vitamin D deficiency",
          4
        ],
        [
          "fertility",
          4
        ]
      ],
      "top_badges": [
        [
          "hypothyroidism",
          10
        ],
        [
          "pregnant",
          6
        ],
        [
          "fertility",
          4
        ],
        [
          "Antenatal",
          4
        ],
        [
          "Multipara",
          4
        ]
      ],
      "top_flags": [
        [
          "supplementation",
          4
        ],
        [
          "Pregnant",
          4
        ],
        [
          "Lab pending",
          4
        ],
        [
          "chronic disease",
          4
        ],
        [
          "allergy",
          4
        ]
      ]
    },
    {
      "task_type_code": "lab_test",
      "risk_category": "medium",
      "total_tasks": 19,
      "open_tasks": 19,
      "total_revenue": 0,
      "open_revenue": 0,
      "top_risk_factors": [
        [
          "pregnancy",
          8
        ],
        [
          "PCOS",
          5
        ],
        [
          "amenorrhoea",
          5
        ],
        [
          "obesity",
          5
        ],
        [
          "advanced maternal age",
          5
        ]
      ],
      "top_badges": [
        [
          "PCOS",
          5
        ],
        [
          "obesity",
          5
        ],
        [
          "amenorrhoea",
          5
        ],
        [
          "Antenatal",
          5
        ],
        [
          "Multipara",
          5
        ]
      ],
      "top_flags": [
        [
          "labs pending",
          8
        ],
        [
          "report review",
          5
        ],
        [
          "Pregnant",
          5
        ],
        [
          "Lab pending",
          5
        ],
        [
          "awaiting labs",
          3
        ]
      ]
    },
    {
      "task_type_code": "follow_up",
      "risk_category": "high",
      "total_tasks": 9,
      "open_tasks": 9,
      "total_revenue": 0,
      "open_revenue": 0,
      "top_risk_factors": [
        [
          "hypertension",
          3
        ],
        [
          "thyroid disorder",
          2
        ],
        [
          "diabetes",
          2
        ],
        [
          "stroke history",
          1
        ],
        [
          "thickened endometrium",
          1
        ]
      ],
      "top_badges": [
        [
          "hypertension",
          2
        ],
        [
          "planned surgery",
          1
        ],
        [
          "neuro history",
          1
        ],
        [
          "high risk",
          1
        ],
        [
          "biopsy planned",
          1
        ]
      ],
      "top_flags": [
        [
          "incontinence",
          1
        ],
        [
          "bowel symptoms",
          1
        ],
        [
          "procedure pending",
          1
        ],
        [
          "TSH elevated",
          1
        ],
        [
          "pre-op pending",
          1
        ]
      ]
    },
    {
      "task_type_code": "lab_test",
      "risk_category": "high",
      "total_tasks": 18,
      "open_tasks": 18,
      "total_revenue": 0,
      "open_revenue": 0,
      "top_risk_factors": [
        [
          "diabetes",
          15
        ],
        [
          "infertility",
          13
        ],
        [
          "hypothyroidism",
          13
        ],
        [
          "PCOS",
          13
        ],
        [
          "hypertension",
          2
        ]
      ],
      "top_badges": [
        [
          "Infertility",
          13
        ],
        [
          "Chronic",
          13
        ],
        [
          "Planned Surgery",
          2
        ],
        [
          "Chronic Disease",
          2
        ],
        [
          "high risk",
          1
        ]
      ],
      "top_flags": [
        [
          "PCOS risk",
          13
        ],
        [
          "Endocrine",
          13
        ],
        [
          "Diabetes",
          2
        ],
        [
          "Hypertension",
          2
        ],
        [
          "procedure pending",
          1
        ]
      ]
    },
    {
      "task_type_code": "referral",
      "risk_category": "high",
      "total_tasks": 5,
      "open_tasks": 5,
      "total_revenue": 0,
      "open_revenue": 0,
      "top_risk_factors": [
        [
          "thyroid disorder",
          2
        ],
        [
          "thickened endometrium",
          2
        ],
        [
          "infection risk",
          2
        ],
        [
          "large cyst",
          2
        ],
        [
          "surgery planned",
          2
        ]
      ],
      "top_badges": [
        [
          "high risk",
          2
        ],
        [
          "biopsy planned",
          2
        ],
        [
          "Preoperative",
          2
        ],
        [
          "Surgery planned",
          2
        ],
        [
          "hypertension",
          1
        ]
      ],
      "top_flags": [
        [
          "procedure pending",
          2
        ],
        [
          "TSH elevated",
          2
        ],
        [
          "High risk",
          2
        ],
        [
          "Pending clearance",
          2
        ],
        [
          "physician referral",
          1
        ]
      ]
    },
    {
      "task_type_code": "medication",
      "risk_category": "high",
      "total_tasks": 14,
      "open_tasks": 14,
      "total_revenue": 0,
      "open_revenue": 0,
      "top_risk_factors": [
        [
          "hypertension",
          6
        ],
        [
          "salpingectomy",
          6
        ],
        [
          "subfertility",
          6
        ],
        [
          "infertility",
          4
        ],
        [
          "hypothyroidism",
          4
        ]
      ],
      "top_badges": [
        [
          "hypertension",
          6
        ],
        [
          "subfertility",
          6
        ],
        [
          "Infertility",
          4
        ],
        [
          "Chronic",
          4
        ],
        [
          "high risk",
          3
        ]
      ],
      "top_flags": [
        [
          "physician referral",
          6
        ],
        [
          "tube testing",
          6
        ],
        [
          "PCOS risk",
          4
        ],
        [
          "Endocrine",
          4
        ],
        [
          "procedure pending",
          3
        ]
      ]
    },
    {
      "task_type_code": "follow_up",
      "risk_category": "rising",
      "total_tasks": 4,
      "open_tasks": 4,
      "total_revenue": 0,
      "open_revenue": 0,
      "top_risk_factors": [
        [
          "pregnancy",
          1
        ],
        [
          "PCOS",
          1
        ],
        [
          "fertility risk",
          1
        ],
        [
          "anovulation",
          1
        ],
        [
          "subfertility",
          1
        ]
      ],
      "top_badges": [
        [
          "antenatal",
          1
        ],
        [
          "routine follow-up",
          1
        ],
        [
          "PCOS",
          1
        ],
        [
          "chronic",
          1
        ],
        [
          "subfertility",
          1
        ]
      ],
      "top_flags": [
        [
          "growth scan",
          1
        ],
        [
          "DFMC",
          1
        ],
        [
          "fertility risk",
          1
        ],
        [
          "needs OI",
          1
        ],
        [
          "anxious",
          1
        ]
      ]
    },
    {
      "task_type_code": "medication",
      "risk_category": "rising",
      "total_tasks": 12,
      "open_tasks": 12,
      "total_revenue": 0,
      "open_revenue": 0,
      "top_risk_factors": [
        [
          "allergic rhinitis",
          4
        ],
        [
          "URTI",
          4
        ],
        [
          "nasal congestion",
          4
        ],
        [
          "upper respiratory",
          4
        ],
        [
          "infection",
          4
        ]
      ],
      "top_badges": [
        [
          "Stable",
          4
        ],
        [
          "Outpatient",
          4
        ],
        [
          "OP care",
          4
        ],
        [
          "Low risk",
          4
        ],
        [
          "PCOS",
          2
        ]
      ],
      "top_flags": [
        [
          "Low Risk",
          4
        ],
        [
          "No chronic",
          4
        ],
        [
          "No admission",
          4
        ],
        [
          "fertility risk",
          2
        ],
        [
          "growth scan",
          1
        ]
      ]
    },
    {
      "task_type_code": "radiology_test",
      "risk_category": "rising",
      "total_tasks": 1,
      "open_tasks": 1,
      "total_revenue": 0,
      "open_revenue": 0,
      "top_risk_factors": [
        [
          "pregnancy",
          1
        ]
      ],
      "top_badges": [
        [
          "antenatal",
          1
        ],
        [
          "routine follow-up",
          1
        ]
      ],
      "top_flags": [
        [
          "growth scan",
          1
        ],
        [
          "DFMC",
          1
        ]
      ]
    },
    {
      "task_type_code": "radiology_test",
      "risk_category": "medium",
      "total_tasks": 8,
      "open_tasks": 8,
      "total_revenue": 0,
      "open_revenue": 0,
      "top_risk_factors": [
        [
          "pregnancy",
          2
        ],
        [
          "advanced maternal age",
          1
        ],
        [
          "multiparity",
          1
        ],
        [
          "irregular cycles",
          1
        ],
        [
          "acidity",
          1
        ]
      ],
      "top_badges": [
        [
          "scan pending",
          2
        ],
        [
          "Antenatal",
          1
        ],
        [
          "Multipara",
          1
        ],
        [
          "Gynae OPD",
          1
        ],
        [
          "Investigations",
          1
        ]
      ],
      "top_flags": [
        [
          "Pregnant",
          1
        ],
        [
          "Lab pending",
          1
        ],
        [
          "pain",
          1
        ],
        [
          "pending tests",
          1
        ],
        [
          "awaiting labs",
          1
        ]
      ]
    },
    {
      "task_type_code": "radiology_test",
      "risk_category": "high",
      "total_tasks": 9,
      "open_tasks": 9,
      "total_revenue": 0,
      "open_revenue": 0,
      "top_risk_factors": [
        [
          "large cyst",
          4
        ],
        [
          "surgery planned",
          4
        ],
        [
          "fibroid",
          2
        ],
        [
          "dermoid cyst",
          2
        ],
        [
          "family history",
          2
        ]
      ],
      "top_badges": [
        [
          "Preoperative",
          4
        ],
        [
          "Surgery planned",
          4
        ],
        [
          "surgical candidate",
          2
        ],
        [
          "chronic case",
          2
        ],
        [
          "Infertility",
          1
        ]
      ],
      "top_flags": [
        [
          "High risk",
          4
        ],
        [
          "Pending clearance",
          4
        ],
        [
          "pre-op pending",
          2
        ],
        [
          "moderate risk",
          2
        ],
        [
          "PCOS risk",
          1
        ]
      ]
    },
    {
      "task_type_code": "lab_test",
      "risk_category": "rising",
      "total_tasks": 2,
      "open_tasks": 2,
      "total_revenue": 0,
      "open_revenue": 0,
      "top_risk_factors": [
        [
          "pain",
          2
        ],
        [
          "infection risk",
          2
        ]
      ],
      "top_badges": [
        [
          "Gynae care",
          2
        ],
        [
          "Screening pending",
          2
        ]
      ],
      "top_flags": [
        [
          "Pain complaint",
          2
        ],
        [
          "Infection risk",
          2
        ]
      ]
    },
    {
      "task_type_code": "ip_admission",
      "risk_category": "medium",
      "total_tasks": 1,
      "open_tasks": 1,
      "total_revenue": 0,
      "open_revenue": 0,
      "top_risk_factors": [
        [
          "hypothyroidism",
          1
        ],
        [
          "pregnancy",
          1
        ],
        [
          "MTP",
          1
        ]
      ],
      "top_badges": [
        [
          "MTP started",
          1
        ],
        [
          "hypothyroidism",
          1
        ]
      ],
      "top_flags": [
        [
          "follow-up needed",
          1
        ]
      ]
    },
    {
      "task_type_code": "ip_admission",
      "risk_category": "high",
      "total_tasks": 7,
      "open_tasks": 7,
      "total_revenue": 0,
      "open_revenue": 0,
      "top_risk_factors": [
        [
          "thyroid disorder",
          3
        ],
        [
          "hypertension",
          2
        ],
        [
          "thickened endometrium",
          2
        ],
        [
          "infection risk",
          2
        ],
        [
          "stroke history",
          1
        ]
      ],
      "top_badges": [
        [
          "high risk",
          2
        ],
        [
          "biopsy planned",
          2
        ],
        [
          "planned surgery",
          1
        ],
        [
          "neuro history",
          1
        ],
        [
          "hypertension",
          1
        ]
      ],
      "top_flags": [
        [
          "procedure pending",
          2
        ],
        [
          "TSH elevated",
          2
        ],
        [
          "incontinence",
          1
        ],
        [
          "bowel symptoms",
          1
        ],
        [
          "pre-op pending",
          1
        ]
      ]
    },
    {
      "task_type_code": "ip_admission",
      "risk_category": "rising",
      "total_tasks": 1,
      "open_tasks": 1,
      "total_revenue": 0,
      "open_revenue": 0,
      "top_risk_factors": [
        [
          "pregnancy",
          1
        ]
      ],
      "top_badges": [
        [
          "post-discharge",
          1
        ],
        [
          "obstetrics",
          1
        ]
      ],
      "top_flags": [
        [
          "monitor recovery",
          1
        ]
      ]
    }
  ]
};

export default function AnalyticsPage() {
  const [dateWindow, setDateWindow] = useState(dashboardData.window);

  const handleDateChange = (from: string, to: string) => {
    setDateWindow({ from: from === '' ? null : from, to });
    // TODO: Fetch new data based on date range
    console.log('Date range changed:', { from, to });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardHeader
        dateWindow={dateWindow}
        onDateChange={handleDateChange}
      />

      <main className="max-w-[1600px] mx-auto px-4 py-5 space-y-5 md:pl-8 pb-20 md:pb-5">
        <MetricsOverview 
          prescriptions={dashboardData.prescriptions}
          tasks={dashboardData.tasks}
          uploaders={dashboardData.uploaders}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2">
            <TasksBreakdown tasks={dashboardData.tasks} />
          </div>
          <div>
            <PrescriptionsCard prescriptions={dashboardData.prescriptions} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <ObstetricsOverview 
            obstetrics={dashboardData.obstetrics}
            obstetricsRisk={dashboardData.obstetrics_risk}
          />
          <UploadersTable uploaders={dashboardData.uploaders} />
        </div>

        <div>
          <HighRiskPatients highRisk={dashboardData.high_risk} />
        </div>

        <div>
          <ClinicalRiskOverview tasksRisk={dashboardData.tasks_clinical_risk} />
        </div>
      </main>
    </div>
  );
}
