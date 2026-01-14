// app/(auth)/signup/page.tsx
import AuthLayout from "@/components/auth/auth-layout";
import SignupForm from "@/components/auth/signup-form";

export default function SignupPage() {
  return (
    <AuthLayout overlayText="Get notified with each patient's attention.">
      <SignupForm />
    </AuthLayout>
  );
}
