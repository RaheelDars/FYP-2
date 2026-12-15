import AuthLayout, { AuthField } from '../components/AuthLayout';
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { Mail, Lock } from 'lucide-react';
import { API_URL } from '../config';


const Login = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { state } = useLocation();
    const destination = /^\/(book\/|chat|dashboard|meetings)/.test(state?.from) ? state.from : '/dashboard';

    const { email, password } = formData;

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        try {
            const res = await axios.post(`${API_URL}/api/auth/login`, formData);

            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user)); // Store user info
            navigate(res.data.user.role === 'mentor' ? '/dashboard' : destination, { replace: true });
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        }
    };

    return (
        <AuthLayout error={error} state={state} onSubmit={onSubmit}>
            <AuthField icon={Mail} label="Email address" type="email" name="email" autoComplete="email"
                value={email} onChange={onChange} placeholder="you@example.com" />
            <AuthField icon={Lock} label="Password" type="password" name="password" autoComplete="current-password"
                value={password} onChange={onChange} placeholder="Enter your password">
                <Link to="/forgot-password" className="text-primary-700 hover:underline">Forgot password?</Link>
            </AuthField>
        </AuthLayout>
    );
};

export default Login;
