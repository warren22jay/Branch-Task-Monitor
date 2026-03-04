'use client';

import React, { useState, useEffect } from 'react';
import {
  Plus,
  Bell,
  Search,
  LayoutDashboard,
  CheckSquare,
  Calendar,
  Building2,
  BarChart3,
  AlertTriangle,
  Clock,
  RotateCw,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

interface Task {
  id: number;
  title: string;
  description: string;
  status: 'pending' | 'inprogress' | 'completed';
  due_date: string | null;
}

export default function TaskMonitor() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', due_date: '' });
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTasks = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('http://localhost:8080/tasks');
      if (!res.ok) throw new Error(`Backend error: ${res.status}`);
      const data = await res.json();
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch tasks:', err);
      setTasks([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const filteredTasks = (tasks ?? []).filter((t) =>
    t.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const pendingTasks = filteredTasks.filter((t) => t.status === 'pending');
  const inProgressTasks = filteredTasks.filter((t) => t.status === 'inprogress');
  const completedTasks = filteredTasks.filter((t) => t.status === 'completed');

  const total = tasks.length;
  const pendingCount = pendingTasks.length;
  const inProgressCount = inProgressTasks.length;
  const completedCount = completedTasks.length;

  const overdueCount = (tasks ?? []).filter((t) => {
    if (!t.due_date || t.status === 'completed') return false;
    return new Date(t.due_date) < new Date();
  }).length;

  const handleDragStart = (e: React.DragEvent, id: number) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.classList.add('drag-over');
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.currentTarget.classList.remove('drag-over');
  };

  const handleDrop = async (e: React.DragEvent, newStatus: 'pending' | 'inprogress' | 'completed') => {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    if (!draggedId) return;

    await fetch(`http://localhost:8080/tasks/${draggedId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    });

    fetchTasks();
    setDraggedId(null);
  };

  const createTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title) return;

    await fetch('http://localhost:8080/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: newTask.title,
        description: newTask.description,
        due_date: newTask.due_date || null,
      }),
    });

    setNewTask({ title: '', description: '', due_date: '' });
    setIsModalOpen(false);
    fetchTasks();
  };

  const TaskCard = ({ task }: { task: Task }) => (
    <div
      draggable
      onDragStart={(e) => handleDragStart(e, task.id)}
      className="bg-white p-4 rounded-xl shadow border border-gray-100 cursor-move mb-3 hover:shadow-md transition-all duration-200"
    >
      <h3 className="font-medium text-gray-900">{task.title}</h3>
      {task.description && (
        <p className="text-sm text-gray-600 mt-1 line-clamp-2">{task.description}</p>
      )}
      {task.due_date && (
        <p
          className={`text-xs mt-2 flex items-center gap-1.5 ${
            new Date(task.due_date) < new Date() ? 'text-red-600 font-medium' : 'text-gray-500'
          }`}
        >
          <Calendar size={14} />
          {new Date(task.due_date).toLocaleDateString()}
        </p>
      )}
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 flex items-center gap-3 border-b">
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center">
            <CheckSquare size={24} className="text-white" />
          </div>
          <div>
            <div className="font-bold text-xl tracking-tight">TaskMonitor</div>
            <div className="text-xs text-gray-500">Branch Management</div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-6">
          <div className="space-y-1">
            <a href="#" className="flex items-center gap-3 px-4 py-3 bg-blue-50 text-blue-700 rounded-xl font-medium">
              <LayoutDashboard size={20} /> Dashboard
            </a>
            <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-xl transition">
              <CheckSquare size={20} /> All Tasks
            </a>
            <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-xl transition">
              <Calendar size={20} /> Calendar
            </a>
            <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-xl transition">
              <Building2 size={20} /> Branches
            </a>
            <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-xl transition">
              <BarChart3 size={20} /> Analytics
            </a>
          </div>
        </nav>

        <div className="p-6 border-t text-xs text-gray-500">
          © 2026 TaskMonitor<br />
          Version 1.0.0
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Navbar */}
        <div className="h-16 border-b bg-white px-8 flex items-center justify-between">
          <div className="font-semibold text-xl">Branch Task Monitor</div>

          <div className="flex-1 max-w-md mx-8 relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              <Search size={20} />
            </div>
            <input
              type="text"
              placeholder="Search tasks by keyword or deadline..."
              className="w-full bg-gray-100 pl-11 py-3 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-2xl font-medium text-sm transition shadow-sm"
            >
              <Plus size={20} /> New Task
            </button>

            <div className="relative cursor-pointer">
              <Bell size={22} className="text-gray-600" />
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] flex items-center justify-center rounded-full animate-pulse">
                •
              </div>
            </div>

            <div className="flex items-center gap-3 bg-gray-100 px-4 py-2 rounded-2xl">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                BM
              </div>
              <div>
                <div className="font-medium text-sm">Branch Manager</div>
                <div className="text-xs text-gray-500">Admin</div>
              </div>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex-1 flex items-center justify-center text-gray-500 text-lg">
            Loading tasks...
          </div>
        ) : (
          <>
            {/* Stats Row */}
            <div className="grid grid-cols-5 gap-4 p-8">
              {[
                { label: 'Total Tasks', value: total, bg: 'bg-gray-50', text: 'text-gray-700', icon: <LayoutDashboard size={28} /> },
                { label: 'Pending', value: pendingCount, bg: 'bg-yellow-50', text: 'text-yellow-700', icon: <Clock size={28} /> },
                { label: 'In Progress', value: inProgressCount, bg: 'bg-blue-50', text: 'text-blue-700', icon: <RotateCw size={28} /> },
                { label: 'Completed', value: completedCount, bg: 'bg-green-50', text: 'text-green-700', icon: <CheckCircle2 size={28} /> },
                { label: 'Overdue', value: overdueCount, bg: 'bg-red-50', text: 'text-red-700', icon: <AlertCircle size={28} /> },
              ].map((stat, i) => (
                <div
                  key={i}
                  className={`${stat.bg} ${stat.text} rounded-3xl p-6 flex items-center justify-between shadow-sm border border-gray-100`}
                >
                  <div>
                    <div className="text-sm font-medium opacity-90">{stat.label}</div>
                    <div className="text-4xl font-bold mt-1">{stat.value}</div>
                  </div>
                  <div className="opacity-80">{stat.icon}</div>
                </div>
              ))}
            </div>

            {/* Kanban Board */}
            <div className="flex-1 px-8 pb-8 grid grid-cols-3 gap-6 overflow-auto">
              {/* Pending */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-3xl flex flex-col h-full shadow-sm">
                <div className="p-6 border-b border-yellow-200 flex items-center justify-between bg-yellow-100 rounded-t-3xl">
                  <div className="flex items-center gap-3">
                    <Clock size={24} className="text-yellow-700" />
                    <div>
                      <div className="font-semibold">To Do / Pending</div>
                      <div className="text-xs text-yellow-700">Drop tasks here</div>
                    </div>
                  </div>
                  <div className="bg-white text-yellow-700 px-4 py-1 rounded-2xl text-sm font-medium shadow-sm">
                    {pendingCount}
                  </div>
                </div>

                <div
                  className="flex-1 p-6 transition-colors duration-200"
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, 'pending')}
                >
                  {pendingTasks.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-gray-500 text-sm italic">
                      Drop tasks here
                    </div>
                  ) : (
                    pendingTasks.map((task) => <TaskCard key={task.id} task={task} />)
                  )}
                </div>
              </div>

              {/* In Progress */}
              <div className="bg-blue-50 border border-blue-200 rounded-3xl flex flex-col h-full shadow-sm">
                <div className="p-6 border-b border-blue-200 flex items-center justify-between bg-blue-100 rounded-t-3xl">
                  <div className="flex items-center gap-3">
                    <RotateCw size={24} className="text-blue-700" />
                    <div>
                      <div className="font-semibold">In Progress</div>
                      <div className="text-xs text-blue-700">Drop tasks here</div>
                    </div>
                  </div>
                  <div className="bg-white text-blue-700 px-4 py-1 rounded-2xl text-sm font-medium shadow-sm">
                    {inProgressCount}
                  </div>
                </div>

                <div
                  className="flex-1 p-6 transition-colors duration-200"
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, 'inprogress')}
                >
                  {inProgressTasks.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-gray-500 text-sm italic">
                      Drop tasks here
                    </div>
                  ) : (
                    inProgressTasks.map((task) => <TaskCard key={task.id} task={task} />)
                  )}
                </div>
              </div>

              {/* Completed */}
              <div className="bg-green-50 border border-green-200 rounded-3xl flex flex-col h-full shadow-sm">
                <div className="p-6 border-b border-green-200 flex items-center justify-between bg-green-100 rounded-t-3xl">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 size={24} className="text-green-700" />
                    <div>
                      <div className="font-semibold">Completed</div>
                      <div className="text-xs text-green-700">Drop tasks here</div>
                    </div>
                  </div>
                  <div className="bg-white text-green-700 px-4 py-1 rounded-2xl text-sm font-medium shadow-sm">
                    {completedCount}
                  </div>
                </div>

                <div
                  className="flex-1 p-6 transition-colors duration-200"
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, 'completed')}
                >
                  {completedTasks.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-gray-500 text-sm italic">
                      Drop tasks here
                    </div>
                  ) : (
                    completedTasks.map((task) => <TaskCard key={task.id} task={task} />)
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="h-12 bg-white border-t border-gray-200 flex items-center px-8 text-xs text-gray-500 justify-between">
              <div>© 2026 TaskMonitor — Version 1.0.0</div>
              <div className="flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-1 rounded-full text-[10px] font-medium shadow-sm">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                Supabase PostgreSQL
              </div>
            </div>
          </>
        )}

        {/* New Task Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <div className="bg-white rounded-3xl w-full max-w-md p-8">
              <h2 className="text-2xl font-semibold mb-6">Create New Task</h2>

              <form onSubmit={createTask} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Task Title</label>
                  <input
                    type="text"
                    required
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    className="w-full px-5 py-3 border border-gray-200 rounded-2xl focus:outline-none focus:border-blue-500"
                    placeholder="Implement user authentication"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={newTask.description}
                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                    className="w-full px-5 py-3 border border-gray-200 rounded-2xl h-24 focus:outline-none focus:border-blue-500"
                    placeholder="Optional details..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Due Date (optional)</label>
                  <input
                    type="date"
                    value={newTask.due_date}
                    onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })}
                    className="w-full px-5 py-3 border border-gray-200 rounded-2xl focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-3.5 text-gray-700 font-medium border border-gray-200 rounded-2xl hover:bg-gray-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3.5 bg-blue-600 text-white font-medium rounded-2xl hover:bg-blue-700 transition shadow-sm"
                  >
                    Create Task
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}