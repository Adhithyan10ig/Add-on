import type { Metadata } from "next";
import AuthClient from "@/components/AuthClient";

export const metadata: Metadata = {
  title: "Login",
};

export default function LoginPage() {
  return <AuthClient />;
}
