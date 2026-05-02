import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Users, CreditCard, ArrowLeftRight, Wallet, TrendingUp, TrendingDown, Activity, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#1a56db', '#0e9f6e', '#d97706', '#e02424'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard').then(r => setStats(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner"></div></div>;
  if (!stats) return null;

  const fmt = (n) => Number(n || 0).toLocaleString('fr-MA', { minimumFractionDigits: 2 });

  const barData = [
    { name: 'Dépôts', montant: Number(stats.montantDepotsAujourdhui || 0) },
    { name: 'Retraits', montant: Number(stats.montantRetraitsAujourdhui || 0) },
  ];

  const pieData = [
    { name: 'Clients actifs', value: Number(stats.clientsActifs || 0) },
    { name: 'Clients inactifs', value: Math.max(0, (stats.totalClients || 0) - (stats.clientsActifs || 0)) },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Tableau de bord</h1>
          <p className="page-subtitle">Vue d'ensemble de l'activité bancaire</p>
        </div>
      </div>
      <div className="page-content">
        <div className="stats-grid">
          <div className="stat-card blue">
            <div className="stat-icon blue"><Users size={24} /></div>
            <div className="stat-info">
              <div className="stat-label">Total Clients</div>
              <div className="stat-value">{stats.totalClients}</div>
            </div>
          </div>
          <div className="stat-card green">
            <div className="stat-icon green"><CreditCard size={24} /></div>
            <div className="stat-info">
              <div className="stat-label">Comptes Actifs</div>
              <div className="stat-value">{stats.comptesActifs}</div>
            </div>
          </div>
          <div className="stat-card orange">
            <div className="stat-icon orange"><Wallet size={24} /></div>
            <div className="stat-info">
              <div className="stat-label">Total Soldes</div>
              <div className="stat-value" style={{ fontSize: 22 }}>{fmt(stats.totalSoldes)} MAD</div>
            </div>
          </div>
          <div className="stat-card red">
            <div className="stat-icon red"><Activity size={24} /></div>
            <div className="stat-info">
              <div className="stat-label">Transactions Aujourd'hui</div>
              <div className="stat-value">{stats.transactionsAujourdhui}</div>
            </div>
          </div>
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
                  <Tooltip formatter={(v) => fmt(v) + ' MAD'} />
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
