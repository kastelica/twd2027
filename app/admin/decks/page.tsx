import { redirect } from "next/navigation";

export default function DecksRedirect() {
  redirect("/admin/topics");
}
