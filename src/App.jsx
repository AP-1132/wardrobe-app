import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/common/Navbar";
import ProtectedRoute from "./components/common/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import WardrobePage from "./pages/WardrobePage";
import ClothingDetailPage from "./pages/ClothingDetailPage";
import ClothingFormPage from "./pages/ClothingFormPage";
import SavedOutfitsPage from "./pages/SavedOutfitsPage";
import OutfitDetailPage from "./pages/OutfitDetailPage";
import OutfitCreatorPage from "./pages/OutfitCreatorPage";
import RandomGeneratorPage from "./pages/RandomGeneratorPage";
import AccountPage from "./pages/AccountPage";
import NotFoundPage from "./pages/NotFoundPage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar>
          <Routes>
            <Route path="/" element={<Navigate to="/wardrobe" replace />} />

            {/* Public routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Protected routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/wardrobe" element={<WardrobePage />} />
              <Route path="/wardrobe/new" element={<ClothingFormPage />} />
              <Route
                path="/wardrobe/:itemId"
                element={<ClothingDetailPage />}
              />
              <Route
                path="/wardrobe/:itemId/edit"
                element={<ClothingFormPage />}
              />
              <Route path="/outfits" element={<SavedOutfitsPage />} />
              <Route path="/outfits/new" element={<OutfitCreatorPage />} />
              <Route path="/outfits/:outfitId" element={<OutfitDetailPage />} />
              <Route
                path="/outfits/:outfitId/edit"
                element={<OutfitCreatorPage />}
              />
              <Route path="/generator" element={<RandomGeneratorPage />} />
              <Route path="/account" element={<AccountPage />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Navbar>
      </BrowserRouter>
    </AuthProvider>
  );
}
