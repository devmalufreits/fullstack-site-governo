# Escopo de Campos do Formulário de Inscrição

Este documento define os campos do cadastro de beneficiários e da inscrição no programa social.

## 1. Dados Pessoais
- Nome completo (string) — obrigatório
- CPF (string, 11 dígitos) — obrigatório, único, validar formato
- RG (string) — opcional
- Data de nascimento (date) — obrigatório
- Idade (number) — derivado de data de nascimento (validação >= 0)
- Sexo/Gênero (enum: feminino, masculino, outro, prefiro não declarar) — opcional
- Estado civil (enum: solteiro, casado, união estável, divorciado, viúvo) — opcional
- Nome da mãe (string) — opcional

## 2. Contato
- Telefone (string) — obrigatório, validar DDD
- E-mail (string) — opcional, validar formato

## 3. Endereço
- CEP (string) — obrigatório, validar formato
- Logradouro (string) — obrigatório
- Número (string) — obrigatório
- Complemento (string) — opcional
- Bairro (string) — obrigatório
- Cidade (string) — obrigatório
- Estado (UF, enum) — obrigatório

## 4. Situação Socioeconômica
- Escolaridade (enum) — opcional
- Ocupação/Profissão (string) — opcional
- Renda individual (number, R$) — obrigatório (>= 0)
- Situação de moradia (enum: própria, alugada, cedida, outra) — obrigatório
- Valor do aluguel (number, R$) — obrigatório se moradia = alugada
- Condições de moradia (booleanos): água, esgoto, energia elétrica, coleta de lixo — opcionais

## 5. Composição Familiar
Lista de membros (0..N), cada item com:
- Nome (string) — obrigatório
- Parentesco (string/enum) — obrigatório
- Idade (number) — obrigatório
- Escolaridade (enum) — opcional
- Ocupação (string) — opcional
- Renda (number, R$) — obrigatório (>= 0)

Campos agregados:
- Renda familiar total (number, R$) — somatória das rendas
- Número de dependentes (number) — derivado

## 6. Benefícios e Necessidades
- Benefícios já recebidos (lista de enum/string): Bolsa Família, BPC, outros — opcional
- Necessidades especiais/deficiência (string) — opcional
- Situação de vulnerabilidade (texto curto) — opcional

## 7. Documentos (fase futura)
- Upload de documentos (RG, CPF, comprovante endereço) — escopo futuro; não bloquear Fase 2/3

## 8. Consentimento e LGPD
- Consentimento para tratamento de dados (checkbox boolean) — obrigatório
- Aceite de termos de uso e política de privacidade (checkbox) — obrigatório

## 9. Observações para Validação no Frontend
- Máscaras: CPF, CEP, telefone
- Campos condicionais: valor do aluguel depende de moradia = alugada
- Cálculos automáticos: idade, renda total familiar
- Acessibilidade: labels, aria-attributes, foco e navegação por teclado

## 10. Mapeamento para Backend (Django)
- Model `User` (extensão): campos mínimos de autenticação
- Model `Inscription`:
  - user (FK -> User)
  - dados_pessoais (JSON ou campos atômicos)
  - endereco_* (campos atômicos)
  - socioeconomico_* (campos atômicos)
  - composicao_familiar (JSON list)
  - beneficios (JSON list)
  - consentimento (bool)
  - created_at / updated_at (DateTime)

## 11. PDFs
- Gerar PDF com: identificação, endereço, resumo socioeconômico, composição familiar, declarações e data/assinatura.
