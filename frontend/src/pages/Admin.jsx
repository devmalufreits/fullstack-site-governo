import React, { useEffect, useState } from 'react';
import { inscriptionApi } from '../services/api';

export default function Admin() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ city: '', cpf: '' });

  const load = async () => {
    setLoading(true); setError('');
    try {
      const { data } = await inscriptionApi.list(filters);
      setItems(data);
    } catch (e) {
      setError('Falha ao carregar inscrições. Verifique se seu usuário é admin.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* initial load */ }, []);

  const onFilter = async (e) => {
    e.preventDefault();
    await load();
  };

  const downloadPdf = async (id) => {
    try {
      const res = await inscriptionApi.getPdf(id);
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `inscription_${id}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      alert('Falha ao baixar PDF');
    }
  };

  return (
    <div>
      <div className="hero d-flex align-items-center gap-2 mb-3">
        <i className="bi bi-shield-lock fs-3"></i>
        <div>
          <h5 className="m-0">Admin - Inscrições</h5>
          <small>Gerencie inscrições por cidade/CPF e gere PDFs.</small>
        </div>
      </div>
      <h3 className="visualmente-hidden">Admin - Inscrições</h3>
      <form className="row g-2 mb-3" onSubmit={onFilter}>
        <div className="col-auto">
          <div className="input-group">
            <span className="input-group-text"><i className="bi bi-geo-alt"></i></span>
            <input className="form-control" placeholder="Cidade" value={filters.city} onChange={e=>setFilters({...filters, city: e.target.value})} />
          </div>
        </div>
        <div className="col-auto">
          <div className="input-group">
            <span className="input-group-text"><i className="bi bi-credit-card-2-front"></i></span>
            <input className="form-control" placeholder="CPF" value={filters.cpf} onChange={e=>setFilters({...filters, cpf: e.target.value})} />
          </div>
        </div>
        <div className="col-auto">
          <button className="btn btn-primary" disabled={loading}><i className="bi bi-funnel me-1"></i>Filtrar</button>
        </div>
      </form>

      {loading && <div>Carregando...</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && (
        <div className="table-responsive">
          <table className="table table-striped">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nome</th>
                <th>CPF</th>
                <th>Cidade/UF</th>
                <th>Renda</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id}>
                  <td>{it.id}</td>
                  <td>{it.full_name}</td>
                  <td>{it.cpf}</td>
                  <td>{it.city}/{it.state}</td>
                  <td>R$ {it.individual_income}</td>
                  <td>
                    <button className="btn btn-sm btn-secondary" onClick={() => downloadPdf(it.id)}>
                      <i className="bi bi-filetype-pdf me-1"></i>PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
