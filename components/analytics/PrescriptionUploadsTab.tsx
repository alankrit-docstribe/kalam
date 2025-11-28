"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LabelList,
} from "recharts";
import { AnalyticsService } from "@/lib/services/analytics.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PrescriptionUploadsTabProps {
  startDate: string;
  endDate: string;
}

type TaskTypeFilter = "all" | "obs" | "peds" | "total";

export function PrescriptionUploadsTab({ startDate, endDate }: PrescriptionUploadsTabProps) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [localStartDate, setLocalStartDate] = useState(startDate);
  const [localEndDate, setLocalEndDate] = useState(endDate);
  const [taskTypeFilter, setTaskTypeFilter] = useState<TaskTypeFilter>("all");
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 640);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Update local dates when parent dates change
  useEffect(() => {
    setLocalStartDate(startDate);
    setLocalEndDate(endDate);
  }, [startDate, endDate]);

  useEffect(() => {
    const fetchData = async () => {
      if (!localStartDate || !localEndDate) return;

      setLoading(true);
      try {
        const result = await AnalyticsService.getPrescriptionUploads(localStartDate, localEndDate);
        
        // Transform data
        const transformedData = result
          .map((item: any) => {
            const dateKey = Object.keys(item)[0];
            if (dateKey === "Grand Total") return null;

            // Format date as "25 Nov"
            const dateObj = new Date(dateKey);
            const formattedDate = dateObj.toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short'
            });

            return {
              date: formattedDate,
              "Obstetrics & Gynaecology": item[dateKey]["Obstetrics & Gynaecology"],
              "Pediatrics": item[dateKey]["Pediatrics"],
              "Grand Total": item[dateKey]["Grand Total"],
            };
          })
          .filter(Boolean);

        setData(transformedData);
      } catch (error) {
        console.error("Failed to fetch prescription uploads", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [localStartDate, localEndDate]);

  if (loading && data.length === 0) {
    return <div className="flex justify-center p-8">Loading...</div>;
  }

  const barSize = isMobile ? 20 : 34;

  const getVisibleBars = () => {
    switch (taskTypeFilter) {
      case "obs":
        return (
          <Bar dataKey="Obstetrics & Gynaecology" fill="#6d28d9" name="Obs & Gynae" barSize={barSize}>
            <LabelList dataKey="Obstetrics & Gynaecology" position="top" />
          </Bar>
        );
      case "peds":
        return (
          <Bar dataKey="Pediatrics" fill="#059669" name="Pediatrics" barSize={barSize}>
            <LabelList dataKey="Pediatrics" position="top" />
          </Bar>
        );
      case "total":
        return (
          <Bar dataKey="Grand Total" fill="#d97706" name="Total" barSize={barSize}>
            <LabelList dataKey="Grand Total" position="top" />
          </Bar>
        );
      default:
        return (
          <>
            <Bar dataKey="Obstetrics & Gynaecology" fill="#6d28d9" name="Obs & Gynae" barSize={barSize}>
              <LabelList dataKey="Obstetrics & Gynaecology" position="top" />
            </Bar>
            <Bar dataKey="Pediatrics" fill="#059669" name="Pediatrics" barSize={barSize}>
              <LabelList dataKey="Pediatrics" position="top" />
            </Bar>
            <Bar dataKey="Grand Total" fill="#d97706" name="Total" barSize={barSize}>
              <LabelList dataKey="Grand Total" position="top" />
            </Bar>
          </>
        );
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="p-3 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
            <CardTitle className="text-base sm:text-xl">Prescription Upload Trends</CardTitle>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              {/* Date Filter */}
              <div className="flex gap-2 items-center justify-between sm:justify-start">
                <input
                  type="date"
                  value={localStartDate}
                  onChange={(e) => setLocalStartDate(e.target.value)}
                  className="px-2 py-1 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-auto"
                />
                <span className="text-sm text-slate-500">to</span>
                <input
                  type="date"
                  value={localEndDate}
                  onChange={(e) => setLocalEndDate(e.target.value)}
                  className="px-2 py-1 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-auto"
                />
              </div>

              {/* Task Type Filter */}
              <select
                value={taskTypeFilter}
                onChange={(e) => setTaskTypeFilter(e.target.value as TaskTypeFilter)}
                className="px-3 py-1 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white w-full sm:w-auto"
              >
                <option value="all">All Departments</option>
                <option value="obs">Obs & Gynae Only</option>
                <option value="peds">Pediatrics Only</option>
                <option value="total">Total Only</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0 pb-2">  
          <div className="h-[300px] sm:h-[520px] w-full overflow-x-auto">
            <div className="h-full min-w-[600px] sm:min-w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                data={data}
                barGap={0}
                margin={{
                  top: 10,
                  right: isMobile ? 10 : 20,
                  left: isMobile ? 0 : 50,
                  bottom: 5,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  interval={isMobile ? "preserveStartEnd" : 0}
                  height={30}
                  tick={{ fontSize: isMobile ? 10 : 12 }}
                />
                <YAxis
                  label={isMobile ? undefined : {
                    value: 'Upload Count',
                    angle: -90,
                    position: 'center',
                    dx: -30,
                    style: { fontWeight: 'bold', textAnchor: 'middle' }
                  }}
                  width={isMobile ? 30 : 60}
                  tick={{ fontSize: isMobile ? 10 : 12 }}
                  domain={[0, 'dataMax + 10']}
                />
                <Tooltip />
                <Legend verticalAlign="top" wrapperStyle={{ paddingBottom: '10px' }} />
                {getVisibleBars()}
              </BarChart>
            </ResponsiveContainer>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
