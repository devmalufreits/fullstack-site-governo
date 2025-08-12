import React, { useEffect, useState } from 'react';
import { inscriptionApi } from '../services/api';

export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true); setError('');
      try {
        const { data } = await inscriptionApi.list();
        setItems(data);
      } catch (e) {
        setError('Falha ao carregar suas inscrições.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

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

  if (loading) return <div>Carregando...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <div>
      <div className="hero d-flex align-items-center gap-2 mb-3">
        <i className="bi bi-speedometer2 fs-3"></i>
        <div>
          <h5 className="m-0">Minhas Inscrições</h5>
          <small>Acompanhe suas inscrições e baixe o PDF.</small>
        </div>
      </div>
      <h3 className="visually-hidden">Minhas Inscrições</h3>
      {items.length === 0 && <div>Nenhum registro ainda. Preencha o <a href="/form">formulário</a>.</div>}
      {items.length > 0 && (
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
