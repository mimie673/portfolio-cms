import CredentialsEditor from "@/components/admin/CredentialsEditor";

export default function CredentialsAdminPage() {
  return (
    <>
      <p className="text-sm text-soft">Site content</p>
      <h1 className="font-display text-4xl">Credentials</h1>
      <div className="mt-8">
        <CredentialsEditor />
      </div>
    </>
  );
}