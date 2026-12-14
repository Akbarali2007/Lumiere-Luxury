import React from 'react';
import { Loader2 } from 'lucide-react';

export default function Loading() {
    return (
        <div className="min-h-screen bg-[#0B111A] flex items-center justify-center">
            <div className="flex flex-col items-center gap-3 text-slate-400">
                <Loader2 size={36} className="animate-spin text-[#E15B88]" />
                <p className="text-sm font-medium">Loading Lumière dashboard...</p>
            </div>
        </div>
    );
}