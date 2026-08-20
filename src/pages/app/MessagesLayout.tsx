import { Outlet } from 'react-router-dom'
import { ConversationList } from '@/components/messages/ConversationList'

/**
 * Spec section K: "Inbox de 2 colunas... nunca navegando pra outra tela ao trocar de conversa."
 * This is the one screen in the doc that needs an actual navigation-logic change, not just CSS —
 * selecting a different conversation has to swap only the right-hand pane, not remount the list.
 *
 * That's done by making the conversation list live in this *parent* layout route (mounted once for
 * both /app/mensagens and /app/mensagens/:conversationId) while the list-vs-thread content renders
 * through <Outlet/>. Below 1024px this renders nothing extra — Outlet is the only child, so the
 * mobile experience is exactly the plain index/detail routes it always was.
 */
export function MessagesLayout() {
  return (
    <div className="lg:flex lg:h-[calc(100vh-140px)] lg:gap-6">
      <div className="hidden lg:flex lg:w-80 lg:shrink-0 lg:flex-col lg:overflow-y-auto lg:border-r lg:border-border lg:pr-4">
        <h1 className="mb-3 text-lg font-bold">Mensagens</h1>
        <ConversationList variant="pane" />
      </div>

      <div className="lg:h-full lg:min-w-0 lg:flex-1">
        <Outlet />
      </div>
    </div>
  )
}
