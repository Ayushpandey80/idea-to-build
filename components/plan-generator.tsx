"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Loader2, Download, Copy, Check, ArrowLeft, Code, Layers, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

// Types from previous steps
type RefinedIdea = {
    name: string;
    problem: string;
    solution: string;
    targetUser: string;
    coreValue: string;
};

type BuildConstraints = {
    duration: string;
    hoursPerDay: number;
    experience: string;
    techStack: string;
};

type ProjectData = {
    rawIdea: string;
    refinedIdea: RefinedIdea;
    constraints: BuildConstraints;
    timestamp: string;
};

type DayPlan = {
    day: number;
    title: string;
    tasks: string[];
};

type WeekPlan = {
    week: number;
    goal: string;
    days: DayPlan[];
};

type Phase = {
    id: string;
    name: string;
    description: string;
    colorClass: string; // Tailwind color class for border/accent
    weeks: WeekPlan[];
};

export function PlanGenerator() {
    const router = useRouter();
    const [data, setData] = useState<ProjectData | null>(null);
    const [loading, setLoading] = useState(true);
    const [copied, setCopied] = useState(false);
    const [phases, setPhases] = useState<Phase[]>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // Load data from localStorage
        const stored = localStorage.getItem("ideaToBuild_currentProject");
        if (!stored) {
            router.push("/");
            return;
        }

        try {
            const parsed = JSON.parse(stored);
            setData(parsed);

            // Check for cached plan
            const cachedPlanKey = `ideaToBuild_plan_${parsed.refinedIdea.name}_${JSON.stringify(parsed.constraints)}`;
            const cachedPlan = localStorage.getItem(cachedPlanKey);

            if (cachedPlan) {
                try {
                    const parsedPlan = JSON.parse(cachedPlan);
                    setPhases(parsedPlan);
                    setLoading(false);
                    return; // Skip fetch
                } catch (e) {
                    console.error("Failed to parse cached plan", e);
                    localStorage.removeItem(cachedPlanKey);
                }
            }

            // Fetch plan from API
            fetch('/api/plan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    refinedIdea: parsed.refinedIdea,
                    constraints: parsed.constraints
                }),
            })
                .then(async (response) => {
                    if (!response.ok) {
                        let errorMessage = 'Failed to generate plan';
                        try {
                            const errorText = await response.text();
                            console.error("API Error Text:", errorText); // Log the raw error
                            try {
                                const errorData = JSON.parse(errorText);
                                errorMessage = errorData.error || errorMessage;
                            } catch (e) {
                                // If not JSON, use the text (truncated if too long)
                                errorMessage = errorText.slice(0, 100) || errorMessage;
                            }
                        } catch (e) {
                            // Response body error
                        }
                        throw new Error(errorMessage);
                    }

                    // Attempt to parse JSON, but handle empty/malformed responses
                    let data;
                    try {
                        const text = await response.text();
                        if (!text) {
                            throw new Error("Empty response from server");
                        }
                        data = JSON.parse(text);
                    } catch (e) {
                        console.error("JSON Parse Error:", e);
                        throw new Error("Invalid JSON response from server. Please try again.");
                    }

                    if (data && data.phases) {
                        setPhases(data.phases);
                        // Save to cache
                        localStorage.setItem(cachedPlanKey, JSON.stringify(data.phases));
                    } else {
                        throw new Error("Invalid plan format received.");
                    }

                    setLoading(false);
                })
                .catch((err) => {
                    console.error(err);
                    setError(err.message || "Something went wrong");
                    setLoading(false);
                });

        } catch (e) {
            console.error("Failed to parse project data", e);
            router.push("/");
        }
    }, [router]);

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-6 text-center px-4">
                <div className="bg-destructive/10 p-4 rounded-full">
                    <Loader2 className="h-12 w-12 text-destructive" />
                </div>
                <div className="space-y-2">
                    <h2 className="text-2xl font-bold text-destructive">Plan Generation Failed</h2>
                    <p className="text-muted-foreground max-w-md mx-auto">{error}</p>
                </div>
                <Button onClick={() => window.location.reload()} variant="outline" className="border-2 border-black">
                    Try Again
                </Button>
                <Button onClick={() => router.push("/")} variant="ghost">
                    Start Over
                </Button>
            </div>
        );
    }

    if (loading || !data) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="text-xl font-bold animate-pulse">Architecting your roadmap...</p>
                <p className="text-muted-foreground">Breaking down {data?.refinedIdea.name || "your idea"} into actionable steps.</p>
            </div>
        );
    }

    const idePrompt = `You are a Senior Full Stack Engineer. We are building "${data.refinedIdea.name}".

**Project Goal:** ${data.refinedIdea.solution}
**Target Audience:** ${data.refinedIdea.targetUser}

**Tech Stack:**
- Framework: Next.js 14 (App Router)
- Language: TypeScript
- Styling: Tailwind CSS + Shadcn UI
- Backend: Supabase (Postgres + Auth)
- Deployment: Vercel

**Folder Structure:**
/app
  /login
  /dashboard
  /api
/components
  /ui (shadcn)
  /features
/lib
  supabase.ts
  utils.ts

**Phase 1: Validation MVP (Objective: Get to first user)**
1. Initialize Next.js app with TypeScript and Tailwind.
2. Setup Supabase client in /lib/supabase.ts.
3. Create a clean Landing Page in app/page.tsx explaining the value prop.
4. Implement Auth (Login/Signup) redirecting to /dashboard.

**Coding Standards:**
- Use functional components with strict types.
- Use 'lucide-react' for icons.
- Prefer server components for data fetching.
- Use 'zod' for form validation.

**First Instruction:**
Please initialize the project structure and create the Landing Page based on the description above.`;

    const handleCopyPrompt = () => {
        navigator.clipboard.writeText(idePrompt);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownload = () => {
        // Generate a comprehensive text file
        const content = `PROJECT BRIEF: ${data.refinedIdea.name.toUpperCase()}
---------------------------------------------------
Generated by IdeaToBuild
Date: ${new Date().toLocaleDateString()}

1. THE IDEA
---------------------------------------------------
Name: ${data.refinedIdea.name}
Problem: ${data.refinedIdea.problem}
Solution: ${data.refinedIdea.solution}
Target User: ${data.refinedIdea.targetUser}
Value Prop: ${data.refinedIdea.coreValue}

2. BUILD CONSTRAINTS
---------------------------------------------------
Duration: ${data.constraints.duration}
Daily Budget: ${data.constraints.hoursPerDay} hours
Tech Stack: ${data.constraints.techStack || "Suggested: Next.js + Supabase"}

3. ROADMAP
---------------------------------------------------
${phases.map(p => `
[${p.name}]
${p.description}
${p.weeks.map(w => `
  Week ${w.week}: ${w.goal}
  ${w.days.map(d => `  - Day ${d.day}: ${d.title} (${d.tasks.join(", ")})`).join("\n")}
`).join("\n")}
`).join("\n")}

4. IDE PROMPT (Copy-Paste to Cursor/Windsurf)
---------------------------------------------------
${idePrompt}
`;

        const blob = new Blob([content], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${data.refinedIdea.name.toLowerCase().replace(/\s+/g, '-')}-brief.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
            <div className="flex items-center justify-between">
                <Button variant="ghost" onClick={() => router.push("/?step=constraints")} className="hover:bg-transparent hover:text-primary p-0">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Adjust Constraints
                </Button>
                <div className="text-right">
                    <h1 className="text-3xl font-extrabold text-foreground">Your Build Plan</h1>
                    <p className="text-sm text-muted-foreground">{data.constraints.duration} Sprint • {data.constraints.hoursPerDay} hrs/day</p>
                </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-3">
                {/* Left Column: Detailed Roadmap (Accordions) */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="flex items-center space-x-2 pb-2 border-b-2 border-black">
                        <Calendar className="h-6 w-6" />
                        <h2 className="text-2xl font-bold">Step-by-Step Roadmap</h2>
                    </div>

                    {phases.map((phase) => (
                        <div key={phase.id} className="space-y-4">
                            <div className={cn("border-l-4 pl-4 py-1", phase.colorClass.replace("border", "border-l"))}>
                                <h3 className="text-xl font-bold">{phase.name}</h3>
                                <p className="text-muted-foreground">{phase.description}</p>
                            </div>

                            <Accordion type="single" collapsible className="w-full space-y-4">
                                {phase.weeks.map((week) => (
                                    <AccordionItem key={week.week} value={`week-${week.week}`} className="border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] bg-card">
                                        <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-muted/50 transition-colors">
                                            <div className="flex flex-col items-start text-left">
                                                <span className="font-mono text-sm uppercase text-muted-foreground">Week {week.week}</span>
                                                <span className="font-bold text-lg">{week.goal}</span>
                                            </div>
                                        </AccordionTrigger>
                                        <AccordionContent className="px-6 pb-6 pt-2">
                                            <div className="space-y-6">
                                                {week.days.map((day) => (
                                                    <div key={day.day} className="relative pl-6 border-l-2 border-muted-foreground/20">
                                                        <div className="absolute -left-[5px] top-1 h-2.5 w-2.5 rounded-full bg-black" />
                                                        <h4 className="font-bold text-base flex items-center">Day {day.day}: {day.title}</h4>
                                                        <ul className="mt-2 space-y-1">
                                                            {day.tasks.map((task, i) => (
                                                                <li key={i} className="text-muted-foreground text-sm flex items-start">
                                                                    <span className="mr-2">•</span> {task}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                ))}
                                            </div>
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        </div>
                    ))}

                    {/* Empty State / Error Fallback if phases are empty but loading is done */}
                    {phases.length === 0 && !loading && (
                        <div className="p-8 border-2 border-dashed border-muted-foreground/50 rounded-lg text-center text-muted-foreground">
                            No roadmap generated. Please try again.
                        </div>
                    )}
                </div>

                {/* Right Column: Prompt & Actions */}
                <div className="space-y-6">
                    <div className="flex items-center space-x-2 pb-2 border-b-2 border-black">
                        <Code className="h-6 w-6" />
                        <h2 className="text-2xl font-bold">AI Assistant</h2>
                    </div>

                    <Card className="border-hard shadow-hard bg-primary/10 text-card-foreground">
                        <CardHeader>
                            <CardTitle className="text-lg">Deployment Ready</CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm">
                            This plan is optimized for <strong>Cursor (Claude 3.5 Sonnet)</strong> or <strong>Windsurf</strong>. Copy the prompt below to generate your initial codebase.
                        </CardContent>
                    </Card>

                    <Card className="border-hard shadow-hard bg-card">
                        <CardHeader className="bg-muted border-b-2 border-black py-3">
                            <CardTitle className="flex justify-between items-center text-sm font-mono">
                                IDE_PROMPT.md
                                <Button size="icon" variant="ghost" className="h-8 w-8" onClick={handleCopyPrompt}>
                                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                                </Button>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="p-4 text-xs font-mono h-[400px] overflow-y-auto whitespace-pre-wrap bg-background text-foreground/80">
                                {idePrompt}
                            </div>
                        </CardContent>
                    </Card>

                    <Button onClick={handleDownload} className="w-full h-14 text-lg font-bold border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all bg-accent text-accent-foreground hover:bg-accent/90">
                        <Download className="mr-2 h-5 w-5" /> Download Full Brief (.txt)
                    </Button>
                </div>
            </div>
        </div>
    );
}
