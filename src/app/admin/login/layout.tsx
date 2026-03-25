// Login page gets its own bare layout — no sidebar wrapper
export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
