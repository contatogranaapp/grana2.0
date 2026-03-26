export const revalidate = 3600; // ISR: revalidate every hour

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center">
      <h1 className="text-4xl font-bold">Grana.AI</h1>
      <p className="mt-4 text-lg text-gray-600">
        Controle financeiro inteligente via WhatsApp
      </p>
    </main>
  );
}
