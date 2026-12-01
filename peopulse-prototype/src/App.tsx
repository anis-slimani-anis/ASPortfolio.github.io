import { Navigate, Route, Routes } from 'react-router-dom';
import { Accueil } from './pages/Accueil';
import { Recap } from './pages/app/Recap';
import { Retour } from './pages/app/Retour';
import { VueSemaine } from './pages/app/VueSemaine';
import { Manager } from './pages/Manager';
import { HorsPerimetre, Shell } from './pages/Shell';
import { Merci } from './pages/test/Merci';
import { Resultats } from './pages/test/Resultats';
import { TestAccueil } from './pages/test/TestAccueil';
import { DATE_RETOUR, useApp } from './store/useApp';

function AccueilApp() {
  const date = useApp((s) => s.date);
  return date === DATE_RETOUR ? <Retour /> : <VueSemaine numero={51} />;
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Accueil />} />
      <Route path="/app" element={<Shell key="consultant" role="consultant" />}>
        <Route index element={<AccueilApp />} />
        <Route path="semaine/:n" element={<VueSemaine />} />
        <Route path="recap" element={<Recap />} />
        <Route path="hors-perimetre/:nom" element={<HorsPerimetre role="consultant" />} />
      </Route>
      <Route path="/manager" element={<Shell key="manager" role="manager" />}>
        <Route index element={<Manager />} />
        <Route path="hors-perimetre/:nom" element={<HorsPerimetre role="manager" />} />
      </Route>
      <Route path="/test" element={<TestAccueil />} />
      <Route path="/test/merci" element={<Merci />} />
      <Route path="/test/resultats" element={<Resultats />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
