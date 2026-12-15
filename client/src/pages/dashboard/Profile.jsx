import { displayName } from '../../displayName';
import { useState } from 'react';
import axios from 'axios';
import { API_URL } from '../../config';
import { Link, useOutletContext } from 'react-router-dom';
import { Award, User, CheckCircle, X, Edit3, Save, Plus, Mail, BookOpen, GraduationCap, ArrowRight, Star } from 'lucide-react';

function Info({ icon: Icon, label, value }) {
    return (
        <div className="flex items-start gap-3">
            <Icon size={17} className="mt-1 text-slate-500" />
            <div className="min-w-0">
                <dt className="text-xs text-slate-600">{label}</dt>
                <dd className="mt-1 font-medium text-sm text-slate-900">{value}</dd>
            </div>
        </div>
    );
}

function ProgressLink({ to, label, value, illustration }) {
    return (
        <Link to={to} className="group flex items-center gap-3 py-3.5 hover:text-primary-700">
            <img src={illustration} alt="" className="w-10 shrink-0" width="88" height="72" />
            <span className="flex-1 text-sm font-medium">{label}</span>
            <span className="flex items-center gap-2 font-bold tabular-nums text-primary-700">
                {value}<ArrowRight size={15} className="text-slate-400 group-hover:text-primary-600 motion-safe:transition-transform group-hover:translate-x-0.5" />
            </span>
        </Link>
    );
}

function editableFields(profile) {
    return {
        bio: profile?.bio || '',
        university: profile?.university || '',
        degree: profile?.degree || '',
        skillsInput: '',
        skills: profile?.skills || []
    };
}

export default function Profile() {
    const { user, profile, setProfile, upcomingSessions, completedCount, liveSessions } = useOutletContext();
    const isMentor = user.role === 'mentor';
    const name = displayName(user.name) || user.email;
    const initials = name.split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase();
    const [showEditProfile, setShowEditProfile] = useState(false);
    const [profileSaving, setProfileSaving] = useState(false);
    const [profileError, setProfileError] = useState('');
    const [profileSaved, setProfileSaved] = useState(false);
    const [profileForm, setProfileForm] = useState(() => editableFields(profile));

    function toggleEdit() {
        setProfileForm(editableFields(profile));
        setProfileError('');
        setProfileSaved(false);
        setShowEditProfile(!showEditProfile);
    }

    const handleSaveProfile = async () => {
        try {
            setProfileError('');
            setProfileSaving(true);
            const token = localStorage.getItem('token');
            const res = await axios.post(`${API_URL}/api/profile`, {
                bio: profileForm.bio,
                university: profileForm.university,
                degree: profileForm.degree,
                skills: [...new Set([...profileForm.skills, profileForm.skillsInput.trim()].filter(Boolean))],
                availability: profile?.availability || []
            }, { headers: { 'x-auth-token': token } });

            setProfile(res.data);
            setProfileForm(prev => ({ ...prev, skills: res.data.skills, skillsInput: '' }));
            setShowEditProfile(false);
            setProfileSaved(true);
            setTimeout(() => setProfileSaved(false), 3000);
        } catch (err) {
            setProfileError(err.response?.data?.message || 'Could not save profile. Please try again.');
        } finally {
            setProfileSaving(false);
        }
    };

    const handleAddSkill = () => {
        const skill = profileForm.skillsInput.trim();
        if (skill && !profileForm.skills.includes(skill)) {
            setProfileForm(prev => ({ ...prev, skills: [...prev.skills, skill], skillsInput: '' }));
        }
    };

    const handleRemoveSkill = (skillToRemove) => {
        setProfileForm(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skillToRemove) }));
    };

    const account = (
        <section className="card">
            <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
                <h2 className="text-xl font-semibold">Account details</h2>
                <img src="/account-details.svg" alt="" width="88" height="72" className="w-16" />
            </div>
            <dl className="space-y-5">
                <Info icon={Mail} label="Email" value={user.email} />
                <Info icon={BookOpen} label="Account type" value={<span className="capitalize">{user.role}</span>} />
                <Info icon={User} label="Gender" value={<span className="capitalize">{user.gender || 'Not specified'}</span>} />
            </dl>
        </section>
    );

    const progress = (
        <section className="card">
            <h2 className="text-xl font-semibold border-b border-slate-100 pb-4">{isMentor ? 'Mentoring activity' : 'My learning'}</h2>
            <div className="divide-y divide-slate-100">
                {liveSessions.length > 0 && <ProgressLink to="/meetings" illustration="/video-meeting.svg" label="In session" value={liveSessions.length} />}
                <ProgressLink to="/dashboard/sessions" illustration="/upcoming.svg" label="Upcoming sessions" value={upcomingSessions.length} />
                <ProgressLink to="/dashboard/activity" illustration="/completed.svg" label="Completed sessions" value={completedCount} />
                {isMentor && profile && <ProgressLink to="/dashboard/rewards" illustration="/rewards.svg" label="Available XP" value={profile.points + ' XP'} />}
            </div>
        </section>
    );

    return (
        <div className="space-y-5">
            <header className="welcome-panel">
                <div className="flex items-center gap-4 sm:gap-6 min-w-0 flex-1">
                    <span aria-hidden="true" className="grid place-items-center shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white text-primary-700 ring-4 ring-white/20 text-2xl sm:text-3xl font-heading font-bold">
                        {initials}
                    </span>
                    <div className="min-w-0">
                        <p className="uppercase tracking-widest text-primary-100 font-semibold text-xs mb-1">My Profile</p>
                        <h1 className="text-2xl sm:text-3xl font-bold">{name}</h1>
                        <div className="flex items-center gap-x-3 gap-y-2 flex-wrap mt-2 text-xs">
                            <span className="capitalize bg-white/15 border border-white/20 px-2.5 py-1 rounded-full font-semibold">{user.role}</span>
                            {isMentor && profile?.level && <span className="inline-flex items-center gap-1"><Award size={15} />{profile.level}</span>}
                        </div>
                    </div>
                </div>
                <img src="/profile-books.svg" alt="" width="156" height="104"
                    className="w-20 sm:w-28 lg:w-36 shrink-0 sm:mr-[5%] max-[360px]:w-14" />
                {isMentor ? (
                    <button onClick={toggleEdit} disabled={profileSaving} className="btn-secondary w-full sm:w-auto">
                        {showEditProfile ? <X size={16} /> : <Edit3 size={16} />}
                        {showEditProfile ? 'Cancel' : 'Edit Profile'}
                    </button>
                ) : <Link to="/find-mentor" className="btn-secondary w-full sm:w-auto">Find a Mentor <ArrowRight size={16} /></Link>}
            </header>

            <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_19rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
                <div className="space-y-5">
                    {isMentor ? (
                        <section className="card">
                            <div className="flex items-center flex-wrap justify-between gap-3 mb-5">
                                <h2 className="section-heading !mb-0"><GraduationCap />{showEditProfile ? 'Edit mentor profile' : 'Mentor profile'}</h2>
                                {!showEditProfile && profile?.reviewCount > 0 && (
                                    <span className="inline-flex items-center gap-1.5 text-sm text-slate-700">
                                        <Star size={16} className="text-amber-600 fill-amber-300" />{profile.rating.toFixed(1)} ({profile.reviewCount} {profile.reviewCount === 1 ? 'review' : 'reviews'})
                                    </span>
                                )}
                            </div>
                            {profileError && <p role="alert" className="text-red-700">{profileError}</p>}
                            {profileSaved && (
                                <div role="status" className="mb-3 bg-green-50 border border-green-200 text-green-800 text-sm px-4 py-2 rounded-lg flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4" /> Profile saved successfully!
                                </div>
                            )}

                            {showEditProfile ? (
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-slate-700 text-sm font-semibold block mb-2" htmlFor="bio">Bio</label>
                                        <textarea
                                            rows={3}
                                            id="bio" value={profileForm.bio}
                                            onChange={e => setProfileForm(p => ({ ...p, bio: e.target.value }))}
                                            placeholder="Tell learners about yourself..."
                                            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-slate-700 text-sm font-semibold block mb-2" htmlFor="university">University</label>
                                        <input
                                            type="text"
                                            id="university" value={profileForm.university}
                                            onChange={e => setProfileForm(p => ({ ...p, university: e.target.value }))}
                                            placeholder="e.g. FAST NUCES, NUST..."
                                            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-300"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-slate-700 text-sm font-semibold block mb-2" htmlFor="degree">Degree / Field</label>
                                        <input
                                            type="text"
                                            id="degree" value={profileForm.degree}
                                            onChange={e => setProfileForm(p => ({ ...p, degree: e.target.value }))}
                                            placeholder="e.g. BS Computer Science..."
                                            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-300"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-slate-700 text-sm font-semibold block mb-2" htmlFor="skillsInput">Skills</label>
                                        <div className="flex flex-wrap gap-2 mb-2">
                                            {profileForm.skills.map((skill, i) => (
                                                <span key={i} className="flex items-center gap-1 bg-primary-50 text-primary-700 px-3 py-1 rounded-full text-xs font-bold">
                                                    {skill}
                                                    <button aria-label={'Remove ' + skill} onClick={() => handleRemoveSkill(skill)} className="hover:text-red-600 ml-1">
                                                        <X className="w-3 h-3" />
                                                    </button>
                                                </span>
                                            ))}
                                        </div>
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                id="skillsInput" value={profileForm.skillsInput}
                                                onChange={e => setProfileForm(p => ({ ...p, skillsInput: e.target.value }))}
                                                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                                                placeholder="Add a skill & press Enter"
                                                className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-300"
                                            />
                                            <button aria-label="Add skill" onClick={handleAddSkill} className="bg-primary-600 text-white px-3 py-2 rounded-xl hover:bg-primary-700 transition-colors">
                                                <Plus className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                    <button
                                        onClick={handleSaveProfile}
                                        disabled={profileSaving}
                                        className="btn-primary disabled:opacity-60"
                                    >
                                        {profileSaving ? (
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        ) : (
                                            <Save className="w-4 h-4" />
                                        )}
                                        {profileSaving ? 'Saving...' : 'Save Profile'}
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    <div>
                                        <h3 className="text-base mb-2">About me</h3>
                                        <p className="text-sm text-slate-600 leading-6 whitespace-pre-wrap">{profile?.bio || 'Add a short introduction so learners know how you can help.'}</p>
                                    </div>
                                    <dl className="grid sm:grid-cols-2 gap-5 rounded-xl p-4 bg-slate-50 border border-slate-100">
                                        <Info icon={GraduationCap} label="University" value={profile?.university || 'Not added'} />
                                        <Info icon={BookOpen} label="Degree / Field" value={profile?.degree || 'Not added'} />
                                    </dl>
                                    <div>
                                        <h3 className="text-base mb-3">Skills</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {profile?.skills?.length ? profile.skills.map(skill => (
                                                <span key={skill} className="bg-primary-50 text-primary-700 font-medium border border-primary-100 px-3 py-1.5 rounded-lg text-sm">{skill}</span>
                                            )) : <p className="text-sm text-slate-500">Add skills to help learners find you.</p>}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </section>
                    ) : account}
                </div>
                <div className="space-y-5">
                    {isMentor && account}
                    {progress}
                </div>
            </div>
        </div>
    );
}
