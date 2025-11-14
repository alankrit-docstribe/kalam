'use client'

import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Upload, Crown, Award, Medal } from "lucide-react";

interface UploadersTableProps {
  uploaders: Array<{
    name: string;
    phone: string;
    uploads: number;
  }>;
}

export function UploadersTable({ uploaders }: UploadersTableProps) {
  const sortedUploaders = [...uploaders].sort((a, b) => b.uploads - a.uploads);
  const totalUploads = uploaders.reduce((sum, uploader) => sum + uploader.uploads, 0);

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0:
        return <Crown className="h-4 w-4 text-yellow-500" />;
      case 1:
        return <Award className="h-4 w-4 text-slate-400" />;
      case 2:
        return <Medal className="h-4 w-4 text-amber-600" />;
      default:
        return null;
    }
  };

  const getPercentage = (uploads: number) => {
    return Math.round((uploads / totalUploads) * 100);
  };

  return (
    <Card className="p-5">
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-1">
          <Upload className="h-5 w-5 text-blue-600" />
          <h2 className="text-xl text-slate-900">Top Uploaders</h2>
        </div>
        <p className="text-slate-600 text-sm">Performance by team members</p>
      </div>

      <div className="rounded-lg border border-slate-200">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50">
              <TableHead className="w-12">Rank</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="text-right">Uploads</TableHead>
              <TableHead className="text-right">Share</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedUploaders.map((uploader, index) => (
              <TableRow key={index} className="hover:bg-slate-50">
                <TableCell className="py-2.5">
                  <div className="flex items-center justify-center">
                    {getRankIcon(index) || (
                      <span className="text-sm text-slate-500">#{index + 1}</span>
                    )}
                  </div>
                </TableCell>
                <TableCell className="py-2.5">
                  <div>
                    <p className="text-slate-900">{uploader.name}</p>
                    <p className="text-xs text-slate-500">{uploader.phone}</p>
                  </div>
                </TableCell>
                <TableCell className="text-right py-2.5">
                  <Badge 
                    variant="secondary" 
                    className={
                      index === 0 
                        ? "bg-blue-100 text-blue-700" 
                        : "bg-slate-100 text-slate-700"
                    }
                  >
                    {uploader.uploads}
                  </Badge>
                </TableCell>
                <TableCell className="text-right py-2.5">
                  <div className="flex items-center justify-end gap-2">
                    <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                        style={{ width: `${getPercentage(uploader.uploads)}%` }}
                      />
                    </div>
                    <span className="text-sm text-slate-600 w-10">
                      {getPercentage(uploader.uploads)}%
                    </span>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="mt-3 p-2.5 bg-blue-50 rounded-lg">
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-600">Total Uploads</span>
          <span className="text-lg text-slate-900">{totalUploads}</span>
        </div>
      </div>
    </Card>
  );
}