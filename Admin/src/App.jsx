import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Utensils, 
  Calendar, 
  BarChart3, 
  Plus, 
  Settings,
  LayoutDashboard
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import api from './api';
import './index.css';

const AdminApp = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [classes, setClasses] = useState([]);
  const [meals, setMeals] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [stats, setStats] = useState([]);
  
  const [newSchedule, setNewSchedule] = useState({
    class_id: '',
    meal_id: '',
    start_time: '12:00',
    end_time: '13:00'
  });

  const [newClassName, setNewClassName] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [cls, mls, sch, st] = await Promise.all([
        api.get('/classes'),
        api.get('/meals'),
        api.get('/schedules'),
        api.get('/stats')
      ]);
      setClasses(cls.data);
      setMeals(mls.data);
      setSchedules(sch.data);
      setStats(st.data);
    } catch (err) {
      console.error("Error fetching data:", err);
    }
  };

  const handleAddSchedule = async (e) => {
    e.preventDefault();
    try {
      await api.post('/schedules', newSchedule);
      fetchData();
      setNewSchedule({ class_id: '', meal_id: '', start_time: '12:00', end_time: '13:00' });
    } catch (err) {
      console.error("Error adding schedule:", err);
    }
  };

  const handleAddClass = async (e) => {
    e.preventDefault();
    if (!newClassName.trim()) return;
    try {
      await api.post('/classes', { name: newClassName });
      setNewClassName('');
      fetchData();
    } catch (err) {
      console.error("Error adding class:", err);
    }
  };

  const handleDeleteClass = async (id) => {
    if (!window.confirm("Deseja realmente excluir esta turma?")) return;
    try {
      await api.delete(`/classes/${id}`);
      fetchData();
    } catch (err) {
      console.error("Error deleting class:", err);
    }
  };

  const COLORS = {
    'Ótimo': '#10b981',
    'Bom': '#3b82f6',
    'Regular': '#f59e0b'
  };

  return (
    <div className="dashboard-container">
      <div className="sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2rem' }}>
          <Utensils size={32} color="#3b82f6" />
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Restaurante</h2>
        </div>
        
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <button 
            className={`button ${activeTab === 'dashboard' ? 'active-nav' : 'button-ghost'}`}
            style={{ 
              display: 'flex', alignItems: 'center', gap: '10px', 
              textAlign: 'left'
            }}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard size={20} /> Dashboard
          </button>
          <button 
            className={`button ${activeTab === 'schedule' ? 'active-nav' : 'button-ghost'}`}
            style={{ 
              display: 'flex', alignItems: 'center', gap: '10px', 
              textAlign: 'left'
            }}
            onClick={() => setActiveTab('schedule')}
          >
            <Calendar size={20} /> Cronograma
          </button>
          <button 
            className={`button ${activeTab === 'classes' ? 'active-nav' : 'button-ghost'}`}
            style={{ 
              display: 'flex', alignItems: 'center', gap: '10px', 
              textAlign: 'left'
            }}
            onClick={() => setActiveTab('classes')}
          >
            <Users size={20} /> Turmas
          </button>
          <button 
            className={`button ${activeTab === 'stats' ? 'active-nav' : 'button-ghost'}`}
            style={{ 
              display: 'flex', alignItems: 'center', gap: '10px', 
              textAlign: 'left'
            }}
            onClick={() => setActiveTab('stats')}
          >
            <BarChart3 size={20} /> Estatísticas
          </button>
        </nav>
      </div>

      <main className="main-content">
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
          <h1>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Matias Machline</span>
            <div style={{ width: 40, height: 40, background: 'var(--border)', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <Users size={20} color="var(--primary)" />
            </div>
          </div>
        </header>

        {activeTab === 'dashboard' && (
          <div>
            <div className="stats-grid">
              <div className="stat-card">
                <p style={{ color: 'var(--text-muted)' }}>Horários Ativos</p>
                <h3>{schedules.length}</h3>
              </div>
              <div className="stat-card">
                <p style={{ color: 'var(--text-muted)' }}>Turmas Cadastradas</p>
                <h3>{classes.length}</h3>
              </div>
              <div className="stat-card">
                <p style={{ color: 'var(--text-muted)' }}>Total Feedbacks</p>
                <h3>{stats.reduce((acc, curr) => acc + curr.count, 0)}</h3>
              </div>
            </div>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Turma</th>
                    <th>Refeição</th>
                    <th>Início</th>
                    <th>Fim</th>
                  </tr>
                </thead>
                <tbody>
                  {schedules.map((s, idx) => (
                    <tr key={idx}>
                      <td>{s.class_name}</td>
                      <td>{s.meal_name}</td>
                      <td>{s.start_time}</td>
                      <td>{s.end_time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'schedule' && (
          <div style={{ maxWidth: '600px' }}>
            <div className="stat-card" style={{ marginBottom: '2rem' }}>
              <h3>Novo Agendamento</h3>
              <form onSubmit={handleAddSchedule} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <select 
                  value={newSchedule.class_id} 
                  onChange={e => setNewSchedule({...newSchedule, class_id: e.target.value})}
                  required
                >
                  <option value="">Selecione a Turma</option>
                  {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select 
                  value={newSchedule.meal_id} 
                  onChange={e => setNewSchedule({...newSchedule, meal_id: e.target.value})}
                  required
                >
                  <option value="">Selecione a Refeição</option>
                  {meals.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <input 
                    type="time" 
                    value={newSchedule.start_time} 
                    onChange={e => setNewSchedule({...newSchedule, start_time: e.target.value})} 
                  />
                  <input 
                    type="time" 
                    value={newSchedule.end_time} 
                    onChange={e => setNewSchedule({...newSchedule, end_time: e.target.value})} 
                  />
                </div>
                <button type="submit" className="button"><Plus size={18} /> Adicionar</button>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'classes' && (
          <div style={{ maxWidth: '600px' }}>
            <div className="stat-card" style={{ marginBottom: '2rem' }}>
              <h3>Cadastrar Nova Turma</h3>
              <form onSubmit={handleAddClass} style={{ display: 'flex', gap: '1rem' }}>
                <input 
                  type="text" 
                  placeholder="Nome da Turma ou Grupo" 
                  value={newClassName}
                  onChange={e => setNewClassName(e.target.value)}
                  style={{ flex: 1 }}
                />
                <button type="submit" className="button"><Plus size={18} /> Adicionar</button>
              </form>
            </div>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th style={{ textAlign: 'right' }}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {classes.map(c => (
                    <tr key={c.id}>
                      <td>{c.name}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button 
                          onClick={() => handleDeleteClass(c.id)}
                          style={{ background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}
                        >
                          Remover
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'stats' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div className="stat-card" style={{ height: '400px' }}>
              <h3>Satisfação por Refeição</h3>
              <ResponsiveContainer width="100%" height="90%">
                <BarChart data={stats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="meal_name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                    itemStyle={{ color: '#f8fafc' }}
                  />
                  <Bar dataKey="count" fill="#3b82f6">
                    {stats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[entry.rating] || '#3b82f6'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="table-container">
              <table style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>Refeição</th>
                    <th>Turma</th>
                    <th>Avaliação</th>
                    <th>Quantidade</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.map((s, idx) => (
                    <tr key={idx}>
                      <td>{s.meal_name || 'N/A'}</td>
                      <td>{s.class_name || 'Geral'}</td>
                      <td>
                        <span className={`rating-badge rating-${s.rating.toLowerCase()}`}>
                          {s.rating}
                        </span>
                      </td>
                      <td>{s.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminApp;
