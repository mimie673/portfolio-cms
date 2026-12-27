import ContactEditor from "@/components/admin/ContactEditor";

export default function ContactAdminPage() {
  return (
    <>
      <p className="text-sm text-soft">Site content</p>
      <h1 className="font-display text-4xl">Contact</h1>
      <div className="mt-8">
        <ContactEditor />
      </div>
    </>
  );
}