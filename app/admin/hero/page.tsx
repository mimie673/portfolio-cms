import HeroEditor from "@/components/admin/HeroEditor";

export default function HeroAdminPage() {
  return (
    <>
      <p className="text-sm text-soft">Site content</p>
      <h1 className="font-display text-4xl">Hero</h1>
      <div className="mt-8">
        <HeroEditor />
      </div>
    </>
  );
}