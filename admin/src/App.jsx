import { Navigate, Route, Routes } from 'react-router-dom';
import { PanelLayout } from './components/PanelLayout.jsx';
import { useSession } from './hooks/useSession.js';
import { homeOf } from './lib/nav.js';
import { AddDoctor } from './pages/AddDoctor.jsx';
import { Appointments } from './pages/Appointments.jsx';
import { Dashboard } from './pages/Dashboard.jsx';
import { Doctors } from './pages/Doctors.jsx';
import { Login } from './pages/Login.jsx';
import { NotFound } from './pages/NotFound.jsx';
import { Profile } from './pages/Profile.jsx';

function Home() {
  const { role } = useSession();
  return <Navigate to={role ? homeOf(role) : '/login'} replace />;
}

export function App() {
  return (
    <Routes>
      <Route index element={<Home />} />
      <Route path="login" element={<Login />} />
      <Route path="admin" element={<PanelLayout role="admin" />}>
        <Route index element={<Dashboard key="admin" role="admin" />} />
        <Route path="doctors" element={<Doctors />} />
        <Route path="doctors/new" element={<AddDoctor />} />
        <Route path="appointments" element={<Appointments key="admin" role="admin" />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="doctor" element={<PanelLayout role="doctor" />}>
        <Route index element={<Dashboard key="doctor" role="doctor" />} />
        <Route path="appointments" element={<Appointments key="doctor" role="doctor" />} />
        <Route path="profile" element={<Profile />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="*" element={<Home />} />
    </Routes>
  );
}
