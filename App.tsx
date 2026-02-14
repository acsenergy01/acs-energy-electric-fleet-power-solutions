import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { AppRoute } from './types';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import Landing from './components/Landing';
import AssessmentFlow from './components/AssessmentFlow';
import HowItWorks from './components/HowItWorks';
import ForFleets from './components/ForFleets';
import FAQ from './components/FAQ';
import Contact from './components/Contact';
import Login from './components/Login';

const App: React.FC = () => {
  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        <Navigation />
        <main className="flex-grow">
          <Routes>
            <Route path={AppRoute.Home} element={<Landing />} />
            <Route path={AppRoute.HowItWorks} element={<HowItWorks />} />
            <Route path={AppRoute.ForFleets} element={<ForFleets />} />
            <Route path={AppRoute.FAQ} element={<FAQ />} />
            <Route path={AppRoute.Contact} element={<Contact />} />
            <Route path={AppRoute.Assessment} element={<AssessmentFlow />} />
            <Route path={AppRoute.Login} element={<Login />} />
            <Route path="*" element={<Landing />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
};

export default App;
