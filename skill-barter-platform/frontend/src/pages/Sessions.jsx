import { useState, useEffect } from 'react';
import { sessionService } from '../services/sessionService';
import SessionCard from '../components/SessionCard';
import { Calendar } from 'lucide-react';

const TABS = [
  { label: 'All', value: '' },
  { label: 'Scheduled', value: 'scheduled' },
  { label: 'Live', value: 'live' },
  { label: 'Completed', value: 'completed' },
  { label: 'Cancelled', value: 'cancelled' },
];

const Sessions = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetchSessions();
  }, [tab]);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const data = await sessionService.getAll(tab || undefined);
      setSessions(data.sessions || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (id) => {
    try {
      await sessionService.update(id, { status: 'completed' });
      setMsg('✅ Session marked as completed! Credits transferred.');
      fetchSessions();
      setTimeout(() => setMsg(''), 4000);
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Failed to complete session.'));
      setTimeout(() => setMsg(''), 4000);
    }
  };

  const handleCancel = async (id) => {
    try {
      await sessionService.update(id, { status: 'cancelled' });
      setMsg('Session cancelled.');
      fetchSessions();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Failed to cancel.'));
      setTimeout(() => setMsg(''), 3000);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">My Sessions</h1>
        <p className="text-gray-400 text-sm">Manage your scheduled and past sessions</p>
      </div>

      {/* Status msg */}
      {msg && (
        <div className={`px-4 py-3 rounded-xl text-sm font-medium ${msg.startsWith('✅') ? 'bg-green-900/30 border border-green-500/40 text-green-300' : 'bg-red-900/30 border border-red-500/40 text-red-300'}`}>
          {msg}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {TABS.map(({ label, value }) => (
          <button
            key={value}
            onClick={() => setTab(value)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              tab === value
                ? 'bg-primary-600 text-white'
                : 'glass-card text-gray-400 hover:text-white hover:bg-white/10'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Sessions */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : sessions.length === 0 ? (
        <div className="text-center py-20">
          <Calendar className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-lg font-medium">No sessions found</p>
          <p className="text-gray-500 text-sm mt-1">Browse the Skills marketplace to book a session</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {sessions.map((session) => (
            <SessionCard
              key={session._id}
              session={session}
              onComplete={handleComplete}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Sessions;
