import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/userService';
import TrustScoreWidget from '../components/TrustScoreWidget';
import CreditWidget from '../components/CreditWidget';
import { getTrustLevel } from '../utils/helpers';
import { Shield, CheckCircle2, Edit3, Plus, X } from 'lucide-react';

const Profile = () => {
  const { id } = useParams();
  const { user: currentUser, updateUser } = useAuth();
  const navigate = useNavigate();
  const isOwn = !id || id === currentUser?._id;
  const [profileUser, setProfileUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', bio: '', skillsOffered: [], skillsWanted: [] });
  const [newSkillOffered, setNewSkillOffered] = useState('');
  const [newSkillWanted, setNewSkillWanted] = useState('');
  const [saveLoading, setSaveLoading] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    loadProfile();
  }, [id]);

  const loadProfile = async () => {
    setLoading(true);
    try {
      if (isOwn) {
        const data = await userService.getMe();
        setProfileUser(data.user);
        setForm({ name: data.user.name, bio: data.user.bio || '', skillsOffered: data.user.skillsOffered || [], skillsWanted: data.user.skillsWanted || [] });
      } else {
        const data = await userService.getById(id);
        setProfileUser(data.user);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('bio', form.bio);
      form.skillsOffered.forEach((s) => formData.append('skillsOffered[]', s));
      form.skillsWanted.forEach((s) => formData.append('skillsWanted[]', s));

      const data = await userService.update(formData);
      setProfileUser(data.user);
      updateUser(data.user);
      setEditing(false);
      setMsg('Profile updated!');
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      setMsg('Failed to update.');
    } finally {
      setSaveLoading(false);
    }
  };

  const addSkillOffered = () => {
    if (newSkillOffered.trim() && !form.skillsOffered.includes(newSkillOffered.trim())) {
      setForm({ ...form, skillsOffered: [...form.skillsOffered, newSkillOffered.trim()] });
      setNewSkillOffered('');
    }
  };
  const addSkillWanted = () => {
    if (newSkillWanted.trim() && !form.skillsWanted.includes(newSkillWanted.trim())) {
      setForm({ ...form, skillsWanted: [...form.skillsWanted, newSkillWanted.trim()] });
      setNewSkillWanted('');
    }
  };

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!profileUser) return <div className="text-center py-20 text-gray-400">User not found.</div>;

  const trustLevel = getTrustLevel(profileUser.trustScore);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Profile header card */}
      <div className="glass-card p-8">
        <div className="flex flex-col sm:flex-row gap-6 items-start">
          {/* Avatar */}
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center text-4xl font-black text-white flex-shrink-0 shadow-lg shadow-primary-500/30 overflow-hidden">
            {profileUser.profileImage ? (
              <img src={profileUser.profileImage} alt="" className="w-full h-full object-cover" />
            ) : (
              profileUser.name?.charAt(0)?.toUpperCase()
            )}
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-black text-white">{profileUser.name}</h1>
              <span className={`trust-badge ${
                trustLevel.label === 'Newcomer' ? 'badge-l0' :
                trustLevel.label === 'Learner' ? 'badge-l1' :
                trustLevel.label === 'Skilled' ? 'badge-l2' :
                trustLevel.label === 'Expert' ? 'badge-l3' : 'badge-l4'
              } flex items-center gap-1`}>
                <Shield className="w-3 h-3" /> {trustLevel.level} · {trustLevel.label}
              </span>
              {profileUser.verificationStatus?.idVerified && (
                <span className="flex items-center gap-1 text-xs text-green-400 bg-green-900/30 px-2 py-1 rounded-full">
                  <CheckCircle2 className="w-3 h-3" /> Verified
                </span>
              )}
            </div>
            <p className="text-gray-400 text-sm mt-1">{profileUser.email}</p>
            {profileUser.bio && <p className="text-gray-300 mt-3 text-sm">{profileUser.bio}</p>}

            {/* Stats row */}
            <div className="flex gap-6 mt-4 text-center">
              <div>
                <p className="text-2xl font-black text-white">{profileUser.sessionsCompleted}</p>
                <p className="text-xs text-gray-500">Sessions</p>
              </div>
              <div>
                <p className="text-2xl font-black text-amber-400">{profileUser.credits}</p>
                <p className="text-xs text-gray-500">Credits</p>
              </div>
              <div>
                <p className="text-2xl font-black text-primary-400">{profileUser.trustScore}</p>
                <p className="text-xs text-gray-500">Trust</p>
              </div>
            </div>
          </div>

          {isOwn && (
            <button onClick={() => setEditing(true)} className="btn-secondary flex items-center gap-2 text-sm">
              <Edit3 className="w-4 h-4" /> Edit
            </button>
          )}
        </div>
      </div>

      {/* Msg */}
      {msg && <div className="bg-green-900/30 border border-green-500/40 text-green-300 text-sm px-4 py-3 rounded-xl">{msg}</div>}

      {/* Skills section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="glass-card p-5">
          <h2 className="font-bold text-white mb-3">🎓 Skills I Teach</h2>
          <div className="flex flex-wrap gap-2">
            {(profileUser.skillsOffered || []).length === 0
              ? <p className="text-gray-500 text-sm">No skills listed yet</p>
              : profileUser.skillsOffered.map((s) => (
                  <span key={s} className="text-xs bg-primary-900/40 border border-primary-500/30 text-primary-300 px-3 py-1.5 rounded-full">{s}</span>
                ))
            }
          </div>
        </div>
        <div className="glass-card p-5">
          <h2 className="font-bold text-white mb-3">📚 Skills I Want</h2>
          <div className="flex flex-wrap gap-2">
            {(profileUser.skillsWanted || []).length === 0
              ? <p className="text-gray-500 text-sm">No wishes listed yet</p>
              : profileUser.skillsWanted.map((s) => (
                  <span key={s} className="text-xs bg-purple-900/40 border border-purple-500/30 text-purple-300 px-3 py-1.5 rounded-full">{s}</span>
                ))
            }
          </div>
        </div>
      </div>

      {/* Trust + Credit widgets for own profile */}
      {isOwn && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <TrustScoreWidget score={profileUser.trustScore} />
          <CreditWidget credits={profileUser.credits} />
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="glass-card p-7 w-full max-w-lg animate-slide-up overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Edit Profile</h2>
              <button onClick={() => setEditing(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Full Name</label>
                <input value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="input-field" placeholder="Your name" />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Bio</label>
                <textarea value={form.bio} onChange={(e) => setForm({...form, bio: e.target.value})} rows={3} className="input-field resize-none" placeholder="Tell people about yourself..." />
              </div>

              {/* Skills Offered */}
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Skills I Teach</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {form.skillsOffered.map((s) => (
                    <span key={s} className="flex items-center gap-1 text-xs bg-primary-900/40 border border-primary-500/30 text-primary-300 px-2 py-1 rounded-full">
                      {s} <button type="button" onClick={() => setForm({...form, skillsOffered: form.skillsOffered.filter(x=>x!==s)})}><X className="w-3 h-3" /></button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input value={newSkillOffered} onChange={(e) => setNewSkillOffered(e.target.value)} onKeyDown={(e) => e.key==='Enter' && (e.preventDefault(), addSkillOffered())} placeholder="Add skill..." className="input-field flex-1 text-sm" />
                  <button type="button" onClick={addSkillOffered} className="btn-secondary px-3"><Plus className="w-4 h-4" /></button>
                </div>
              </div>

              {/* Skills Wanted */}
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Skills I Want to Learn</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {form.skillsWanted.map((s) => (
                    <span key={s} className="flex items-center gap-1 text-xs bg-purple-900/40 border border-purple-500/30 text-purple-300 px-2 py-1 rounded-full">
                      {s} <button type="button" onClick={() => setForm({...form, skillsWanted: form.skillsWanted.filter(x=>x!==s)})}><X className="w-3 h-3" /></button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input value={newSkillWanted} onChange={(e) => setNewSkillWanted(e.target.value)} onKeyDown={(e) => e.key==='Enter' && (e.preventDefault(), addSkillWanted())} placeholder="Add wish..." className="input-field flex-1 text-sm" />
                  <button type="button" onClick={addSkillWanted} className="btn-secondary px-3"><Plus className="w-4 h-4" /></button>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setEditing(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={saveLoading} className="btn-gradient flex-1">
                  {saveLoading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" /> : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
