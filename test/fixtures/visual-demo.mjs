// Somente QA visual no emulador local. Identificadores, nomes, datas, quantidades
// e preços fictícios; não importar esta fixture em src/ nem no build de produção.
import { STATUSES } from '../../src/domain/statuses.js';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, setDoc } from 'firebase/firestore';
import { createAttendancePersistence } from '../../src/infrastructure/firebase/attendancePersistence.js';

const names = ['Horizonte', 'Jardim das Nuvens', 'Caminhos do Sol', 'Vila das Letras', 'Estrela do Amanhã', 'Parque do Saber', 'Casa das Artes', 'Ponte do Conhecimento'];
const bairros = ['Méier', 'Engenho de Dentro', 'Piedade', 'Cachambi'];
export const demoSchools = names.map((name, index) => ({
  designacao: String(990001 + index), unidade_escolar: 'DEMO · E.M. ' + name,
  bairro: bairros[index % bairros.length], sici: 'DEMO-' + (index + 1),
  aparelhos_total: 18 + index * 5, qtd_salas_de_aula: 8 + index,
  aparelhos_em_sala: 10 + index * 2, necessidade_aparelhos: index % 4
}));
const states = Object.values(STATUSES);
const sectors = ['GOP', 'GIN', 'CTO', 'Unidade Escolar'];
const kinds = ['Manutenção Preventiva', 'Manutenção Corretiva', 'Nova Instalação', 'Adequação infra/elétrica'];
export const demoTickets = Array.from({ length: 32 }, (_, index) => {
  const school = demoSchools[index % demoSchools.length];
  const month = 8 + index % 4;
  const date = '2026-' + String(month).padStart(2, '0') + '-' + String(1 + index % 25).padStart(2, '0');
  return {
    ...school, id_chamado: 'DEMO-AR-2026-' + String(index + 1).padStart(4, '0'),
    tipo_demanda: kinds[index % kinds.length], tipo_aparelho: 'Split',
    btu_existente: index % 2 ? '12000' : '18000', btu_pretendido: '18000',
    criado_em: date, modificado_em: date, status_atual: states[index % states.length],
    setor_responsavel: sectors[index % sectors.length], prioridade: ['Baixa', 'Média', 'Alta', 'Crítica'][index % 4],
    local_demanda: ['Sala de aula', 'Secretaria', 'Biblioteca', 'Refeitório'][index % 4],
    proxima_providencia: 'Conferir registro demonstrativo',
    informacao_validada: 'Pendente de Vistoria', resultado_aptidao: 'Pendente',
    observacoes: 'Dados fictícios para avaliação de interface. Não é execução contratual.'
  };
});

export const demoAttendances = Array.from({ length: 6 }, (_, offset) => {
  const month = '2026-' + String(6 + offset).padStart(2, '0');
  return Array.from({ length: 4 + offset }, (_, index) => {
    const school = demoSchools[index % demoSchools.length];
    const serviceKind = index % 3 ? 'preventiva' : 'corretiva';
    return {
      id: 'demo-visual-' + offset + '-' + index,
      schoolId: school.designacao, plannedMonth: month, plannedDate: month + '-' + String(index + 5).padStart(2, '0'),
      serviceKind, cycle: 'Demonstração visual', responsibleLabel: 'Equipe fictícia', sessionId: 'qa-visual-local',
      ticketIds: offset === 5 && index < 8 ? [demoTickets[index].id_chamado] : [],
      items: ['incluido', 'adicional', 'a_confirmar'].map((coverage, part) => ({
        id: 'grupo-' + part, description: ['Higienização e revisão', 'Intervenção corretiva', 'Cobertura a conferir'][part],
        equipmentType: 'Split', capacityBtu: 12000 + 6000 * (index % 2),
        quantity: 2 + (index + offset + part) % 8,
        unitPriceUnits4: [1755000, 2457500, 3102500][part],
        coverage, referenceNature: 'informada',
        sourceRef: 'Preço fictício — demonstração visual',
        coverageSourceRef: coverage === 'a_confirmar' ? '' : 'Cobertura fictícia — demonstração visual'
      }))
    };
  });
}).flat();

export async function seedVisualDemo() {
  // Nunca aceita host remoto nem projeto institucional.
  const address = process.env.FIRESTORE_EMULATOR_HOST;
  if (!/^(localhost|127\.0\.0\.1):8082$/.test(address || '')) {
    throw new Error('Demonstração visual exige FIRESTORE_EMULATOR_HOST local na porta 8082.');
  }
  const env = await initializeTestEnvironment({
    projectId: 'demo-gop-clima-financeiro',
    firestore: { host: address.split(':')[0], port: 8082 }
  });
  try {
    await env.clearFirestore();
    await env.withSecurityRulesDisabled(async context => {
      const db = context.firestore();
      await Promise.all(demoSchools.map(school => setDoc(doc(db, 'escolas', school.designacao), school)));
      await Promise.all(demoTickets.map(ticket => setDoc(doc(db, 'chamados', ticket.id_chamado), ticket)));
    });
    const gateway = createAttendancePersistence(env.unauthenticatedContext().firestore());
    // Persistência pelo serviço real e sob as regras do emulador.
    for (const { id, ...content } of demoAttendances) {
      await gateway.saveAttendance(content, { id, expectedRevision: 0 });
    }
  } finally {
    await env.cleanup();
  }
}
