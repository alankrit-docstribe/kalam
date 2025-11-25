"use client";

import { useEffect, useState } from "react";
import { Camera, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PrescriptionUploadModal } from "../../components/upload-prescription/prescription-upload-modal";
import { PrescriptionList } from "../../components/upload-prescription/prescription-list";
import { useAuth } from "@/lib/context/auth-context";

export default function PrescriptionsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [counts, setCounts] = useState({
    uploaded: 0,
    processing: 0,
    completed: 0,
    total: 0,
    pending_review: 0,
  });
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      // console.log("UploadPrescriptionPage - Login response", user)
    }
  }, [user]);

  const handleCameraClick = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.capture = "environment";
    input.multiple = true;
    input.onchange = (e) => {
      const files = Array.from((e.target as HTMLInputElement).files || []);
      if (files.length > 0) {
        setSelectedFiles(files);
        setIsModalOpen(true);
      }
    };
    input.click();
  };

  const handleUploadClick = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = true;
    input.onchange = (e) => {
      const files = Array.from((e.target as HTMLInputElement).files || []);
      if (files.length > 0) {
        setSelectedFiles(files);
        setIsModalOpen(true);
      }
    };
    input.click();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto">
        {/* Page Header */}
        <header className="bg-white border-b border-gray-200 px-4 lg:px-8 py-4 lg:py-4 sticky top-0 z-30 shadow-sm">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
              Prescriptions
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Manage and track prescription uploads
            </p>
          </div>
        </header>

        {/* Main Content */}
        <main className="px-4 lg:px-8 py-6 pb-24 md:pb-6">
          {/* Status Cards */}
          <div className="sticky top-[73px] lg:top-[89px] z-20 bg-gray-50 pb-4 pt-2 -mt-2">
            <div className="grid grid-cols-3 gap-2 lg:gap-6 mb-6">
              {/* <div className="bg-white border border-gray-200 rounded-lg p-2 lg:p-6 text-center shadow-sm">
                <div className="text-lg lg:text-4xl font-bold text-[#2563eb]">{counts.uploaded}</div>
                <div className="text-[10px] lg:text-sm text-gray-600 mt-1 lg:mt-2">Uploaded</div>
              </div> */}
              <div className="bg-white border border-gray-200 rounded-lg p-2 lg:p-6 text-center shadow-sm">
                <div className="text-lg lg:text-4xl font-bold text-purple-600">
                  {counts.total - counts.uploaded}
                </div>
                <div className="text-[10px] lg:text-sm text-gray-600 mt-1 lg:mt-2 whitespace-nowrap">
                  Uploaded
                </div>
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-2 lg:p-6 text-center shadow-sm">
                <div className="text-lg lg:text-4xl font-bold text-orange-500">
                  {counts.processing}
                </div>
                <div className="text-[10px] lg:text-sm text-gray-600 mt-1 lg:mt-2">
                  Processing
                </div>
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-2 lg:p-6 text-center shadow-sm">
                <div className="text-lg lg:text-4xl font-bold text-green-600">
                  {counts.completed}
                </div>
                <div className="text-[10px] lg:text-sm text-gray-600 mt-1 lg:mt-2">
                  Completed
                </div>
              </div>

              {/* <div className="bg-white border border-gray-200 rounded-lg p-2 lg:p-6 text-center shadow-sm">
                <div className="text-lg lg:text-4xl font-bold text-blue-600">{counts.pending_review}</div>
                <div className="text-[10px] lg:text-sm text-gray-600 mt-1 lg:mt-2 whitespace-nowrap">Pending</div>
              </div> */}
            </div>
          </div>

          {/* Capture Prescription Box */}
          <div className="mb-6">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 lg:p-8 text-center bg-white hover:border-[#103a6d] transition-colors">
              <div className="flex justify-center mb-2 lg:mb-4">
                <div className="w-11 h-11 lg:w-16 lg:h-16 bg-blue-50 rounded-full flex items-center justify-center">
                  <Camera className="w-5 h-5 lg:w-8 lg:h-8 text-[#103a6d]" />
                </div>
              </div>
              <h3 className="text-base lg:text-lg font-semibold text-gray-900 mb-2 lg:mb-4">
                Capture Prescription
              </h3>
              <div className="flex items-center justify-center gap-2 lg:gap-4">
                <Button
                  onClick={handleCameraClick}
                  className="bg-[#103a6d] hover:bg-[#2d4a6f] text-white px-4 lg:px-8 text-sm lg:text-base"
                >
                  <Camera className="w-3.5 h-3.5 lg:w-4 lg:h-4 mr-1.5 lg:mr-2" />
                  Camera
                </Button>
                <Button
                  onClick={handleUploadClick}
                  className="bg-[#103a6d] hover:bg-[#2d4a6f] text-white px-4 lg:px-8 text-sm lg:text-base"
                >
                  <Upload className="w-3.5 h-3.5 lg:w-4 lg:h-4 mr-1.5 lg:mr-2" />
                  Upload
                </Button>
              </div>
            </div>
          </div>

          {/* Prescription List */}
          <PrescriptionList
            refreshTrigger={refreshTrigger}
            onCountsUpdate={setCounts}
          />
        </main>
      </div>

      {/* Upload Modal */}
      <PrescriptionUploadModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedFiles([]);
        }}
        onUploadSuccess={() => {
          // Trigger a refresh of the prescription list
          setRefreshTrigger((prev) => prev + 1);
        }}
        selectedFiles={selectedFiles}
      />

      {/* Floating Camera Button (Mobile Only) */}
      <button
        onClick={handleCameraClick}
        className="lg:hidden fixed bottom-20 right-2 w-12 h-12 bg-[#103a6d] hover:bg-[#2d4a6f] text-white rounded-full shadow-lg flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95 z-50"
        aria-label="Open camera"
      >
        <Camera className="w-6 h-6" />
      </button>
    </div>
  );
}
