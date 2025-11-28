import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./Context/AuthProvider";
import { FavoritesProvider } from "./Context/FavoritesProvider";
import { LandProvider } from "./Context/LandProvider";
import { EquipmentProvider } from "./Context/EquipmentProvider";
import Navbar from "./Components/Navbar";
import Footer from "./Components/Footer";
import AdminLayout from "./Components/Admin/AdminLayout";
import ProtectedAdminRoute from "./Components/Admin/ProtectedAdminRoute";
import Home from "./Pages/Home";
import LandList from "./Pages/LandList";
import LandDetail from "./Pages/LandDetail";
import Login from "./Pages/Login";
import Register from "./Pages/Register";
import Dashboard from "./Pages/Dashboard";
import AdminPanel from "./Pages/AdminPanel";
import Favorites from "./Pages/Favorites";
import AgriculturalLands from "./Pages/AgriculturalLands";
import DevelopmentLands from "./Pages/DevelopmentLands";
import Equipment from "./Pages/Equipment";
import AddLand from "./Pages/AddLand";
import AddEquipment from "./Pages/AddEquipment";
import CropRecommendation from "./Components/CropRecommendation";
import {
  AdminDashboard,
  UserManagement,
  LandManagement,
  EquipmentManagement,
  CropAILogs,
  AdminLogs
} from "./Pages/Admin";

const App = () => (
  <div className="App">
    <AuthProvider>
      <LandProvider>
        <EquipmentProvider>
          <FavoritesProvider>
            <Router>
              <Routes>
                {/* Admin Routes - No Navbar/Footer */}
                <Route path="/admin" element={
                  <ProtectedAdminRoute>
                    <AdminLayout />
                  </ProtectedAdminRoute>
                }>
                  <Route index element={<AdminDashboard />} />
                  <Route path="users" element={<UserManagement />} />
                  <Route path="lands" element={<LandManagement />} />
                  <Route path="equipment" element={<EquipmentManagement />} />
                  <Route path="crop-logs" element={<CropAILogs />} />
                  <Route path="logs" element={<AdminLogs />} />
                </Route>
                
                {/* Regular Routes - With Navbar/Footer */}
                <Route path="/*" element={
                  <>
                    <Navbar />
                    <main>
                      <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/lands" element={<LandList />} />
                        <Route path="/lands/:id" element={<LandDetail />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/admin-panel" element={<AdminPanel />} />
                        <Route path="/favorites" element={<Favorites />} />
                        <Route path="/equipment" element={<Equipment />} />
                        <Route path="/add-land" element={<AddLand />} />
                        <Route path="/add-equipment" element={<AddEquipment />} />
                        <Route path="/crop-ai" element={<CropRecommendation />} />
                        <Route path="/lands/agricultural" element={<AgriculturalLands />} />
                        <Route path="/lands/development" element={<DevelopmentLands />} />
                      </Routes>
                    </main>
                    <Footer />
                  </>
                } />
              </Routes>
            </Router>
          </FavoritesProvider>
        </EquipmentProvider>
      </LandProvider>
    </AuthProvider>
  </div>
);

export default App;
