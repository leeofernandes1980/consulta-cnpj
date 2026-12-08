// Dados de EXEMPLO, totalmente ficticios: nao representam empresa nem pessoa real.
// O CNPJ e invalido de proposito, para nunca coincidir com um cadastro existente.
export const DEMO_COMPANY = {
  cnpj: "99999999999999",
  razao_social: "EMPRESA EXEMPLO LTDA (DADOS FICTICIOS)",
  nome_fantasia: "EXEMPLO",
  capital_social: "100000.00",
  porte: { id: "05", descricao: "DEMAIS" },
  natureza_juridica: { id: "2062", descricao: "Sociedade Empresaria Limitada" },
  qualificacao_do_responsavel: { id: 49, descricao: "Socio-Administrador" },
  socios: [
    { cpf_cnpj_socio: "***000000**", nome: "SOCIO EXEMPLO (PESSOA FICTICIA)", tipo: "Pessoa Fisica", data_entrada: "2020-01-01", faixa_etaria: "Exemplo", qualificacao_socio: { id: 49, descricao: "Socio-Administrador" } },
    { cpf_cnpj_socio: "88888888888888", nome: "HOLDING EXEMPLO LTDA (FICTICIA)", tipo: "Pessoa Juridica", data_entrada: "2020-01-01", qualificacao_socio: { id: 22, descricao: "Socio" } },
  ],
  estabelecimento: {
    cnpj: "99999999999999",
    atividade_principal: { subclasse: "0000000", descricao: "Atividade de exemplo" },
    data_inicio_atividade: "2020-01-01",
    nome_fantasia: "EXEMPLO",
    situacao_cadastral: { id: 2, descricao: "Ativa" },
    cidade: { nome: "CIDADE EXEMPLO" },
    estado: { sigla: "AM", nome: "Amazonas" },
    tipo_logradouro: "RUA",
    logradouro: "DO EXEMPLO",
    numero: "0",
    bairro: "BAIRRO EXEMPLO",
    cep: "00000000",
    ddd1: "00",
    telefone1: "00000000",
    email: "contato@example.com",
    inscricoes_estaduais: [],
  },
  simples: { simples: false, mei: false },
};
