import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApi } from '../hooks/useApi';
import { fmt } from '../utils';
import { PageHeader, Spinner, EmptyRow, Actions } from '../components/ui';
import { Users, CreditCard, Wallet, Activity, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#1a56db', '#0e9f6e', '#d97706', '#e02424'];

export default function Dashboard() {
  const { data: stats, loading } = useApi('/dashboard', { initialValue: null });
  if (loading) return <Spinner />;
  if (!stats) return null;

  const barData = [
    { name: 'Dépôts',   montant: Number(stats.montantDepotsAujourdhui || 0) },
    { name: 'Retraits', montant: Number(stats.montantRetraitsAujourdhui || 0) },
  ];
  const pieData = [
    { name: 'Clients actifs',   value: Number(stats.clientsActifs || 0) },
    { name: 'Clients inactifs', value: Math.max(0, (stats.totalClients || 0) - (stats.clientsActifs || 0)) },
  ];

  const statCards = [
    { color: 'blue',   Icon: Users,          label: 'Total Clients',          value: stats.totalClients },
    { color: 'green',  Icon: CreditCard,      label: 'Comptes Actifs',         value: stats.comptesActifs },
    { color: 'orange', Icon: Wallet,          label: 'Total Soldes',           value: `${fmt(stats.totalSoldes)} MAD`, small: true },
    { color: 'red',    Icon: Activity,        label: "Transactions Aujourd'hui", value: stats.transactionsAujourdhui },
  ];

  return (
    <>
      <PageHeader title="Tableau de bord" subtitle="Vue d'ensemble de l'activité bancaire" />
      <div className="page-content">
        <div className="stats-grid">
          {statCards.map(({ color, Icon, label, value, small }) => (
            <div key={label} className={`stat-card ${color}`}>
              <div className={`stat-icon ${color}`}><Icon size={24} /></div>
              <div className="stat-info">
                <div className="stat-label">{label}</div>
                <div className="stat-value" style={small ? { fontSize: 22 } : {}}>{value}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="charts-grid">
          <div className="card">
            <div className="card-header"><h3 className="card-title">Activité du jour</h3></div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 13 }} />
                  <YAxis tick={{ fontSize: 13 }} />
                  <Tooltip formatter={v => fmt(v) + ' MAD'} />
                  <Bar dataKey="montant" fill="#1a56db" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="card">
            <div className="card-header"><h3 className="card-title">Répartition Clients</h3></div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
