import { AddMemoryForm } from "@/components/add-memory-form";
import { PageHeader } from "@/components/page-header";

export default function AddPage() {
  return (
    <>
      <PageHeader
        copy="צילום מסך, תמונה, לינק, פתק או קול נכנסים לאותו ארכיון חכם."
        kicker="Smart Upload"
        title="הוספת זיכרון"
      />
      <AddMemoryForm />
    </>
  );
}
