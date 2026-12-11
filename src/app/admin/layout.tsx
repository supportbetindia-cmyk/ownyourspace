import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { Building2 } from "lucide-react";

import { getCurrentDbUser } from "@/lib/auth";


export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const user = await getCurrentDbUser();

  if (!user) redirect("/sign-in");
  if (user.role !== "admin") notFound();

  const links = [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/properties", label: "Listings" },
    { href: "/admin/inquiries", label: "Enquiries" },
  ];

  return (
    <div className="bg-muted/30 min-h-screen">
      <header className="bg-background sticky top-0 z-20 border-b">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-6 px-6">
          <Link href="/admin" className="flex items-center gap-2 font-semibold">
            <Building2 size={18} />
            OwnYourSpace
            <span className="text-muted-foreground font-normal">admin</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm" aria-label="Admin">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <Link href="/" className="text-muted-foreground hover:text-foreground text-sm">
              View site
            </Link>
            <UserButton />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}
