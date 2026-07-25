export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-blue-lighter p-4">
      <div className="w-full max-w-md rounded-xl2 bg-white p-8 shadow-lg">
        {children}
      </div>
    </div>
  );
}
