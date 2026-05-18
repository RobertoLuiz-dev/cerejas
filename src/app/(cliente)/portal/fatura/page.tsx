import { redirect } from "next/navigation";

export default function FaturaPage() {
  redirect("/customer/invoices");
}
