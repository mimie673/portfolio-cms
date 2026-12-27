import ToolkitEditor from "@/components/admin/ToolkitEditor";

export default function ToolkitAdminPage() {
  return (
    <>
      <p className="text-sm text-soft">Site content</p>
      <h1 className="font-display text-4xl">Toolkit</h1>
      <div className="mt-8">
        <ToolkitEditor />
      </div>
    </>
  );
}