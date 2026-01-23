// app/(auth)/login/page.tsx
import AuthLayout from "@/components/auth/auth-layout";
import SignInForm from "@/components/auth/signin-form";

export default function SigninPage() {
  return (
    <AuthLayout overlayText="Get notified with each patient's attention.">
      <SignInForm />
    </AuthLayout>
  );
}
