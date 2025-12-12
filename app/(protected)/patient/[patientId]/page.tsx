import { PatientProfileV2Wrapper } from "@/components/patient/v2/PatientProfileV2Wrapper";

interface PatientPageProps {
  params: Promise<{
    patientId: string;
  }>;
}

export default async function PatientPage({ params }: PatientPageProps) {
  const { patientId } = await params;




  

  

  return <PatientProfileV2Wrapper patientId={patientId} />;
}
