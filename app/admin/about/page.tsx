import AboutEditor from "@/components/admin/AboutEditor";

export default function AboutAdminPage() {
  return (
    <>
      <p className="text-sm text-soft">Site content</p>
      <h1 className="font-display text-4xl">About</h1>
      <div className="mt-8">
        <AboutEditor />
      </div>
    </>
  );
}