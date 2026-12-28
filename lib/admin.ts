"use server";
import { revalidatePath } from "next/cache";
import { currentUser, supabase } from "./supabase/server";
import { adminClient } from "./supabase/admin";

// True only for a signed-in user whose profile row has role 'admin' (set from the Supabase SQL editor).
export async function isAdmin() {
  const [user, client] = await Promise.all([currentUser(), supabase()]);
  if (!user || !client) return false;
  const { data } = await client.from("profiles").select("role").eq("id", user.id).maybeSingle<{ role: string }>();
  return data?.role === "admin";
}

// Confirms a student's email by hand, for when the confirmation email didn't arrive.
export async function confirmStudentEmail(userId: string) {
  if (!await isAdmin()) throw new Error("Not allowed");
  const admin = adminClient();
  if (!admin) throw new Error("Service key missing");
  const { error } = await admin.auth.admin.updateUserById(userId, { email_confirm: true });
  if (error) throw new Error("Could not confirm");
  revalidatePath("/admin");
}
