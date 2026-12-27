import { redirect } from "next/navigation";

export default function DeckRedirect() {
  redirect("/admin/topics");
}
