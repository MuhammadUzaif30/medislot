import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout/Layout.jsx';
import { Landing } from './pages/Landing.jsx';
import { NotFound } from './pages/NotFound.jsx';

const Styleguide =
  import.meta.env.DEV &&
  lazy(() => import('./pages/Styleguide.jsx').then((m) => ({ default: m.Styleguide })));

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Landing />} />
        {Styleguide && (
          <Route
            path="styleguide"
            element={
              <Suspense>
                <Styleguide />
              </Suspense>
            }
          />
        )}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
