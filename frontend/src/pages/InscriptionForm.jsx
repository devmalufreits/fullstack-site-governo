import React, { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { inscriptionApi } from '../services/api';
import { saveDraft, loadDraft, removeDraft, enqueueSync, isOnline } from '../utils/offline';

function uuidv4() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = (Math.random() * 16) | 0,
      v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export default function InscriptionForm() {
  const { register, handleSubmit, watch, setValue } = useForm();
  const [draftId, setDraftId] = useState(() => localStorage.getItem('currentDraftId') || uuidv4());
  const moradia = watch('housing_type');
  const renda = watch('individual_income');

  useEffect(() => {
    localStorage.setItem('currentDraftId', draftId);
    const existing = loadDraft(draftId);
    if (existing) {
      // carregar valores do rascunho
      Object.entries(existing).forEach(([k, v]) => {
        if (['family', 'benefits'].includes(k)) return; // simples, ignorar arrays complexos aqui
        try { setValue(k, v); } catch {}
      });
    }
  }, [draftId, setValue]);

  // auto-save simples
  const allValues = watch();
  useEffect(() => {
    const id = setTimeout(() => {
      saveDraft(draftId, allValues);
    }, 500);
    return () => clearTimeout(id);
  }, [allValues, draftId]);

  const onSubmit = async (data) => {
    // tipos numéricos
    const payload = {
      ...data,
      individual_income: Number(data.individual_income || 0),
      rent_value: Number(data.rent_value || 0),
      consent: !!data.consent,
    };
    try {
      if (isOnline()) {
        await inscriptionApi.create(payload);
      } else {
        enqueueSync({ action: 'create', payload });
      }
      removeDraft(draftId);
      alert('Inscrição enviada (ou enfileirada para sincronização).');
    } catch (e) {
      alert('Falha ao enviar. O rascunho foi mantido.');
    }
  };

  return (
    <div className="row">
      <div className="col-12">
        <div className="hero d-flex align-items-center gap-2 mb-4">
          <i className="bi bi-ui-checks-grid fs-3"></i>
          <div>
            <h5 className="m-0">Formulário de Inscrição</h5>
            <small>Preencha seus dados. Funciona offline e sincroniza depois!</small>
          </div>
        </div>
      </div>
      <div className="col-12 col-lg-10">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="card mb-3">
            <div className="card-header"><i className="bi bi-person-badge me-2"></i>Dados Pessoais</div>
            <div className="card-body row g-3">
              <div className="col-md-6">
                <label className="form-label">Nome completo</label>
                <input className="form-control" {...register('full_name', { required: true })} />
              </div>
              <div className="col-md-3">
                <label className="form-label">CPF</label>
                <input className="form-control" {...register('cpf', { required: true })} placeholder="000.000.000-00" />
              </div>
              <div className="col-md-3">
                <label className="form-label">Nascimento</label>
                <input type="date" className="form-control" {...register('birth_date')} />
              </div>
            </div>
          </div>

          <div className="card mb-3">
            <div className="card-header"><i className="bi bi-envelope-at me-2"></i>Contato</div>
            <div className="card-body row g-3">
              <div className="col-md-4">
                <label className="form-label">Telefone</label>
                <input className="form-control" {...register('phone', { required: true })} />
              </div>
              <div className="col-md-8">
                <label className="form-label">E-mail</label>
                <input type="email" className="form-control" {...register('email')} />
              </div>
            </div>
          </div>

          <div className="card mb-3">
            <div className="card-header"><i className="bi bi-geo-alt me-2"></i>Endereço</div>
            <div className="card-body row g-3">
              <div className="col-md-3">
                <label className="form-label">CEP</label>
                <input className="form-control" {...register('cep', { required: true })} />
              </div>
              <div className="col-md-6">
                <label className="form-label">Logradouro</label>
                <input className="form-control" {...register('street', { required: true })} />
              </div>
              <div className="col-md-3">
                <label className="form-label">Número</label>
                <input className="form-control" {...register('number', { required: true })} />
              </div>
              <div className="col-md-4">
                <label className="form-label">Complemento</label>
                <input className="form-control" {...register('complement')} />
              </div>
              <div className="col-md-4">
                <label className="form-label">Bairro</label>
                <input className="form-control" {...register('district', { required: true })} />
              </div>
              <div className="col-md-3">
                <label className="form-label">Cidade</label>
                <input className="form-control" {...register('city', { required: true })} />
              </div>
              <div className="col-md-1">
                <label className="form-label">UF</label>
                <input className="form-control" {...register('state', { required: true, maxLength: 2 })} />
              </div>
            </div>
          </div>

          <div className="card mb-3">
            <div className="card-header"><i className="bi bi-coin me-2"></i>Situação Socioeconômica</div>
            <div className="card-body row g-3">
              <div className="col-md-4">
                <label className="form-label">Renda Individual (R$)</label>
                <input type="number" step="0.01" className="form-control" {...register('individual_income', { valueAsNumber: true })} />
              </div>
              <div className="col-md-4">
                <label className="form-label">Tipo de Moradia</label>
                <select className="form-select" {...register('housing_type', { required: true })}>
                  <option value="">Selecione</option>
                  <option value="propria">Própria</option>
                  <option value="alugada">Alugada</option>
                  <option value="cedida">Cedida</option>
                  <option value="outra">Outra</option>
                </select>
              </div>
              {moradia === 'alugada' && (
                <div className="col-md-4">
                  <label className="form-label">Valor do Aluguel (R$)</label>
                  <input type="number" step="0.01" className="form-control" {...register('rent_value', { valueAsNumber: true })} />
                </div>
              )}
            </div>
          </div>

          <div className="form-check mb-3">
            <input className="form-check-input" type="checkbox" id="consent" {...register('consent', { required: true })} />
            <label className="form-check-label" htmlFor="consent">
              Declaro estar ciente e concordo com o tratamento dos meus dados (LGPD).
            </label>
          </div>

          <button className="btn btn-primary" type="submit"><i className="bi bi-send-check me-2"></i>Enviar Inscrição</button>
        </form>
      </div>
    </div>
  );
}
