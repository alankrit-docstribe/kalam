"use client"

import { Suspense, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import SegmentedControl from "../../../components/task management/segmented-control"
import FilterChips from "../../../components/task management/filter-chips"
import TaskCard from "../../../components/task management/task-card"
import TaskTable from "../../../components/task management/task-table"
import TaskFilters from "../../../components/task management/task-filters"
export default function Page() {
    const summary = { attempted: 48, booking: 29, completed: 166 }

    const [tab, setTab] = useState<"patient" | "task">("patient")
    const [searchOpen, setSearchOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")
    const [departmentType, setDepartmentType] = useState<"op" | "ip">("op")

    // Sample task data
    const taskData = [
        {
            id: "1",
            riskLevel: "High Risk" as const,
            status: "Not Worked" as const,
            taskCount: 3,
            patientId: "CH2516745",
            name: "Mr Narsimulu C H",
            age: 75,
            gender: "Male" as const,
            phone: "8443941408",
            specialty: "Cardiology",
            diseaseCohort: "Acute Coronary Syndrome",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Sumit Shejol",
            lastVisit: "Jun 2, 2025",
        },
        {
            id: "2",
            riskLevel: "High Risk" as const,
            status: "Not Worked" as const,
            taskCount: 3,
            patientId: "CH2200835",
            name: "Mr Afzalur Rahman Tanzim Shaik",
            age: 43,
            gender: "Male" as const,
            phone: "9873936060",
            specialty: "Cardiology",
            diseaseCohort: "Cardiac Arrhythmias",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Sumit Shejol",
            lastVisit: "Jun 2, 2025",
        },
        {
            id: "3",
            riskLevel: "High Risk" as const,
            status: "Not Worked" as const,
            taskCount: 3,
            patientId: "CH2404995",
            name: "Mr Ramachandraiah N",
            age: 34,
            gender: "Male" as const,
            phone: "9127766660",
            specialty: "Gastroenterology",
            diseaseCohort: "Acute Pancreatitis",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Ravi Kiran Perumalla",
            lastVisit: "Jun 2, 2025",
        },
        {
            id: "4",
            riskLevel: "Rising Risk" as const,
            status: "Not Worked" as const,
            taskCount: 3,
            patientId: "CH2103179",
            name: "Mrs Chandrakala B",
            age: 49,
            gender: "Female" as const,
            phone: "9812345678",
            specialty: "Cardiology",
            diseaseCohort: "Acute Coronary Syndrome",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Abhishek Mohanty",
            lastVisit: "Jun 3, 2025",
        },
        {
            id: "5",
            riskLevel: "High Risk" as const,
            status: "Not Worked" as const,
            taskCount: 3,
            patientId: "CH2005206",
            name: "Mr Kistta Reddy B",
            age: 75,
            gender: "Male" as const,
            phone: "9876501234",
            specialty: "Cardiology",
            diseaseCohort: "Coronary Artery Disease",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Meeraji Rao",
            lastVisit: "Jun 4, 2025",
        },
        {
            id: "6",
            riskLevel: "High Risk" as const,
            status: "Not Worked" as const,
            taskCount: 3,
            patientId: "CH2448615",
            name: "Mrs Sunita Shastry",
            age: 55,
            gender: "Female" as const,
            phone: "9000012345",
            specialty: "Internal Medicine",
            diseaseCohort: "Hypertensive Heart Disease",
            patientTrajectory: "Stable",
            patientTimeline: "<30 days",
            doctor: "Dr. Sumit Shejol",
            lastVisit: "Jun 4, 2025",
        },
        {
            id: "7",
            riskLevel: "Medium Risk" as const,
            status: "Not Worked" as const,
            taskCount: 2,
            patientId: "CH2319876",
            name: "Mr Rajesh Kumar",
            age: 58,
            gender: "Male" as const,
            phone: "9123456789",
            specialty: "Neurology",
            diseaseCohort: "Stroke",
            patientTrajectory: "Stable",
            patientTimeline: "30-60 days",
            doctor: "Dr. Priya Sharma",
            lastVisit: "Jun 5, 2025",
        },
        {
            id: "8",
            riskLevel: "Low Risk" as const,
            status: "Not Worked" as const,
            taskCount: 1,
            patientId: "CH2456789",
            name: "Mrs Lakshmi Devi",
            age: 42,
            gender: "Female" as const,
            phone: "9234567890",
            specialty: "Orthopedics",
            diseaseCohort: "Arthritis",
            patientTrajectory: "Improving",
            patientTimeline: ">60 days",
            doctor: "Dr. Anil Reddy",
            lastVisit: "Jun 6, 2025",
        },
        {
            id: "9",
            riskLevel: "High Risk" as const,
            status: "Not Worked" as const,
            taskCount: 4,
            patientId: "CH2567890",
            name: "Mr Venkatesh Rao",
            age: 68,
            gender: "Male" as const,
            phone: "9345678901",
            specialty: "Pulmonology",
            diseaseCohort: "COPD",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Meera Singh",
            lastVisit: "Jun 7, 2025",
        },
        {
            id: "10",
            riskLevel: "Rising Risk" as const,
            status: "Not Worked" as const,
            taskCount: 3,
            patientId: "CH2678901",
            name: "Mrs Anita Verma",
            age: 52,
            gender: "Female" as const,
            phone: "9456789012",
            specialty: "Endocrinology",
            diseaseCohort: "Diabetes Type 2",
            patientTrajectory: "Stable",
            patientTimeline: "30-60 days",
            doctor: "Dr. Rahul Kapoor",
            lastVisit: "Jun 8, 2025",
        },
        {
            id: "11",
            riskLevel: "Medium Risk" as const,
            status: "Not Worked" as const,
            taskCount: 2,
            patientId: "CH2789012",
            name: "Mr Prakash Patel",
            age: 45,
            gender: "Male" as const,
            phone: "9567890123",
            specialty: "Nephrology",
            diseaseCohort: "Chronic Kidney Disease",
            patientTrajectory: "Stable",
            patientTimeline: "30-60 days",
            doctor: "Dr. Sneha Desai",
            lastVisit: "Jun 9, 2025",
        },
        {
            id: "12",
            riskLevel: "High Risk" as const,
            status: "Not Worked" as const,
            taskCount: 5,
            patientId: "CH2890123",
            name: "Mrs Geeta Menon",
            age: 71,
            gender: "Female" as const,
            phone: "9678901234",
            specialty: "Oncology",
            diseaseCohort: "Breast Cancer",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Vikram Malhotra",
            lastVisit: "Jun 10, 2025",
        },
        {
            id: "13",
            riskLevel: "Low Risk" as const,
            status: "Not Worked" as const,
            taskCount: 1,
            patientId: "CH2901234",
            name: "Mr Suresh Nair",
            age: 39,
            gender: "Male" as const,
            phone: "9789012345",
            specialty: "Dermatology",
            diseaseCohort: "Psoriasis",
            patientTrajectory: "Improving",
            patientTimeline: ">60 days",
            doctor: "Dr. Kavita Iyer",
            lastVisit: "Jun 11, 2025",
        },
        {
            id: "14",
            riskLevel: "Rising Risk" as const,
            status: "Not Worked" as const,
            taskCount: 3,
            patientId: "CH3012345",
            name: "Mrs Padma Reddy",
            age: 64,
            gender: "Female" as const,
            phone: "9890123456",
            specialty: "Cardiology",
            diseaseCohort: "Heart Failure",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Sumit Shejol",
            lastVisit: "Jun 12, 2025",
        },
        {
            id: "15",
            riskLevel: "Medium Risk" as const,
            status: "Not Worked" as const,
            taskCount: 2,
            patientId: "CH3123456",
            name: "Mr Arun Prasad",
            age: 56,
            gender: "Male" as const,
            phone: "9901234567",
            specialty: "Gastroenterology",
            diseaseCohort: "Liver Cirrhosis",
            patientTrajectory: "Stable",
            patientTimeline: "30-60 days",
            doctor: "Dr. Ravi Kiran Perumalla",
            lastVisit: "Jun 13, 2025",
        },
        {
            id: "16",
            riskLevel: "High Risk" as const,
            status: "Not Worked" as const,
            taskCount: 4,
            patientId: "CH3234567",
            name: "Mrs Lata Krishnan",
            age: 69,
            gender: "Female" as const,
            phone: "8012345678",
            specialty: "Rheumatology",
            diseaseCohort: "Rheumatoid Arthritis",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Pooja Gupta",
            lastVisit: "Jun 14, 2025",
        },
        {
            id: "17",
            riskLevel: "Low Risk" as const,
            status: "Not Worked" as const,
            taskCount: 1,
            patientId: "CH3345678",
            name: "Mr Deepak Joshi",
            age: 41,
            gender: "Male" as const,
            phone: "8123456789",
            specialty: "Urology",
            diseaseCohort: "Kidney Stones",
            patientTrajectory: "Improving",
            patientTimeline: ">60 days",
            doctor: "Dr. Amit Saxena",
            lastVisit: "Jun 15, 2025",
        },
        {
            id: "18",
            riskLevel: "Rising Risk" as const,
            status: "Not Worked" as const,
            taskCount: 3,
            patientId: "CH3456789",
            name: "Mrs Shanti Bai",
            age: 73,
            gender: "Female" as const,
            phone: "8234567890",
            specialty: "Geriatrics",
            diseaseCohort: "Dementia",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Ramesh Kumar",
            lastVisit: "Jun 16, 2025",
        },
        {
            id: "19",
            riskLevel: "Medium Risk" as const,
            status: "Not Worked" as const,
            taskCount: 2,
            patientId: "CH3567890",
            name: "Mr Ravi Shankar",
            age: 48,
            gender: "Male" as const,
            phone: "8345678901",
            specialty: "Psychiatry",
            diseaseCohort: "Depression",
            patientTrajectory: "Stable",
            patientTimeline: "30-60 days",
            doctor: "Dr. Anjali Mehta",
            lastVisit: "Jun 17, 2025",
        },
        {
            id: "20",
            riskLevel: "High Risk" as const,
            status: "Not Worked" as const,
            taskCount: 5,
            patientId: "CH3678901",
            name: "Mrs Kamala Devi",
            age: 77,
            gender: "Female" as const,
            phone: "8456789012",
            specialty: "Cardiology",
            diseaseCohort: "Myocardial Infarction",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Sumit Shejol",
            lastVisit: "Jun 18, 2025",
        },
        {
            id: "21",
            riskLevel: "Low Risk" as const,
            status: "Not Worked" as const,
            taskCount: 1,
            patientId: "CH3789012",
            name: "Mr Mahesh Babu",
            age: 36,
            gender: "Male" as const,
            phone: "8567890123",
            specialty: "ENT",
            diseaseCohort: "Sinusitis",
            patientTrajectory: "Improving",
            patientTimeline: ">60 days",
            doctor: "Dr. Shalini Rao",
            lastVisit: "Jun 19, 2025",
        },
        {
            id: "22",
            riskLevel: "Rising Risk" as const,
            status: "Not Worked" as const,
            taskCount: 3,
            patientId: "CH3890123",
            name: "Mrs Radha Krishna",
            age: 61,
            gender: "Female" as const,
            phone: "8678901234",
            specialty: "Pulmonology",
            diseaseCohort: "Asthma",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Meera Singh",
            lastVisit: "Jun 20, 2025",
        },
        {
            id: "23",
            riskLevel: "Medium Risk" as const,
            status: "Not Worked" as const,
            taskCount: 2,
            patientId: "CH3901234",
            name: "Mr Sanjay Gupta",
            age: 53,
            gender: "Male" as const,
            phone: "8789012345",
            specialty: "Hematology",
            diseaseCohort: "Anemia",
            patientTrajectory: "Stable",
            patientTimeline: "30-60 days",
            doctor: "Dr. Nisha Patel",
            lastVisit: "Jun 21, 2025",
        },
        {
            id: "24",
            riskLevel: "High Risk" as const,
            status: "Not Worked" as const,
            taskCount: 4,
            patientId: "CH4012345",
            name: "Mrs Saraswati Devi",
            age: 70,
            gender: "Female" as const,
            phone: "8890123456",
            specialty: "Neurology",
            diseaseCohort: "Parkinsons Disease",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Priya Sharma",
            lastVisit: "Jun 22, 2025",
        },
        {
            id: "25",
            riskLevel: "Low Risk" as const,
            status: "Not Worked" as const,
            taskCount: 1,
            patientId: "CH4123456",
            name: "Mr Vinod Kumar",
            age: 44,
            gender: "Male" as const,
            phone: "8901234567",
            specialty: "Ophthalmology",
            diseaseCohort: "Cataract",
            patientTrajectory: "Improving",
            patientTimeline: ">60 days",
            doctor: "Dr. Suresh Reddy",
            lastVisit: "Jun 23, 2025",
        },
        {
            id: "26",
            riskLevel: "Rising Risk" as const,
            status: "Not Worked" as const,
            taskCount: 3,
            patientId: "CH4234567",
            name: "Mrs Meena Kumari",
            age: 59,
            gender: "Female" as const,
            phone: "7012345678",
            specialty: "Endocrinology",
            diseaseCohort: "Thyroid Disorder",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Rahul Kapoor",
            lastVisit: "Jun 24, 2025",
        },
        {
            id: "27",
            riskLevel: "Medium Risk" as const,
            status: "Not Worked" as const,
            taskCount: 2,
            patientId: "CH4345678",
            name: "Mr Ganesh Pillai",
            age: 50,
            gender: "Male" as const,
            phone: "7123456789",
            specialty: "Cardiology",
            diseaseCohort: "Hypertension",
            patientTrajectory: "Stable",
            patientTimeline: "30-60 days",
            doctor: "Dr. Sumit Shejol",
            lastVisit: "Jun 25, 2025",
        },
        {
            id: "28",
            riskLevel: "High Risk" as const,
            status: "Not Worked" as const,
            taskCount: 5,
            patientId: "CH4456789",
            name: "Mrs Savitri Jain",
            age: 74,
            gender: "Female" as const,
            phone: "7234567890",
            specialty: "Oncology",
            diseaseCohort: "Lung Cancer",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Vikram Malhotra",
            lastVisit: "Jun 26, 2025",
        },
        {
            id: "29",
            riskLevel: "Low Risk" as const,
            status: "Not Worked" as const,
            taskCount: 1,
            patientId: "CH4567890",
            name: "Mr Harish Chandra",
            age: 38,
            gender: "Male" as const,
            phone: "7345678901",
            specialty: "General Surgery",
            diseaseCohort: "Hernia",
            patientTrajectory: "Improving",
            patientTimeline: ">60 days",
            doctor: "Dr. Mohan Das",
            lastVisit: "Jun 27, 2025",
        },
        {
            id: "30",
            riskLevel: "Rising Risk" as const,
            status: "Not Worked" as const,
            taskCount: 3,
            patientId: "CH4678901",
            name: "Mrs Durga Prasad",
            age: 66,
            gender: "Female" as const,
            phone: "7456789012",
            specialty: "Nephrology",
            diseaseCohort: "Acute Kidney Injury",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Sneha Desai",
            lastVisit: "Jun 28, 2025",
        },
        {
            id: "31",
            riskLevel: "Medium Risk" as const,
            status: "Not Worked" as const,
            taskCount: 2,
            patientId: "CH4789012",
            name: "Mr Naresh Patel",
            age: 54,
            gender: "Male" as const,
            phone: "7567890123",
            specialty: "Gastroenterology",
            diseaseCohort: "Peptic Ulcer",
            patientTrajectory: "Stable",
            patientTimeline: "30-60 days",
            doctor: "Dr. Ravi Kiran Perumalla",
            lastVisit: "Jun 29, 2025",
        },
        {
            id: "32",
            riskLevel: "High Risk" as const,
            status: "Not Worked" as const,
            taskCount: 4,
            patientId: "CH4890123",
            name: "Mrs Parvati Sharma",
            age: 72,
            gender: "Female" as const,
            phone: "7678901234",
            specialty: "Cardiology",
            diseaseCohort: "Valvular Heart Disease",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Abhishek Mohanty",
            lastVisit: "Jun 30, 2025",
        },
        {
            id: "33",
            riskLevel: "Low Risk" as const,
            status: "Not Worked" as const,
            taskCount: 1,
            patientId: "CH4901234",
            name: "Mr Kiran Kumar",
            age: 40,
            gender: "Male" as const,
            phone: "7789012345",
            specialty: "Orthopedics",
            diseaseCohort: "Fracture",
            patientTrajectory: "Improving",
            patientTimeline: ">60 days",
            doctor: "Dr. Anil Reddy",
            lastVisit: "Jul 1, 2025",
        },
        {
            id: "34",
            riskLevel: "Rising Risk" as const,
            status: "Not Worked" as const,
            taskCount: 3,
            patientId: "CH5012345",
            name: "Mrs Asha Rani",
            age: 63,
            gender: "Female" as const,
            phone: "7890123456",
            specialty: "Pulmonology",
            diseaseCohort: "Pneumonia",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Meera Singh",
            lastVisit: "Jul 2, 2025",
        },
        {
            id: "35",
            riskLevel: "Medium Risk" as const,
            status: "Not Worked" as const,
            taskCount: 2,
            patientId: "CH5123456",
            name: "Mr Subhash Reddy",
            age: 51,
            gender: "Male" as const,
            phone: "6901234567",
            specialty: "Dermatology",
            diseaseCohort: "Eczema",
            patientTrajectory: "Stable",
            patientTimeline: "30-60 days",
            doctor: "Dr. Kavita Iyer",
            lastVisit: "Jul 3, 2025",
        },
        {
            id: "36",
            riskLevel: "High Risk" as const,
            status: "Not Worked" as const,
            taskCount: 5,
            patientId: "CH5234567",
            name: "Mrs Manjula Devi",
            age: 76,
            gender: "Female" as const,
            phone: "6012345678",
            specialty: "Geriatrics",
            diseaseCohort: "Alzheimers Disease",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Ramesh Kumar",
            lastVisit: "Jul 4, 2025",
        },
        {
            id: "37",
            riskLevel: "Low Risk" as const,
            status: "Not Worked" as const,
            taskCount: 1,
            patientId: "CH5345678",
            name: "Mr Ashok Kumar",
            age: 37,
            gender: "Male" as const,
            phone: "6123456789",
            specialty: "Urology",
            diseaseCohort: "UTI",
            patientTrajectory: "Improving",
            patientTimeline: ">60 days",
            doctor: "Dr. Amit Saxena",
            lastVisit: "Jul 5, 2025",
        },
        {
            id: "38",
            riskLevel: "Rising Risk" as const,
            status: "Not Worked" as const,
            taskCount: 3,
            patientId: "CH5456789",
            name: "Mrs Renuka Devi",
            age: 60,
            gender: "Female" as const,
            phone: "6234567890",
            specialty: "Rheumatology",
            diseaseCohort: "Osteoarthritis",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Pooja Gupta",
            lastVisit: "Jul 6, 2025",
        },
        {
            id: "39",
            riskLevel: "Medium Risk" as const,
            status: "Not Worked" as const,
            taskCount: 2,
            patientId: "CH5567890",
            name: "Mr Bhaskar Rao",
            age: 47,
            gender: "Male" as const,
            phone: "6345678901",
            specialty: "Psychiatry",
            diseaseCohort: "Anxiety Disorder",
            patientTrajectory: "Stable",
            patientTimeline: "30-60 days",
            doctor: "Dr. Anjali Mehta",
            lastVisit: "Jul 7, 2025",
        },
        {
            id: "40",
            riskLevel: "High Risk" as const,
            status: "Not Worked" as const,
            taskCount: 4,
            patientId: "CH5678901",
            name: "Mrs Vijaya Lakshmi",
            age: 78,
            gender: "Female" as const,
            phone: "6456789012",
            specialty: "Cardiology",
            diseaseCohort: "Congestive Heart Failure",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Meeraji Rao",
            lastVisit: "Jul 8, 2025",
        },
        {
            id: "41",
            riskLevel: "Low Risk" as const,
            status: "Not Worked" as const,
            taskCount: 1,
            patientId: "CH5789012",
            name: "Mr Dinesh Babu",
            age: 35,
            gender: "Male" as const,
            phone: "6567890123",
            specialty: "ENT",
            diseaseCohort: "Tonsillitis",
            patientTrajectory: "Improving",
            patientTimeline: ">60 days",
            doctor: "Dr. Shalini Rao",
            lastVisit: "Jul 9, 2025",
        },
        {
            id: "42",
            riskLevel: "Rising Risk" as const,
            status: "Not Worked" as const,
            taskCount: 3,
            patientId: "CH5890123",
            name: "Mrs Sujatha Reddy",
            age: 65,
            gender: "Female" as const,
            phone: "6678901234",
            specialty: "Endocrinology",
            diseaseCohort: "Metabolic Syndrome",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Rahul Kapoor",
            lastVisit: "Jul 10, 2025",
        },
        {
            id: "43",
            riskLevel: "Medium Risk" as const,
            status: "Not Worked" as const,
            taskCount: 2,
            patientId: "CH5901234",
            name: "Mr Mohan Lal",
            age: 49,
            gender: "Male" as const,
            phone: "6789012345",
            specialty: "Hematology",
            diseaseCohort: "Thrombocytopenia",
            patientTrajectory: "Stable",
            patientTimeline: "30-60 days",
            doctor: "Dr. Nisha Patel",
            lastVisit: "Jul 11, 2025",
        },
        {
            id: "44",
            riskLevel: "High Risk" as const,
            status: "Not Worked" as const,
            taskCount: 5,
            patientId: "CH6012345",
            name: "Mrs Bhavani Devi",
            age: 80,
            gender: "Female" as const,
            phone: "6890123456",
            specialty: "Neurology",
            diseaseCohort: "Multiple Sclerosis",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Priya Sharma",
            lastVisit: "Jul 12, 2025",
        },
        {
            id: "45",
            riskLevel: "Low Risk" as const,
            status: "Not Worked" as const,
            taskCount: 1,
            patientId: "CH6123456",
            name: "Mr Ramesh Naidu",
            age: 33,
            gender: "Male" as const,
            phone: "5901234567",
            specialty: "Ophthalmology",
            diseaseCohort: "Glaucoma",
            patientTrajectory: "Improving",
            patientTimeline: ">60 days",
            doctor: "Dr. Suresh Reddy",
            lastVisit: "Jul 13, 2025",
        },
        {
            id: "46",
            riskLevel: "Rising Risk" as const,
            status: "Not Worked" as const,
            taskCount: 3,
            patientId: "CH6234567",
            name: "Mrs Indira Gandhi",
            age: 62,
            gender: "Female" as const,
            phone: "5012345678",
            specialty: "Oncology",
            diseaseCohort: "Ovarian Cancer",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Vikram Malhotra",
            lastVisit: "Jul 14, 2025",
        },
        {
            id: "47",
            riskLevel: "Medium Risk" as const,
            status: "Not Worked" as const,
            taskCount: 2,
            patientId: "CH6345678",
            name: "Mr Satish Sharma",
            age: 46,
            gender: "Male" as const,
            phone: "5123456789",
            specialty: "Gastroenterology",
            diseaseCohort: "IBD",
            patientTrajectory: "Stable",
            patientTimeline: "30-60 days",
            doctor: "Dr. Ravi Kiran Perumalla",
            lastVisit: "Jul 15, 2025",
        },
        {
            id: "48",
            riskLevel: "High Risk" as const,
            status: "Not Worked" as const,
            taskCount: 4,
            patientId: "CH6456789",
            name: "Mrs Urmila Devi",
            age: 79,
            gender: "Female" as const,
            phone: "5234567890",
            specialty: "Cardiology",
            diseaseCohort: "Atrial Fibrillation",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Sumit Shejol",
            lastVisit: "Jul 16, 2025",
        },
        {
            id: "49",
            riskLevel: "Low Risk" as const,
            status: "Not Worked" as const,
            taskCount: 1,
            patientId: "CH6567890",
            name: "Mr Praveen Kumar",
            age: 32,
            gender: "Male" as const,
            phone: "5345678901",
            specialty: "General Surgery",
            diseaseCohort: "Appendicitis",
            patientTrajectory: "Improving",
            patientTimeline: ">60 days",
            doctor: "Dr. Mohan Das",
            lastVisit: "Jul 17, 2025",
        },
        {
            id: "50",
            riskLevel: "Rising Risk" as const,
            status: "Not Worked" as const,
            taskCount: 3,
            patientId: "CH6678901",
            name: "Mrs Jayanti Bai",
            age: 67,
            gender: "Female" as const,
            phone: "5456789012",
            specialty: "Nephrology",
            diseaseCohort: "Nephrotic Syndrome",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Sneha Desai",
            lastVisit: "Jul 18, 2025",
        },
        {
            id: "51",
            riskLevel: "High Risk" as const,
            status: "Not Worked" as const,
            taskCount: 2,
            patientId: "CH7789012",
            name: "Mr Rajesh Kumar",
            age: 58,
            gender: "Male" as const,
            phone: "5567890123",
            specialty: "Oncology",
            diseaseCohort: "Lung Cancer",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Priya Sharma",
            lastVisit: "Jul 19, 2025",
        },
        {
            id: "52",
            riskLevel: "Medium Risk" as const,
            status: "Not Worked" as const,
            taskCount: 2,
            patientId: "CH8890123",
            name: "Mrs Lakshmi Devi",
            age: 52,
            gender: "Female" as const,
            phone: "5678901234",
            specialty: "Endocrinology",
            diseaseCohort: "Type 2 Diabetes",
            patientTrajectory: "Stable",
            patientTimeline: "30-60 days",
            doctor: "Dr. Anil Kumar",
            lastVisit: "Jul 20, 2025",
        },
        {
            id: "53",
            riskLevel: "Rising Risk" as const,
            status: "Not Worked" as const,
            taskCount: 3,
            patientId: "CH9901234",
            name: "Mr Mohammed Ali",
            age: 70,
            gender: "Male" as const,
            phone: "5789012345",
            specialty: "Pulmonology",
            diseaseCohort: "COPD",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Kavita Reddy",
            lastVisit: "Jul 21, 2025",
        },
        {
            id: "54",
            riskLevel: "Low Risk" as const,
            status: "Not Worked" as const,
            taskCount: 1,
            patientId: "CH1012345",
            name: "Mrs Sunita Patel",
            age: 45,
            gender: "Female" as const,
            phone: "5890123456",
            specialty: "Dermatology",
            diseaseCohort: "Psoriasis",
            patientTrajectory: "Improving",
            patientTimeline: ">60 days",
            doctor: "Dr. Ramesh Gupta",
            lastVisit: "Jul 22, 2025",
        },
        {
            id: "55",
            riskLevel: "High Risk" as const,
            status: "Not Worked" as const,
            taskCount: 4,
            patientId: "CH1123456",
            name: "Mr Venkatesh Rao",
            age: 63,
            gender: "Male" as const,
            phone: "5901234567",
            specialty: "Cardiology",
            diseaseCohort: "Heart Failure",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Sumit Shejol",
            lastVisit: "Jul 23, 2025",
        },
        {
            id: "56",
            riskLevel: "Rising Risk" as const,
            status: "Not Worked" as const,
            taskCount: 2,
            patientId: "CH1234567",
            name: "Mrs Anita Singh",
            age: 55,
            gender: "Female" as const,
            phone: "6012345678",
            specialty: "Gastroenterology",
            diseaseCohort: "Liver Cirrhosis",
            patientTrajectory: "Worsening",
            patientTimeline: "30-60 days",
            doctor: "Dr. Vijay Menon",
            lastVisit: "Jul 24, 2025",
        },
        {
            id: "57",
            riskLevel: "Medium Risk" as const,
            status: "Not Worked" as const,
            taskCount: 2,
            patientId: "CH1345678",
            name: "Mr Suresh Babu",
            age: 68,
            gender: "Male" as const,
            phone: "6123456789",
            specialty: "Urology",
            diseaseCohort: "Prostate Cancer",
            patientTrajectory: "Stable",
            patientTimeline: "30-60 days",
            doctor: "Dr. Meera Nair",
            lastVisit: "Jul 25, 2025",
        },
        {
            id: "58",
            riskLevel: "Low Risk" as const,
            status: "Not Worked" as const,
            taskCount: 1,
            patientId: "CH1456789",
            name: "Mrs Radha Krishnan",
            age: 42,
            gender: "Female" as const,
            phone: "6234567890",
            specialty: "Rheumatology",
            diseaseCohort: "Rheumatoid Arthritis",
            patientTrajectory: "Improving",
            patientTimeline: ">60 days",
            doctor: "Dr. Sanjay Deshmukh",
            lastVisit: "Jul 26, 2025",
        },
        {
            id: "59",
            riskLevel: "High Risk" as const,
            status: "Not Worked" as const,
            taskCount: 3,
            patientId: "CH1567890",
            name: "Mr Prakash Sharma",
            age: 71,
            gender: "Male" as const,
            phone: "6345678901",
            specialty: "Neurology",
            diseaseCohort: "Stroke",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Anjali Kapoor",
            lastVisit: "Jul 27, 2025",
        },
        {
            id: "60",
            riskLevel: "Rising Risk" as const,
            status: "Not Worked" as const,
            taskCount: 2,
            patientId: "CH1678901",
            name: "Mrs Geeta Verma",
            age: 59,
            gender: "Female" as const,
            phone: "6456789012",
            specialty: "Nephrology",
            diseaseCohort: "Chronic Kidney Disease",
            patientTrajectory: "Worsening",
            patientTimeline: "<30 days",
            doctor: "Dr. Rakesh Jain",
            lastVisit: "Jul 28, 2025",
        },
    ];

    return (
        <div className="min-h-dvh flex bg-background">
            {/* Main Content Area */}
            <main className="flex-1 flex flex-col min-w-0">

                {/* Mobile Header */}
                <header className="md:hidden bg-background text-foreground sticky top-0 z-30">

                    {/* Single line with OP/IP, Patient/Task, and Search */}
                    <div className="bg-background border-b border-border container mx-auto px-3 py-2">
                        <div className="flex items-center gap-1">
                            {/* OP/IP Toggle - Compact */}
                            <div className="inline-flex items-center bg-muted rounded-lg p-0.5 shrink-0">
                                <button
                                    onClick={() => setDepartmentType("op")}
                                    className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${departmentType === "op"
                                        ? "bg-primary text-primary-foreground shadow-sm"
                                        : "text-muted-foreground hover:text-foreground"
                                        }`}
                                >
                                    OP
                                </button>
                                <button
                                    onClick={() => setDepartmentType("ip")}
                                    className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${departmentType === "ip"
                                        ? "bg-primary text-primary-foreground shadow-sm"
                                        : "text-muted-foreground hover:text-foreground"
                                        }`}
                                >
                                    IP
                                </button>
                            </div>

                            {/* Patient/Task toggle - Only show when OP is selected */}
                            {departmentType === "op" && (
                                <div className="shrink-0">
                                    <div className="inline-flex items-center bg-muted rounded-lg p-0.5">
                                        <button
                                            onClick={() => setTab("patient")}
                                            className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold rounded-md transition-all ${tab === "patient"
                                                ? "bg-primary text-primary-foreground shadow-sm"
                                                : "text-muted-foreground hover:text-foreground"
                                                }`}
                                        >
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
                                                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                                <circle cx="12" cy="7" r="4" />
                                            </svg>
                                            <span>Patient</span>
                                        </button>
                                        <button
                                            onClick={() => setTab("task")}
                                            className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold rounded-md transition-all ${tab === "task"
                                                ? "bg-primary text-primary-foreground shadow-sm"
                                                : "text-muted-foreground hover:text-foreground"
                                                }`}
                                        >
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
                                                <path d="M9 11l3 3L22 4" />
                                                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                                            </svg>
                                            <span>Task</span>
                                        </button>
                                    </div>
                                </div>
                            )}

                            <div className="flex-1"></div>

                            {/* Search Icon - Click to open popup */}
                            <Button
                                variant="ghost"
                                size="icon"
                                aria-label="Search"
                                className="h-8 w-8 shrink-0 text-muted-foreground hover:bg-muted/50"
                                onClick={() => setSearchOpen(!searchOpen)}
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="11" cy="11" r="8" />
                                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                </svg>
                            </Button>

                            {/* Filter Icon */}
                            <Button variant="ghost" size="icon" aria-label="Filter" className="h-8 w-8 shrink-0 text-muted-foreground hover:bg-muted/50">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="4" y1="21" x2="4" y2="14" />
                                    <line x1="4" y1="10" x2="4" y2="3" />
                                    <line x1="12" y1="21" x2="12" y2="12" />
                                    <line x1="12" y1="8" x2="12" y2="3" />
                                    <line x1="20" y1="21" x2="20" y2="16" />
                                    <line x1="20" y1="12" x2="20" y2="3" />
                                    <line x1="1" y1="14" x2="7" y2="14" />
                                    <line x1="9" y1="8" x2="15" y2="8" />
                                    <line x1="17" y1="16" x2="23" y2="16" />
                                </svg>
                            </Button>
                        </div>

                        {/* Search Popup */}
                        {searchOpen && (
                            <div className="mt-2 relative">
                                <input
                                    type="text"
                                    placeholder="Search patients, tasks..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    autoFocus
                                    className="w-full h-9 pl-9 pr-3 rounded-lg bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                                />
                                <svg
                                    className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <circle cx="11" cy="11" r="8" />
                                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                </svg>
                            </div>
                        )}
                    </div>

                    {departmentType === "op" && tab === "patient" ? (
                        <div className="relative z-10 bg-background text-foreground sticky top-0 overflow-hidden">
                            <FilterChips
                                ariaLabel="Task status filters"
                                className=""
                                chips={[
                                    { label: "New", count: 11, value: "new", sticky: true },
                                    { label: "Todays Call", count: 1, value: "today" },
                                    { label: "Pending", count: 11, value: "pending" },
                                    { label: "Booking", count: 0, value: "booking" },
                                    { label: "Follow Up", count: 0, value: "follow_up" },
                                    { label: "Not Connected", count: 5, value: "not_connected" },
                                    { label: "Completed", count: 25, value: "completed" },
                                    { label: "Not Interested", count: 0, value: "not_interested" },
                                    { label: "Not Prescribed", count: 0, value: "not_prescribed" },
                                ]}
                                onSelect={() => { }}
                                showNewLabel={true}
                                newCount={168}
                            />
                        </div>
                    ) : departmentType === "op" && tab === "task" ? (
                        <div className="relative z-10 bg-background text-foreground sticky top-0 overflow-hidden">
                            <TaskFilters
                                categories={[
                                    { label: "Admission", count: 102, value: "admission" },
                                    { label: "Radiology", count: 188, value: "radiology" },
                                    { label: "Lab Tests", count: 234, value: "lab_tests" },
                                    { label: "Pharmacy", count: 62, value: "pharmacy" },
                                    { label: "Referrals", count: 48, value: "referrals" },
                                    { label: "Follow Up", count: 298, value: "follow_up" },
                                    { label: "Escalations", count: 14, value: "escalations" },
                                ]}
                                statuses={[
                                    { label: "New", value: "new" },
                                    { label: "Today's Call", value: "today" },
                                    { label: "Pending", value: "pending" },
                                    { label: "Booking", value: "booking" },
                                    { label: "Follow Up", value: "follow_up" },
                                    { label: "Not Connected", value: "not_connected" },
                                    { label: "Completed", value: "completed" },
                                    { label: "Not Interested", value: "not_interested" },
                                    { label: "Not Prescribed", value: "not_prescribed" },
                                ]}
                                defaultStatus="today"
                                defaultCategory="admission"
                                onStatusChange={(value) => console.log('Status changed:', value)}
                                onCategoryChange={(value) => console.log('Category changed:', value)}
                            />
                        </div>
                    ) : ""}
                </header>

                {/* Desktop Filter Bar */}
                <div className="hidden md:block sticky top-0 z-40 bg-background border-b border-border">
                    <div className="px-6 lg:px-8 py-3">
                        <div className="flex items-center gap-3">
                            <div className="flex-1 max-w-[200px]">
                                <label className="block text-[10px] font-bold text-muted-foreground/80 uppercase tracking-wider mb-1">
                                    View Type
                                </label>
                                <SegmentedControl
                                    items={[
                                        {
                                            label: "Patient",
                                            value: "patient",
                                            icon: (
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                                    <circle cx="12" cy="7" r="4" />
                                                </svg>
                                            )
                                        },
                                        {
                                            label: "Task",
                                            value: "task",
                                            icon: (
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <path d="M9 11l3 3L22 4" />
                                                    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1-2-2h11" />
                                                </svg>
                                            )
                                        },
                                    ]}
                                    defaultValue={tab}
                                    onChange={(v) => setTab(v as "patient" | "task")}
                                    size="xs"
                                    className="w-full"
                                />
                            </div>
                            {tab === "patient" ? (
                                <div className="flex items-center gap-2 flex-1">
                                    {[
                                        { label: "New", count: 11 },
                                        { label: "Todays Call", count: 1 },
                                        { label: "Pending", count: 11 },
                                        { label: "Booking", count: 0 },
                                        { label: "Follow Up", count: 0 },
                                        { label: "Not Connected", count: 5 },
                                        { label: "Completed", count: 25 },
                                        { label: "Not Interested", count: 0 },
                                        { label: "Not Prescribed", count: 0 },
                                    ].map((chip) => (
                                        <button
                                            key={chip.label}
                                            className="px-3 py-1.5 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
                                        >
                                            <span className="text-sm font-medium">{chip.label}</span>
                                            <span className="ml-2 text-xs text-muted-foreground">{chip.count}</span>
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex items-center gap-3 flex-1">
                                    {[
                                        { label: "Admission", count: 102 },
                                        { label: "Radiology", count: 188 },
                                        { label: "Lab Tests", count: 234 },
                                        { label: "Pharmacy", count: 62 },
                                    ].map((cat) => (
                                        <button
                                            key={cat.label}
                                            className="px-3 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                                        >
                                            <span className="text-sm font-medium">{cat.label}</span>
                                            <span className="ml-2 text-xs">{cat.count}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Content */}
                <section className="px-4 md:px-6 lg:px-8 py-3 md:py-6 flex-1">
                    <Suspense
                        fallback={
                            <Card>
                                <CardContent className="py-8 text-sm text-muted-foreground">Loading tasks…</CardContent>
                            </Card>
                        }
                    >
                        {/* Mobile: Card View */}
                        <div className="md:hidden grid grid-cols-1 gap-2">
                            {taskData.slice(0, 20).map((task) => (
                                <TaskCard
                                    key={task.id}
                                    name={task.name}
                                    badges={[
                                        { text: task.riskLevel },
                                        { text: task.status }
                                    ]}
                                    phone={task.phone}
                                    tasks={`${task.taskCount} tasks`}
                                    doctor={task.doctor}
                                    date={task.lastVisit}
                                    timeAgo="16 minutes ago"
                                />
                            ))}
                        </div>

                        {/* Desktop: Table View */}
                        <div className="hidden md:block">
                            <TaskTable tasks={taskData} />
                        </div>
                    </Suspense>
                    {/* floating notifications */}
                </section>
            </main>
        </div >
    )
}
