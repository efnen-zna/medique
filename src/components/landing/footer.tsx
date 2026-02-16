import Link from "next/link"
import { Github, Twitter, Linkedin, Facebook } from "lucide-react"

export function Footer() {
    return (
        <footer className="border-t bg-slate-50 dark:bg-slate-900/50">
            <div className="container mx-auto px-4 md:px-6 py-12">
                <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-5">
                    <div className="col-span-2 lg:col-span-2 space-y-4">
                        <Link href="/" className="flex items-center space-x-2 font-bold text-xl">
                            🏥 MediQueue
                        </Link>
                        <p className="max-w-xs text-sm text-muted-foreground">
                            Modernizing patient flow in hospitals worldwide.
                            Reducing wait times, improving care.
                        </p>
                        <div className="flex gap-4">
                            <Link href="#" className="text-muted-foreground hover:text-foreground">
                                <Twitter className="h-5 w-5" />
                                <span className="sr-only">Twitter</span>
                            </Link>
                            <Link href="#" className="text-muted-foreground hover:text-foreground">
                                <Linkedin className="h-5 w-5" />
                                <span className="sr-only">LinkedIn</span>
                            </Link>
                            <Link href="#" className="text-muted-foreground hover:text-foreground">
                                <Github className="h-5 w-5" />
                                <span className="sr-only">GitHub</span>
                            </Link>
                        </div>
                    </div>
                    <div>
                        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">Product</h3>
                        <ul className="space-y-3 text-sm text-muted-foreground">
                            <li><Link href="#features" className="hover:text-foreground">Features</Link></li>
                            <li><Link href="#pricing" className="hover:text-foreground">Pricing</Link></li>
                            <li><Link href="#demo" className="hover:text-foreground">Request Demo</Link></li>
                            <li><Link href="#updates" className="hover:text-foreground">Changelog</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">Company</h3>
                        <ul className="space-y-3 text-sm text-muted-foreground">
                            <li><Link href="/about" className="hover:text-foreground">About Us</Link></li>
                            <li><Link href="/careers" className="hover:text-foreground">Careers</Link></li>
                            <li><Link href="/blog" className="hover:text-foreground">Blog</Link></li>
                            <li><Link href="/contact" className="hover:text-foreground">Contact</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">Legal</h3>
                        <ul className="space-y-3 text-sm text-muted-foreground">
                            <li><Link href="/privacy" className="hover:text-foreground">Privacy Policy</Link></li>
                            <li><Link href="/terms" className="hover:text-foreground">Terms of Service</Link></li>
                            <li><Link href="/security" className="hover:text-foreground">Security</Link></li>
                        </ul>
                    </div>
                </div>
                <div className="my-8 border-t pt-8 text-center text-sm text-muted-foreground">
                    © {new Date().getFullYear()} MediQueue Inc. All rights reserved.
                </div>
            </div>
        </footer>
    )
}
