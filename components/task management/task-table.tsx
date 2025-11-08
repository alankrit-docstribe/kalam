"use client"

import { cn } from "@/lib/utils"
import { useRouter } from "next/navigation"

interface TaskTableProps {
    tasks: Array<{
        id: string
        riskLevel: "High Risk" | "Rising Risk" | "Medium Risk" | "Low Risk"
        status: "Not Worked" | "Worked" | "Completed"
        taskCount: number
        name: string
        age: number
        gender: "Male" | "Female"
        patientId: string
        phone?: string
        specialty: string
        diseaseCohort: string
        patientTrajectory: string
        patientTimeline: string
        doctor: string
        lastVisit: string
        createdAt?: string
    }>
}

export default function TaskTable({ tasks }: TaskTableProps) {
    const router = useRouter();

    const handlePatientClick = (patientId: string) => {
        router.push(`/patient/${patientId}`);
    };

    const isJustCreated = (createdAt?: string) => {
        if (!createdAt) return false;
        const createdDate = new Date(createdAt);
        const now = new Date();
        const diffInMs = now.getTime() - createdDate.getTime();
        const diffInMinutes = diffInMs / (1000 * 60);
        return diffInMinutes <= 1;
    };

    const getRiskColor = (risk: string) => {
        switch (risk) {
            case "High Risk":
                return "bg-red-100 text-red-700 border-red-300"
            case "Rising Risk":
                return "bg-orange-100 text-orange-700 border-orange-300"
            case "Medium Risk":
                return "bg-yellow-100 text-yellow-700 border-yellow-300"
            case "Low Risk":
                return "bg-green-100 text-green-700 border-green-300"
            default:
                return "bg-gray-100 text-gray-700 border-gray-300"
        }
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case "Not Worked":
                return "bg-red-100 text-red-700"
            case "Worked":
                return "bg-blue-100 text-blue-700"
            case "Completed":
                return "bg-green-100 text-green-700"
            default:
                return "bg-gray-100 text-gray-700"
        }
    }

    return (
        <div className="w-full overflow-auto border border-border rounded-lg bg-background">
            <table className="w-full text-sm table-fixed">
                <thead className="bg-muted/50 border-b border-border sticky top-0">
                    <tr>
                        <th className="w-[80px] px-2 py-3 text-left font-semibold text-xs uppercase tracking-wider border-r border-border">
                            ID
                        </th>
                        <th className="w-[180px] px-2 py-3 text-left font-semibold text-xs uppercase tracking-wider border-r border-border">
                            Patient Name
                        </th>
                        <th className="w-[100px] px-2 py-3 text-left font-semibold text-xs uppercase tracking-wider border-r border-border">
                            Age/Gender
                        </th>
                        <th className="w-[110px] px-2 py-3 text-left font-semibold text-xs uppercase tracking-wider border-r border-border">
                            Phone
                        </th>
                        <th className="w-[100px] px-2 py-3 text-left font-semibold text-xs uppercase tracking-wider border-r border-border">
                            Risk
                        </th>
                        <th className="w-[90px] px-2 py-3 text-left font-semibold text-xs uppercase tracking-wider border-r border-border">
                            Status
                        </th>
                        <th className="w-[60px] px-2 py-3 text-left font-semibold text-xs uppercase tracking-wider border-r border-border">
                            Tasks
                        </th>
                        <th className="w-[120px] px-2 py-3 text-left font-semibold text-xs uppercase tracking-wider border-r border-border">
                            Specialty
                        </th>
                        <th className="w-[140px] px-2 py-3 text-left font-semibold text-xs uppercase tracking-wider border-r border-border">
                            Doctor
                        </th>
                        <th className="w-[100px] px-2 py-3 text-left font-semibold text-xs uppercase tracking-wider">
                            Last Visit
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-border">
                    {tasks.map((task, index) => (
                        <tr
                            key={task.id}
                            onClick={() => handlePatientClick(task.patientId)}
                            className={cn(
                                "hover:bg-muted/30 transition-colors cursor-pointer",
                                index % 2 === 0 ? "bg-background" : "bg-muted/10"
                            )}
                        >
                            <td className="px-2 py-3 border-r border-border">
                                <span className="inline-flex items-center px-2 py-1 rounded bg-primary/10 text-primary text-xs font-mono">
                                    {task.id}
                                </span>
                            </td>
                            <td className="px-2 py-3 border-r border-border">
                                <div className="flex items-center gap-2">
                                    <div className="font-medium text-foreground truncate" title={task.name}>
                                        {task.name}
                                    </div>
                                    {isJustCreated(task.createdAt) && (
                                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-100 text-blue-700 border border-blue-300 whitespace-nowrap">
                                            Just Created
                                        </span>
                                    )}
                                </div>
                            </td>
                            <td className="px-2 py-3 border-r border-border whitespace-nowrap">
                                <span className="text-muted-foreground text-xs">
                                    {task.age}y, {task.gender === "Male" ? "M" : "F"}
                                </span>
                            </td>
                            <td className="px-2 py-3 border-r border-border">
                                <span className="text-xs font-mono text-muted-foreground">
                                    {task.phone || "N/A"}
                                </span>
                            </td>
                            <td className="px-2 py-3 border-r border-border">
                                <span
                                    className={cn(
                                        "inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border whitespace-nowrap",
                                        getRiskColor(task.riskLevel)
                                    )}
                                >
                                    {task.riskLevel.replace(" Risk", "")}
                                </span>
                            </td>
                            <td className="px-2 py-3 border-r border-border">
                                <span
                                    className={cn(
                                        "inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium whitespace-nowrap",
                                        getStatusColor(task.status)
                                    )}
                                >
                                    {task.status}
                                </span>
                            </td>
                            <td className="px-2 py-3 border-r border-border text-center">
                                <span className="inline-flex items-center justify-center px-2 py-1 rounded-full bg-primary text-primary-foreground text-xs font-semibold">
                                    {task.taskCount}
                                </span>
                            </td>
                            <td className="px-2 py-3 border-r border-border">
                                <span className="text-blue-600 hover:underline cursor-pointer text-xs truncate block" title={task.specialty}>
                                    {task.specialty}
                                </span>
                            </td>
                            <td className="px-2 py-3 border-r border-border">
                                <span className="text-foreground text-xs truncate block" title={task.doctor}>
                                    {task.doctor}
                                </span>
                            </td>
                            <td className="px-2 py-3 whitespace-nowrap">
                                <span className="text-muted-foreground font-medium text-xs">{task.lastVisit}</span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
