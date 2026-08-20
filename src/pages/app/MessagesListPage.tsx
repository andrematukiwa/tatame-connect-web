import { ConversationList } from '@/components/messages/ConversationList'

/**
 * Index route under MessagesLayout (path "/app/mensagens"). Below 1024px this *is* the mobile
 * messages screen (heading + full list, unchanged from before). At >=1024px the conversation list
 * already lives in MessagesLayout's persistent left column, so this just fills the empty right pane
 * with a "pick a conversation" placeholder instead of showing the list a second time.
 */
export function MessagesListPage() {
  return (
    <>
      <div className="lg:hidden">
        <h1 className="mb-4 text-xl font-bold">Mensagens</h1>
        <ConversationList variant="page" />
      </div>

      <div className="hidden h-full flex-col items-center justify-center gap-1 rounded-card border border-dashed border-border p-8 text-center lg:flex">
        <p className="font-semibold text-text">Selecione uma conversa</p>
        <p className="text-sm text-text-muted">Escolha uma conversa na lista à esquerda para ver as mensagens.</p>
      </div>
    </>
  )
}
