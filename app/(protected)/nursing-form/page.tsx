"use client"

import { useEffect, useState } from "react"
import { Controller, useForm, type DefaultValues } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { addDays, format } from "date-fns"
import { CalendarIcon, ClipboardList, UserRound, Plus, Sparkles } from "lucide-react"

import { ProtectedRoute } from "@/components/auth/ProtectedRoute"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

const doctorDirectory = [
    {
        id: "a12c49e8-4c9b-4ce6-9fd2-1d6d9009a001",
        name: "Dr. Aditi Menon",
        specialty: "Obstetrician & Gynecologist",
    },
    {
        id: "c91b0d60-8a49-4a33-8540-b2fef5cc8722",
        name: "Dr. Bhavesh Kulkarni",
        specialty: "Maternal-Fetal Medicine",
    },
    {
        id: "f1bb8349-e3cf-44cf-8c3c-0009f51e20fb",
        name: "Dr. Sneha Rao",
        specialty: "Obstetric Physician",
    },
    {
        id: "92e2b4ea-65bd-4a41-9524-54d7d1ce7fce",
        name: "Dr. Vinita Arora",
        specialty: "High-Risk Pregnancy",
    },
]

const nursingVisitSchema = z.object({
    visit_date: z.date({ required_error: "Visit date is required" }),
    uhid: z.string().min(1, "UHID is required"),
    patient_name: z.string().min(1, "Patient name is required"),
    guardian_name: z.string().min(1, "Guardian name is required"),
    age: z.preprocess(
        (val) => {
            if (typeof val === "string") {
                return val.trim() === "" ? undefined : Number(val)
            }
            return val
        },
        z
            .number({ required_error: "Age is required" })
            .int()
            .min(10, "Age must be at least 10")
            .max(120, "Age must be realistic")
    ),
    address: z.string().min(1, "Address is required"),
    phone_number: z
        .string()
        .regex(/^\d{7,15}$/, "Phone number should be digits only (7-15 characters)"),
    occupation: z.string().optional().nullable(),
    lmp: z.date().optional().nullable(),
    edd: z.date().optional().nullable(),
    doctor_id: z.string().uuid("Doctor selection is required"),
})

type NursingVisitFormValues = z.infer<typeof nursingVisitSchema>

interface NursingVisitRecord extends NursingVisitFormValues {
    anc_number: number
    created_at: string
    updated_at: string
}

const initialFormValues: DefaultValues<NursingVisitFormValues> = {
    visit_date: new Date(),
    uhid: "",
    patient_name: "",
    guardian_name: "",
    age: undefined,
    address: "",
    phone_number: "",
    occupation: "",
    lmp: undefined,
    edd: undefined,
    doctor_id: "",
}

export default function NursingFormPage() {
    const [records, setRecords] = useState<NursingVisitRecord[]>([])
    const [nextAncNumber, setNextAncNumber] = useState(100001)
    const [isFormOpen, setIsFormOpen] = useState(false)
    const [doctors, setDoctors] = useState(doctorDirectory)
    const [isAddingDoctor, setIsAddingDoctor] = useState(false)
    const [newDoctorName, setNewDoctorName] = useState("")
    const [newDoctorSpecialty, setNewDoctorSpecialty] = useState("")

    const form = useForm<NursingVisitFormValues>({
        resolver: zodResolver(nursingVisitSchema),
        defaultValues: initialFormValues,
    })

    const lmpDate = form.watch("lmp")
    useEffect(() => {
        if (lmpDate) {
            const projectedEdd = addDays(lmpDate, 280)
            form.setValue("edd", projectedEdd, { shouldValidate: true })
        } else {
            form.setValue("edd", undefined, { shouldValidate: true })
        }
    }, [form, lmpDate])

    useEffect(() => {
        const currentDoctor = form.getValues("doctor_id")
        if (!currentDoctor && doctors.length > 0) {
            form.setValue("doctor_id", doctors[0].id)
        }
    }, [doctors, form])

    const onSubmit = (values: NursingVisitFormValues) => {
        const timestamp = new Date().toISOString()
        const entry: NursingVisitRecord = {
            ...values,
            anc_number: nextAncNumber,
            created_at: timestamp,
            updated_at: timestamp,
        }

        setRecords((prev) => [entry, ...prev])
        setNextAncNumber((prev) => prev + 1)
        form.reset({
            ...initialFormValues,
            visit_date: new Date(),
        })
        setIsFormOpen(false)
    }

    const fieldError = (field: keyof NursingVisitFormValues) => form.formState.errors[field]?.message

    const handleAddDoctor = () => {
        const trimmedName = newDoctorName.trim()
        const trimmedSpecialty = newDoctorSpecialty.trim()
        if (!trimmedName) {
            return
        }

        const newDoctor = {
            id: (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : `doc-${Date.now()}`,
            name: trimmedName,
            specialty: trimmedSpecialty || "General",
        }

        setDoctors((prev) => [...prev, newDoctor])
        setNewDoctorName("")
        setNewDoctorSpecialty("")
        setIsAddingDoctor(false)
        form.setValue("doctor_id", newDoctor.id, { shouldValidate: true })
    }

    const handleDigitsOnly = (value: string) => value.replace(/\D/g, "")

    const latestRecord = records[0]
    const lastVisitDisplay = latestRecord ? format(latestRecord.visit_date, "dd MMM yyyy") : "—"

    const quickStats = [
        { label: "Next ANC", value: `#${nextAncNumber}` },
        { label: "Visits Logged", value: records.length.toString() },
        { label: "Last Visit", value: lastVisitDisplay },
    ]

    return (
        <ProtectedRoute requiredPermission="nursing_form:view">
            <div className="space-y-5 pb-28">
                <section className="rounded-3xl bg-gradient-to-br from-[#0f172a] via-[#0e2242] to-[#123f74] p-5 text-white shadow-lg">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div className="space-y-3">
                            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.25em] text-white/70">
                                <Sparkles className="h-4 w-4 text-amber-300" />
                                Nursing Workspace
                            </div>
                            <h1 className="text-2xl font-semibold md:text-3xl">Maternal Nursing Intake</h1>
                            <p className="text-sm text-white/80">
                                Tap once to open the intake form. Every saved ANC visit flows into the list below for bedside recall.
                            </p>
                        </div>
                        <Button
                            size="lg"
                            className="w-full bg-white text-primary hover:bg-white/90 md:w-auto"
                            onClick={() => setIsFormOpen(true)}
                        >
                            <Plus className="mr-2 h-5 w-5" />
                            Capture New ANC Visit
                        </Button>
                    </div>
                    <div className="mt-5 grid grid-cols-3 gap-2 text-center sm:gap-3">
                        {quickStats.map((stat) => (
                            <div
                                key={stat.label}
                                className="rounded-2xl border border-white/20 bg-white/10 px-2 py-3 text-white backdrop-blur"
                            >
                                <p className="text-[11px] uppercase tracking-wide text-white/70">{stat.label}</p>
                                <p className="text-lg font-semibold">{stat.value}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <Card className="border-primary/10 shadow-sm">
                    <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="rounded-full bg-primary/10 p-2">
                                <UserRound className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <CardTitle className="text-lg font-semibold">Recent Nursing Entries</CardTitle>
                                <p className="text-xs text-muted-foreground">Tap the button above to add a fresh visit.</p>
                            </div>
                        </div>
                        <span className="text-xs text-muted-foreground">
                            {records.length} {records.length === 1 ? "record" : "records"}
                        </span>
                    </CardHeader>
                    <CardContent>
                        {records.length === 0 ? (
                            <div className="space-y-4 py-12 text-center text-sm text-muted-foreground">
                                <p>No entries yet. Tap “Capture New ANC Visit” to log the first mother.</p>
                                <Button variant="outline" size="sm" onClick={() => setIsFormOpen(true)}>
                                    <Plus className="mr-1.5 h-4 w-4" />
                                    Capture Now
                                </Button>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {records.map((record) => {
                                    const doctor = doctors.find((doc) => doc.id === record.doctor_id)
                                    const createdAt = format(new Date(record.created_at), "dd MMM yyyy, hh:mm a")
                                    const lmpLabel = record.lmp ? format(record.lmp, "dd MMM yyyy") : "Not captured"
                                    const eddLabel = record.edd ? format(record.edd, "dd MMM yyyy") : "Pending"
                                    return (
                                        <div
                                            key={record.anc_number}
                                            className="rounded-2xl border border-border/60 p-4 shadow-xs transition hover:border-primary/40 hover:bg-primary/5"
                                        >
                                            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                                                <div>
                                                    <p className="text-[11px] uppercase tracking-wide text-muted-foreground/80">
                                                        ANC #{record.anc_number}
                                                    </p>
                                                    <p className="text-base font-semibold text-foreground">
                                                        {record.patient_name}{" "}
                                                        <span className="text-muted-foreground">({record.uhid})</span>
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        Visit on {format(record.visit_date, "dd MMM yyyy")} ·{" "}
                                                        {doctor ? `Dr. ${doctor.name}` : "Doctor pending"}
                                                    </p>
                                                </div>
                                                <div className="text-sm text-muted-foreground md:text-right">
                                                    <p className="font-medium text-foreground">{record.phone_number}</p>
                                                    <p className="truncate">{record.address}</p>
                                                </div>
                                            </div>

                                            <div className="mt-4 grid gap-3 text-sm text-muted-foreground md:grid-cols-4">
                                                <div>
                                                    <p className="text-[11px] font-semibold uppercase text-muted-foreground/70">Guardian</p>
                                                    <p className="text-foreground">{record.guardian_name}</p>
                                                </div>
                                                <div>
                                                    <p className="text-[11px] font-semibold uppercase text-muted-foreground/70">Age</p>
                                                    <p className="text-foreground">{record.age} yrs</p>
                                                </div>
                                                <div>
                                                    <p className="text-[11px] font-semibold uppercase text-muted-foreground/70">LMP / EDD</p>
                                                    <p className="text-foreground">{lmpLabel} • {eddLabel}</p>
                                                </div>
                                                <div>
                                                    <p className="text-[11px] font-semibold uppercase text-muted-foreground/70">Logged</p>
                                                    <p className="text-foreground">{createdAt}</p>
                                                </div>
                                            </div>

                                            {record.occupation && (
                                                <p className="mt-2 text-xs text-muted-foreground">
                                                    Occupation: <span className="text-foreground">{record.occupation}</span>
                                                </p>
                                            )}
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <Sheet open={isFormOpen} onOpenChange={setIsFormOpen}>
                <SheetContent
                    side="bottom"
                    className="max-h-[92vh] overflow-y-auto rounded-t-3xl border-t border-border/60 px-0 pb-8 md:rounded-none"
                >
                    <SheetHeader className="space-y-1 px-4 pt-4">
                        <div className="flex items-center gap-2">
                            <ClipboardList className="h-5 w-5 text-primary" />
                            <SheetTitle>New ANC Visit</SheetTitle>
                        </div>
                        <SheetDescription>
                            ANC numbers auto-generate and entries stay on this device until backend syncing is enabled.
                        </SheetDescription>
                    </SheetHeader>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 px-4 py-6 pb-10">
                        <div className="grid gap-4 md:grid-cols-3">
                            <div>
                                <Label htmlFor="anc-number">ANC Number</Label>
                                <Input
                                    id="anc-number"
                                    readOnly
                                    value={nextAncNumber}
                                    className="bg-muted/40 font-semibold text-base"
                                />
                                <p className="mt-1 text-[11px] text-muted-foreground">Auto-generated (nurses never type this)</p>
                            </div>

                            <div>
                                <Label>Visit Date</Label>
                                <Controller
                                    control={form.control}
                                    name="visit_date"
                                    render={({ field }) => (
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <Button
                                                    variant="outline"
                                                    className={cn(
                                                        "w-full justify-between text-left font-normal",
                                                        !field.value && "text-muted-foreground"
                                                    )}
                                                >
                                                    {field.value ? format(field.value, "dd MMM yyyy") : "Pick a date"}
                                                    <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className="p-0" align="start">
                                                <Calendar
                                                    mode="single"
                                                    selected={field.value}
                                                    onSelect={(date) => field.onChange(date ?? field.value)}
                                                    initialFocus
                                                />
                                            </PopoverContent>
                                        </Popover>
                                    )}
                                />
                                {fieldError("visit_date") && (
                                    <p className="mt-1 text-xs text-red-500">{fieldError("visit_date")}</p>
                                )}
                            </div>

                            <div>
                                <Label htmlFor="doctor">Doctor</Label>
                                <Controller
                                    control={form.control}
                                    name="doctor_id"
                                    render={({ field }) => (
                                        <Select value={field.value} onValueChange={field.onChange}>
                                            <SelectTrigger id="doctor">
                                                <SelectValue placeholder="Select doctor" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {doctors.map((doctor) => (
                                                    <SelectItem key={doctor.id} value={doctor.id}>
                                                        <div>
                                                            <p className="text-sm font-medium">{doctor.name}</p>
                                                            <p className="text-[11px] text-muted-foreground">{doctor.specialty}</p>
                                                        </div>
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                                {fieldError("doctor_id") && (
                                    <p className="mt-1 text-xs text-red-500">{fieldError("doctor_id")}</p>
                                )}
                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="px-2 text-xs"
                                        onClick={() => setIsAddingDoctor((prev) => !prev)}
                                    >
                                        <Plus className="mr-1 h-3.5 w-3.5" />
                                        {isAddingDoctor ? "Close doctor form" : "Add new doctor"}
                                    </Button>
                                </div>
                                {isAddingDoctor && (
                                    <div className="mt-3 space-y-3 rounded-lg border border-dashed border-primary/30 bg-muted/40 p-3">
                                        <div className="grid gap-2">
                                            <Label htmlFor="newDoctorName" className="text-xs text-muted-foreground">
                                                Doctor Name
                                            </Label>
                                            <Input
                                                id="newDoctorName"
                                                placeholder="Dr. Full Name"
                                                value={newDoctorName}
                                                onChange={(event) => setNewDoctorName(event.target.value)}
                                            />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="newDoctorSpecialty" className="text-xs text-muted-foreground">
                                                Specialty
                                            </Label>
                                            <Input
                                                id="newDoctorSpecialty"
                                                placeholder="e.g. Maternal-Fetal Medicine"
                                                value={newDoctorSpecialty}
                                                onChange={(event) => setNewDoctorSpecialty(event.target.value)}
                                            />
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Button type="button" size="sm" onClick={handleAddDoctor} disabled={!newDoctorName.trim()}>
                                                Save doctor
                                            </Button>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => {
                                                    setIsAddingDoctor(false)
                                                    setNewDoctorName("")
                                                    setNewDoctorSpecialty("")
                                                }}
                                            >
                                                Cancel
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div>
                                <Label htmlFor="uhid">UHID</Label>
                                <Input id="uhid" placeholder="Hospital UHID" {...form.register("uhid")} />
                                {fieldError("uhid") && <p className="mt-1 text-xs text-red-500">{fieldError("uhid")}</p>}
                            </div>
                            <div>
                                <Label htmlFor="patient_name">Patient Name</Label>
                                <Input id="patient_name" placeholder="Full name" {...form.register("patient_name")} />
                                {fieldError("patient_name") && (
                                    <p className="mt-1 text-xs text-red-500">{fieldError("patient_name")}</p>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div>
                                <Label htmlFor="guardian_name">Guardian / Spouse</Label>
                                <Input id="guardian_name" placeholder="Guardian" {...form.register("guardian_name")} />
                                {fieldError("guardian_name") && (
                                    <p className="mt-1 text-xs text-red-500">{fieldError("guardian_name")}</p>
                                )}
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <Label htmlFor="age">Age</Label>
                                    <Input
                                        id="age"
                                        inputMode="numeric"
                                        {...form.register("age", {
                                            onChange: (event) => {
                                                const digits = handleDigitsOnly(event.target.value)
                                                event.target.value = digits
                                            },
                                        })}
                                    />
                                    {fieldError("age") && <p className="mt-1 text-xs text-red-500">{fieldError("age")}</p>}
                                </div>
                                <div>
                                    <Label htmlFor="phone_number">Phone</Label>
                                    <Input
                                        id="phone_number"
                                        inputMode="numeric"
                                        maxLength={15}
                                        placeholder="Digits only"
                                        {...form.register("phone_number", {
                                            onChange: (event) => {
                                                const digits = handleDigitsOnly(event.target.value)
                                                event.target.value = digits
                                            },
                                        })}
                                    />
                                    {fieldError("phone_number") && (
                                        <p className="mt-1 text-xs text-red-500">{fieldError("phone_number")}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div>
                                <Label htmlFor="address">Address</Label>
                                <Textarea
                                    id="address"
                                    rows={3}
                                    placeholder="House, street, town"
                                    {...form.register("address")}
                                />
                                {fieldError("address") && (
                                    <p className="mt-1 text-xs text-red-500">{fieldError("address")}</p>
                                )}
                            </div>
                            <div>
                                <Label htmlFor="occupation">Occupation (optional)</Label>
                                <Input id="occupation" placeholder="Profession" {...form.register("occupation")} />
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div>
                                <Label>LMP (Last Menstrual Period)</Label>
                                <Controller
                                    control={form.control}
                                    name="lmp"
                                    render={({ field }) => (
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <Button
                                                    variant="outline"
                                                    className={cn(
                                                        "w-full justify-between text-left font-normal",
                                                        !field.value && "text-muted-foreground"
                                                    )}
                                                >
                                                    {field.value ? format(field.value, "dd MMM yyyy") : "Pick a date"}
                                                    <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className="p-0" align="start">
                                                <Calendar
                                                    mode="single"
                                                    selected={field.value ?? undefined}
                                                    onSelect={(date) => field.onChange(date ?? undefined)}
                                                    initialFocus
                                                />
                                            </PopoverContent>
                                        </Popover>
                                    )}
                                />
                            </div>

                            <div>
                                <Label>EDD (auto from LMP)</Label>
                                <Controller
                                    control={form.control}
                                    name="edd"
                                    render={({ field }) => (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="w-full justify-between text-left font-normal"
                                            disabled
                                        >
                                            {field.value ? format(field.value, "dd MMM yyyy") : "Select LMP to calculate"}
                                            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                                        </Button>
                                    )}
                                />
                            </div>
                        </div>

                        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                            <p className="text-xs text-muted-foreground">
                                Entries are stored locally for now. Backend wiring can be added later.
                            </p>
                            <Button type="submit" className="w-full md:w-auto">
                                Save Visit
                            </Button>
                        </div>
                    </form>
                </SheetContent>
            </Sheet>

            <button
                onClick={() => setIsFormOpen(true)}
                className="md:hidden fixed bottom-24 right-4 z-[70] flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lg"
                aria-label="Capture ANC visit"
            >
                <Plus className="h-4 w-4" />
                Capture Visit
            </button>
        </ProtectedRoute>
    )
}
