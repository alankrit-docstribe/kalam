import { useState, useRef } from "react";
import { 
  ZoomIn, 
  ZoomOut, 
  Download, 
  Printer, 
  RotateCw, 
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Grid3x3,
  ChevronDown,
  RotateCcw as ResetIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageWithFallback } from "@/components/figma/ImageWithFallback";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Prescription {
  id: number;
  url: string;
  name: string;
  date: string;
  visitId: number;
}

interface Visit {
  id: number;
  name: string;
  date: string;
}

const visits: Visit[] = [
  { id: 1, name: "General Checkup", date: "Oct 25, 2024" },
  { id: 2, name: "Follow-up Visit", date: "Oct 20, 2024" },
  { id: 3, name: "Cardiology Consultation", date: "Oct 15, 2024" },
];

const allPrescriptions: Prescription[] = [
  {
    id: 1,
    visitId: 1,
    url: "https://images.unsplash.com/photo-1690306816872-91063f6de36b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtZWRpY2FsJTIwcHJlc2NyaXB0aW9uJTIwZG9jdW1lbnR8ZW58MXx8fHwxNzYxODI2NzcxfDA&ixlib=rb-4.1.0&q=80&w=1080",
    name: "Prescription - General Checkup",
    date: "Oct 25, 2024"
  },
  {
    id: 2,
    visitId: 1,
    url: "https://images.unsplash.com/photo-1621863367744-7363895606b9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtZWRpY2FsJTIwcmVwb3J0JTIwcGFwZXJ8ZW58MXx8fHwxNzYxODI2NzcxfDA&ixlib=rb-4.1.0&q=80&w=1080",
    name: "Lab Report - General Checkup",
    date: "Oct 25, 2024"
  },
  {
    id: 3,
    visitId: 2,
    url: "https://images.unsplash.com/photo-1758691462814-485c3672e447?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkb2N0b3IlMjBwcmVzY3JpcHRpb24lMjBmb3JtfGVufDF8fHx8MTc2MTgyNjc3MXww&ixlib=rb-4.1.0&q=80&w=1080",
    name: "Follow-up Prescription",
    date: "Oct 20, 2024"
  },
  {
    id: 4,
    visitId: 3,
    url: "https://images.unsplash.com/photo-1690306816872-91063f6de36b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtZWRpY2FsJTIwcHJlc2NyaXB0aW9uJTIwZG9jdW1lbnR8ZW58MXx8fHwxNzYxODI2NzcxfDA&ixlib=rb-4.1.0&q=80&w=1080",
    name: "Cardiology Prescription",
    date: "Oct 15, 2024"
  },
  {
    id: 5,
    visitId: 3,
    url: "https://images.unsplash.com/photo-1621863367744-7363895606b9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtZWRpY2FsJTIwcmVwb3J0JTIwcGFwZXJ8ZW58MXx8fHwxNzYxODI2NzcxfDA&ixlib=rb-4.1.0&q=80&w=1080",
    name: "ECG Report - Cardiology",
    date: "Oct 15, 2024"
  },
];

export function PrescriptionViewer() {
  const [selectedVisit, setSelectedVisit] = useState<number>(1);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [showThumbnails, setShowThumbnails] = useState(false);
  const [panPosition, setPanPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const imageRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Filter prescriptions by selected visit
  const prescriptions = allPrescriptions.filter(p => p.visitId === selectedVisit);
  const currentPrescription = prescriptions[currentIndex];
  const currentVisit = visits.find(v => v.id === selectedVisit);

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 0.25, 3));
    setPanPosition({ x: 0, y: 0 }); // Reset pan when zooming
  };

  const handleZoomOut = () => {
    setZoom((prev) => {
      const newZoom = Math.max(prev - 0.25, 0.5);
      if (newZoom === 1) {
        setPanPosition({ x: 0, y: 0 }); // Reset pan at 100%
      }
      return newZoom;
    });
  };

  const handleRotateRight = () => {
    setRotation((prev) => (prev + 90) % 360);
    setPanPosition({ x: 0, y: 0 }); // Reset pan when rotating
  };

  const handleRotateLeft = () => {
    setRotation((prev) => (prev - 90 + 360) % 360);
    setPanPosition({ x: 0, y: 0 }); // Reset pan when rotating
  };

  const handleResetView = () => {
    setZoom(1);
    setRotation(0);
    setPanPosition({ x: 0, y: 0 });
  };

  const handleDownload = () => {
    toast.success("Downloading prescription...");
    // In real app, would trigger actual download
  };

  const handlePrint = () => {
    toast.success("Preparing to print...");
    // In real app, would trigger print dialog
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setPanPosition({ x: 0, y: 0 });
    }
  };

  const handleNext = () => {
    if (currentIndex < prescriptions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setPanPosition({ x: 0, y: 0 });
    }
  };

  const handleThumbnailClick = (index: number) => {
    setCurrentIndex(index);
    setShowThumbnails(false);
    setPanPosition({ x: 0, y: 0 });
  };

  const handleVisitChange = (visitId: string) => {
    setSelectedVisit(Number(visitId));
    setCurrentIndex(0);
    setZoom(1);
    setRotation(0);
    setPanPosition({ x: 0, y: 0 });
  };

  // Pan/Drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoom > 1) {
      setIsDragging(true);
      setDragStart({
        x: e.clientX - panPosition.x,
        y: e.clientY - panPosition.y,
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && zoom > 1) {
      setPanPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  // Touch handlers for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    if (zoom > 1 && e.touches.length === 1) {
      setIsDragging(true);
      const touch = e.touches[0];
      setDragStart({
        x: touch.clientX - panPosition.x,
        y: touch.clientY - panPosition.y,
      });
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDragging && zoom > 1 && e.touches.length === 1) {
      const touch = e.touches[0];
      setPanPosition({
        x: touch.clientX - dragStart.x,
        y: touch.clientY - dragStart.y,
      });
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Control Bar */}
      <div className="bg-white border-b px-2 md:px-4 py-2 md:py-3 flex items-center justify-between gap-2 overflow-x-auto scrollbar-hide">
        <div className="flex items-center gap-1 md:gap-2 flex-shrink-0">
          <Select value={selectedVisit.toString()} onValueChange={handleVisitChange}>
            <SelectTrigger className="w-[100px] md:w-[180px] border-[#13538a]/30 focus:ring-[#13538a] focus:border-[#13538a] h-7 md:h-9 text-xs md:text-sm">
              <SelectValue>
                {currentVisit?.date}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {visits.map((visit) => (
                <SelectItem key={visit.id} value={visit.id.toString()}>
                  {visit.date}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span className="text-xs md:text-sm text-slate-500 whitespace-nowrap hidden sm:inline">
            ({prescriptions.length} {prescriptions.length === 1 ? 'doc' : 'docs'})
          </span>
          
          <div className="w-px h-4 md:h-6 bg-slate-200 mx-0.5 md:mx-2 hidden sm:block" />
          
          <Button
            size="sm"
            variant="outline"
            onClick={handleZoomOut}
            disabled={zoom <= 0.5}
            className="h-7 w-7 md:h-8 md:w-8 p-0 border-[#13538a]/30 hover:bg-[#13538a]/5 hover:border-[#13538a] transition-all flex-shrink-0"
          >
            <ZoomOut className="w-3 h-3 md:w-4 md:h-4 text-[#13538a]" />
          </Button>
          <span className="text-xs md:text-sm text-slate-600 min-w-[35px] md:min-w-[60px] text-center flex-shrink-0">
            {Math.round(zoom * 100)}%
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={handleZoomIn}
            disabled={zoom >= 3}
            className="h-7 w-7 md:h-8 md:w-8 p-0 border-[#13538a]/30 hover:bg-[#13538a]/5 hover:border-[#13538a] transition-all flex-shrink-0"
          >
            <ZoomIn className="w-3 h-3 md:w-4 md:h-4 text-[#13538a]" />
          </Button>

          <div className="w-px h-4 md:h-6 bg-slate-200 mx-0.5 md:mx-2" />

          <Button
            size="sm"
            variant="outline"
            onClick={handleRotateLeft}
            className="h-7 w-7 md:h-8 md:w-8 p-0 border-[#13538a]/30 hover:bg-[#13538a]/5 hover:border-[#13538a] transition-all flex-shrink-0"
          >
            <RotateCcw className="w-3 h-3 md:w-4 md:h-4 text-[#13538a]" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleRotateRight}
            className="h-7 w-7 md:h-8 md:w-8 p-0 border-[#13538a]/30 hover:bg-[#13538a]/5 hover:border-[#13538a] transition-all flex-shrink-0"
          >
            <RotateCw className="w-3 h-3 md:w-4 md:h-4 text-[#13538a]" />
          </Button>
          
          <Button
            size="sm"
            variant="outline"
            onClick={handleResetView}
            disabled={zoom === 1 && rotation === 0 && panPosition.x === 0 && panPosition.y === 0}
            className="h-7 md:h-8 px-2 md:px-3 border-[#13538a]/30 hover:bg-[#13538a]/5 hover:border-[#13538a] transition-all text-xs md:text-sm hidden lg:flex items-center gap-1 flex-shrink-0"
          >
            <ResetIcon className="w-3 h-3 md:w-4 md:h-4 text-[#13538a]" />
            <span className="text-[#13538a]">Reset</span>
          </Button>
        </div>

        <div className="flex items-center gap-1 md:gap-2 flex-shrink-0">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowThumbnails(!showThumbnails)}
            className={`h-7 w-7 md:h-8 md:w-8 p-0 transition-all ${
              showThumbnails
                ? "bg-[#13538a] border-[#13538a] hover:bg-[#13538a]/90"
                : "border-[#13538a]/30 hover:bg-[#13538a]/5 hover:border-[#13538a]"
            }`}
          >
            <Grid3x3 className={`w-3 h-3 md:w-4 md:h-4 ${showThumbnails ? "text-white" : "text-[#13538a]"}`} />
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleDownload}
            className="h-7 md:h-8 w-7 md:w-auto px-2 md:px-3 border-[#3f51b5]/30 hover:bg-[#3f51b5]/5 hover:border-[#3f51b5] transition-all"
          >
            <Download className="w-3 h-3 md:w-4 md:h-4 text-[#3f51b5] md:mr-1" />
            <span className="text-[#3f51b5] text-xs md:text-sm hidden md:inline">Download</span>
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handlePrint}
            className="h-7 md:h-8 w-7 md:w-auto px-2 md:px-3 border-[#3f51b5]/30 hover:bg-[#3f51b5]/5 hover:border-[#3f51b5] transition-all"
          >
            <Printer className="w-3 h-3 md:w-4 md:h-4 text-[#3f51b5] md:mr-1" />
            <span className="text-[#3f51b5] text-xs md:text-sm hidden md:inline">Print</span>
          </Button>
        </div>
      </div>

      {/* Thumbnails Panel */}
      {showThumbnails && (
        <div className="bg-white border-b px-2 md:px-4 py-2 md:py-3 animate-in slide-in-from-top duration-300">
          <div className="flex gap-2 md:gap-3 overflow-x-auto scrollbar-hide">
            {prescriptions.map((prescription, index) => (
              <button
                key={prescription.id}
                onClick={() => handleThumbnailClick(index)}
                className={`
                  flex-shrink-0 rounded-lg overflow-hidden transition-all duration-200
                  ${
                    currentIndex === index
                      ? "ring-2 ring-[#13538a] ring-offset-1 md:ring-offset-2"
                      : "opacity-60 hover:opacity-100 hover:ring-2 hover:ring-slate-300"
                  }
                `}
              >
                <div className="w-20 h-20 md:w-32 md:h-32 relative">
                  <ImageWithFallback
                    src={prescription.url}
                    alt={prescription.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-1 md:p-2">
                    <p className="text-white text-[10px] md:text-xs truncate">{prescription.date}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Image Viewer */}
      <div className="flex-1 bg-slate-50 relative overflow-hidden">
        {/* Navigation Buttons */}
        <button
          onClick={handlePrevious}
          disabled={currentIndex === 0}
          className={`
            absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-10 w-9 h-9 md:w-12 md:h-12 rounded-full
            bg-white shadow-lg border border-slate-200 flex items-center justify-center
            transition-all duration-200
            ${
              currentIndex === 0
                ? "opacity-30 cursor-not-allowed"
                : "hover:bg-[#13538a] hover:border-[#13538a] group"
            }
          `}
        >
          <ChevronLeft
            className={`w-5 h-5 md:w-6 md:h-6 ${
              currentIndex === 0 ? "text-slate-400" : "text-[#13538a] group-hover:text-white"
            }`}
          />
        </button>

        <button
          onClick={handleNext}
          disabled={currentIndex === prescriptions.length - 1}
          className={`
            absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-10 w-9 h-9 md:w-12 md:h-12 rounded-full
            bg-white shadow-lg border border-slate-200 flex items-center justify-center
            transition-all duration-200
            ${
              currentIndex === prescriptions.length - 1
                ? "opacity-30 cursor-not-allowed"
                : "hover:bg-[#13538a] hover:border-[#13538a] group"
            }
          `}
        >
          <ChevronRight
            className={`w-5 h-5 md:w-6 md:h-6 ${
              currentIndex === prescriptions.length - 1
                ? "text-slate-400"
                : "text-[#13538a] group-hover:text-white"
            }`}
          />
        </button>

        {/* Image Container */}
        <div 
          ref={containerRef}
          className="w-full h-full flex items-center justify-center p-3 md:p-8 overflow-hidden"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          style={{
            cursor: zoom > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default',
          }}
        >
          <div
            ref={imageRef}
            className="transition-transform duration-150 ease-out shadow-lg md:shadow-2xl rounded-md md:rounded-lg overflow-hidden bg-white select-none"
            style={{
              transform: `translate(${panPosition.x}px, ${panPosition.y}px) scale(${zoom}) rotate(${rotation}deg)`,
              maxWidth: "100%",
              maxHeight: "100%",
              transitionProperty: isDragging ? 'none' : 'transform',
            }}
          >
            <ImageWithFallback
              src={currentPrescription.url}
              alt={currentPrescription.name}
              className="w-auto h-auto max-w-full max-h-[calc(100vh-140px)] md:max-h-[calc(100vh-300px)] object-contain pointer-events-none"
            />
          </div>
        </div>

        {/* Counter and Pan Hint */}
        <div className="absolute bottom-2 md:bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 md:gap-2">
          {zoom > 1 && (
            <div className="bg-[#13538a]/90 backdrop-blur-sm px-2 md:px-3 py-1 md:py-1.5 rounded-full shadow-lg text-white text-[10px] md:text-xs animate-in fade-in duration-300">
              Drag to pan
            </div>
          )}
          <div className="bg-white/95 backdrop-blur-sm px-3 md:px-4 py-1.5 md:py-2 rounded-full shadow-lg border border-slate-200">
            <p className="text-xs md:text-sm text-slate-700">
              <span className="text-[#13538a]">{currentIndex + 1}</span>
              <span className="text-slate-400 mx-0.5 md:mx-1">/</span>
              <span className="text-slate-600">{prescriptions.length}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
