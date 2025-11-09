"use client";

import { Badge } from "@/components/ui/badge";
import { Copy, Edit, X, User, Phone, Calendar, Stethoscope, Building2, UserCog, FileText, Hash } from "lucide-react";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Patient } from "@/lib/types/patient.types";

interface LeftPanelProps {
  patient: Patient;
  isMobile?: boolean;
  onPatientUpdate?: () => Promise<void>;
}

interface InfoRowProps {
  icon?: React.ReactNode;
  label: string;
  value: string;
  valueClassName?: string;
  onCopy?: () => void;
  compact?: boolean;
}

function InfoRow({ icon, label, value, valueClassName = "", onCopy, compact = false }: InfoRowProps) {
  return (
    <div className={`flex items-center justify-between ${compact ? "text-xs" : "text-sm"} group`}>
      <div className="flex items-center gap-2 text-gray-600">
        {icon && <span className="opacity-70">{icon}</span>}
        <span className="font-medium">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className={`${valueClassName} ${!valueClassName && "text-gray-900"}`}>
          {value}
        </span>
        {onCopy && value !== "N/A" && (
          <button
            onClick={onCopy}
            className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-1 hover:bg-gray-100 rounded-md"
          >
            <Copy className="w-3.5 h-3.5 text-[#13538a]" />
          </button>
        )}
      </div>
    </div>
  );
}

export function LeftPanel({ patient, isMobile = false }: LeftPanelProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Patient details state - initialize from API data
  const [age, setAge] = useState(patient.phi.age || "N/A");
  const [gender, setGender] = useState(patient.phi.gender || "N/A");
  const [uhid, setUhid] = useState(patient.uhid || "N/A");
  const [clientUhid, setClientUhid] = useState(patient.client_uhid || "N/A");
  const [phone, setPhone] = useState(patient.phi.phone || "N/A");
  const riskCategory = patient?.clinical_summary?.risk_category || "High";
  const [secondaryPhone, setSecondaryPhone] = useState("N/A");
  const [doctorName, setDoctorName] = useState(
    patient.last_visit?.doctor_name || "N/A"
  );
  const [department, setDepartment] = useState(
    patient?.last_visit?.department || "N/A"
  );

  const [lastVisit, setLastVisit] = useState(
    patient.last_visit?.visit_date
      ? new Date(patient.last_visit.visit_date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "N/A"
  );
  const [followUpDate, setFollowUpDate] = useState(
    patient.follow_up_date
      ? new Date(patient.follow_up_date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "N/A"
  );
  const uploadedBy = "N/A";
  const [assignedTo, setAssignedTo] = useState("Unassigned");
  const [aboutPatient, setAboutPatient] = useState(
    patient.clinical_summary?.summary_note || "No summary available"
  );

  // Update state when patient prop changes
  useEffect(() => {
    setAge(patient.phi.age || "N/A");
    setGender(patient.phi.gender || "N/A");
    setUhid(patient.uhid || "N/A");
    setClientUhid(patient.client_uhid || "N/A");
    setPhone(patient.phi.phone || "N/A");
    setDoctorName(patient.last_visit?.doctor_name || "N/A");
    setDepartment(patient.last_visit?.department || "N/A");
    setLastVisit(
      patient.last_visit?.visit_date
        ? new Date(patient.last_visit.visit_date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : "N/A"
    );
    setFollowUpDate(
      patient.follow_up_date
        ? new Date(patient.follow_up_date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : "N/A"
    );
    setAssignedTo("Unassigned");
    setAboutPatient(
      patient.clinical_summary?.summary_note || "No summary available"
    );
  }, [patient]);

  // Temporary state for drawer editing
  const [tempAge, setTempAge] = useState(age);
  const [tempGender, setTempGender] = useState(gender);
  const [tempUhid, setTempUhid] = useState(uhid);
  const [tempPhone, setTempPhone] = useState(phone);
  const [tempSecondaryPhone, setTempSecondaryPhone] = useState(secondaryPhone);
  const [tempDoctorName, setTempDoctorName] = useState(doctorName);
  const [tempDepartment, setTempDepartment] = useState(department);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const handleEditClick = () => {
    setTempAge(age);
    setTempGender(gender);
    setTempUhid(uhid);
    setTempPhone(phone);
    setTempSecondaryPhone(secondaryPhone);
    setTempDoctorName(doctorName);
    setTempDepartment(department);
    setIsDrawerOpen(true);
  };

  const handleSave = async () => {
    // Build update object with only changed fields
    const updates: {
      name?: string;
      age?: string;
      phone?: string;
      gender?: string;
      uhid?: string;
      secondary_phone?: string;
      doctor_name?: string;
      department?: string;
    } = {};

    // Check what actually changed
    if (tempAge !== age) {
      updates.age = tempAge;
    }
    if (tempGender !== gender) {
      updates.gender = tempGender;
    }
    if (tempUhid !== uhid) {
      updates.uhid = tempUhid;
    }
    if (tempPhone !== phone) {
      updates.phone = tempPhone;
    }
    if (tempSecondaryPhone !== secondaryPhone) {
      updates.secondary_phone = tempSecondaryPhone;
    }
    if (tempDoctorName !== doctorName) {
      updates.doctor_name = tempDoctorName;
    }
    if (tempDepartment !== department) {
      updates.department = tempDepartment;
    }

    // If nothing changed, just close the drawer
    if (Object.keys(updates).length === 0) {
      setIsDrawerOpen(false);
      toast.info("No changes to save");
      return;
    }

    const previousState = {
      age,
      gender,
      uhid,
      phone,
      secondaryPhone,
      doctorName,
      department,
    };

    // Optimistically update UI before calling API
    setAge(tempAge);
    setGender(tempGender);
    setUhid(tempUhid);
    setPhone(tempPhone);
    setSecondaryPhone(tempSecondaryPhone);
    setDoctorName(tempDoctorName);
    setDepartment(tempDepartment);
    setIsDrawerOpen(false);

    try {
      const { updatePatientProfile } = await import("@/lib/services/patient.service");
      const response = await updatePatientProfile(patient.patient_id, updates);

      if (response.success) {
        toast.success("Patient details updated successfully");
      } else {
        throw new Error("Failed to update patient details");
      }
    } catch (error) {
      // Revert to previous state if API fails
      setAge(previousState.age);
      setGender(previousState.gender);
      setUhid(previousState.uhid);
      setPhone(previousState.phone);
      setSecondaryPhone(previousState.secondaryPhone);
      setDoctorName(previousState.doctorName);
      setDepartment(previousState.department);
      console.error("Failed to update patient profile:", error);
      toast.error("Failed to update patient details. Please try again.");
    }
  };

  return (
    <>
      <div
        className={`${
          isMobile ? "w-full" : "w-[380px] border-r"
        } bg-white overflow-y-auto h-full`}
      >
        <div className="p-3 sm:p-4 md:p-5 space-y-5 sm:space-y-6">
          {/* Patient Details Section */}
          <div>
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-[11px] sm:text-xs font-semibold text-gray-900 uppercase tracking-wider">Patient Details</h3>
              <button
                onClick={handleEditClick}
                className="p-1.5 hover:bg-gray-100 active:bg-gray-200 rounded-lg transition-colors group touch-manipulation"
              >
                <Edit className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-gray-400 group-hover:text-[#13538a] transition-colors" />
              </button>
            </div>

            {/* Content */}
            <div className="space-y-3 sm:space-y-4">
              {/* Age & Gender Row */}
              <div className="flex items-center gap-2 sm:gap-3">
                <User className="w-4 sm:w-4 h-4 sm:h-4 text-gray-400 flex-shrink-0" />
                <div className="flex-1">
                  <div className="text-[11px] sm:text-xs text-gray-500">Age / Gender</div>
                  <div className="text-xs sm:text-sm font-medium text-gray-900 mt-0.5">
                    {age} yrs / {gender ? gender.charAt(0).toUpperCase() + gender.slice(1).toLowerCase() : "N/A"}
                  </div>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-center gap-2 sm:gap-3 group">
                <Phone className="w-4 sm:w-4 h-4 sm:h-4 text-gray-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] sm:text-xs text-gray-500">Phone</div>
                  <div className="text-xs sm:text-sm font-medium text-[#13538a] mt-0.5">{phone}</div>
                </div>
                {phone !== "N/A" && (
                  <button
                    onClick={() => copyToClipboard(phone, "Phone")}
                    className="opacity-0 group-hover:opacity-100 active:opacity-100 p-1.5 hover:bg-gray-100 active:bg-gray-200 rounded transition-all touch-manipulation"
                  >
                    <Copy className="w-3.5 h-3.5 text-gray-400" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Clinical Info Section */}
          <div>
            <h3 className="text-[11px] sm:text-xs font-semibold text-gray-900 uppercase tracking-wider mb-3 sm:mb-4">Clinical Info</h3>
            <div className="space-y-3 sm:space-y-4">
              {/* Specialty */}
              <div className="flex items-center gap-2 sm:gap-3">
                <Stethoscope className="w-4 sm:w-4 h-4 sm:h-4 text-gray-400 flex-shrink-0" />
                <div className="flex-1">
                  <div className="text-[11px] sm:text-xs text-gray-500">Specialty</div>
                  <div className="text-xs sm:text-sm font-medium text-gray-900 mt-0.5">{department}</div>
                </div>
              </div>

              {/* Attending Physician */}
              <div className="flex items-center gap-2 sm:gap-3">
                <UserCog className="w-4 sm:w-4 h-4 sm:h-4 text-gray-400 flex-shrink-0" />
                <div className="flex-1">
                  <div className="text-[11px] sm:text-xs text-gray-500">Attending Physician</div>
                  <div className="text-xs sm:text-sm font-medium text-[#13538a] mt-0.5">{doctorName}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline Section */}
          <div>
            <h3 className="text-[11px] sm:text-xs font-semibold text-gray-900 uppercase tracking-wider mb-3 sm:mb-4">Timeline</h3>
            <div className="space-y-3 sm:space-y-4">
              {/* Last Visit */}
              <div className="flex items-center gap-2 sm:gap-3">
                <Calendar className="w-4 sm:w-4 h-4 sm:h-4 text-gray-400 flex-shrink-0" />
                <div className="flex-1">
                  <div className="text-[11px] sm:text-xs text-gray-500">Last Visit</div>
                  <div className="text-xs sm:text-sm font-medium text-gray-900 mt-0.5">{lastVisit}</div>
                </div>
              </div>

              {/* Next Follow-up */}
              <div className="flex items-center gap-2 sm:gap-3">
                <Calendar className="w-4 sm:w-4 h-4 sm:h-4 text-gray-400 flex-shrink-0" />
                <div className="flex-1">
                  <div className="text-[11px] sm:text-xs text-gray-500">Next Follow-up</div>
                  <div className="text-xs sm:text-sm font-medium text-gray-900 mt-0.5">{followUpDate}</div>
                </div>
              </div>
            </div>
          </div>

          {/* About Patient Section */}
          <div className="border-t pt-5 sm:pt-6">
            <h3 className="text-[11px] sm:text-xs font-semibold text-gray-900 uppercase tracking-wider mb-2.5 sm:mb-3">About Patient</h3>
            <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
              {aboutPatient}
            </p>
          </div>
        </div>
      </div>

      {/* Edit Patient Details Drawer */}
      <Drawer
        open={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
        direction="right"
      >
        <DrawerContent className="h-full w-full sm:w-[440px] sm:max-w-[440px] bg-gradient-to-br from-gray-50 to-blue-50/30">
          {/* Modern Header with Gradient */}
          <div className="relative bg-gradient-to-r from-[#13538a] via-[#2563a8] to-[#3f51b5] px-6 py-5 shadow-lg">
            <button
              onClick={() => setIsDrawerOpen(false)}
              className="absolute right-4 top-4 p-2 bg-white/20 rounded-full backdrop-blur-sm hover:bg-white/30 transition-all duration-200 group"
            >
              <X className="w-5 h-5 text-white group-hover:rotate-90 transition-transform duration-200" />
            </button>
            <div className="pr-12">
              <DrawerTitle className="text-xl font-bold text-white mb-1">Edit Patient Details</DrawerTitle>
              <DrawerDescription className="text-blue-100">
                Update patient information below
              </DrawerDescription>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-6">
            <div className="space-y-5">
              {/* Personal Information Section */}
              <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-md border border-gray-100">
                <h4 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                  <User className="w-4 h-4 text-[#13538a]" />
                  Personal Information
                </h4>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="age" className="text-xs font-medium text-gray-700">Age</Label>
                    <Input
                      id="age"
                      value={tempAge}
                      onChange={(e) => setTempAge(e.target.value)}
                      className="border-gray-200 focus:ring-2 focus:ring-[#13538a]/20 focus:border-[#13538a] transition-all rounded-lg"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="gender" className="text-xs font-medium text-gray-700">Gender</Label>
                    <Input
                      id="gender"
                      value={tempGender}
                      onChange={(e) => setTempGender(e.target.value)}
                      className="border-gray-200 focus:ring-2 focus:ring-[#13538a]/20 focus:border-[#13538a] transition-all rounded-lg"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="uhid" className="text-xs font-medium text-gray-700">UHID</Label>
                    <Input
                      id="uhid"
                      value={tempUhid}
                      onChange={(e) => setTempUhid(e.target.value)}
                      className="border-gray-200 focus:ring-2 focus:ring-[#13538a]/20 focus:border-[#13538a] transition-all rounded-lg"
                    />
                  </div>
                </div>
              </div>

              {/* Contact Information Section */}
              <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-md border border-gray-100">
                <h4 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                  <Phone className="w-4 h-4 text-emerald-600" />
                  Contact Information
                </h4>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-xs font-medium text-gray-700">Phone</Label>
                    <Input
                      id="phone"
                      value={tempPhone}
                      onChange={(e) => setTempPhone(e.target.value)}
                      className="border-gray-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all rounded-lg"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="secondaryPhone" className="text-xs font-medium text-gray-700">Secondary Phone</Label>
                    <Input
                      id="secondaryPhone"
                      value={tempSecondaryPhone}
                      onChange={(e) => setTempSecondaryPhone(e.target.value)}
                      className="border-gray-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all rounded-lg"
                    />
                  </div>
                </div>
              </div>

              {/* Medical Information Section */}
              <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-md border border-gray-100">
                <h4 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-blue-600" />
                  Medical Information
                </h4>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="doctorName" className="text-xs font-medium text-gray-700">Doctor Name</Label>
                    <Input
                      id="doctorName"
                      value={tempDoctorName}
                      onChange={(e) => setTempDoctorName(e.target.value)}
                      className="border-gray-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all rounded-lg"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="department" className="text-xs font-medium text-gray-700">Department</Label>
                    <Input
                      id="department"
                      value={tempDepartment}
                      onChange={(e) => setTempDepartment(e.target.value)}
                      className="border-gray-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all rounded-lg"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <DrawerFooter className="border-t border-gray-200 bg-white/50 backdrop-blur-sm px-5 py-4">
            <div className="flex gap-3 w-full">
              <DrawerClose asChild>
                <Button
                  variant="outline"
                  className="flex-1 rounded-xl border-2 font-medium hover:bg-gray-50 transition-all duration-200"
                >
                  Cancel
                </Button>
              </DrawerClose>
              <Button
                onClick={handleSave}
                className="flex-1 rounded-xl bg-gradient-to-r from-[#13538a] to-[#3f51b5] hover:from-[#0f4470] hover:to-[#303f9f] text-white font-medium shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
              >
                Save Changes
              </Button>
            </div>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}
