import { ChatWindow } from '@/components/assistant/chat-window';

export const metadata = {
  title: 'Assistente IA | Grana.AI',
};

export default function AssistantPage() {
  return (
    <>
      <div className="mb-4">
        <h1 className="font-syne text-2xl font-bold text-white">Assistente IA</h1>
        <p className="mt-1 font-dm text-sm text-gray-400">
          Converse com a IA para gerenciar suas finanças
        </p>
      </div>
      <ChatWindow />
    </>
  );
}
