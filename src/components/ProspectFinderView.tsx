import React, { useMemo, useState } from 'react';
import {
  Search,
  MapPin,
  Phone,
  Plus,
  CheckCircle2,
  Star,
  ExternalLink,
  Building2,
} from 'lucide-react';
import { EnergySector, Lead } from '../types';
import { ENERGY_SECTORS } from '../data/mockData';

interface ProspectCandidate {
  id: string;
  companyName: string;
  contactName: string;
  phone: string;
  address: string;
  city: string;
  sector: EnergySector;
  googleRating: number;
  googleReviewsCount: number;
  estimatedMonthlySpendEur: number;
  estimatedSavingPct: number;
  website?: string;
  googleMapsUrl: string;
}

const SAMPLE_PROSPECTS: ProspectCandidate[] = [
  {
    id: 'cand-1',
    companyName: 'Asador El Portalón',
    contactName: 'Alberto Ruiz',
    phone: '+34 620 441 890',
    address: 'Calle de la Paz, 28',
    city: 'Valencia',
    sector: 'Hostelería / Restaurante',
    googleRating: 4.7,
    googleReviewsCount: 635,
    estimatedMonthlySpendEur: 1850,
    estimatedSavingPct: 20,
    website: 'https://asadorportalon.es',
    googleMapsUrl: 'https://maps.google.com/?q=Asador+El+Portalon+Valencia',
  },
  {
    id: 'cand-2',
    companyName: 'Centro Médico Salud Norte',
    contactName: 'Elena Ferrero',
    phone: '+34 633 789 012',
    address: 'Av. Cortes Valencianas, 84',
    city: 'Valencia',
    sector: 'Clínica / Salud',
    googleRating: 4.8,
    googleReviewsCount: 289,
    estimatedMonthlySpendEur: 1320,
    estimatedSavingPct: 18,
    googleMapsUrl: 'https://maps.google.com/?q=Centro+Medico+Salud+Norte+Valencia',
  },
  {
    id: 'cand-3',
    companyName: 'Talleres Mecánicos Levante',
    contactName: 'Ricardo Gomis',
    phone: '+34 654 109 332',
    address: 'Polígono Industrial Vara de Quart, 14',
    city: 'Valencia',
    sector: 'Industria / Taller',
    googleRating: 4.6,
    googleReviewsCount: 174,
    estimatedMonthlySpendEur: 2450,
    estimatedSavingPct: 22,
    googleMapsUrl: 'https://maps.google.com/?q=Talleres+Mecanicos+Levante+Valencia',
  },
  {
    id: 'cand-4',
    companyName: 'Moda & Estilo Boutique',
    contactName: 'Sofía Cuenca',
    phone: '+34 671 554 219',
    address: 'Calle Jorge Juan, 19',
    city: 'Valencia',
    sector: 'Comercio / Retail',
    googleRating: 4.9,
    googleReviewsCount: 142,
    estimatedMonthlySpendEur: 690,
    estimatedSavingPct: 15,
    googleMapsUrl: 'https://maps.google.com/?q=Moda+Estilo+Boutique+Valencia',
  },
  {
    id: 'cand-5',
    companyName: 'Centro Fitness Olimpo',
    contactName: 'David Soriano',
    phone: '+34 688 902 411',
    address: 'Calle Primado Reig, 102',
    city: 'Valencia',
    sector: 'Gimnasio / Centro Deportivo',
    googleRating: 4.5,
    googleReviewsCount: 390,
    estimatedMonthlySpendEur: 2100,
    estimatedSavingPct: 21,
    googleMapsUrl: 'https://maps.google.com/?q=Centro+Fitness+Olimpo+Valencia',
  },
];

interface ProspectFinderViewProps {
  existingLeads: Lead[];
  onAddLead: (
    newLeadData: Omit<
      Lead,
      'id' | 'createdAt' | 'lastActivityAt' | 'publicStudyToken' | 'invoices' | 'activities'
    >
  ) => void;
}

export const ProspectFinderView: React.FC<ProspectFinderViewProps> = ({
  existingLeads,
  onAddLead,
}) => {
  const [queryText, setQueryText] = useState('');
  const [cityFilter, setCityFilter] = useState('Valencia');
  const [sectorFilter, setSectorFilter] = useState<string>('ALL');

  // Formulario rápido para añadir lead manual
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Valencia');
  const [sector, setSector] = useState<EnergySector>('Hostelería / Restaurante');
  const [monthlySpend, setMonthlySpend] = useState('1200');
  const [notes, setNotes] = useState('');

  const filteredCandidates = useMemo(() => {
    return SAMPLE_PROSPECTS.filter((item) => {
      const matchesQuery =
        !queryText.trim() ||
        item.companyName.toLowerCase().includes(queryText.toLowerCase()) ||
        item.address.toLowerCase().includes(queryText.toLowerCase());
      const matchesCity =
        !cityFilter.trim() ||
        item.city.toLowerCase().includes(cityFilter.toLowerCase());
      const matchesSector =
        sectorFilter === 'ALL' || item.sector === sectorFilter;
      return matchesQuery && matchesCity && matchesSector;
    });
  }, [queryText, cityFilter, sectorFilter]);

  const isAlreadyAdded = (name: string, itemPhone: string) =>
    existingLeads.some(
      (l) =>
        l.companyName.toLowerCase() === name.toLowerCase() ||
        (itemPhone && l.phone.replace(/\s+/g, '') === itemPhone.replace(/\s+/g, ''))
    );

  const handleImportCandidate = (cand: ProspectCandidate) => {
    if (isAlreadyAdded(cand.companyName, cand.phone)) return;
    onAddLead({
      companyName: cand.companyName,
      contactName: cand.contactName,
      phone: cand.phone,
      address: cand.address,
      city: cand.city,
      sector: cand.sector,
      googleRating: cand.googleRating,
      googleReviewsCount: cand.googleReviewsCount,
      website: cand.website,
      googleMapsUrl: cand.googleMapsUrl,
      stage: 'nuevo_lead',
      priority: cand.estimatedMonthlySpendEur >= 1500 ? 'Alta' : 'Media',
      estimatedMonthlySpendEur: cand.estimatedMonthlySpendEur,
      estimatedSavingPct: cand.estimatedSavingPct,
      assignedTo: 'Daniel Tormos',
      notes: `Captado en buscador B2B. Gasto mensual estimado: ${cand.estimatedMonthlySpendEur}€. Ahorro potencial: ${cand.estimatedSavingPct}%.`,
      source: 'Google Places',
    });
  };

  const handleCreateManualLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !phone.trim()) return;
    const spendNum = Number(monthlySpend) || 900;
    onAddLead({
      companyName: companyName.trim(),
      contactName: contactName.trim() || undefined,
      phone: phone.trim(),
      address: address.trim() || 'Dirección por confirmar',
      city: city.trim() || 'Valencia',
      sector,
      stage: 'nuevo_lead',
      priority: spendNum >= 1200 ? 'Alta' : 'Media',
      estimatedMonthlySpendEur: spendNum,
      estimatedSavingPct: 18,
      assignedTo: 'Daniel Tormos',
      notes: notes.trim() || 'Lead creado manualmente desde el buscador.',
      source: 'Manual',
    });
    setCompanyName('');
    setContactName('');
    setPhone('');
    setAddress('');
    setNotes('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Buscador B2B & Alta de Negocios
        </h1>
        <p className="text-sm text-slate-500">
          Filtra negocios con alto consumo energético o registra un cliente nuevo al instante.
        </p>
      </div>

      {/* Filtros de búsqueda */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Buscar negocio o calle..."
            className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2B7DE9]"
          />
        </div>

        <div className="relative">
          <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            placeholder="Ciudad / zona..."
            className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2B7DE9]"
          />
        </div>

        <select
          value={sectorFilter}
          onChange={(e) => setSectorFilter(e.target.value)}
          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2B7DE9]"
        >
          <option value="ALL">Todos los sectores</option>
          {ENERGY_SECTORS.map((sec) => (
            <option key={sec} value={sec}>
              {sec}
            </option>
          ))}
        </select>
      </div>

      {/* Resultados sugeridos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredCandidates.map((cand) => {
          const added = isAlreadyAdded(cand.companyName, cand.phone);
          return (
            <div
              key={cand.id}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1E56A0] mb-1.5">
                      {cand.sector}
                    </span>
                    <h3 className="text-base font-extrabold text-slate-900">
                      {cand.companyName}
                    </h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {cand.address}, {cand.city}
                      </span>
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{cand.googleRating}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {cand.googleReviewsCount} reseñas
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#1E56A0]" />
                    {cand.phone}
                  </span>
                  <span className="font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                    ~{cand.estimatedMonthlySpendEur}€/mes · Ahorro ~{cand.estimatedSavingPct}%
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <a
                  href={cand.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-[#1E56A0]"
                >
                  <span>Ver en Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  type="button"
                  disabled={added}
                  onClick={() => handleImportCandidate(cand)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                    added
                      ? 'bg-emerald-100 text-emerald-800 cursor-default'
                      : 'bg-[#1E56A0] hover:bg-[#0B1F3A] text-white'
                  }`}
                >
                  {added ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>En el Embudo</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>Añadir al CRM</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Formulario manual */}
      <form
        onSubmit={handleCreateManualLead}
        className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4"
      >
        <div className="flex items-center gap-2">
          <Building2 className="w-5 h-5 text-[#1E56A0]" />
          <h2 className="text-base font-extrabold text-slate-900">
            Alta Rápida de Negocio Manual
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            required
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Nombre del negocio *"
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <input
            type="text"
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            placeholder="Persona de contacto"
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Teléfono *"
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <select
            value={sector}
            onChange={(e) => setSector(e.target.value as EnergySector)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
          >
            {ENERGY_SECTORS.map((sec) => (
              <option key={sec} value={sec}>
                {sec}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Dirección / calle"
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Ciudad"
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <input
            type="number"
            min={0}
            value={monthlySpend}
            onChange={(e) => setMonthlySpend(e.target.value)}
            placeholder="Gasto mensual aprox. (€)"
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notas (horario, potencia...)"
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B1F3A] hover:bg-[#1E56A0] text-white text-xs font-bold transition"
          >
            <Plus className="w-4 h-4" />
            <span>Guardar Lead en el Embudo</span>
          </button>
        </div>
      </form>
    </div>
  );
};
