export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-stone-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo / App name */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-semibold text-stone-800 tracking-tight">
            DayLog
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Track your day. Own your time.
          </p>
        </div>
        {children}
      </div>
    </div>
  )
}