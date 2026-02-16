"use client"

import { useScroll, motion, useTransform } from "framer-motion"
import { useRef } from "react"
import { ScanFace, Stethoscope, Laptop } from "lucide-react"

export function HowItWorks() {
    const ref = useRef(null)
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start end", "end start"],
    })

    const steps = [
        {
            title: "Patient Check-in",
            description: "Patients can check in via kiosk or mobile app to get a digital token.",
            icon: ScanFace,
            color: "bg-blue-500",
        },
        {
            title: "Doctor Manages Queue",
            description: "Doctors view waiting patients and call them with a single click.",
            icon: Stethoscope,
            color: "bg-green-500",
        },
        {
            title: "Admin Monitors Flow",
            description: "Administrators track wait times and staff performance in real-time.",
            icon: Laptop,
            color: "bg-purple-500",
        },
    ]

    return (
        <section id="how-it-works" ref={ref} className="w-full py-24">
            <div className="container w-full px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center">
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">Seamless Workflow</h2>
                    <p className="max-w-[900px] text-zinc-500 md:text-xl/relaxed dark:text-zinc-400">
                        From arrival to discharge, we've optimized every step.
                    </p>
                </div>

                <div className="relative mt-16 grid gap-8 md:grid-cols-3">
                    {/* Connecting Line */}
                    <div className="absolute top-12 left-0 hidden h-0.5 w-full -translate-y-1/2 bg-gradient-to-r from-transparent via-primary/20 to-transparent md:block" />

                    {steps.map((step, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.2 }}
                            className="relative flex flex-col items-center text-center space-y-4"
                        >
                            <div className={`relative z-10 flex h-24 w-24 items-center justify-center rounded-full border-8 border-background ${step.color} shadow-xl`}>
                                <step.icon className="h-10 w-10 text-white" />
                                <div className="absolute -bottom-2 flex h-8 w-8 items-center justify-center rounded-full bg-background border font-bold shadow-sm">
                                    {index + 1}
                                </div>
                            </div>
                            <h3 className="text-xl font-bold">{step.title}</h3>
                            <p className="text-muted-foreground">{step.description}</p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    )
}
