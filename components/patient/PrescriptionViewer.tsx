import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ZoomIn, ZoomOut, RotateCw, FileText, ChevronLeft, ChevronRight, Calendar, User, X } from "lucide-react";
// import { ImageWithFallback } from "./figma/ImageWithFallback";
import { useState, useEffect } from "react";
import exampleImage from 'figma:asset/ad7130b9786f9aaf7fa8bd6977ab9b2e41b55d20.png';

interface Visit {
  id: string;
  date: string;
  doctor: string;
//   images: string[];
  uploadedBy: string;
}

const visits: Visit[] = [
  {
    id: "1",
    date: "04 Oct 2024",
    doctor: "Dr. Anil Arora",
    // images: [exampleImage, exampleImage], // 2 images for this visit
    uploadedBy: "Airdel"
  },
  {
    id: "2", 
    date: "28 Sep 2024",
    doctor: "Dr. Anil Arora",
    // images: [exampleImage, exampleImage, exampleImage], // 3 images for this visit
    uploadedBy: "Airdel"
  },
  {
    id: "3",
    date: "15 Sep 2024", 
    doctor: "Dr. Sarah Johnson",
    // images: [exampleImage], // 1 image for this visit
    uploadedBy: "Airdel"
  }
];

interface PrescriptionViewerProps {
  onClose?: () => void;
  isMobile?: boolean;
  initialImageIndex?: number;
}

export function PrescriptionViewer({ onClose, isMobile = false, initialImageIndex = 0 }: PrescriptionViewerProps) {
  const [currentVisitId, setCurrentVisitId] = useState("1");
  const [currentImageIndex, setCurrentImageIndex] = useState(initialImageIndex);
  const [zoomLevel, setZoomLevel] = useState(100);

  // Update image index when initialImageIndex changes
  useEffect(() => {
    setCurrentImageIndex(initialImageIndex);
  }, [initialImageIndex]);

  const currentVisit = visits.find(v => v.id === currentVisitId) || visits[0];
//   const totalImages = currentVisit.images.length;

  const handleVisitChange = (visitId: string) => {
    setCurrentVisitId(visitId);
    setCurrentImageIndex(0); // Reset to first image when changing visits
    setZoomLevel(100); // Reset zoom when changing visits
  };

  const handlePrevious = () => {
    // setCurrentImageIndex(prev => prev > 0 ? prev - 1 : totalImages - 1);
  };

  const handleNext = () => {
    // setCurrentImageIndex(prev => prev < totalImages - 1 ? prev + 1 : 0);
  };

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 25, 200));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 25, 50));
  };

  return (
    <Card className="h-full shadow-sm gap-0">
      <CardHeader className="border-b py-2 md:py-2.5 px-2 md:px-6" style={{backgroundColor: '#f8fafc'}}>
        {/* Mobile: Stacked Layout, Desktop: Single Row */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 md:gap-0">
          {/* Mobile Close Button - Top Right */}
          {onClose && (
            <div className="flex justify-end md:hidden mb-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="h-8 w-8 p-0 hover:bg-gray-200 rounded-full"
                title="Close prescription view"
              >
                <X className="w-4 h-4 text-gray-600" />
              </Button>
            </div>
          )}
          
          {/* Top Row (Mobile) / Left Section (Desktop) - Title and Doctor */}
          <div className="flex items-center gap-2 md:gap-3">
            <div className="p-1 md:p-1.5 rounded shadow-sm" style={{backgroundColor: "#3f51b5"}}>
              <FileText className="w-3 h-3 md:w-4 md:h-4 text-white" />
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              <div>
                <CardTitle className="text-sm md:text-base font-bold text-gray-900">Prescriptions</CardTitle>
                <div className="flex items-center gap-1">
                  <User className="w-2.5 h-2.5 md:w-3 md:h-3 text-gray-600" />
                  <span className="text-xs text-gray-600">{currentVisit.doctor}</span>
                </div>
              </div>
              
              {/* Visit Selector */}
              <Select value={currentVisitId} onValueChange={handleVisitChange}>
                <SelectTrigger className="w-24 md:w-32 h-5 md:h-6 text-xs border-gray-300 font-medium">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {visits.map((visit) => (
                    <SelectItem key={visit.id} value={visit.id} className="text-xs">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{visit.date}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          {/* Bottom Row (Mobile) / Right Section (Desktop) - All Controls */}
          <div className="flex items-center justify-between md:justify-end gap-1 md:gap-2">
            {/* Image Navigation */}
            <div className="flex items-center gap-0.5 md:gap-1 bg-white rounded border px-1 py-0.5 shadow-sm">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handlePrevious}
                // disabled={totalImages <= 1}
                className="h-6 w-6 md:h-5 md:w-5 p-0 hover:bg-gray-100"
              >
                <ChevronLeft className="w-3 h-3" />
              </Button>
              <span className="text-xs font-bold text-gray-700 px-1 min-w-[25px] md:min-w-[30px] text-center">
                {/* {currentImageIndex + 1}/{totalImages} */}
              </span>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleNext}
                // disabled={totalImages <= 1}
                className="h-6 w-6 md:h-5 md:w-5 p-0 hover:bg-gray-100"
              >
                <ChevronRight className="w-3 h-3" />
              </Button>
            </div>
            
            {/* Zoom Controls */}
            <div className="flex items-center gap-0.5 md:gap-1">
              <span className="text-xs font-bold text-gray-700 bg-white px-1 py-0.5 rounded border min-w-[30px] md:min-w-[35px] text-center shadow-sm">
                {zoomLevel}%
              </span>
              <div className="flex items-center bg-white rounded border shadow-sm">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleZoomOut}
                  className="h-6 w-6 md:h-5 md:w-5 p-0 hover:bg-gray-100 rounded-r-none"
                  disabled={zoomLevel <= 50}
                >
                  <ZoomOut className="w-3 h-3" />
                </Button>
                <div className="w-px h-3 bg-gray-200"></div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleZoomIn}
                  className="h-6 w-6 md:h-5 md:w-5 p-0 hover:bg-gray-100 rounded-l-none"
                  disabled={zoomLevel >= 200}
                >
                  <ZoomIn className="w-3 h-3" />
                </Button>
              </div>
            </div>
            
            <Button 
              variant="outline" 
              size="sm" 
              className="h-6 px-1.5 md:px-2 text-xs font-medium border-gray-300 hover:bg-gray-100 shadow-sm"
            >
              <RotateCw className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        <div className="bg-gray-50 h-[calc(50vh-120px)] md:h-[calc(100vh-280px)] flex items-center justify-center relative overflow-hidden touch-pan-x touch-pan-y">
          {/* <ImageWithFallback
            src={currentVisit.images[currentImageIndex]}
            alt={`Medical prescription document from ${currentVisit.date} - Image ${currentImageIndex + 1} of ${totalImages}`}
            className="max-w-full max-h-full object-contain"
            style={{
              transform: `scale(${zoomLevel / 100})`,
              touchAction: 'pan-x pan-y'
            }}
          /> */}
          
          {/* Status Indicator */}
          <div className="absolute top-1 left-1 md:top-2 md:left-2 text-white px-1.5 py-0.5 md:px-2 md:py-1 rounded text-xs font-medium shadow-sm" style={{backgroundColor: "rgba(63, 81, 181, 0.9)"}}>
            {currentVisit.uploadedBy}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}