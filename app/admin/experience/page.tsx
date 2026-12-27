import ExperienceEditor from "@/components/admin/ExperienceEditor";

export default function ExperienceAdminPage() {
  return (
    <>
      <p className="text-sm text-soft">Site content</p>
      <h1 className="font-display text-4xl">Experience</h1>
      <div className="mt-8">
        <ExperienceEditor />
      </div>
    </>
  );
}