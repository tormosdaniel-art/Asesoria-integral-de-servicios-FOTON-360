export type LeadStage =
  | 'nuevo_lead'
  | 'intento_contacto'
  | 'contacto_efectivo'
  | 'solicitud_factura'
  | 'factura_recibida'
  | 'propuesta_enviada'
  | 'negociacion'
  | 'ganado'
  | 'perdido'
  | 'nurturing';

export type EnergySector =
  | 'Hostelería / Restaurante'
  | 'Comercio / Retail'
  | 'Oficina / Despacho'
  | 'Industria / Taller'
  | 'Clínica / Salud'
  | 'Gimnasio / Centro Deportivo'
  | 'Supermercado / Alimentación'
  | 'Otro B2B';

export type CallOutcome =
  | 'contesta_interesado'
  | 'pide_info_whatsapp'
  | 'pedir_factura_email'
  | 'no_contesta'
  | 'ocupado_llamar_luego'
  | 'no_le_interesa'
  | 'numero_equivocado';

export interface UploadedInvoice {
  id: string;
  fileName: string;
  fileType: string;
  sizeKb: number;
  uploadedAt: string;
  notes?: string;
}

export interface ActivityItem {
  id: string;
  timestamp: string;
  type: 'call' | 'whatsapp' | 'stage_change' | 'invoice' | 'note' | 'created';
  summary: string;
  outcome?: CallOutcome;
}

export interface Lead {
  id: string;
  companyName: string;
  contactName?: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  sector: EnergySector;
  googleRating?: number;
  googleReviewsCount?: number;
  website?: string;
  googleMapsUrl?: string;
  stage: LeadStage;
  priority: 'Alta' | 'Media' | 'Baja';
  estimatedMonthlySpendEur?: number;
  estimatedSavingPct?: number;
  assignedTo: string;
  createdAt: string;
  lastActivityAt: string;
  nextFollowUpAt?: string;
  publicStudyToken: string;
  invoices: UploadedInvoice[];
  activities: ActivityItem[];
  notes: string;
  source: 'Google Places' | 'Manual' | 'Referido';
}

export interface DailyMotivationLog {
  date: string; // YYYY-MM-DD
  moodScore: 1 | 2 | 3 | 4 | 5;
  energyLevel: 1 | 2 | 3 | 4 | 5;
  focusGoal: string;
  winsToday: string;
  blockersToday: string;
  callsTarget: number;
  invoicesTarget: number;
  xpEarned: number;
}

export interface SalesRepProfile {
  name: string;
  role: string;
  xp: number;
  streakDays: number;
  bestStreakDays: number;
  dailyCallsTarget: number;
  dailyInvoicesTarget: number;
}
