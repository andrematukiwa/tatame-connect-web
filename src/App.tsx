import { Routes, Route } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { LandingPage } from '@/pages/LandingPage'
import { LoginPage } from '@/pages/LoginPage'
import { SignupChoicePage } from '@/pages/SignupChoicePage'
import { ProfessorWizard } from '@/pages/signup/ProfessorWizard'
import { AcademiaWizard } from '@/pages/signup/AcademiaWizard'
import { DashboardPage } from '@/pages/app/DashboardPage'
import { SearchPage } from '@/pages/app/SearchPage'
import { PublicProfilePage } from '@/pages/app/PublicProfilePage'
import { VagasListPage } from '@/pages/app/VagasListPage'
import { VagaDetailPage } from '@/pages/app/VagaDetailPage'
import { MessagesLayout } from '@/pages/app/MessagesLayout'
import { MessagesListPage } from '@/pages/app/MessagesListPage'
import { MessageThreadPage } from '@/pages/app/MessageThreadPage'
import { FavoritesPage } from '@/pages/app/FavoritesPage'
import { NotificationsPage } from '@/pages/app/NotificationsPage'
import { PlansPage } from '@/pages/app/PlansPage'
import { CheckoutPage } from '@/pages/app/CheckoutPage'
import { EditProfilePage } from '@/pages/app/EditProfilePage'
import { NotFoundPage } from '@/pages/NotFoundPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route element={<AuthLayout />}>
        <Route path="/entrar" element={<LoginPage />} />
        <Route path="/cadastro" element={<SignupChoicePage />} />
        <Route path="/cadastro/professor" element={<ProfessorWizard />} />
        <Route path="/cadastro/academia" element={<AcademiaWizard />} />
      </Route>

      <Route path="/app" element={<AppShell />}>
        <Route index element={<DashboardPage />} />
        <Route path="buscar" element={<SearchPage />} />
        <Route path="perfil/editar" element={<EditProfilePage />} />
        <Route path="perfil/:id" element={<PublicProfilePage />} />
        <Route path="vagas" element={<VagasListPage />} />
        <Route path="vagas/:id" element={<VagaDetailPage />} />
        <Route path="mensagens" element={<MessagesLayout />}>
          <Route index element={<MessagesListPage />} />
          <Route path=":conversationId" element={<MessageThreadPage />} />
        </Route>
        <Route path="favoritos" element={<FavoritesPage />} />
        <Route path="notificacoes" element={<NotificationsPage />} />
        <Route path="planos" element={<PlansPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
