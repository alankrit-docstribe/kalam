import { useState, useEffect, useRef } from "react";
import {
  Check,
  ZoomIn,
  ZoomOut,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  Plus,
  Minus,
} from "lucide-react";
// import { ImageWithFallback } from "./figma/ImageWithFallback";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";

interface VerificationScreenProps {
  onVerify: () => void;
  prescriptionImages?: string[];
  patientData: {
    firstName?: string;
    lastName?: string;
    age: string;
    gender: string;
    phone: string;
  };
  patientId?: string;
  prescriptionId?: string;
  verifiedBy?: string;
  workflowCode?: string;
}

export function VerificationScreen({
  onVerify,
  prescriptionImages = [
    "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&h=1000&fit=crop",
  ],
  patientData: initialPatientData,
  patientId,
  prescriptionId,
  verifiedBy,
  workflowCode,
}: VerificationScreenProps) {
  const router = useRouter();
  const [patientData, setPatientData] = useState(initialPatientData);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [hasEdits, setHasEdits] = useState(false);
  const [tempData, setTempData] = useState(initialPatientData);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageDirection, setImageDirection] = useState(0);
  const [isVerifying, setIsVerifying] = useState(false);
  const [noPhoneNumber, setNoPhoneNumber] = useState(false);
  const [showNoPhoneConfirm, setShowNoPhoneConfirm] = useState(false);

  // Log component mount and props
  useEffect(() => {
    // console.log('[VerificationScreen] Component mounted with props:', {
    //   patientId,
    //   prescriptionId,
    //   verifiedBy,
    //   workflowCode,
    //   prescriptionImagesCount: prescriptionImages.length,
    //   prescriptionImages,
    //   patientData: initialPatientData
    // });
    // Log state after mount
    // console.log('[VerificationScreen] Initial state:', {
    //   patientData,
    //   tempData,
    //   hasEdits,
    //   editingField
    // });
  }, []);

  const prevInitialDataRef = useRef(initialPatientData);

  useEffect(() => {
    if (prevInitialDataRef.current !== initialPatientData) {
      // console.log('[VerificationScreen] Initial patient data changed, syncing state', initialPatientData);
      prevInitialDataRef.current = initialPatientData;
      setPatientData(initialPatientData);

      if (!hasEdits) {
        setTempData(initialPatientData);
      } else {
        // console.log('[VerificationScreen] Keeping user edits despite prop change');
      }
    }
  }, [initialPatientData, hasEdits]);

  const handleVerify = async () => {
    // console.log('[VerificationScreen] handleVerify called - START', {
    //   hasEdits,
    //   patientData,
    //   tempData,
    //   noPhoneNumber,
    //   showNoPhoneConfirm
    // });

    // Determine which data to use (tempData if there are edits, otherwise patientData)
    const dataToVerify = hasEdits ? tempData : patientData;
    // console.log('[VerificationScreen] Using data for verification:', {
    //   hasEdits,
    //   dataToVerify,
    //   patientData,
    //   tempData
    // });

    // Validate age is within range
    const ageNumber = parseInt(dataToVerify.age);
    if (
      !dataToVerify.age ||
      isNaN(ageNumber) ||
      ageNumber < 1 ||
      ageNumber > 100
    ) {
      toast.error("Please enter a valid age between 1 and 100");
      return;
    }

    // Check if phone number is empty
    if (!dataToVerify.phone || dataToVerify.phone.trim() === "") {
      // console.log('[VerificationScreen] Blocked: phone is empty');
      toast.error('Please enter a phone number or select "No Number"');
      return;
    }
    // console.log('[VerificationScreen] Passed phone empty check');

    // Validate phone number is 10 digits
    if (
      dataToVerify.phone !== "No Number" &&
      dataToVerify.phone.length !== 10
    ) {
      // console.log('[VerificationScreen] Blocked: phone is not 10 digits', dataToVerify.phone.length);
      toast.error("Phone number must be exactly 10 digits");
      return;
    }
    // console.log('[VerificationScreen] Passed phone length check');

    // Check if no phone number is marked
    if (noPhoneNumber || dataToVerify.phone === "No Number") {
      // console.log('[VerificationScreen] Blocked: noPhoneNumber or No Number selected');
      // Show failure animation and escalation
      setIsVerifying(true);

      setTimeout(() => {
        setIsVerifying(false);
        toast.error("Verification incomplete: Phone number required", {
          description: "Escalation has been sent to supervisor for review",
        });
      }, 2500);
      return;
    }
    // console.log('[VerificationScreen] Passed all validation checks');

    // Start success animation
    setIsVerifying(true);

    // Debug logging
    // console.log('[VerificationScreen] About to check API params', {
    //   patientId,
    //   prescriptionId,
    //   verifiedBy,
    //   dataToVerify
    // });

    // Call API if patientId, prescriptionId, and verifiedBy are provided
    if (patientId && prescriptionId && verifiedBy) {
      // console.log('[VerificationScreen] All params present - Making API call to verify patient');
      // console.log('[VerificationScreen] API URL:', `/api/patients/${patientId}/verify`);
      try {
        const payload: {
          form_data: Array<{
            age: string;
            gender: string;
            phone: string;
          }>;
          verified_by: string;
          prescription_id: string;
          workflow_code?: string;
        } = {
          form_data: [
            {
              age: dataToVerify.age,
              gender: dataToVerify.gender.toUpperCase(),
              phone: dataToVerify.phone,
            },
          ],
          verified_by: verifiedBy,
          prescription_id: prescriptionId,
        };

        // Add workflow_code if provided
        if (workflowCode) {
          payload.workflow_code = workflowCode;
          // console.log('[VerificationScreen] Added workflow_code to payload:', workflowCode);
        }

        // console.log('[VerificationScreen] Sending API request with payload:', payload);

        const response = await fetch(`/api/patients/${patientId}/verify`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        // console.log('[VerificationScreen] API Response received:', {
        //   status: response.status,
        //   ok: response.ok,
        //   statusText: response.statusText
        // });

        const response_data = await response.json();
        console.log(
          "[VerificationScreen] API Response data:",
          JSON.stringify(response_data, null, 2)
        );

        // Extract the actual data - it might be nested in a 'data' property
        const data = response_data.data || response_data;

        console.log("[VerificationScreen] Checking merge condition:", {
          hasVerificationResult: !!data.verification_result,
          action: data.verification_result?.action,
          hasPatientId: !!data.patient_id,
          patientId: data.patient_id,
          dataKeys: Object.keys(data),
        });

        if (!response.ok) {
          setIsVerifying(false);
          toast.error(response_data.error || "Failed to verify patient");
          return;
        }

        // Check if patient was merged
        if (data.verification_result?.action === "merged" && data.patient_id) {
          // Patient was merged, redirect to the merged patient's profile
          const mergedPatientId = data.patient_id;
          console.log(
            "[VerificationScreen] Patient merged, redirecting to:",
            mergedPatientId
          );

          toast.success("Patient merged successfully!");

          // Redirect to the merged patient's profile - no delay to avoid page refresh issues
          // Don't call onVerify() as that triggers a refetch which can cause page reload
          router.push(`/patient/${mergedPatientId}`);
          return;
        }

        // Success - call onVerify immediately
        setIsVerifying(false);
        onVerify();
        toast.success("Patient details verified successfully!");
      } catch (error) {
        setIsVerifying(false);
        console.error("[VerificationScreen] Error:", error);
        toast.error("Failed to verify patient");
      }
    } else {
      // Fallback to original behavior if API params not provided
      console.error(
        "[VerificationScreen] Missing required params for API call!",
        {
          patientId,
          prescriptionId,
          verifiedBy,
          hasPatientId: !!patientId,
          hasPrescriptionId: !!prescriptionId,
          hasVerifiedBy: !!verifiedBy,
        }
      );

      setIsVerifying(false);
      toast.error("Cannot verify patient: Missing required information", {
        description: "Please check console for details",
      });

      // List what's missing
      const missing = [];
      if (!patientId) missing.push("Patient ID");
      if (!prescriptionId) missing.push("Prescription ID");
      if (!verifiedBy) missing.push("User ID (verified_by)");

      console.error("[VerificationScreen] Missing:", missing.join(", "));
    }
  };

  const handleFieldClick = (field: string) => {
    // console.log('[VerificationScreen] Field clicked:', { field, hasEdits, tempData, patientData });
    setEditingField(field);
    // Don't reset tempData if we already have edits - keep the current tempData
    if (!hasEdits) {
      setTempData(patientData);
      // console.log('[VerificationScreen] No edits yet, initializing tempData from patientData');
    } else {
      console.log("[VerificationScreen] Has edits, keeping current tempData");
    }
  };

  const handleFieldChange = (field: string, value: string) => {
    // Phone validation: only numbers, max 10 digits
    if (field === "phone") {
      const numericValue = value.replace(/\D/g, "").slice(0, 10);
      setTempData((prev) => ({ ...prev, [field]: numericValue }));
      setHasEdits(true);

      if (numericValue.trim() !== "") {
        setNoPhoneNumber(false);
        setShowNoPhoneConfirm(false);
      }
      return;
    }

    // Age validation: only numbers between 1 and 100
    if (field === "age") {
      const numericValue = value.replace(/\D/g, "");
      const ageNumber = parseInt(numericValue) || 0;

      // Only allow values between 1 and 100, or empty string for editing
      if (numericValue === "" || (ageNumber >= 1 && ageNumber <= 100)) {
        setTempData((prev) => ({ ...prev, [field]: numericValue }));
        setHasEdits(true);
      }
      return;
    }

    setTempData((prev) => ({ ...prev, [field]: value }));
    setHasEdits(true);
  };

  const handleAgeIncrement = () => {
    const currentAge = parseInt(tempData.age) || 0;
    // Only increment if less than 100
    if (currentAge < 100) {
      setTempData((prev) => ({ ...prev, age: String(currentAge + 1) }));
      setHasEdits(true);
    }
  };

  const handleAgeDecrement = () => {
    const currentAge = parseInt(tempData.age) || 0;
    // Only decrement if greater than 1
    if (currentAge > 1) {
      setTempData((prev) => ({ ...prev, age: String(currentAge - 1) }));
      setHasEdits(true);
    }
  };

  const handleNoPhoneToggle = () => {
    const newValue = !noPhoneNumber;
    setNoPhoneNumber(newValue);

    if (newValue) {
      setShowNoPhoneConfirm(true);
      setTempData((prev) => ({ ...prev, phone: "No Number" }));
      setHasEdits(true);
    } else {
      setShowNoPhoneConfirm(false);
      setTempData((prev) => ({ ...prev, phone: "" }));
      setHasEdits(true);
    }
  };

  const handleNoPhoneConfirm = () => {
    const updatedData = { ...tempData, phone: "No Number" };
    setPatientData(updatedData);
    setTempData(updatedData);
    setEditingField(null);
    setHasEdits(false);
    setShowNoPhoneConfirm(false);

    setIsVerifying(true);

    setTimeout(() => {
      setIsVerifying(false);
      toast.error("Verification incomplete: Phone number required", {
        description: "Escalation has been sent to supervisor for review",
      });
    }, 2500);
  };

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - 0.25, 0.5));
  };

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const handlePreviousImage = () => {
    if (currentImageIndex > 0) {
      setImageDirection(-1);
      setCurrentImageIndex((prev) => prev - 1);
      setZoom(1);
      setRotation(0);
    }
  };

  const handleNextImage = () => {
    if (currentImageIndex < prescriptionImages.length - 1) {
      setImageDirection(1);
      setCurrentImageIndex((prev) => prev + 1);
      setZoom(1);
      setRotation(0);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        handlePreviousImage();
      } else if (e.key === "ArrowRight") {
        handleNextImage();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentImageIndex, prescriptionImages.length]);

  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);

  // Helper function to check if a file is a PDF
  const isPDF = (url: string): boolean => {
    if (!url) return false;
    return (
      url.toLowerCase().includes(".pdf") ||
      url.toLowerCase().includes("application/pdf")
    );
  };

  const currentImageIsPDF = isPDF(prescriptionImages?.[currentImageIndex]);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (touchStart - touchEnd > 75) {
      handleNextImage();
    }
    if (touchStart - touchEnd < -75) {
      handlePreviousImage();
    }
  };

  return (
    <div className="h-full w-full bg-gradient-to-br from-gray-50 to-gray-100 overflow-auto">
      {/* Success/Failure Animation Overlay */}
      <AnimatePresence>
        {isVerifying && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{
              background:
                noPhoneNumber || patientData.phone === "No Number"
                  ? "linear-gradient(135deg, rgba(220, 38, 38, 0.95) 0%, rgba(239, 68, 68, 0.95) 100%)"
                  : "linear-gradient(135deg, rgba(19, 83, 138, 0.95) 0%, rgba(26, 107, 168, 0.95) 100%)",
            }}
          >
            <div className="text-center px-4">
              {noPhoneNumber || patientData.phone === "No Number" ? (
                <>
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{
                      type: "spring",
                      stiffness: 200,
                      damping: 15,
                      delay: 0.1,
                    }}
                    className="mx-auto mb-6 w-24 h-24 md:w-32 md:h-32 rounded-full bg-white flex items-center justify-center shadow-2xl"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: [0, 1.2, 1] }}
                      transition={{
                        duration: 0.5,
                        delay: 0.3,
                      }}
                    >
                      <svg
                        className="w-12 h-12 md:w-16 md:h-16 text-red-500"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={3}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                        />
                      </svg>
                    </motion.div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <h2 className="text-2xl md:text-4xl text-white mb-2 md:mb-3">
                      Verification Incomplete
                    </h2>
                    <p className="text-base md:text-lg text-white/90 mb-4">
                      Phone number is required for verification
                    </p>
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.8 }}
                      className="inline-flex items-center gap-2 px-4 md:px-6 py-2 md:py-3 bg-white/20 rounded-lg border-2 border-white/40"
                    >
                      <svg
                        className="w-5 h-5 md:w-6 md:h-6 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <span className="text-sm md:text-base text-white">
                        Escalation sent to supervisor
                      </span>
                    </motion.div>
                  </motion.div>

                  {[...Array(3)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 md:w-32 md:h-32 rounded-full border-2 border-white/40"
                      initial={{ scale: 1, opacity: 0.6 }}
                      animate={{
                        scale: [1, 2.5],
                        opacity: [0.6, 0],
                      }}
                      transition={{
                        duration: 2,
                        delay: 0.4 + i * 0.4,
                        repeat: Infinity,
                        ease: "easeOut",
                      }}
                    />
                  ))}
                </>
              ) : (
                <>
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{
                      type: "spring",
                      stiffness: 200,
                      damping: 15,
                      delay: 0.1,
                    }}
                    className="mx-auto mb-6 w-24 h-24 md:w-32 md:h-32 rounded-full bg-white flex items-center justify-center shadow-2xl"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{
                        type: "spring",
                        stiffness: 200,
                        damping: 10,
                        delay: 0.3,
                      }}
                    >
                      <Check
                        className="w-12 h-12 md:w-16 md:h-16 text-green-500"
                        strokeWidth={3}
                      />
                    </motion.div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <h2 className="text-2xl md:text-4xl text-white mb-2 md:mb-3">
                      Verification Successful!
                    </h2>
                    <p className="text-base md:text-lg text-white/90">
                      Loading patient dashboard...
                    </p>
                  </motion.div>

                  <motion.div
                    className="absolute inset-0 pointer-events-none"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    {[...Array(6)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="absolute w-3 h-3 md:w-4 md:h-4 rounded-full bg-white"
                        style={{
                          left: "50%",
                          top: "50%",
                        }}
                        initial={{ scale: 0, x: "-50%", y: "-50%" }}
                        animate={{
                          scale: [0, 1, 0],
                          x: [
                            "-50%",
                            `calc(-50% + ${
                              Math.cos((i * 60 * Math.PI) / 180) * 150
                            }px)`,
                          ],
                          y: [
                            "-50%",
                            `calc(-50% + ${
                              Math.sin((i * 60 * Math.PI) / 180) * 150
                            }px)`,
                          ],
                          opacity: [0, 1, 0],
                        }}
                        transition={{
                          duration: 1.5,
                          delay: 0.6 + i * 0.05,
                          ease: "easeOut",
                        }}
                      />
                    ))}
                  </motion.div>

                  {[...Array(20)].map((_, i) => (
                    <motion.div
                      key={`confetti-${i}`}
                      className="absolute w-2 h-2 rounded-full"
                      style={{
                        background:
                          i % 3 === 0
                            ? "#10b981"
                            : i % 3 === 1
                            ? "#3b82f6"
                            : "#fbbf24",
                        left: "50%",
                        top: "50%",
                      }}
                      initial={{ scale: 0, x: "-50%", y: "-50%" }}
                      animate={{
                        scale: [0, 1, 0.5],
                        x: [
                          "-50%",
                          `calc(-50% + ${(Math.random() - 0.5) * 400}px)`,
                        ],
                        y: [
                          "-50%",
                          `calc(-50% + ${(Math.random() - 0.5) * 400}px)`,
                        ],
                        opacity: [0, 1, 0],
                        rotate: [0, Math.random() * 360],
                      }}
                      transition={{
                        duration: 1.8,
                        delay: 0.4 + Math.random() * 0.3,
                        ease: "easeOut",
                      }}
                    />
                  ))}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-3 md:px-8 py-2 md:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-8">
          {/* Left: Prescription Image Viewer (Desktop) / First on Mobile */}
          <motion.div
            className="bg-white rounded-xl md:rounded-2xl shadow-lg overflow-hidden border border-gray-200 lg:order-1 order-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <div
              className="px-3 md:px-6 py-2.5 md:py-4 border-b flex items-center justify-between gap-2"
              style={{ backgroundColor: "#f8fafc" }}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-base md:text-lg text-gray-900 truncate">
                    Prescription Image
                  </h3>
                  {prescriptionImages.length > 1 && (
                    <span
                      className="text-xs md:text-sm px-2 py-0.5 rounded-full text-white flex-shrink-0"
                      style={{ backgroundColor: "#13538a" }}
                    >
                      {currentImageIndex + 1} / {prescriptionImages.length}
                    </span>
                  )}
                </div>
                <p className="text-xs md:text-sm text-gray-500 hidden sm:block">
                  {prescriptionImages.length > 1
                    ? "Use arrows to navigate • Verify against prescriptions"
                    : "Verify against this prescription"}
                </p>
              </div>

              {/* Image Controls */}
              <div className="flex items-center gap-0.5 md:gap-1 flex-shrink-0">
                <button
                  onClick={handleZoomOut}
                  disabled={currentImageIsPDF}
                  className="p-1.5 md:p-2 hover:bg-gray-200 rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5 md:w-4 md:h-4 text-gray-600" />
                </button>
                <span className="text-[10px] md:text-xs text-gray-600 min-w-[2.5rem] md:min-w-[3rem] text-center">
                  {currentImageIsPDF ? "PDF" : `${Math.round(zoom * 100)}%`}
                </span>
                <button
                  onClick={handleZoomIn}
                  disabled={currentImageIsPDF}
                  className="p-1.5 md:p-2 hover:bg-gray-200 rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5 md:w-4 md:h-4 text-gray-600" />
                </button>
                <button
                  onClick={handleRotate}
                  disabled={currentImageIsPDF}
                  className="p-1.5 md:p-2 hover:bg-gray-200 rounded transition-colors ml-0.5 md:ml-1 disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Rotate"
                >
                  <RotateCw className="w-3.5 h-3.5 md:w-4 md:h-4 text-gray-600" />
                </button>
              </div>
            </div>

            <div className="p-3 md:p-6 relative">
              <div
                className="bg-gray-100 rounded-lg shadow-inner min-h-[300px] md:min-h-[400px] flex items-center justify-center relative overflow-hidden"
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
              >
                <AnimatePresence mode="wait" custom={imageDirection}>
                  <motion.div
                    key={currentImageIndex}
                    custom={imageDirection}
                    initial={{
                      opacity: 0,
                      x: imageDirection > 0 ? 300 : -300,
                    }}
                    animate={{
                      opacity: 1,
                      x: 0,
                    }}
                    exit={{
                      opacity: 0,
                      x: imageDirection > 0 ? -300 : 300,
                    }}
                    transition={{ duration: 0.3 }}
                    className="w-full h-full flex items-center justify-center"
                  >
                    {currentImageIsPDF ? (
                      // PDF Viewer using iframe
                      <iframe
                        src={prescriptionImages[currentImageIndex]}
                        className="w-full min-h-[300px] md:min-h-[500px] border-0 rounded"
                        title={`Prescription ${currentImageIndex + 1}`}
                        // onLoad={() => {
                        //   console.log('[VerificationScreen] PDF loaded successfully:', prescriptionImages[currentImageIndex]);
                        // }}
                      />
                    ) : (
                      // Image Viewer with zoom and rotation
                      <img
                        src={prescriptionImages[currentImageIndex]}
                        alt={`Prescription ${currentImageIndex + 1}`}
                        className="max-w-full max-h-[300px] md:max-h-[400px] object-contain"
                        style={{
                          transform: `scale(${zoom}) rotate(${rotation}deg)`,
                          transition: "transform 0.2s ease-out",
                        }}
                        // onLoad={() => {
                        //   console.log('[VerificationScreen] Image loaded successfully:', prescriptionImages[currentImageIndex]);
                        // }}
                        onError={(e) => {
                          console.error(
                            "[VerificationScreen] Image failed to load:",
                            prescriptionImages[currentImageIndex]
                          );
                          e.currentTarget.src =
                            "https://via.placeholder.com/400x600?text=Image+Not+Available";
                        }}
                      />
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Navigation Arrows */}
                {prescriptionImages.length > 1 && (
                  <>
                    <button
                      onClick={handlePreviousImage}
                      disabled={currentImageIndex === 0}
                      className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-white/90 hover:bg-white rounded-full shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                      style={{
                        backgroundColor:
                          currentImageIndex === 0
                            ? "rgba(255,255,255,0.5)"
                            : "rgba(255,255,255,0.9)",
                      }}
                    >
                      <ChevronLeft className="w-5 h-5 md:w-6 md:h-6 text-gray-700" />
                    </button>
                    <button
                      onClick={handleNextImage}
                      disabled={
                        currentImageIndex === prescriptionImages.length - 1
                      }
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-white/90 hover:bg-white rounded-full shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                      style={{
                        backgroundColor:
                          currentImageIndex === prescriptionImages.length - 1
                            ? "rgba(255,255,255,0.5)"
                            : "rgba(255,255,255,0.9)",
                      }}
                    >
                      <ChevronRight className="w-5 h-5 md:w-6 md:h-6 text-gray-700" />
                    </button>
                  </>
                )}
              </div>

              {/* Navigation Dots */}
              {prescriptionImages.length > 1 && (
                <div className="flex items-center justify-center gap-2 mt-4">
                  {prescriptionImages.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setImageDirection(index > currentImageIndex ? 1 : -1);
                        setCurrentImageIndex(index);
                        setZoom(1);
                        setRotation(0);
                      }}
                      className="w-2 h-2 rounded-full transition-all"
                      style={{
                        backgroundColor:
                          index === currentImageIndex ? "#13538a" : "#cbd5e1",
                        transform:
                          index === currentImageIndex
                            ? "scale(1.2)"
                            : "scale(1)",
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          {/* Right: Patient Verification Form (Desktop) / Second on Mobile */}
          <motion.div
            className="bg-white rounded-xl md:rounded-2xl shadow-xl p-3 md:p-8 border border-gray-200 relative overflow-hidden lg:order-2 order-1"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {/* Animated gradient background */}
            <motion.div
              className="absolute inset-0 opacity-5 pointer-events-none"
              style={{
                background: "linear-gradient(135deg, #13538a 0%, #1a6ba8 100%)",
              }}
              animate={{
                scale: hasEdits ? 1.1 : 1,
                opacity: hasEdits ? 0.08 : 0.05,
              }}
              transition={{ duration: 0.3 }}
            />

            {/* Decorative corner accent */}
            <div className="absolute top-0 right-0 w-24 h-24 md:w-32 md:h-32 opacity-10 pointer-events-none">
              <div className="absolute inset-0 bg-gradient-to-br from-[#13538a] to-transparent rounded-bl-full" />
            </div>

            <div className="relative z-10">
              {/* Header */}
              <div className="mb-3 md:mb-6">
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <h2 className="text-base md:text-xl text-gray-900 flex items-center gap-2">
                      <span
                        className="w-1 h-6 md:h-7 rounded-full"
                        style={{ backgroundColor: "#13538a" }}
                      />
                      Verify Patient Details
                    </h2>
                    <p className="text-[10px] md:text-sm text-gray-500 ml-3 md:ml-3">
                      {editingField
                        ? "Editing..."
                        : "Review and confirm information"}
                    </p>
                  </div>
                  {/* {editingField && (
                    <motion.div
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      className="flex-shrink-0"
                    >
                      <div className="w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: '#13538a20' }}>
                        <Edit3 className="w-3.5 h-3.5 md:w-5 md:h-5" style={{ color: '#13538a' }} />
                      </div>
                    </motion.div>
                  )} */}
                </div>
              </div>

              {/* Verification Fields */}
              <div className="space-y-2.5 md:space-y-5">
                {/* Age Field with +/- Buttons */}
                <div>
                  <label className="block text-xs md:text-sm mb-1.5 md:mb-2 text-gray-700 flex items-center gap-1.5">
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: "#13538a" }}
                    />
                    Age
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAgeDecrement}
                      className="p-2 md:p-2.5 rounded-lg transition-all flex-shrink-0 shadow-sm hover:shadow-md"
                      style={{
                        backgroundColor: "#f8fafc",
                        border: "2px solid #e2e8f0",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "#13538a10";
                        e.currentTarget.style.borderColor = "#13538a";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "#f8fafc";
                        e.currentTarget.style.borderColor = "#e2e8f0";
                      }}
                    >
                      <Minus
                        className="w-3.5 h-3.5 md:w-5 md:h-5"
                        style={{ color: "#13538a" }}
                      />
                    </button>
                    <input
                      type="text"
                      value={tempData.age}
                      onChange={(e) => handleFieldChange("age", e.target.value)}
                      onClick={() => handleFieldClick("age")}
                      className="flex-1 px-3 py-2 md:py-3.5 text-center border-2 rounded-lg focus:outline-none transition-all shadow-sm text-base md:text-xl"
                      style={{
                        borderColor:
                          editingField === "age" ? "#13538a" : "#e2e8f0",
                        backgroundColor: "#ffffff",
                      }}
                      placeholder="Age"
                    />
                    <button
                      type="button"
                      onClick={handleAgeIncrement}
                      className="p-2 md:p-2.5 rounded-lg transition-all flex-shrink-0 shadow-sm hover:shadow-md"
                      style={{
                        backgroundColor: "#f8fafc",
                        border: "2px solid #e2e8f0",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "#13538a10";
                        e.currentTarget.style.borderColor = "#13538a";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "#f8fafc";
                        e.currentTarget.style.borderColor = "#e2e8f0";
                      }}
                    >
                      <Plus
                        className="w-3.5 h-3.5 md:w-5 md:h-5"
                        style={{ color: "#13538a" }}
                      />
                    </button>
                  </div>
                </div>

                {/* Gender Field - Custom Button Selection */}
                <div>
                  <label className="block text-xs md:text-sm mb-1.5 md:mb-2 text-gray-700 flex items-center gap-1.5">
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: "#13538a" }}
                    />
                    Gender
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {["Male", "Female", "Other"].map((gender) => (
                      <button
                        key={gender}
                        type="button"
                        onClick={() => {
                          handleFieldChange("gender", gender);
                          handleFieldClick("gender");
                        }}
                        className="relative px-3 py-2 md:py-3 rounded-lg border-2 transition-all shadow-sm hover:shadow-md text-xs md:text-base"
                        style={{
                          backgroundColor:
                            tempData.gender === gender ? "#13538a" : "#ffffff",
                          borderColor:
                            tempData.gender === gender ? "#13538a" : "#e2e8f0",
                          color:
                            tempData.gender === gender ? "#ffffff" : "#374151",
                        }}
                      >
                        {tempData.gender === gender && (
                          <motion.div
                            layoutId="gender-indicator"
                            className="absolute inset-0 rounded-lg"
                            style={{ backgroundColor: "#13538a" }}
                            initial={false}
                            transition={{
                              type: "spring",
                              stiffness: 300,
                              damping: 30,
                            }}
                          />
                        )}
                        <span className="relative z-10 flex items-center justify-center gap-1.5">
                          {tempData.gender === gender && (
                            <Check className="w-3 h-3 md:w-4 md:h-4" />
                          )}
                          {gender}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Phone Field */}
                <div>
                  <label className="block text-xs md:text-sm mb-1.5 md:mb-2 text-gray-700 flex items-center gap-1.5">
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: "#13538a" }}
                    />
                    Phone Number
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      value={
                        tempData.phone === "No Number" ? "" : tempData.phone
                      }
                      onChange={(e) =>
                        handleFieldChange("phone", e.target.value)
                      }
                      onClick={() =>
                        !noPhoneNumber && handleFieldClick("phone")
                      }
                      disabled={noPhoneNumber}
                      placeholder="10 digit number"
                      maxLength={10}
                      className="w-full px-3 md:px-4 py-2 md:py-3.5 border-2 rounded-lg focus:outline-none transition-all shadow-sm disabled:bg-gray-50 disabled:cursor-not-allowed text-base md:text-lg"
                      style={{
                        borderColor:
                          editingField === "phone" ? "#13538a" : "#e2e8f0",
                        backgroundColor: noPhoneNumber ? "#f9fafb" : "#ffffff",
                      }}
                    />
                    {tempData.phone &&
                      tempData.phone !== "No Number" &&
                      tempData.phone.length === 10 && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute right-3 top-1/2 -translate-y-1/2"
                        >
                          <div className="w-5 h-5 md:w-6 md:h-6 rounded-full bg-green-500 flex items-center justify-center">
                            <Check
                              className="w-3 h-3 md:w-4 md:h-4 text-white"
                              strokeWidth={3}
                            />
                          </div>
                        </motion.div>
                      )}
                  </div>
                  {tempData.phone &&
                    tempData.phone !== "No Number" &&
                    tempData.phone.length < 10 && (
                      <motion.p
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-[10px] md:text-xs mt-1 flex items-center gap-1"
                        style={{ color: "#d97706" }}
                      >
                        <span className="w-1 h-1 rounded-full bg-amber-500" />
                        {10 - tempData.phone.length} digits remaining
                      </motion.p>
                    )}
                </div>

                {/* No Phone Number Checkbox */}
                {/* <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="p-2.5 md:p-3.5 rounded-lg border-2 shadow-sm"
                  style={{
                    backgroundColor: noPhoneNumber ? '#fef3c7' : '#fffbeb',
                    borderColor: noPhoneNumber ? '#f59e0b' : '#fbbf24'
                  }}
                >
                  <button
                    type="button"
                    onClick={handleNoPhoneToggle}
                    className="flex items-center gap-2 md:gap-2.5 w-full text-left group"
                  >
                    <div 
                      className="w-4 h-4 md:w-5 md:h-5 rounded border-2 transition-all flex items-center justify-center flex-shrink-0 shadow-sm"
                      style={{
                        backgroundColor: noPhoneNumber ? '#f59e0b' : '#ffffff',
                        borderColor: noPhoneNumber ? '#f59e0b' : '#fbbf24'
                      }}
                    >
                      {noPhoneNumber && (
                        <motion.div
                          initial={{ scale: 0, rotate: -180 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ type: "spring", stiffness: 500, damping: 15 }}
                        >
                          <Check className="w-2.5 h-2.5 md:w-3.5 md:h-3.5 text-white" strokeWidth={3} />
                        </motion.div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[11px] md:text-base" style={{ color: '#92400e' }}>
                        No phone number available in prescription
                      </span>
                    </div>
                  </button>
                </motion.div> */}

                {/* No Phone Confirmation (Step 2) */}
                <AnimatePresence>
                  {showNoPhoneConfirm && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div
                        className="p-3 md:p-4 rounded-lg border-2 shadow-lg"
                        style={{
                          backgroundColor: "#fef2f2",
                          borderColor: "#fca5a5",
                        }}
                      >
                        <p
                          className="text-xs md:text-sm mb-2.5 md:mb-3 flex items-center gap-2"
                          style={{ color: "#991b1b" }}
                        >
                          <span className="text-base md:text-lg">⚠️</span>
                          This will escalate the case to supervisor. Are you
                          sure?
                        </p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setShowNoPhoneConfirm(false);
                              setNoPhoneNumber(false);
                              setTempData((prev) => ({ ...prev, phone: "" }));
                            }}
                            className="flex-1 px-3 md:px-4 py-1.5 md:py-2 border-2 rounded-lg transition-all text-xs md:text-sm shadow-sm hover:shadow-md"
                            style={{
                              backgroundColor: "#ffffff",
                              borderColor: "#dc2626",
                              color: "#dc2626",
                            }}
                          >
                            Cancel
                          </button>
                          <button
                            onClick={handleNoPhoneConfirm}
                            className="flex-1 px-3 md:px-4 py-1.5 md:py-2 rounded-lg transition-all text-xs md:text-sm shadow-md hover:shadow-lg"
                            style={{
                              backgroundColor: "#dc2626",
                              color: "#ffffff",
                            }}
                          >
                            Confirm Escalation
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Action Buttons */}
              <div className="mt-3 md:mt-8">
                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={handleVerify}
                  disabled={isVerifying || showNoPhoneConfirm}
                  className="w-full flex items-center justify-center gap-1.5 md:gap-2 px-3 md:px-6 py-2 md:py-3.5 text-white rounded-lg border-2 transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed text-xs md:text-base relative overflow-hidden"
                  style={{
                    backgroundColor: isVerifying ? "#10b981" : "#13538a",
                    borderColor: isVerifying ? "#059669" : "#0d3f6b",
                  }}
                  whileHover={
                    !isVerifying && !showNoPhoneConfirm ? { scale: 1.02 } : {}
                  }
                  whileTap={
                    !isVerifying && !showNoPhoneConfirm ? { scale: 0.98 } : {}
                  }
                >
                  {/* Shimmer effect on hover */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 hover:opacity-20"
                    initial={{ x: "-100%" }}
                    whileHover={{ x: "100%" }}
                    transition={{ duration: 0.6 }}
                  />
                  <motion.div
                    animate={
                      isVerifying
                        ? {
                            rotate: 360,
                            scale: [1, 1.2, 1],
                          }
                        : {}
                    }
                    transition={
                      isVerifying
                        ? {
                            rotate: {
                              duration: 0.6,
                              repeat: Infinity,
                              ease: "linear",
                            },
                            scale: { duration: 0.6, repeat: Infinity },
                          }
                        : {}
                    }
                    className="relative z-10"
                  >
                    <Check className="w-3.5 h-3.5 md:w-5 md:h-5" />
                  </motion.div>
                  <span className="relative z-10">
                    {isVerifying ? "Verifying..." : "Verify & Continue"}
                  </span>
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
