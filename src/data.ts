export interface Topic {
  name: string;
}

export interface Subject {
  id: string;
  name: string;
  weight: number; // estimated or fixed
  questions: number;
  type: 'basic' | 'specific';
  topics: string[];
}

export interface Career {
  id: number;
  name: string;
  req: string;
  vagas: number;
  salary: number;
  color: string;
  subjects: Subject[];
}

const COMMON_BASIC_SUBJECTS: Subject[] = [
  {
    id: 'lp',
    name: 'Língua Portuguesa',
    weight: 15,
    questions: 10,
    type: 'basic',
    topics: [
      'Compreensão e interpretação de textos',
      'Tipos e gêneros textuais',
      'Ortografia oficial',
      'Coesão textual',
      'Tempos e modos verbais',
      'Morfossintaxe',
      'Pontuação',
      'Concordância verbal e nominal',
      'Regência verbal e nominal',
      'Crase',
      'Reescrita de frases'
    ]
  },
  {
    id: 'rl',
    name: 'Raciocínio Lógico e Analítico',
    weight: 10,
    questions: 8,
    type: 'basic',
    topics: [
      'Lógica sentencial',
      'Tabelas verdade',
      'Equivalências',
      'Diagramas lógicos',
      'Probabilidade',
      'Estatística básica'
    ]
  },
  {
    id: 'ti',
    name: 'Tecnologia da Informação',
    weight: 10,
    questions: 8,
    type: 'basic',
    topics: [
      'Sistema operacional Windows',
      'Pacote Office / Google Workspace',
      'Redes de computadores',
      'Navegadores e e-mail',
      'Segurança da informação',
      'Backup e nuvem'
    ]
  },
  {
    id: 'dc',
    name: 'Direito Constitucional',
    weight: 8,
    questions: 6,
    type: 'basic',
    topics: [
      'Princípios fundamentais',
      'Direitos e garantias fundamentais',
      'Organização do Estado',
      'Poder Executivo',
      'Poder Legislativo',
      'Poder Judiciário'
    ]
  },
  {
    id: 'da',
    name: 'Direito Administrativo',
    weight: 8,
    questions: 6,
    type: 'basic',
    topics: [
      'Organização administrativa',
      'Atos administrativos',
      'Agentes públicos',
      'Poderes da administração',
      'Licitações e contratos (Lei 14.133/21)',
      'Improbidade administrativa'
    ]
  },
  {
    id: 'cal',
    name: 'Conhecimentos de Alagoas',
    weight: 5,
    questions: 4,
    type: 'basic',
    topics: [
      'Formação histórica de Alagoas',
      'Economia açucareira',
      'Quilombo dos Palmares',
      'Aspectos geográficos e Rio São Francisco',
      'Cultura e patrimônio alagoano'
    ]
  }
];

export const CAREERS: Career[] = [
  {
    id: 1,
    name: 'Analista de Trânsito — Administração',
    req: 'Nível Superior em Administração',
    vagas: 5,
    salary: 7800.00,
    color: '#4f8ef7',
    subjects: [
      ...COMMON_BASIC_SUBJECTS,
      {
        id: 'lt',
        name: 'Legislação de Trânsito',
        weight: 25,
        questions: 35,
        type: 'specific',
        topics: ['CTB - Código de Trânsito Brasileiro', 'Resoluções do CONTRAN', 'Sistema Nacional de Trânsito', 'Normas de circulação e conduta']
      },
      {
        id: 'adm',
        name: 'Administração Geral e Pública',
        weight: 19,
        questions: 35,
        type: 'specific',
        topics: ['Evolução da administração', 'Processo administrativo', 'Gestão de pessoas', 'Orçamento público', 'Gestão da qualidade']
      }
    ]
  },
  {
    id: 2,
    name: 'Analista de Trânsito — Análise de Sistemas',
    req: 'Nível Superior em TI / Computação',
    vagas: 20,
    salary: 7800.00,
    color: '#2ecc8a',
    subjects: [
      ...COMMON_BASIC_SUBJECTS,
      {
        id: 'lt',
        name: 'Legislação de Trânsito',
        weight: 15,
        questions: 20,
        type: 'specific',
        topics: ['CTB', 'Resoluções específicas']
      },
      {
        id: 'dev',
        name: 'Desenvolvimento e Infra de TI',
        weight: 29,
        questions: 50,
        type: 'specific',
        topics: ['Engenharia de software', 'Bancos de dados', 'Segurança da informação', 'Redes e Cloud', 'DevOps']
      }
    ]
  },
  {
    id: 8,
    name: 'Assistente de Trânsito — Geral',
    req: 'Nível Superior (Qualquer Área)',
    vagas: 66,
    salary: 5454.54,
    color: '#a78bfa',
    subjects: [
      ...COMMON_BASIC_SUBJECTS,
      {
        id: 'lt',
        name: 'Legislação de Trânsito',
        weight: 30,
        questions: 40,
        type: 'specific',
        topics: ['CTB Completo', 'Principais Resoluções CONTRAN', 'Infrações e penalidades']
      },
      {
        id: 'ap',
        name: 'Noções de Administração Pública',
        weight: 14,
        questions: 30,
        type: 'specific',
        topics: ['Ética no serviço público', 'Processos administrativos', 'Atendimento ao público']
      }
    ]
  }
];

export const APP_CONFIG = {
  org: 'DETRAN/AL',
  organizer: 'CEBRASPE',
  examDate: '2026-08-02',
  noticeUrl: 'http://www.cebraspe.org.br/concursos/detran_al_26'
};
