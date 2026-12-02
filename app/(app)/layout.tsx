import { Nav } from "@/components/nav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const environment = process.env.VERCEL_ENV === "production" ? "PROD"
    : process.env.VERCEL_ENV === "preview" ? "PREVIEW" : "LOCAL";
  return (
    <div className="flex min-h-screen bg-ink-950">
      <Nav environment={environment} />
      <main className="flex-1 overflow-x-hidden">
        <div className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-10">{children}</div>
      </main>
    </div>
  );
}
