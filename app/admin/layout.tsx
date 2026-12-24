import type { Metadata } from "next";
import AdminSidebar from "@/components/admin/AdminSidebar";
import SessionGuard from "@/components/admin/SessionGuard";

export const metadata: Metadata = {
  title: "Studio",
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionGuard>
      <div className="grid min-h-screen bg-petal lg:grid-cols-[248px_1fr]">
        <AdminSidebar />
        <main className="px-6 py-8 sm:px-12 sm:py-10">{children}</main>
      </div>
    </SessionGuard>
  );
}