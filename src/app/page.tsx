import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Clock, Users, ShieldCheck, Activity } from "lucide-react";

export default function HomePage() {
    return (
        <div className="flex min-h-[calc(100vh-4rem)] flex-col">
            {/* Hero Section */}
            <section className="space-y-6 pb-8 pt-6 md:pb-12 md:pt-10 lg:py-32">
                <div className="container flex max-w-[64rem] flex-col items-center gap-4 text-center mx-auto px-4">
                    <Badge variant="outline" className="rounded-full px-4 py-1">
                        <span className="mr-2">🎉</span> New: Smart Queue Predictions
                    </Badge>
                    <h1 className="font-heading text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent pb-2">
                        Modern Healthcare Queue Management
                    </h1>
                    <p className="max-w-[42rem] leading-normal text-muted-foreground sm:text-xl sm:leading-8">
                        Eliminate waiting rooms and streamline patient flow.
                        Real-time tracking, SMS notifications, and efficient doctor dashboards.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 mt-6">
                        <Button size="lg" className="h-12 px-8 text-lg" asChild>
                            <Link href="/book">
                                Book Appointment <ArrowRight className="ml-2 h-5 w-5" />
                            </Link>
                        </Button>
                        <Button variant="outline" size="lg" className="h-12 px-8 text-lg" asChild>
                            <Link href="/dashboard">
                                View Live Queue
                            </Link>
                        </Button>
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="container space-y-6 py-8 md:py-12 lg:py-24 mx-auto px-4 bg-slate-50 dark:bg-slate-900/50 rounded-3xl my-8">
                <div className="mx-auto flex max-w-[58rem] flex-col items-center space-y-4 text-center">
                    <h2 className="font-heading text-3xl leading-[1.1] sm:text-3xl md:text-6xl font-bold">
                        Features designed for efficiency
                    </h2>
                    <p className="max-w-[85%] leading-normal text-muted-foreground sm:text-lg sm:leading-7">
                        Built for hospitals, clinics, and medical centers of all sizes.
                    </p>
                </div>
                <div className="mx-auto grid justify-center gap-4 sm:grid-cols-2 md:max-w-[64rem] md:grid-cols-3 lg:gap-8 mt-8">
                    <FeatureCard
                        icon={<Clock className="h-10 w-10 text-blue-500" />}
                        title="Real-time Updates"
                        description="Patients receive live updates on their token status and estimated wait time."
                    />
                    <FeatureCard
                        icon={<Users className="h-10 w-10 text-green-500" />}
                        title="Doctor Dashboard"
                        description="Doctors can manage queues, call next patients, and track daily throughput."
                    />
                    <FeatureCard
                        icon={<ShieldCheck className="h-10 w-10 text-purple-500" />}
                        title="Secure & Private"
                        description="HIPAA compliant data handling ensures patient information stays protected."
                    />
                </div>
            </section>

            {/* CTA Section */}
            <section className="container py-8 md:py-12 lg:py-24 mx-auto px-4">
                <div className="mx-auto flex max-w-[58rem] flex-col items-center justify-center gap-4 text-center">
                    <h2 className="font-heading text-3xl leading-[1.1] sm:text-3xl md:text-6xl font-bold">
                        Ready to modernize your clinic?
                    </h2>
                    <p className="max-w-[42rem] leading-normal text-muted-foreground sm:text-xl sm:leading-8">
                        Join thousands of healthcare providers delivering better patient experiences today.
                    </p>
                    <div className="flex flex-col w-full max-w-sm gap-4 mt-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Quick Sign Up</CardTitle>
                                <CardDescription>Get started in seconds (Demo Mode)</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid gap-2">
                                    <Button className="w-full" variant="default" asChild>
                                        <Link href="/login">Continue with Google</Link>
                                    </Button>
                                    <Button className="w-full" variant="outline" asChild>
                                        <Link href="/login">Sign up with Email</Link>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </section>
        </div>
    );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
    return (
        <div className="relative overflow-hidden rounded-lg border bg-background p-2">
            <div className="flex h-[180px] flex-col justify-between rounded-md p-6">
                <div className="mb-4">{icon}</div>
                <div className="space-y-2">
                    <h3 className="font-bold">{title}</h3>
                    <p className="text-sm text-muted-foreground">{description}</p>
                </div>
            </div>
        </div>
    );
}
