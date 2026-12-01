/**
 * App shell.
 *
 * Pages are lazy-loaded so the first paint (hero) stays fast, and a single
 * Suspense boundary shows skeletons while a route chunk downloads.
 */

import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';

import BackgroundAura from './components/layout/BackgroundAura.jsx';
import Footer from './components/layout/Footer.jsx';
import Navbar from './components/layout/Navbar.jsx';
import ScrollHandler from './components/layout/ScrollHandler.jsx';
import { ProductGridSkeleton } from './components/ui/Feedback.jsx';
import Chatbot from './components/chat/Chatbot.jsx';

const Home = lazy(() => import('./pages/Home.jsx'));
const Subscriptions = lazy(() => import('./pages/Subscriptions.jsx'));
const Admin = lazy(() => import('./pages/Admin.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

function RouteFallback() {
  return (
    <div className="container-page pt-32 pb-20">
      <ProductGridSkeleton count={8} />
    </div>
  );
}

export default function App() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <BackgroundAura />
      <ScrollHandler />
      <Navbar />

      <main className="flex-1">
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/subscriptions" element={<Subscriptions />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>

      <Footer />
      <Chatbot />
    </div>
  );
}
