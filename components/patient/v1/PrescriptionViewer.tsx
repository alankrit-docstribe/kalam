import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ZoomIn, ZoomOut, RotateCw, FileText, ChevronLeft, ChevronRight, Calendar, User, X, Maximize2, Minimize2 } from "lucide-react";
import { useState, useEffect } from "react";
import type { Visit } from "@/lib/types/patient.types";
import Image from "next/image";

interface PrescriptionViewerProps {
  visits?: Visit[];
  onClose?: () => void;
  isMobile?: boolean;
  initialImageIndex?: number;
}

export function PrescriptionViewer({ visits = [], onClose, isMobile = false, initialImageIndex = 0 }: PrescriptionViewerProps) {
  const [currentVisitIndex, setCurrentVisitIndex] = useState(0);
  const [currentImageIndex, setCurrentImageIndex] = useState(initialImageIndex);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Format date to dd-mm-yyyy
  const formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}-${month}-${year}`;
    } catch {
      return dateString; // Return original if parsing fails
    }
  };

  // Get all prescription images from all visits
  const getAllImages = () => {
    const allImages: { url: string; visitIndex: number; visitDate: string; doctorName: string; uploadedBy?: string }[] = [];
    visits.forEach((visit, visitIndex) => {
      visit.prescription_images?.forEach((prescription) => {
        prescription.image_urls.forEach((url) => {
          allImages.push({
            url,
            visitIndex,
            visitDate: formatDate(visit.visit_info.visit_date),
            doctorName: visit.visit_info.doctor_name,
            uploadedBy: prescription.uploaded_by
          });
        });
      });
    });
    return allImages;
  };

  const allImages = getAllImages();
  const currentImage = allImages[currentImageIndex];
  const totalImages = allImages.length;

  // Update image index when initialImageIndex changes
  useEffect(() => {
    if (initialImageIndex >= 0 && initialImageIndex < totalImages) {
      setCurrentImageIndex(initialImageIndex);
      const targetImage = allImages[initialImageIndex];
      if (targetImage) {
        setCurrentVisitIndex(targetImage.visitIndex);
      }
    }
  }, [initialImageIndex]);

  const handleVisitChange = (visitIndex: string) => {
    const newIndex = parseInt(visitIndex, 10);
    setCurrentVisitIndex(newIndex);

    // Find the first image for this visit
    const firstImageIndex = allImages.findIndex(img => img.visitIndex === newIndex);
    if (firstImageIndex !== -1) {
      setCurrentImageIndex(firstImageIndex);
    }
    setZoomLevel(100);
    setRotation(0);
  };

  const handlePrevious = () => {
    setCurrentImageIndex(prev => prev > 0 ? prev - 1 : totalImages - 1);
    setZoomLevel(100);
    setRotation(0);
  };

  const handleNext = () => {
    setCurrentImageIndex(prev => prev < totalImages - 1 ? prev + 1 : 0);
    setZoomLevel(100);
    setRotation(0);
  };

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 25, 200));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 25, 50));
  };

  const handleRotate = () => {
    setRotation(prev => (prev + 90) % 360);
  };

  const toggleFullscreen = () => {
    setIsFullscreen(prev => !prev);
    // Reset zoom and rotation when entering fullscreen
    if (!isFullscreen) {
      setZoomLevel(100);
      setRotation(0);
    }
  };

  // Show empty state if no visits or no images
  if (!visits.length || totalImages === 0) {
    return (
      <Card className="h-full shadow-sm gap-0">
        <CardHeader className="border-b rounded-xl py-2.5 px-6">
          <div className="flex items-center gap-3">
            <div className="p-1.5 shadow-sm" style={{backgroundColor: "#3f51b5"}}>
              <FileText className="w-4 h-4 text-white" />
            </div>
            <CardTitle className="text-base font-bold text-gray-900">Prescriptions</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="bg-gray-50 h-[calc(100vh-280px)] flex items-center justify-center">
            <div className="text-center text-gray-500">
              <FileText className="w-12 h-12 mx-auto mb-2 text-gray-400" />
              <p>No prescription images available</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full shadow-sm border-0">
      <CardHeader className="border-b rounded-tr-xl rounded-tl-xl  px-4 py-0 pt-6 -pb-6 -mt-6 -mb-6" style={{backgroundColor: '#f8fafc'}}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {/* Icon + Title */}
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded" style={{backgroundColor: "#3f51b5"}}>
                <FileText className="w-4 h-4 text-white" />
              </div>
              <CardTitle className="text-sm font-semibold text-gray-900">Prescriptions</CardTitle>
            </div>

            <div className="h-4 w-px bg-gray-200" />

            {/* Doctor Name - Highlighted */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 rounded-md border border-blue-200">
              <User className="w-3.5 h-3.5 text-blue-600" />
              <span className="text-xs font-medium text-blue-900 truncate max-w-[150px]">
                {currentImage?.doctorName || 'N/A'}
              </span>
            </div>

            <div className="h-4 w-px bg-gray-200" />

            {/* Date Selector - Modern Dropdown */}
            <Select value={currentVisitIndex.toString()} onValueChange={handleVisitChange}>
              <SelectTrigger className="h-7 px-2.5 py-1 text-xs font-medium border border-gray-300 rounded-md hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-auto min-w-[110px]">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-gray-500" />
                  <SelectValue />
                </div>
              </SelectTrigger>
              <SelectContent className="min-w-[180px]">
                {visits.map((visit, index) => (
                  <SelectItem key={visit.visit_id} value={index.toString()} className="text-sm">
                    <div className="flex flex-col py-1">
                      <span className="font-medium">{formatDate(visit.visit_info.visit_date)}</span>
                      <span className="text-xs text-gray-500">{visit.visit_info.department}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Uploader Name - will show when available */}
            {currentImage?.uploadedBy && (
              <>
                <div className="h-4 w-px bg-gray-200" />
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-gray-500">by</span>
                  <span className="font-medium text-blue-600">{currentImage.uploadedBy}</span>
                </div>
              </>
            )}
          </div>

          {/* Right side buttons */}
          <div className="flex items-center gap-1">
            {/* Fullscreen Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleFullscreen}
              className="h-7 w-7 rounded hover:bg-gray-100"
              title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </Button>

            {/* Mobile Close Button */}
            {onClose && isMobile && (
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="h-7 w-7 rounded hover:bg-gray-100"
              >
                <X className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0 relative">
        {/* Image Display Area */}
        <div className="bg-gray-50 h-[calc(100vh-350px)] md:h-[calc(100vh-250px)] flex items-center justify-center relative overflow-hidden">
          {/* Navigation Arrows - Positioned on sides */}
          <Button
            variant="ghost"
            size="icon"
            onClick={handlePrevious}
            disabled={totalImages <= 1}
            className="absolute left-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white shadow-lg hover:bg-gray-50 z-10 disabled:opacity-30"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={handleNext}
            disabled={totalImages <= 1}
            className="absolute right-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white shadow-lg hover:bg-gray-50 z-10 disabled:opacity-30"
          >
            <ChevronRight className="w-5 h-5" />
          </Button>

          {/* Image */}
          {currentImage && (
            <div
              className="relative w-full h-full flex items-center justify-center p-4"
              style={{
                transform: `scale(${zoomLevel / 100}) rotate(${rotation}deg)`,
                transition: 'transform 0.2s ease-in-out',
                touchAction: 'pan-x pan-y'
              }}
            >
              <Image
                src={currentImage.url}
                alt={`Medical prescription document from ${currentImage.visitDate} - Image ${currentImageIndex + 1} of ${totalImages}`}
                width={1000}
                height={1400}
                className="max-w-full max-h-full object-contain"
                unoptimized
                priority
              />
            </div>
          )}

          {/* Top Left - Image Counter */}
          <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-lg shadow-sm">
            <span className="text-sm font-medium text-gray-900">{currentImageIndex + 1} / {totalImages}</span>
          </div>
        </div>

        {/* Bottom Controls Bar - Fixed position */}
        <div className="absolute bottom-0 left-0 right-0 bg-white border-t px-4 py-2 flex items-center justify-center gap-2">
          {/* Zoom Out */}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleZoomOut}
            disabled={zoomLevel <= 50}
            className="h-8 w-8 hover:bg-gray-100"
            title="Zoom out"
          >
            <ZoomOut className="w-4 h-4" />
          </Button>

          {/* Zoom Display */}
          <div className="px-2.5 py-1 bg-gray-50 rounded min-w-[55px] text-center">
            <span className="text-xs font-medium text-gray-900">{zoomLevel}%</span>
          </div>

          {/* Zoom In */}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleZoomIn}
            disabled={zoomLevel >= 200}
            className="h-8 w-8 hover:bg-gray-100"
            title="Zoom in"
          >
            <ZoomIn className="w-4 h-4" />
          </Button>

          <div className="h-5 w-px bg-gray-200 mx-1" />

          {/* Rotate */}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleRotate}
            className="h-8 w-8 hover:bg-gray-100"
            title="Rotate"
          >
            <RotateCw className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>

      {/* Fullscreen Modal */}
      {isFullscreen && (
        <div className="fixed inset-0 z-50 bg-black">
          {/* Modal Header */}
          <div className="absolute top-0 left-0 right-0 bg-black/80 backdrop-blur-sm border-b border-gray-700 px-6 py-3 flex items-center justify-between z-10">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded" style={{backgroundColor: "#3f51b5"}}>
                  <FileText className="w-4 h-4 text-white" />
                </div>
                <span className="text-sm font-semibold text-white">Prescriptions</span>
              </div>
              <div className="h-5 w-px bg-gray-600" />
              <div className="text-xs text-gray-300">
                {currentImage?.doctorName} • {currentImage?.visitDate}
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleFullscreen}
              className="h-9 w-9 rounded hover:bg-white/10 text-white"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Modal Image Area */}
          <div className="absolute inset-0 flex items-center justify-center pt-16 pb-20">
            {/* Navigation Arrows */}
            <Button
              variant="ghost"
              size="icon"
              onClick={handlePrevious}
              disabled={totalImages <= 1}
              className="absolute left-6 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white z-10 disabled:opacity-30"
            >
              <ChevronLeft className="w-6 h-6" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={handleNext}
              disabled={totalImages <= 1}
              className="absolute right-6 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white z-10 disabled:opacity-30"
            >
              <ChevronRight className="w-6 h-6" />
            </Button>

            {/* Image */}
            {currentImage && (
              <div
                className="relative w-full h-full flex items-center justify-center px-20"
                style={{
                  transform: `scale(${zoomLevel / 100}) rotate(${rotation}deg)`,
                  transition: 'transform 0.2s ease-in-out'
                }}
              >
                <Image
                  src={currentImage.url}
                  alt={`Prescription ${currentImageIndex + 1} of ${totalImages}`}
                  width={1400}
                  height={1800}
                  className="max-w-full max-h-full object-contain"
                  unoptimized
                  priority
                />
              </div>
            )}

            {/* Image Counter Badge */}
            <div className="absolute top-6 left-6 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-lg shadow-lg">
              <span className="text-sm font-semibold text-gray-900">{currentImageIndex + 1} / {totalImages}</span>
            </div>
          </div>

          {/* Modal Controls Bar */}
          <div className="absolute bottom-0 left-0 right-0 bg-black/80 backdrop-blur-sm border-t border-gray-700 px-6 py-4 flex items-center justify-center gap-3">
            {/* Zoom Out */}
            <Button
              variant="ghost"
              size="icon"
              onClick={handleZoomOut}
              disabled={zoomLevel <= 50}
              className="h-10 w-10 rounded-lg hover:bg-white/10 text-white disabled:opacity-30"
              title="Zoom out"
            >
              <ZoomOut className="w-5 h-5" />
            </Button>

            {/* Zoom Display */}
            <div className="px-4 py-2 bg-white/10 rounded-lg min-w-[70px] text-center">
              <span className="text-sm font-semibold text-white">{zoomLevel}%</span>
            </div>

            {/* Zoom In */}
            <Button
              variant="ghost"
              size="icon"
              onClick={handleZoomIn}
              disabled={zoomLevel >= 200}
              className="h-10 w-10 rounded-lg hover:bg-white/10 text-white disabled:opacity-30"
              title="Zoom in"
            >
              <ZoomIn className="w-5 h-5" />
            </Button>

            <div className="h-8 w-px bg-gray-600 mx-2" />

            {/* Rotate */}
            <Button
              variant="ghost"
              size="icon"
              onClick={handleRotate}
              className="h-10 w-10 rounded-lg hover:bg-white/10 text-white"
              title="Rotate"
            >
              <RotateCw className="w-5 h-5" />
            </Button>

            <div className="h-8 w-px bg-gray-600 mx-2" />

            {/* Reset Zoom */}
            <Button
              variant="ghost"
              onClick={() => {
                setZoomLevel(100);
                setRotation(0);
              }}
              className="h-10 px-4 rounded-lg hover:bg-white/10 text-white text-sm font-medium"
              title="Reset view"
            >
              Reset
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}