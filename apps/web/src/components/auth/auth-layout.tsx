export function AuthLayout({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex min-h-screen">
      {/* Form side */}
      <div className="flex w-full flex-col justify-center px-6 py-12 lg:w-1/2 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <h1 className="text-3xl font-bold text-white">{title}</h1>
          <p className="mt-2 text-gray-400">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>

      {/* Hero side */}
      <div className="hidden lg:flex lg:w-1/2 flex-col items-center justify-center bg-[#0a0f0d] p-16">
        <div className="max-w-md text-center">
          <h2 className="text-5xl font-bold text-white">
            Grana<span className="text-emerald-400">.AI</span>
          </h2>
          <p className="mt-6 text-xl text-gray-400 leading-relaxed">
            Controle financeiro inteligente pelo WhatsApp.
            Registre gastos com mensagens de voz, receba insights
            e nunca mais perca o controle do seu dinheiro.
          </p>
          <div className="mt-10 flex items-center justify-center gap-8 text-gray-500">
            <div className="text-center">
              <p className="text-3xl font-bold text-emerald-400">IA</p>
              <p className="text-sm mt-1">Categorização automática</p>
            </div>
            <div className="h-10 w-px bg-gray-700" />
            <div className="text-center">
              <p className="text-3xl font-bold text-emerald-400">24/7</p>
              <p className="text-sm mt-1">Via WhatsApp</p>
            </div>
            <div className="h-10 w-px bg-gray-700" />
            <div className="text-center">
              <p className="text-3xl font-bold text-emerald-400">100%</p>
              <p className="text-sm mt-1">Seguro</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
