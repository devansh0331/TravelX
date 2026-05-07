// App.tsx or router configuration
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import PlanPage from './pages/PlanPage';
import SuggestionsPage from './pages/SuggestionsPage';
import TripDetailsPage from './pages/TripDetailsPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/landing" element={<LandingPage />} />
        <Route path="/plan" element={<PlanPage />} />
        <Route path="/suggestions" element={<SuggestionsPage />} />
        <Route path="/tripdetails/:id" element={<TripDetailsPage />} />
      </Routes>
    </BrowserRouter>
  );
}