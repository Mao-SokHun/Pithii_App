import { BrowserRouter, Route, Routes } from "react-router-dom";
import { LanguageProvider } from "./context/LanguageContext";
import { RequireAuth, RedirectIfAuth } from "./routes/guards";
import { EventLayout } from "./components/EventLayout";
import { HomePage } from "./pages/HomePage";
import { AuthPage } from "./pages/AuthPage";
import { DashboardPage } from "./pages/DashboardPage";
import { CreateEventWizard } from "./pages/CreateEventWizard";
import { VendorsPage } from "./pages/VendorsPage";
import { VendorDetailPage } from "./pages/VendorDetailPage";
import { VendorRegisterPage } from "./pages/VendorRegisterPage";
import { ProfilePage } from "./pages/ProfilePage";
import { OnboardingPage } from "./pages/OnboardingPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { EventOverviewPage } from "./pages/events/EventOverviewPage";
import { GuestsPage } from "./pages/events/GuestsPage";
import { BudgetPage } from "./pages/events/BudgetPage";
import { CeremoniesPage } from "./pages/events/CeremoniesPage";
import { TasksPage } from "./pages/events/TasksPage";
import { InvitationPage } from "./pages/events/InvitationPage";
import { SeatingPage } from "./pages/events/SeatingPage";
import { PhotosPage } from "./pages/events/PhotosPage";
import { GiftsPage } from "./pages/events/GiftsPage";
import { TimelinePage } from "./pages/events/TimelinePage";
import { AiToolsPage } from "./pages/events/AiToolsPage";
import { AiCeremonyPlannerPage } from "./pages/events/AiCeremonyPlannerPage";
import { LiveStreamPage } from "./pages/events/LiveStreamPage";
import { EventSettingsPage } from "./pages/events/EventSettingsPage";
import { PublicInvitePage } from "./pages/public/PublicInvitePage";
import { PublicPhotosPage } from "./pages/public/PublicPhotosPage";
import { PublicLivePage } from "./pages/public/PublicLivePage";
import { PublicGiftsPage } from "./pages/public/PublicGiftsPage";
import { PublicCheckinPage } from "./pages/public/PublicCheckinPage";
import { PublicTimelinePage } from "./pages/public/PublicTimelinePage";
import { CheckinScannerPage } from "./pages/events/CheckinScannerPage";

export function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route element={<RedirectIfAuth />}>
            <Route path="/auth" element={<AuthPage />} />
          </Route>

          {/* Public pages */}
          <Route path="/invite/:id" element={<PublicInvitePage />} />
          <Route path="/photos/:id" element={<PublicPhotosPage />} />
          <Route path="/live/:id" element={<PublicLivePage />} />
          <Route path="/gifts/:id" element={<PublicGiftsPage />} />
          <Route path="/checkin/:token" element={<PublicCheckinPage />} />
          <Route path="/timeline/:id" element={<PublicTimelinePage />} />
          <Route path="/vendors" element={<VendorsPage />} />
          <Route path="/vendors/:id" element={<VendorDetailPage />} />

          <Route element={<RequireAuth />}>
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/events/new" element={<CreateEventWizard />} />
            <Route path="/vendors/register" element={<VendorRegisterPage />} />
            <Route path="/events/:id" element={<EventLayout />}>
              <Route index element={<EventOverviewPage />} />
              <Route path="guests" element={<GuestsPage />} />
              <Route path="checkin" element={<CheckinScannerPage />} />
              <Route path="budget" element={<BudgetPage />} />
              <Route path="ceremonies" element={<CeremoniesPage />} />
              <Route path="ai-planner" element={<AiCeremonyPlannerPage />} />
              <Route path="live" element={<LiveStreamPage />} />
              <Route path="tasks" element={<TasksPage />} />
              <Route path="invitation" element={<InvitationPage />} />
              <Route path="seating" element={<SeatingPage />} />
              <Route path="photos" element={<PhotosPage />} />
              <Route path="gifts" element={<GiftsPage />} />
              <Route path="timeline" element={<TimelinePage />} />
              <Route path="ai" element={<AiToolsPage />} />
              <Route path="settings" element={<EventSettingsPage />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}
