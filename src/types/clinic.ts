export type ClinicUnit = 'salto' | 'saopaulo';

export interface SiteContent {
  clinicName: string;
  clinicTagline: string;
  heroTitle: string;
  heroSubtitle: string;
  heroHighlight1: string;
  heroHighlight2: string;
  heroHighlight3: string;
  heroImageUrl: string;
  heroCtaText: string;
  treatmentSectionTitle: string;
  treatmentDescription: string;
  treatmentImageUrl: string;
  treatmentStep1Title: string;
  treatmentStep1Desc: string;
  treatmentStep2Title: string;
  treatmentStep2Desc: string;
  treatmentStep3Title: string;
  treatmentStep3Desc: string;
  assistantSectionTitle: string;
  assistantName: string;
  assistantRole: string;
  assistantBio: string;
  assistantImageUrl: string;
  gallerySectionTitle: string;
  gallerySectionSubtitle: string;
  saltoUnitName: string;
  saltoAddress: string;
  saltoHours: string;
  spUnitName: string;
  spAddress: string;
  spHours: string;
  phone: string;
  whatsapp: string;
  email: string;
  cnpj: string;
}

export interface GalleryPhoto {
  id: string;
  unit: ClinicUnit;
  title: string;
  caption: string;
  imageUrl: string;
  sortOrder: number;
  isPublished: boolean;
}

export const FIELD_LIMITS = {
  clinicName: { min: 2, max: 100 },
  clinicTagline: { min: 2, max: 160 },
  heroTitle: { min: 2, max: 160 },
  heroSubtitle: { min: 2, max: 600 },
  heroHighlight: { min: 1, max: 160 },
  heroCtaText: { min: 2, max: 60 },
  treatmentSectionTitle: { min: 2, max: 140 },
  treatmentDescription: { min: 2, max: 1800 },
  stepTitle: { min: 2, max: 100 },
  stepDesc: { min: 2, max: 300 },
  assistantSectionTitle: { min: 2, max: 120 },
  assistantName: { min: 2, max: 100 },
  assistantRole: { min: 2, max: 120 },
  assistantBio: { min: 2, max: 1200 },
  gallerySectionTitle: { min: 2, max: 120 },
  gallerySectionSubtitle: { min: 2, max: 300 },
  unitName: { min: 2, max: 80 },
  address: { min: 2, max: 250 },
  hours: { min: 2, max: 160 },
  phone: { min: 4, max: 40 },
  whatsapp: { min: 4, max: 30 },
  email: { min: 4, max: 120 },
  cnpj: { min: 8, max: 40 },
  photoTitle: { min: 1, max: 120 },
  photoCaption: { min: 0, max: 300 },
  imageUrlMax: 350000,
} as const;

export const DEFAULT_SITE_CONTENT: SiteContent = {
  clinicName: 'Clínica Mara Mendes',
  clinicTagline: 'Estética Avançada · Salto e São Paulo',
  heroTitle: 'Cuidado estético com precisão e naturalidade',
  heroSubtitle:
    'Protocolos faciais e corporais conduzidos por Mara Mendes com atendimento individualizado.',
  heroHighlight1: 'Avaliação personalizada',
  heroHighlight2: 'Protocolos exclusivos',
  heroHighlight3: 'Unidades Salto e SP',
  heroImageUrl: '/src/assets/images/mara_mendes_hero_1796227410432.jpg',
  heroCtaText: 'Faça seu atendimento pelo WhatsApp',
  treatmentSectionTitle: 'Como funciona o processo',
  treatmentDescription:
    'Atendimento em três etapas simples, pensado para respeitar o ritmo da sua pele com segurança e conforto.',
  treatmentImageUrl: '/src/assets/images/treatment_protocol_1796227411036.jpg',
  treatmentStep1Title: '01. Avaliação Clínica',
  treatmentStep1Desc:
    'Análise rápida da pele e dos seus objetivos antes de iniciar.',
  treatmentStep2Title: '02. Aplicação do Protocolo',
  treatmentStep2Desc:
    'Sessão guiada com ativos selecionados e técnica delicada.',
  treatmentStep3Title: '03. Acompanhamento',
  treatmentStep3Desc:
    'Orientações práticas para manter os resultados em casa.',
  assistantSectionTitle: 'Quem cuida de você',
  assistantName: 'Camila Ferreira',
  assistantRole: 'Auxiliar de Estética e Atendimento',
  assistantBio:
    'Responsável pela preparação das salas, recepção e suporte completo durante cada procedimento, garantindo conforto, higiene e pontualidade.',
  assistantImageUrl: '/src/assets/images/assistant_portrait_1796227411610.jpg',
  gallerySectionTitle: 'Nossas Clínicas',
  gallerySectionSubtitle:
    'Clique em uma unidade para visualizar as fotos do espaço.',
  saltoUnitName: 'Unidade Salto',
  saltoAddress: 'Rua Nove de Julho, 840 — Centro, Salto / SP — CEP 13320-005',
  saltoHours: 'Seg a Sex: 08h30 às 19h00 · Sáb: 08h30 às 13h00',
  spUnitName: 'Unidade São Paulo',
  spAddress: 'Alameda Campinas, 1100, Conj. 42 — Jardins, São Paulo / SP — CEP 01404-200',
  spHours: 'Seg a Sex: 09h00 às 20h00 · Sáb: 09h00 às 14h00',
  phone: '(11) 4028-5590',
  whatsapp: '5511999995590',
  email: 'contato@clinicamaramendes.com.br',
  cnpj: '42.815.390/0001-64',
};

export const DEFAULT_GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'salto-suite-01',
    unit: 'salto',
    title: 'Suíte de Procedimentos — Salto',
    caption: 'Sala privativa com iluminação natural, maca ergonômica e acabamento em branco e dourado.',
    imageUrl: '/src/assets/images/salto_clinic_suite_1796227412259.jpg',
    sortOrder: 1,
    isPublished: true,
  },
  {
    id: 'salto-ritual-02',
    unit: 'salto',
    title: 'Curadoria Dermocosmética — Salto',
    caption: 'Sérums clínicos e ativos selecionados para preparação e finalização dos protocolos faciais.',
    imageUrl: '/src/assets/images/clinic_ritual_detail_1796227412518.jpg',
    sortOrder: 2,
    isPublished: true,
  },
  {
    id: 'sp-lounge-01',
    unit: 'saopaulo',
    title: 'Recepção e Lounge — São Paulo',
    caption: 'Ambiente acolhedor nos Jardins com mármore claro e detalhes em latão escovado.',
    imageUrl: '/src/assets/images/saopaulo_clinic_lounge_1796227412033.jpg',
    sortOrder: 1,
    isPublished: true,
  },
  {
    id: 'sp-atendimento-02',
    unit: 'saopaulo',
    title: 'Sala de Atendimento — São Paulo',
    caption: 'Estrutura preparada para protocolos faciais avançados com máximo conforto e silêncio.',
    imageUrl: '/src/assets/images/treatment_protocol_1796227411036.jpg',
    sortOrder: 2,
    isPublished: true,
  },
];
