"use client"

import { useMemo, useRef, useState } from "react"
import * as XLSX from "xlsx"
import { UploadCloud, FileSpreadsheet, AlertCircle, CheckCircle2 } from "lucide-react"

import { ProtectedRoute } from "@/components/auth/ProtectedRoute"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Separator } from "@/components/ui/separator"

const ACCEPTED_MIME_TYPES = [
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-excel",
    "text/csv",
]

const MAX_PREVIEW_ROWS = 10

interface PreviewData {
    headers: string[]
    rows: (string | number | null | undefined)[][]
}

export default function CounselorBulkUploadPage() {
    const fileInputRef = useRef<HTMLInputElement | null>(null)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [previewData, setPreviewData] = useState<PreviewData | null>(null)
    const [error, setError] = useState<string>("")
    const [isParsing, setIsParsing] = useState(false)

    const helperText = useMemo(
        () => ["Upload .xlsx / .xls / .csv exported from Excel", "First row should contain column headers", "Preview limited to first 10 rows"],
        []
    )

    const handleFileSelection = () => {
        fileInputRef.current?.click()
    }

    const parseExcelFile = async (file: File) => {
        setIsParsing(true)
        setError("")
        try {
            const buffer = await file.arrayBuffer()
            const workbook = XLSX.read(buffer, { type: "array" })
            const firstSheetName = workbook.SheetNames[0]
            const worksheet = workbook.Sheets[firstSheetName]
            const sheetData = XLSX.utils.sheet_to_json<(string | number | null)[]>(worksheet, {
                header: 1,
                blankrows: false,
            })

            if (!sheetData.length) {
                throw new Error("Sheet is empty. Please provide at least one row.")
            }

            const [headerRow, ...rows] = sheetData
            const headers = headerRow.map((cell) => (cell === null || cell === undefined ? "" : String(cell)))
            const limitedRows = rows.slice(0, MAX_PREVIEW_ROWS)

            setPreviewData({
                headers,
                rows: limitedRows,
            })
        } catch (parseError) {
            console.error("[Counsellor Bulk Upload] Failed to parse file", parseError)
            setPreviewData(null)
            setError(
                parseError instanceof Error
                    ? parseError.message
                    : "Unable to read spreadsheet. Please check the file and try again."
            )
        } finally {
            setIsParsing(false)
        }
    }

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (!file) return

        if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
            setSelectedFile(null)
            setPreviewData(null)
            setError("Unsupported file type. Please upload an Excel or CSV file.")
            return
        }

        setSelectedFile(file)
        await parseExcelFile(file)
    }

    const clearSelection = () => {
        setSelectedFile(null)
        setPreviewData(null)
        setError("")
        if (fileInputRef.current) {
            fileInputRef.current.value = ""
        }
    }

    return (
        <ProtectedRoute requiredPermission={["patients:list", "patients_view"]}>
            <div className="space-y-6 pb-24">
                <div className="space-y-1">
                    <p className="text-xs uppercase tracking-[0.25em] text-primary/70">Counsellor Workspace</p>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">Bulk Patient Upload</h1>
                    <p className="text-sm text-muted-foreground">
                        Upload Excel rosters, validate them client-side, and push clean data to the workflow.
                    </p>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    <Card className="bg-primary text-primary-foreground shadow-lg">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Step 1</CardTitle>
                            <UploadCloud className="h-4 w-4 opacity-80" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">Pick Excel</div>
                            <p className="text-xs text-primary-foreground/80">Accepts .xlsx, .xls and .csv exports</p>
                        </CardContent>
                    </Card>
                    <Card className="shadow-md">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Step 2</CardTitle>
                            <FileSpreadsheet className="h-4 w-4 text-primary" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">Preview Data</div>
                            <p className="text-xs text-muted-foreground">Review first few rows before submitting</p>
                        </CardContent>
                    </Card>
                    <Card className="shadow-md">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Step 3</CardTitle>
                            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">Submit Batch</div>
                            <p className="text-xs text-muted-foreground">Send validated data to backend (coming soon)</p>
                        </CardContent>
                    </Card>
                </div>

                <Card className="shadow-sm border-dashed border-primary/30">
                    <CardContent className="flex flex-col gap-4 py-6 text-center">
                        <input
                            type="file"
                            accept=".xlsx,.xls,.csv"
                            className="hidden"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                        />
                        <Button
                            size="lg"
                            variant="outline"
                            onClick={handleFileSelection}
                            className="mx-auto flex w-full max-w-sm items-center justify-center gap-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                            disabled={isParsing}
                        >
                            <UploadCloud className="h-5 w-5" />
                            {isParsing ? "Reading file..." : "Select Excel file"}
                        </Button>
                        {selectedFile && (
                            <div className="text-sm text-muted-foreground">
                                Selected: <span className="font-medium text-foreground">{selectedFile.name}</span>{" "}
                                <Badge variant="secondary" className="ml-2">
                                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                                </Badge>
                                <Button variant="link" size="sm" className="ml-2 px-0 text-destructive" onClick={clearSelection}>
                                    Clear
                                </Button>
                            </div>
                        )}

                        {error && (
                            <div className="flex items-center justify-center gap-2 text-sm text-destructive">
                                <AlertCircle className="h-4 w-4" />
                                {error}
                            </div>
                        )}

                        <Separator className="my-2" />

                        <div className="grid gap-2 text-left sm:grid-cols-3">
                            {helperText.map((tip) => (
                                <div key={tip} className="rounded-lg border border-muted bg-muted/40 p-3 text-xs text-muted-foreground">
                                    {tip}
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Card className="shadow-sm">
                    <CardHeader>
                        <div className="flex items-center justify-between gap-2">
                            <div>
                                <CardTitle className="text-lg font-semibold">Preview</CardTitle>
                                <p className="text-xs text-muted-foreground">Only showing the first {MAX_PREVIEW_ROWS} rows.</p>
                            </div>
                            <Button variant="secondary" size="sm" disabled={!previewData || !selectedFile}>
                                Submit batch (soon)
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {!previewData ? (
                            <div className="rounded-xl border border-dashed border-muted p-8 text-center text-sm text-muted-foreground">
                                Upload an Excel sheet to see the structured preview here.
                            </div>
                        ) : (
                            <div className="max-h-[480px] overflow-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            {previewData.headers.map((header, index) => (
                                                <TableHead key={`${header}-${index}`} className="whitespace-nowrap bg-muted">
                                                    {header || `Column ${index + 1}`}
                                                </TableHead>
                                            ))}
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {previewData.rows.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={previewData.headers.length} className="text-center text-sm text-muted-foreground">
                                                    Sheet is empty after the header row.
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            previewData.rows.map((row, rowIndex) => (
                                                <TableRow key={`row-${rowIndex}`}>
                                                    {previewData.headers.map((_, columnIndex) => (
                                                        <TableCell key={`cell-${rowIndex}-${columnIndex}`} className="text-xs">
                                                            {row[columnIndex] !== undefined && row[columnIndex] !== null
                                                                ? String(row[columnIndex])
                                                                : <span className="text-muted-foreground/70">—</span>}
                                                        </TableCell>
                                                    ))}
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </ProtectedRoute>
    )
}
