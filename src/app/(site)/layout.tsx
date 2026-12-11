import { SiteFooter, SiteHeader } from "@/components/site-chrome";


export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="dark bg-background text-foreground flex min-h-full grow flex-col">
      <SiteHeader />
      {children}
      <SiteFooter />
    </div>
  );
}
