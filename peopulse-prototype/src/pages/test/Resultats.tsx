import { useEffect, useState } from 'react';
import { Bouton, LienBouton } from '../../components/Bouton';
import { getResultStore, STEP_LABELS, TestSession, toCsv } from '../../test/resultStore';
import { MiseEnPageTest } from './MiseEnPageTest';

function telecharger(nom: string, contenu: string, type: string) {
  const url = URL.createObjectURL(new Blob([contenu], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nom;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const sec = (ms?: number) => (ms === undefined ? '·' : `${Math.round(ms / 1000)} s`);
const ouiNon = (v: boolean | null) => (v === null ? '·' : v ? 'Oui' : 'Non');

export function Resultats() {
  const [sessions, setSessions] = useState<TestSession[]>([]);
  const charger = () => getResultStore().list().then(setSessions);
  useEffect(() => { void charger(); }, []);

  const n = sessions.length;
  const premier = sessions.filter((s) => s.firstTry && s.success).length;
  const reussis = sessions.filter((s) => s.success).length;

  return (
    <MiseEnPageTest large>
      <h1 className="titre-h1">Résultats des tests</h1>
      <p className="mt-2 text-corps text-texte-secondaire">Les sessions enregistrées dans ce navigateur. Rien ne part sur un serveur.</p>

      <dl className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="carte px-6 py-5"><dt className="text-libelle text-texte-secondaire">Sessions</dt><dd className="texte-chiffre">{n}</dd></div>
        <div className="carte px-6 py-5"><dt className="text-libelle text-texte-secondaire">Tâche réussie</dt><dd className="texte-chiffre">{reussis} / {n}</dd></div>
        <div className="carte px-6 py-5"><dt className="text-libelle text-texte-secondaire">Envoyé du premier coup (North Star)</dt><dd className="texte-chiffre">{premier} / {n}</dd></div>
      </dl>

      <div className="mt-6 flex flex-wrap gap-3">
        <Bouton variante="secondaire" disabled={!n} onClick={() => telecharger('resultats-tests.json', JSON.stringify(sessions, null, 2), 'application/json')}>Exporter en JSON</Bouton>
        <Bouton variante="secondaire" disabled={!n} onClick={() => telecharger('resultats-tests.csv', toCsv(sessions), 'text/csv;charset=utf-8')}>Exporter en CSV</Bouton>
        <Bouton variante="fantome" disabled={!n} onClick={async () => { if (window.confirm('Effacer toutes les sessions de ce navigateur ?')) { await getResultStore().clear(); void charger(); } }}>Tout effacer</Bouton>
        <LienBouton variante="fantome" to="/test">Nouveau test</LienBouton>
      </div>

      <div className="mt-6 overflow-x-auto rounded-carte bg-fond-surface">
        <table className="w-full min-w-[900px] text-left text-petit">
          <caption className="sr-only">Une ligne par session de test</caption>
          <thead className="bg-gris-50 text-libelle text-texte-secondaire">
            <tr>
              {['Code', 'Date', 'Temps total', ...Object.values(STEP_LABELS), 'Réussite', 'Premier coup', 'Blocages vus', 'Retours', 'Erreurs', 'Clics', 'Facilité'].map((h) => (
                <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sessions.length === 0 && (
              <tr><td colSpan={14} className="px-4 py-8 text-center text-texte-secondaire">Pas encore de session. Lancez un test depuis la page « Participer à un test ».</td></tr>
            )}
            {sessions.map((s) => (
              <tr key={s.id} className="border-t border-gris-50 align-top">
                <th scope="row" className="px-4 py-3 font-semibold text-texte-principal">{s.participant}</th>
                <td className="px-4 py-3 whitespace-nowrap">{new Date(s.startedAt).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</td>
                <td className="px-4 py-3">{sec(s.totalMs)}</td>
                {Object.keys(STEP_LABELS).map((k) => <td key={k} className="px-4 py-3">{sec(s.steps[k] ?? 0)}</td>)}
                <td className="px-4 py-3">{ouiNon(s.success)}</td>
                <td className="px-4 py-3">{ouiNon(s.firstTry)}</td>
                <td className="px-4 py-3">{s.blockersSeen}</td>
                <td className="px-4 py-3">{s.backs}</td>
                <td className="px-4 py-3">{s.inputErrors}</td>
                <td className="px-4 py-3">{Object.values(s.clicks).reduce((a, b) => a + b, 0)}</td>
                <td className="px-4 py-3">{s.answers?.ease ?? '·'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </MiseEnPageTest>
  );
}
