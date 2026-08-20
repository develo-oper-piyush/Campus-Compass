"use client";

import { useState, useTransition } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, CheckCircle2, ArrowRight, ArrowLeft, Building2 } from "lucide-react";
import { registerCollege } from "@/lib/actions/registration";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface CourseRow {
  name: string;
  degreeLevel: "undergraduate" | "postgraduate" | "diploma" | "phd";
  durationYears: number;
  feesTotal: number;
  seats: number;
  eligibility: string;
}

export default function RegisterCollegePage() {
  const [step, setStep] = useState(1);
  const [isPending, startTransition] = useTransition();
  const [submitted, setSubmitted] = useState(false);

  // Step 1: Basic Info
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [type, setType] = useState<"government" | "private" | "deemed">("private");
  const [establishedYear, setEstablishedYear] = useState<number>(2000);
  const [affiliation, setAffiliation] = useState("");
  const [website, setWebsite] = useState("");

  // Step 2: Media & Description
  const [logoUrl, setLogoUrl] = useState("");
  const [bannerUrl, setBannerUrl] = useState("");
  const [description, setDescription] = useState("");

  // Step 3: Fees & Courses
  const [feesMin, setFeesMin] = useState<number>(50000);
  const [feesMax, setFeesMax] = useState<number>(200000);
  const [courses, setCourses] = useState<CourseRow[]>([
    {
      name: "B.Tech Computer Science",
      degreeLevel: "undergraduate",
      durationYears: 4,
      feesTotal: 200000,
      seats: 60,
      eligibility: "10+2 with PCM",
    },
  ]);

  // Account creation fields (if not logged in)
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const addCourseRow = () => {
    setCourses([
      ...courses,
      {
        name: "",
        degreeLevel: "undergraduate",
        durationYears: 4,
        feesTotal: 100000,
        seats: 60,
        eligibility: "",
      },
    ]);
  };

  const removeCourseRow = (index: number) => {
    if (courses.length === 1) return;
    setCourses(courses.filter((_, i) => i !== index));
  };

  const updateCourseRow = (index: number, field: keyof CourseRow, value: any) => {
    const next = [...courses];
    next[index] = { ...next[index], [field]: value };
    setCourses(next);
  };

  const handleSubmit = () => {
    if (!name || !city || !state || !description) {
      toast.error("Please fill in all required fields");
      return;
    }

    startTransition(async () => {
      const res = await registerCollege({
        name,
        city,
        state,
        type,
        establishedYear,
        affiliation: affiliation || undefined,
        website: website || undefined,
        logoUrl: logoUrl || undefined,
        bannerUrl: bannerUrl || undefined,
        description,
        feesMin,
        feesMax,
        courses,
        email: email || undefined,
        password: password || undefined,
      });

      if (res.error) {
        toast.error(res.error);
      } else {
        setSubmitted(true);
      }
    });
  };

  if (submitted) {
    return (
      <>
        <Header />
        <main className="flex-1 flex items-center justify-center py-16 px-4 bg-muted/20">
          <div className="max-w-md w-full rounded-2xl border border-border/60 bg-card p-8 text-center space-y-4 shadow-sm">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400 mx-auto">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="font-heading text-2xl font-bold">Submission Received!</h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Your college <span className="font-semibold text-foreground">{name}</span> has been submitted for review. An administrator will verify the details before publishing it on the platform.
            </p>
            <Button onClick={() => (window.location.href = "/colleges")} className="w-full">
              Explore Colleges
            </Button>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="flex-1 bg-muted/20 py-10">
        <div className="mx-auto max-w-3xl px-4">
          <div className="mb-8 text-center space-y-2">
            <h1 className="font-heading text-3xl font-bold tracking-tight">List Your Institution</h1>
            <p className="text-sm text-muted-foreground">
              Submit your college details to connect with thousands of prospective students across India.
            </p>
          </div>

          {/* Multi-step progress indicator */}
          <div className="mb-8 flex items-center justify-between relative">
            <div className="absolute left-0 right-0 top-1/2 -z-0 h-0.5 bg-border" />
            {[
              { num: 1, label: "Basic Info" },
              { num: 2, label: "Media & Details" },
              { num: 3, label: "Courses & Fees" },
              { num: 4, label: "Review & Submit" },
            ].map((s) => (
              <div key={s.num} className="relative z-10 flex flex-col items-center gap-1.5 bg-muted/20 px-2">
                <div
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition-all",
                    step === s.num
                      ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                      : step > s.num
                      ? "bg-emerald-600 text-white"
                      : "bg-card border border-border text-muted-foreground"
                  )}
                >
                  {step > s.num ? "✓" : s.num}
                </div>
                <span className="text-[10px] font-medium text-muted-foreground hidden sm:block">
                  {s.label}
                </span>
              </div>
            ))}
          </div>

          {/* Form Container */}
          <div className="rounded-2xl border border-border/60 bg-card p-6 sm:p-8 shadow-sm space-y-6">
            {/* Step 1: Basic Info */}
            {step === 1 && (
              <div className="space-y-4 animate-in fade-in duration-300">
                <h2 className="font-heading text-lg font-semibold flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-primary" /> Step 1: Basic Information
                </h2>

                <div>
                  <Label htmlFor="col-name">College Name *</Label>
                  <Input id="col-name" placeholder="e.g. National Institute of Technology" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="col-city">City *</Label>
                    <Input id="col-city" placeholder="e.g. Mumbai" value={city} onChange={(e) => setCity(e.target.value)} required />
                  </div>
                  <div>
                    <Label htmlFor="col-state">State *</Label>
                    <Input id="col-state" placeholder="e.g. Maharashtra" value={state} onChange={(e) => setState(e.target.value)} required />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label>College Type *</Label>
                    <Select value={type} onValueChange={(val: any) => setType(val)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="government">Government</SelectItem>
                        <SelectItem value="private">Private</SelectItem>
                        <SelectItem value="deemed">Deemed University</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="col-est">Established Year *</Label>
                    <Input id="col-est" type="number" value={establishedYear} onChange={(e) => setEstablishedYear(parseInt(e.target.value, 10))} />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="col-aff">Affiliation / Accreditation</Label>
                    <Input id="col-aff" placeholder="e.g. UGC, AICTE, NAAC A++" value={affiliation} onChange={(e) => setAffiliation(e.target.value)} />
                  </div>
                  <div>
                    <Label htmlFor="col-web">Official Website URL</Label>
                    <Input id="col-web" placeholder="https://..." value={website} onChange={(e) => setWebsite(e.target.value)} />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Media & Details */}
            {step === 2 && (
              <div className="space-y-4 animate-in fade-in duration-300">
                <h2 className="font-heading text-lg font-semibold">Step 2: Media & Description</h2>

                <div>
                  <Label htmlFor="col-logo">Logo Image URL</Label>
                  <Input id="col-logo" placeholder="https://..." value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} />
                </div>

                <div>
                  <Label htmlFor="col-banner">Banner Image URL</Label>
                  <Input id="col-banner" placeholder="https://..." value={bannerUrl} onChange={(e) => setBannerUrl(e.target.value)} />
                </div>

                <div>
                  <Label htmlFor="col-desc">College Overview & Description *</Label>
                  <Textarea id="col-desc" rows={6} placeholder="Describe the institution's history, infrastructure, faculty, research focus..." value={description} onChange={(e) => setDescription(e.target.value)} required />
                </div>
              </div>
            )}

            {/* Step 3: Courses & Fees */}
            {step === 3 && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <h2 className="font-heading text-lg font-semibold">Step 3: Fees & Courses Offered</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="col-feesmin">Min Annual Fee (₹) *</Label>
                    <Input id="col-feesmin" type="number" value={feesMin} onChange={(e) => setFeesMin(parseInt(e.target.value, 10))} />
                  </div>
                  <div>
                    <Label htmlFor="col-feesmax">Max Annual Fee (₹) *</Label>
                    <Input id="col-feesmax" type="number" value={feesMax} onChange={(e) => setFeesMax(parseInt(e.target.value, 10))} />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="font-heading font-semibold text-sm">Courses List</Label>
                    <Button type="button" variant="outline" size="sm" onClick={addCourseRow} className="gap-1">
                      <Plus className="h-3.5 w-3.5" /> Add Course
                    </Button>
                  </div>

                  {courses.map((crs, i) => (
                    <div key={i} className="rounded-xl border border-border/60 p-4 space-y-3 relative bg-muted/20">
                      {courses.length > 1 && (
                        <button type="button" onClick={() => removeCourseRow(i)} className="absolute top-3 right-3 text-muted-foreground hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs">Course Name</Label>
                          <Input value={crs.name} onChange={(e) => updateCourseRow(i, "name", e.target.value)} placeholder="e.g. B.Tech Computer Science" />
                        </div>
                        <div>
                          <Label className="text-xs">Degree Level</Label>
                          <Select value={crs.degreeLevel} onValueChange={(val: any) => updateCourseRow(i, "degreeLevel", val)}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="undergraduate">Undergraduate (UG)</SelectItem>
                              <SelectItem value="postgraduate">Postgraduate (PG)</SelectItem>
                              <SelectItem value="diploma">Diploma</SelectItem>
                              <SelectItem value="phd">Ph.D.</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <Label className="text-xs">Duration (Years)</Label>
                          <Input type="number" value={crs.durationYears} onChange={(e) => updateCourseRow(i, "durationYears", parseInt(e.target.value, 10))} />
                        </div>
                        <div>
                          <Label className="text-xs">Total Fees (₹)</Label>
                          <Input type="number" value={crs.feesTotal} onChange={(e) => updateCourseRow(i, "feesTotal", parseInt(e.target.value, 10))} />
                        </div>
                        <div>
                          <Label className="text-xs">Seats</Label>
                          <Input type="number" value={crs.seats} onChange={(e) => updateCourseRow(i, "seats", parseInt(e.target.value, 10))} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 4: Review & Account */}
            {step === 4 && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <h2 className="font-heading text-lg font-semibold">Step 4: Account & Submission</h2>

                <div className="rounded-xl bg-muted/40 p-4 space-y-2 text-sm">
                  <p><span className="font-medium text-muted-foreground">College:</span> {name}</p>
                  <p><span className="font-medium text-muted-foreground">Location:</span> {city}, {state}</p>
                  <p><span className="font-medium text-muted-foreground">Type:</span> <span className="capitalize">{type}</span></p>
                  <p><span className="font-medium text-muted-foreground">Courses:</span> {courses.length} courses added</p>
                </div>

                <div className="space-y-4 border-t border-border/40 pt-4">
                  <h3 className="font-heading font-semibold text-sm">College Admin Credentials (If not logged in)</h3>
                  <div>
                    <Label htmlFor="admin-email">Admin Email Address</Label>
                    <Input id="admin-email" type="email" placeholder="admin@college.edu" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                  <div>
                    <Label htmlFor="admin-pass">Account Password</Label>
                    <Input id="admin-pass" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
                  </div>
                </div>
              </div>
            )}

            {/* Navigation buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-border/40">
              {step > 1 ? (
                <Button type="button" variant="outline" onClick={() => setStep(step - 1)} className="gap-1">
                  <ArrowLeft className="h-4 w-4" /> Back
                </Button>
              ) : <div />}

              {step < 4 ? (
                <Button type="button" onClick={() => setStep(step + 1)} className="gap-1">
                  Next <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button type="button" onClick={handleSubmit} disabled={isPending} className="gap-1">
                  {isPending ? "Submitting..." : "Submit Registration"}
                </Button>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
