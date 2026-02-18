import React from "react";

interface LayoutWrapperProps {
    children: React.ReactNode;
    className?: string;
}

export function LayoutWrapper({ children, className }: LayoutWrapperProps) {
    return (
        <div className={`min-h-screen w-full flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8 ${className}`}>
            <div className="w-full max-w-3xl space-y-8">
                {children}
            </div>
        </div>
    );
}
