import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = { title: "Daftar — Bento" };

export default function RegisterPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Buat akun Bento</CardTitle>
        <CardDescription>
          Mulai bangun portofolio grid dalam hitungan menit.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <RegisterForm />
      </CardContent>
    </Card>
  );
}
