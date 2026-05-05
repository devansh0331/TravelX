import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './components/landingPage/LandingPage';
import TripWorkflow from './components/tripWorkFlow/TripWorkflow';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/planning" element={<TripWorkflow />} />
      </Routes>
    </Router>
  );
}

export default App;