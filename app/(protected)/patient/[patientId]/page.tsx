import PatientProfile from "@/components/patient/v1/patient-profile";

interface PatientPageProps {
  params: Promise<{
    patientId: string;
  }>;
}

export default async function PatientPage({ params }: PatientPageProps) {
  const { patientId } = await params;

  return <PatientProfile patientId={patientId} />;
}
