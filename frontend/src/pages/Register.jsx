import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../services/api';

export default function Register() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setSuccess('');
    try {
      await authApi.register({ username, email, password });
      setSuccess('Usuário registrado com sucesso. Faça login.');
      setTimeout(()=>navigate('/login'), 1000);
    } catch (err) {
      setError('Falha ao registrar. Verifique dados.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-md-6">
        <h3>Registrar</h3>
        {error && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}
        <form onSubmit={onSubmit}>
          <div className="mb-3">
            <label className="form-label">Usuário</label>
            <input className="form-control" value={username} onChange={(e)=>setUsername(e.target.value)} required />
          </div>
          <div className="mb-3">
            <label className="form-label">E-mail</label>
            <input type="email" className="form-control" value={email} onChange={(e)=>setEmail(e.target.value)} />
          </div>
          <div className="mb-3">
            <label className="form-label">Senha</label>
            <input type="password" className="form-control" value={password} onChange={(e)=>setPassword(e.target.value)} required />
          </div>
          <button disabled={loading} className="btn btn-primary">{loading ? 'Registrando...' : 'Registrar'}</button>
          <Link to="/login" className="btn btn-link ms-2">Login</Link>
        </form>
      </div>
    </div>
  );
}
