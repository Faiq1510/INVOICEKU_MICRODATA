// src/app/(owner)/settings/page.jsx
import { redirect } from "next/navigation";

export default function SettingsIndexPage() {
  redirect("/settings/profile");
}
