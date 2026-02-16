export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
            <div className="w-full max-w-md p-4">
                {children}
            </div>
        </div>
    )
}
