"use client"

import { Hero } from "@/components/landing/hero"
import { Stats } from "@/components/landing/stats"
import { Features } from "@/components/landing/features"
import { HowItWorks } from "@/components/landing/how-it-works"
import { CTA } from "@/components/landing/cta"
import { Footer } from "@/components/landing/footer"

export default function HomePage() {
    return (
        <div className="flex min-h-screen flex-col overflow-x-hidden">
            <main className="flex-1">
                <Hero />
                <Stats />
                <Features />
                <HowItWorks />
                <CTA />
            </main>
            <Footer />
        </div>
    )
}
