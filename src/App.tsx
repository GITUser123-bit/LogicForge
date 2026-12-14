import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Practice } from './pages/Practice';
import { QuizPage } from './pages/QuizPage';
import { Challenges } from './pages/Challenges';
import { Categories } from './pages/Categories';
import { Statistics } from './pages/Statistics';
import { About } from './pages/About';
import { Settings } from './pages/Settings';
import { Privacy } from './pages/Privacy';
import { Terms } from './pages/Terms';
import { NotFound } from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="practice" element={<Practice />} />
        <Route path="quiz" element={<QuizPage />} />
        <Route path="challenges" element={<Challenges />} />
        <Route path="categories" element={<Categories />} />
        <Route path="statistics" element={<Statistics />} />
        <Route path="about" element={<About />} />
        <Route path="settings" element={<Settings />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="terms" element={<Terms />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
