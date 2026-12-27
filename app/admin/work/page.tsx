import WorkEditor from "@/components/admin/WorkEditor";

export default function WorkAdminPage() {
  return (
    <>
      <p className="text-sm text-soft">Site content</p>
      <h1 className="font-display text-4xl">Work</h1>
      <div className="mt-8">
        <WorkEditor />
      </div>
    </>
  );
}