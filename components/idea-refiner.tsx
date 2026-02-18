"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, ArrowRight, Sparkles } from "lucide-react";
import { ConstraintsForm, type BuildConstraints } from "@/components/constraints-form";

type RefinedIdea = {
    name: string;
    problem: string;
    solution: string;
    targetUser: string;
    coreValue: string;
};

export function IdeaRefiner() {
    const router = useRouter();
    const [step, setStep] = useState<"input" | "refining" | "refined" | "constraints" | "generating">("input");
    const [rawIdea, setRawIdea] = useState("");
    const [refinedIdea, setRefinedIdea] = useState<RefinedIdea | null>(null);
    const [constraints, setConstraints] = useState<BuildConstraints>({
        duration: "1 week",
        hoursPerDay: 2,
        experience: "familiar",
        techStack: "",
    });
    const searchParams = useSearchParams();

    useEffect(() => {
        const targetStep = searchParams.get('step');
        if (targetStep === 'constraints') {
            const stored = localStorage.getItem("ideaToBuild_currentProject");
            if (stored) {
                try {
                    const parsed = JSON.parse(stored);
                    setRawIdea(parsed.rawIdea);
                    setRefinedIdea(parsed.refinedIdea);
                    setConstraints(parsed.constraints);
                    setStep("constraints");
                } catch (e) {
                    console.error("Failed to restore state", e);
                }
            }
        }
    }, [searchParams]);

    const handleRefine = async () => {
        if (!rawIdea.trim()) return;
        setStep("refining");

        try {
            const response = await fetch('/api/refine', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ rawIdea }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || 'Failed to refine idea');
            }

            const data = await response.json();
            setRefinedIdea(data);
            setStep("refined");
        } catch (error) {
            console.error(error);
            setStep("input");
            alert(error instanceof Error ? error.message : "Something went wrong. Please try again.");
        }
    };

    const handleFinalizeIdea = () => {
        setStep("constraints");
    };

    const handleGeneratePlan = () => {
        setStep("generating");

        // Save data to localStorage for the plan page
        const projectData = {
            rawIdea,
            refinedIdea,
            constraints,
            timestamp: new Date().toISOString()
        };

        localStorage.setItem("ideaToBuild_currentProject", JSON.stringify(projectData));

        // Simulate generation delay then navigate
        setTimeout(() => {
            router.push("/plan");
        }, 1000);
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Step 1: Input */}
            {step === "input" && (
                <Card className="border-hard shadow-hard bg-card">
                    <CardContent className="p-6 space-y-4">
                        <div className="space-y-2">
                            <h2 className="text-2xl font-bold">What do you want to build?</h2>
                            <p className="text-muted-foreground">Don't worry about structure. Just dump your brain.</p>
                        </div>
                        <Textarea
                            placeholder="e.g. A marketplace for used climbing gear..."
                            className="min-h-[150px] text-lg p-4 border-2 border-black focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-primary resize-none"
                            value={rawIdea}
                            onChange={(e) => setRawIdea(e.target.value)}
                        />
                        <Button
                            onClick={handleRefine}
                            disabled={!rawIdea.trim()}
                            className="w-full h-12 text-lg font-bold border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
                        >
                            <Sparkles className="mr-2 h-5 w-5" /> Refine My Idea
                        </Button>
                    </CardContent>
                </Card>
            )}

            {/* Step 2: Loading State (Refining) */}
            {step === "refining" && (
                <div className="flex flex-col items-center justify-center py-12 space-y-4">
                    <Loader2 className="h-12 w-12 animate-spin text-primary" />
                    <p className="text-xl font-medium animate-pulse">Turning your shower thought into a product...</p>
                </div>
            )}

            {/* Step 3: Refined Display */}
            {step === "refined" && refinedIdea && (
                <div className="space-y-6">
                    <Card className="border-hard shadow-hard bg-card">
                        <CardContent className="p-6 space-y-6">
                            <div className="flex justify-between items-start">
                                <h2 className="text-3xl font-extrabold text-primary">{refinedIdea.name}</h2>
                                <div className="text-sm font-mono bg-muted px-2 py-1 border border-black">V1.0 Scope</div>
                            </div>

                            <div className="grid gap-6 md:grid-cols-2">
                                <div className="space-y-2">
                                    <h3 className="font-bold border-b-2 border-accent inline-block">The Problem</h3>
                                    <p>{refinedIdea.problem}</p>
                                </div>
                                <div className="space-y-2">
                                    <h3 className="font-bold border-b-2 border-secondary inline-block">The Solution</h3>
                                    <p>{refinedIdea.solution}</p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <h3 className="font-bold border-b-2 border-muted-foreground/30 inline-block">Target User</h3>
                                <p>{refinedIdea.targetUser}</p>
                            </div>

                            <div className="bg-accent/20 p-4 border-2 border-black border-dashed">
                                <h3 className="font-bold mb-1">Core Value Prop</h3>
                                <p className="italic">"{refinedIdea.coreValue}"</p>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex gap-4">
                        <Button variant="outline" onClick={() => setStep("input")} className="flex-1 h-12 border-2 border-black hover:bg-muted">
                            Edit / Retry
                        </Button>
                        <Button onClick={handleFinalizeIdea} className="flex-1 h-12 font-bold border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] bg-secondary text-secondary-foreground hover:bg-secondary/90">
                            Looks Right, Let's Build <ArrowRight className="ml-2 h-5 w-5" />
                        </Button>
                    </div>
                </div>
            )}

            {/* Step 4: Constraints */}
            {step === "constraints" && (
                <Card className="border-hard shadow-hard bg-card">
                    <CardContent className="p-6 space-y-6">
                        <div className="space-y-2">
                            <h2 className="text-2xl font-bold">Build Constraints</h2>
                            <p className="text-muted-foreground">Be honest. We'll scope the feature set to fit this box.</p>
                        </div>

                        <ConstraintsForm value={constraints} onChange={setConstraints} />

                        <Button
                            onClick={handleGeneratePlan}
                            className="w-full h-14 text-xl font-bold border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all bg-primary text-primary-foreground hover:bg-primary/90"
                        >
                            Generate Project Brief <ArrowRight className="ml-2 h-6 w-6" />
                        </Button>
                    </CardContent>
                </Card>
            )}

            {/* Step 5: Generating */}
            {step === "generating" && (
                <div className="flex flex-col items-center justify-center py-12 space-y-4">
                    <Loader2 className="h-12 w-12 animate-spin text-accent" />
                    <div className="text-center space-y-2">
                        <p className="text-xl font-bold">Scoping your build...</p>
                        <p className="text-muted-foreground">Calculated budget: ~{constraints.duration}</p>
                    </div>
                </div>
            )}
        </div>
    );
}
