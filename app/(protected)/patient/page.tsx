
import { redirect } from "next/navigation";

// TODO: This page needs to fetch patient data and pass it to PatientProfileV2
export default function PatientPage() {
  return <div>Patient page - needs implementation to fetch and display patient data</div>;
  // This is a placeholder - redirect to task management or show a patient list
  redirect("/task-management");
}
