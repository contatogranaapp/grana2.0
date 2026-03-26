import { AuthLayout } from '@/components/auth/auth-layout';
import { RegisterForm } from '@/components/auth/register-form';

export const metadata = {
  title: 'Criar conta | Grana.AI',
};

export default function RegisterPage() {
  return (
    <AuthLayout
      title="Crie sua conta"
      subtitle="Comece a controlar suas finanças com IA"
    >
      <RegisterForm />
    </AuthLayout>
  );
}
