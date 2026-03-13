import { useState, useEffect } from 'react';
import api from '../services/api';
import SkillCard from '../components/SkillCard';
import { sessionService } from '../services/sessionService';
import { SKILL_CATEGORIES } from '../utils/constants';
import { useAuth } from '../context/AuthContext';
import { Plus, Search, X, BookOpen } from 'lucide-react';

const Skills = () => {
  const { user } = useAuth();
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [showBookModal, setShowBookModal] = useState(null);
  const [bookTime, setBookTime] = useState('');
  const [bookLoading, setBookLoading] = useState(false);
  const [bookError, setBookError] = useState('');
  const [bookSuccess, setBookSuccess] = useState('');
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Technology',
    duration: 60,
    creditsRequired: 1,
  });
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState('');

  useEffect(() => {
    fetchSkills();
  }, [category, search]);

  const fetchSkills = async () => {
    setLoading(true);
    try {
      let url = '/skills?';
      if (category !== 'All') url += `category=${category}&`;
      if (search) url += `q=${search}`;
      const res = await api.get(url);
      setSkills(res.data.skills || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreateError('');
    setCreateLoading(true);
    try {
      await api.post('/skills', form);
      setShowCreate(false);
      setForm({ title: '', description: '', category: 'Technology', duration: 60, creditsRequired: 1 });
      fetchSkills();
    } catch (err) {
      setCreateError(err.response?.data?.message || 'Failed to create skill.');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleBook = async () => {
    if (!bookTime) { setBookError('Please select a date/time.'); return; }
    setBookError('');
    setBookLoading(true);
    try {
      await sessionService.create({ skillId: showBookModal._id, scheduledTime: bookTime });
      setBookSuccess('Session booked! Check your Sessions page.');
      setTimeout(() => { setShowBookModal(null); setBookSuccess(''); setBookTime(''); }, 2000);
    } catch (err) {
      setBookError(err.response?.data?.message || 'Failed to book session.');
    } finally {
      setBookLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Skills Marketplace</h1>
          <p className="text-gray-400 text-sm">Find and exchange skills with the community</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-gradient flex items-center gap-2">
          <Plus className="w-4 h-4" /> List a Skill
        </button>
      </div>

      {/* Search + filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search skills..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-11"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="input-field sm:w-48"
        >
          <option value="All">All Categories</option>
          {SKILL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Skills grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : skills.length === 0 ? (
        <div className="text-center py-20">
          <BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-lg font-medium">No skills found</p>
          <p className="text-gray-500 text-sm mt-1">Be the first to list a skill!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {skills.map((skill) => (
            <SkillCard key={skill._id} skill={skill} onBook={(s) => { setShowBookModal(s); setBookError(''); setBookSuccess(''); }} />
          ))}
        </div>
      )}

      {/* Create Skill Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="glass-card p-7 w-full max-w-md animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">List a New Skill</h2>
              <button onClick={() => setShowCreate(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            {createError && <div className="bg-red-900/30 border border-red-500/40 text-red-300 text-sm px-4 py-3 rounded-xl mb-4">{createError}</div>}
            <form onSubmit={handleCreate} className="space-y-4">
              <input type="text" placeholder="Skill title*" value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} required className="input-field" />
              <textarea placeholder="Description*" value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} required rows={3} className="input-field resize-none" />
              <select value={form.category} onChange={(e) => setForm({...form, category: e.target.value})} className="input-field">
                {SKILL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Duration (min)</label>
                  <input type="number" min={15} max={180} value={form.duration} onChange={(e) => setForm({...form, duration: parseInt(e.target.value)})} className="input-field" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Credits required</label>
                  <input type="number" min={1} max={10} value={form.creditsRequired} onChange={(e) => setForm({...form, creditsRequired: parseInt(e.target.value)})} className="input-field" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={createLoading} className="btn-gradient flex-1">
                  {createLoading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" /> : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Book Session Modal */}
      {showBookModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="glass-card p-7 w-full max-w-sm animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Book Session</h2>
              <button onClick={() => setShowBookModal(null)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <p className="text-gray-300 mb-1 font-medium">{showBookModal.title}</p>
            <p className="text-gray-400 text-sm mb-4">with {showBookModal.teacherId?.name}</p>
            {bookError && <div className="bg-red-900/30 border border-red-500/40 text-red-300 text-sm px-4 py-3 rounded-xl mb-4">{bookError}</div>}
            {bookSuccess && <div className="bg-green-900/30 border border-green-500/40 text-green-300 text-sm px-4 py-3 rounded-xl mb-4">{bookSuccess}</div>}
            <label className="text-xs text-gray-400 mb-2 block">Schedule Date & Time</label>
            <input type="datetime-local" value={bookTime} onChange={(e) => setBookTime(e.target.value)} className="input-field mb-5" />
            <div className="flex gap-3">
              <button onClick={() => setShowBookModal(null)} className="btn-secondary flex-1 text-sm">Cancel</button>
              <button onClick={handleBook} disabled={bookLoading} className="btn-gradient flex-1 text-sm">
                {bookLoading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" /> : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Skills;
