import AuthLayout, { AuthField } from '../components/AuthLayout';
import { useState } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { User, Mail, Lock, Users, GraduationCap, BookOpen } from 'lucide-react';
import { API_URL } from '../config';

const Register = () => {
    const [params] = useSearchParams();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        gender: '',
        role: params.get('role') === 'mentor' ? 'mentor' : 'learner'
    });
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { state } = useLocation();
    const destination = /^\/(book\/|chat|dashboard|meetings)/.test(state?.from) ? state.from : '/dashboard';

    const { name, email, password, gender, role } = formData;

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        setError('');

        try {
            const res = await axios.post(`${API_URL}/api/auth/register`, formData);
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            navigate(destination, { replace: true });
        } catch (err) {
            if (!err.response) {
                setError('Cannot connect to server. Please make sure the backend is running.');
            } else {
                setError(err.response.data.message || err.response.data);
            }
        }
    };

    return (
        <AuthLayout role={role} error={error} state={state} onSubmit={onSubmit}>
            <fieldset>
                <legend className="sr-only">Join as</legend>
                <div className="grid grid-cols-2 gap-1 bg-slate-100 rounded-xl p-1">
                    {['learner', 'mentor'].map(option => {
                        const Icon = option === 'learner' ? BookOpen : GraduationCap;
                        return (
                            <label key={option} className={`flex items-center justify-center gap-2 h-10 text-sm font-semibold rounded-lg cursor-pointer transition-colors duration-200 focus-within:ring-2 focus-within:ring-primary-300 ${role === option
                                ? 'bg-white text-primary-700 shadow-sm ring-1 ring-slate-200'
                                : 'text-slate-600 hover:text-slate-900'}`}>
                                <input type="radio" name="role" value={option} checked={role === option} onChange={onChange} className="sr-only" />
                                <Icon size={18} />
                                {option === 'learner' ? 'Learner' : 'Mentor'}
                            </label>
                        );
                    })}
                </div>
            </fieldset>
            <AuthField icon={User} label="Full name" type="text" name="name" autoComplete="name"
                value={name} onChange={onChange} placeholder="Your full name" />
            <AuthField icon={Mail} label="Email address" type="email" name="email" autoComplete="email"
                value={email} onChange={onChange} placeholder="you@example.com" />
            <AuthField icon={Lock} label="Password" type="password" name="password" autoComplete="new-password"
                value={password} onChange={onChange} placeholder="Create a password" />
            <AuthField icon={Users} label="Gender" type="select" name="gender" value={gender} onChange={onChange} />
        </AuthLayout>
    );
};

export default Register;
