"use client"

import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react"

export function CTA() {
    return (
        <section className="bg-primary/5 dark:bg-primary/10 py-24">
            <div className="container mx-auto px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center">
                    <div className="space-y-2">
                        <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">Ready to Streamline Your Hospital?</h2>
                        <p className="max-w-[600px] text-zinc-500 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed dark:text-zinc-400">
                            Join thousands of healthcare providers delivering better patient experiences today.
                        </p>
                    </div>
                    <div className="flex flex-col gap-2 min-[400px]:flex-row">
                        <Button size="lg" className="h-12 px-8 text-base rounded-full shadow-lg" asChild>
                            <Link href="/register">
                                Start Free Trial <ArrowRight className="ml-2 h-4 w-4" />
                            </Link>
                        </Button>
                        <Button size="lg" variant="outline" className="h-12 px-8 text-base rounded-full" asChild>
                            <Link href="/contact">
                                Contact Sales
                            </Link>
                        </Button>
                    </div>
                    <p className="text-xs text-muted-foreground pt-4">No credit card required • 14-day free trial • Cancel anytime</p>
                </div>
            </div>
        </section>
    )
}
