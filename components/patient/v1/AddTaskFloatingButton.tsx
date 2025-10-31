import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useState } from "react";

interface AddTaskFloatingButtonProps {
  onAddTask?: () => void;
}

export function AddTaskFloatingButton({ onAddTask }: AddTaskFloatingButtonProps) {
  const [isPressed, setIsPressed] = useState(false);

  const handleAddTask = () => {
    setIsPressed(true);
    onAddTask?.();
    // Reset pressed state after animation
    setTimeout(() => setIsPressed(false), 200);
  };

  return (
    <div className="fixed bottom-20 right-4 z-40 md:hidden">
      <Button
        size="lg"
        onClick={handleAddTask}
        className={`h-14 w-14 rounded-full shadow-lg transition-all duration-200 ${
          isPressed ? 'scale-95' : 'hover:scale-105'
        } hover:shadow-xl`}
        style={{
          backgroundColor: isPressed ? "#2f4482" : "#3f51b5",
          color: "white"
        }}
        title="Add new task"
      >
        <Plus className="w-6 h-6" />
      </Button>

      {/* Tooltip on press */}
      {isPressed && (
        <div className="absolute bottom-16 right-0 transition-all duration-200">
          <div className="bg-gray-900 text-white text-xs px-2 py-1 rounded shadow-lg whitespace-nowrap">
            Add Task
            <div className="absolute top-full right-4 w-0 h-0 border-l-2 border-r-2 border-t-4 border-transparent border-t-gray-900"></div>
          </div>
        </div>
      )}
    </div>
  );
}