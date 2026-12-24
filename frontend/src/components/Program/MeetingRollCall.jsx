import { useState, useEffect, useCallback, useMemo } from 'react';
import { Check, X, Smile, Frown, Users, Mail } from 'lucide-react';
import MemberController from '../../controllers/MemberController';
import MeetingFeedbackController from '../../controllers/MeetingFeedbackController';
import { useAuth } from '../Auth/AuthContext';
import { useToast } from '../UI/Toast';
import {
  CYCLE_MONTHS, CYCLE_MONTHS_FULL, getCurrentCycleMonth,
  getCycleYear, getRecordYear,
} from '../../utils/cycleMonth';
import LoadingSpinner from '../UI/LoadingSpinner';

const MeetingRollCall = ({ isSecretary }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [members, setMembers] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [satisfaction, setSatisfaction] = useState('satisfait');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sendingReminders, setSendingReminders] = useState(false);
  const [presenceUpdating, setPresenceUpdating] = useState(null);

  const currentMonth = getCurrentCycleMonth();
  const cycleYear = getCycleYear();

  const loadData = useCallback(async () => {
    setMembers(MemberController.getAllMembers());
    setFeedback(await MeetingFeedbackController.getAll());
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const myEntry = useMemo(
    () => feedback.find((f) =>
      f.memberId === user?.id &&
      f.month === currentMonth &&
      getRecordYear(f) === cycleYear
    ),
    [feedback, user, currentMonth, cycleYear]
  );
  const hasGivenMyOpinion = myEntry?.satisfaction != null;

  useEffect(() => {
    if (myEntry) {
      setSatisfaction(myEntry.satisfaction || 'satisfait');
      setComment(myEntry.comment || '');
    }
  }, [myEntry]);

  const currentEntries = useMemo(
    () => feedback.filter((f) => f.month === currentMonth && getRecordYear(f) === cycleYear),
    [feedback, currentMonth, cycleYear]
  );

  const archiveMonths = useMemo(() => {
    const months = [...new Set(
      feedback
        .filter((f) => getRecordYear(f) === cycleYear)
        .map((f) => f.month)
    )].filter((m) => m !== currentMonth);
    return months.sort((a, b) => CYCLE_MONTHS.indexOf(a) - CYCLE_MONTHS.indexOf(b)).reverse();
  }, [feedback, currentMonth, cycleYear]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const result = await MeetingFeedbackController.submitMine({ satisfaction, comment });
    setSubmitting(false);
    if (result.success) {
      await loadData();
    } else {
      alert(result.error || "Erreur lors de l'enregistrement");
    }
  };

  const handleSetPresence = async (memberId, present) => {
    setPresenceUpdating(memberId);
    const result = await MeetingFeedbackController.setPresence(memberId, present);
    setPresenceUpdating(null);
    if (result.success) {
      await loadData();
    } else {
      alert(result.error || "Erreur lors de l'enregistrement de la présence");
    }
  };

  const handleSendReminders = async () => {
    setSendingReminders(true);
    const result = await MeetingFeedbackController.sendReminders();
    setSendingReminders(false);
    if (result.success) {
      if (result.pendingCount === 0) {
        showToast('Tous les membres ont déjà donné leur avis ce mois-ci.', 'info');
      } else if (result.failed?.length) {
        showToast(
          `${result.sent}/${result.pendingCount} rappel(s) envoyé(s) — ${result.failed.length} échec(s) (configuration email).`,
          'warning',
          6000
        );
      } else {
        showToast(`${result.sent} rappel(s) envoyé(s) par email.`, 'success');
      }
    } else {
      showToast(result.error || "Erreur lors de l'envoi des rappels", 'error');
    }
  };

  const renderTable = (entries, { editablePresence = false } = {}) => (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-navy text-white">
            <th className="px-4 py-3 text-left">Membre</th>
            <th className="px-4 py-3 text-center">Présence</th>
            <th className="px-4 py-3 text-center">Satisfaction</th>
            <th className="px-4 py-3 text-left">Avis</th>
          </tr>
        </thead>
        <tbody>
          {members.map((m) => {
            const entry = entries.find((f) => f.memberId === m.accountId);
            return (
              <tr key={m.id} className="border-b border-gray-100">
                <td className="px-4 py-3 font-medium">{m.name}</td>
                <td className="px-4 py-3 text-center">
                  {editablePresence ? (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        disabled={presenceUpdating === m.accountId}
                        onClick={() => handleSetPresence(m.accountId, true)}
                        className={`px-2 py-1 rounded text-xs flex items-center gap-1 disabled:opacity-60 ${
                          entry?.present === true ? 'bg-green-600 text-white' : 'bg-green-100 text-green-700'
                        }`}
                      >
                        <Check size={12} /> Présent
                      </button>
                      <button
                        type="button"
                        disabled={presenceUpdating === m.accountId}
                        onClick={() => handleSetPresence(m.accountId, false)}
                        className={`px-2 py-1 rounded text-xs flex items-center gap-1 disabled:opacity-60 ${
                          entry?.present === false ? 'bg-red-600 text-white' : 'bg-red-100 text-red-700'
                        }`}
                      >
                        <X size={12} /> Absent
                      </button>
                    </div>
                  ) : entry?.present === true ? (
                    <span className="inline-flex items-center gap-1 text-green-600"><Check size={14} /> Présent</span>
                  ) : entry?.present === false ? (
                    <span className="inline-flex items-center gap-1 text-red-500"><X size={14} /> Absent</span>
                  ) : (
                    <span className="text-gray-400">En attente</span>
                  )}
                </td>
                <td className="px-4 py-3 text-center">
                  {entry?.satisfaction === 'satisfait' && <Smile size={16} className="inline text-green-600" />}
                  {entry?.satisfaction === 'insatisfait' && <Frown size={16} className="inline text-red-500" />}
                  {!entry?.satisfaction && <span className="text-gray-400">—</span>}
                </td>
                <td className="px-4 py-3 text-gray-600">{entry?.comment || '—'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  if (loading) {
    return <LoadingSpinner label="Chargement des présences…" />;
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
        <div className="flex items-center gap-2">
          <Users size={20} className="text-gold" />
          <h3 className="font-playfair text-lg font-bold text-navy">Présence & avis des réunions mensuelles</h3>
        </div>
        {isSecretary && currentMonth && (
          <button
            onClick={handleSendReminders}
            disabled={sendingReminders}
            className="btn-outline flex items-center gap-2 text-sm disabled:opacity-60"
          >
            <Mail size={14} /> {sendingReminders ? 'Envoi…' : "Rappel par email"}
          </button>
        )}
      </div>

      {currentMonth ? (
        <>
          <p className="text-sm text-gray-500 mb-4">
            Réunion de {CYCLE_MONTHS_FULL[currentMonth]} — chaque membre donne son avis ci-dessous ; la présence
            est constatée par le secrétaire, qui anime l'appel.
          </p>
          {renderTable(currentEntries, { editablePresence: isSecretary })}

          <form onSubmit={handleSubmit} className="mt-6 pt-6 border-t space-y-4">
            <h4 className="font-semibold text-navy">Votre avis — {CYCLE_MONTHS_FULL[currentMonth]}</h4>
            <div className="flex items-center gap-3 text-sm">
              <span>Satisfaction :</span>
              <label className="flex items-center gap-1">
                <input
                  type="radio"
                  name="satisfaction"
                  value="satisfait"
                  checked={satisfaction === 'satisfait'}
                  onChange={() => setSatisfaction('satisfait')}
                />
                <Smile size={16} className="text-green-600" /> Satisfait(e)
              </label>
              <label className="flex items-center gap-1">
                <input
                  type="radio"
                  name="satisfaction"
                  value="insatisfait"
                  checked={satisfaction === 'insatisfait'}
                  onChange={() => setSatisfaction('insatisfait')}
                />
                <Frown size={16} className="text-red-500" /> Insatisfait(e)
              </label>
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Votre avis sur la réunion (optionnel)</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="input"
                rows={2}
                placeholder="Remarques, suggestions…"
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-gold disabled:opacity-60">
              {submitting ? 'Enregistrement…' : hasGivenMyOpinion ? 'Mettre à jour mon avis' : 'Donner mon avis'}
            </button>
          </form>
        </>
      ) : (
        <p className="text-sm text-gray-500">
          Aucune réunion mensuelle ouverte actuellement (hors phase pilote juin–novembre).
        </p>
      )}

      {archiveMonths.length > 0 && (
        <div className="mt-8 pt-6 border-t">
          <h4 className="font-semibold text-navy mb-4">Archives des mois précédents</h4>
          <div className="space-y-3">
            {archiveMonths.map((month) => (
              <details key={month} className="bg-gray-50 rounded-lg p-3">
                <summary className="cursor-pointer font-medium text-navy">{CYCLE_MONTHS_FULL[month]}</summary>
                <div className="mt-3">{renderTable(feedback.filter((f) =>
                  f.month === month && getRecordYear(f) === cycleYear
                ))}</div>
              </details>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MeetingRollCall;
