"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export type BuildConstraints = {
    duration: string;
    hoursPerDay: number;
    experience: string;
    techStack: string;
};

interface ConstraintsFormProps {
    value: BuildConstraints;
    onChange: (value: BuildConstraints) => void;
}

export function ConstraintsForm({ value, onChange }: ConstraintsFormProps) {
    const handleChange = (field: keyof BuildConstraints, newValue: any) => {
        onChange({ ...value, [field]: newValue });
    };

    const calculateTotalHours = () => {
        let days = 0;
        if (value.duration.includes("week")) {
            days = parseInt(value.duration) * 7; // simplified
        } else {
            days = parseInt(value.duration);
        }
        return Math.round(days * value.hoursPerDay);
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Duration */}
                <div className="space-y-2">
                    <Label htmlFor="duration" className="font-bold">Total Duration</Label>
                    <Select
                        value={value.duration}
                        onValueChange={(val) => handleChange("duration", val)}
                    >
                        <SelectTrigger id="duration" className="border-2 border-black focus:ring-0 focus:border-primary">
                            <SelectValue placeholder="Select duration" />
                        </SelectTrigger>
                        <SelectContent className="border-2 border-black">
                            <SelectItem value="3 days">Weekend Build (3 days)</SelectItem>
                            <SelectItem value="1 week">1 Week</SelectItem>
                            <SelectItem value="2 weeks">2 Weeks</SelectItem>
                            <SelectItem value="4 weeks">1 Month</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Hours Per Day */}
                <div className="space-y-2">
                    <Label htmlFor="hours" className="font-bold">Hours Per Day</Label>
                    <div className="relative">
                        <Input
                            id="hours"
                            type="number"
                            min={0.5}
                            max={16}
                            step={0.5}
                            value={value.hoursPerDay}
                            onChange={(e) => handleChange("hoursPerDay", parseFloat(e.target.value))}
                            className="border-2 border-black focus-visible:ring-0 focus-visible:border-primary pr-12"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">hrs</span>
                    </div>
                </div>
            </div>

            {/* Experience */}
            <div className="space-y-3">
                <Label className="font-bold">Experience with this type of project</Label>
                <RadioGroup
                    value={value.experience}
                    onValueChange={(val) => handleChange("experience", val)}
                    className="grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                    <div className={`flex items-center space-x-2 border-2 p-4 cursor-pointer transition-all ${value.experience === "familiar" ? "border-primary bg-primary/10 shadow-[2px_2px_0px_0px_#000]" : "border-black hover:bg-muted"}`}>
                        <RadioGroupItem value="familiar" id="exp-familiar" className="border-black text-black" />
                        <Label htmlFor="exp-familiar" className="cursor-pointer font-medium">I've built similar things</Label>
                    </div>
                    <div className={`flex items-center space-x-2 border-2 p-4 cursor-pointer transition-all ${value.experience === "new" ? "border-primary bg-primary/10 shadow-[2px_2px_0px_0px_#000]" : "border-black hover:bg-muted"}`}>
                        <RadioGroupItem value="new" id="exp-new" className="border-black text-black" />
                        <Label htmlFor="exp-new" className="cursor-pointer font-medium">This is new to me</Label>
                    </div>
                </RadioGroup>
            </div>

            {/* Tech Stack */}
            <div className="space-y-2">
                <Label htmlFor="stack" className="font-bold">Preferred Tech Stack (Optional)</Label>
                <Input
                    id="stack"
                    placeholder="e.g. Next.js, Supabase, Tailwind (Leave blank for AI suggestion)"
                    value={value.techStack}
                    onChange={(e) => handleChange("techStack", e.target.value)}
                    className="border-2 border-black focus-visible:ring-0 focus-visible:border-primary"
                />
            </div>

            {/* Summary Box */}
            <div className="bg-accent/30 border-2 border-black p-4 text-center">
                <p className="font-bold text-lg">
                    Total Budget: ~{calculateTotalHours()} build hours
                </p>
                <p className="text-sm text-muted-foreground">We'll scope the features to fit this time.</p>
            </div>
        </div>
    );
}
