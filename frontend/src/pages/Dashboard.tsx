import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderOpen,
  FileText,
  TrendingUp,
  Users,
  DollarSign,
  Clock,
  ArrowUpRight,
  Plus,
} from 'lucide-react';
import { Card, CardHeader } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { formatCurrency, formatRelativeDate } from '@/utils/format';

interface StatCard {
  title: string;
  value: string;
  change: string;
  icon: any;
  trend: 'up' | 'down';
}

export const Dashboard = () => {
  const [stats] = useState<StatCard[]>([
    {
      title: 'Proyectos Activos',
      value: '12',
      change: '+2 este mes',
      icon: FolderOpen,
      trend: 'up',
    },
    {
      title: 'Estimaciones Totales',
      value: '$2.4M',
      change: '+12% vs mes anterior',
      icon: DollarSign,
      trend: 'up',
    },
    {
      title: 'Documentos',
      value: '248',
      change: '+18 esta semana',
      icon: FileText,
      trend: 'up',
    },
    {
      title: 'Colaboradores',
      value: '24',
      change: '+3 nuevos',
      icon: Users,
      trend: 'up',
    },
  ]);

  const [recentProjects] = useState([
    {
      id: '1',
      name: 'Torre Residencial Los Álamos',
      client: 'Constructora ABC',
      status: 'active',
      estimate: 850000,
      progress: 65,
      updatedAt: '2024-01-15T10:30:00Z',
    },
    {
      id: '2',
      name: 'Centro Comercial Plaza Norte',
      client: 'Inversiones XYZ',
      status: 'active',
      estimate: 1200000,
      progress: 40,
      updatedAt: '2024-01-14T15:20:00Z',
    },
    {
      id: '3',
      name: 'Complejo Oficinas Tech Park',
      client: 'Tech Developers',
      status: 'on_hold',
      estimate: 950000,
      progress: 25,
      updatedAt: '2024-01-13T09:15:00Z',
    },
  ]);

  const [recentActivity] = useState([
    {
      id: '1',
      action: 'Nueva estimación creada',
      project: 'Torre Residencial Los Álamos',
      user: 'Juan Pérez',
      timestamp: '2024-01-15T14:30:00Z',
    },
    {
      id: '2',
      action: 'Plano actualizado',
      project: 'Centro Comercial Plaza Norte',
      user: 'María García',
      timestamp: '2024-01-15T12:15:00Z',
    },
    {
      id: '3',
      action: 'Comentario agregado',
      project: 'Complejo Oficinas Tech Park',
      user: 'Carlos López',
      timestamp: '2024-01-15T10:45:00Z',
    },
  ]);

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      active: { variant: 'success', label: 'Activo' },
      on_hold: { variant: 'warning', label: 'En Espera' },
      completed: { variant: 'info', label: 'Completado' },
    };
    const config = variants[status] || variants.active;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Dashboard</h1>
          <p className="text-secondary-600 mt-1">
            Resumen general de tus proyectos y estimaciones
          </p>
        </div>
        <Link to="/projects/new">
          <Button icon={<Plus className="w-4 h-4" />}>Nuevo Proyecto</Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} hover>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-secondary-600 mb-1">{stat.title}</p>
                  <p className="text-2xl font-bold text-secondary-900">{stat.value}</p>
                  <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    {stat.change}
                  </p>
                </div>
                <div className="w-12 h-12 bg-primary-50 rounded-lg flex items-center justify-center">
                  <Icon className="w-6 h-6 text-primary-600" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Projects */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title="Proyectos Recientes"
              subtitle="Tus proyectos más activos"
              action={
                <Link to="/projects">
                  <Button variant="ghost" size="sm">
                    Ver todos
                  </Button>
                </Link>
              }
            />
            <div className="space-y-4">
              {recentProjects.map((project) => (
                <div
                  key={project.id}
                  className="p-4 border border-secondary-200 rounded-lg hover:border-primary-300 hover:bg-primary-50/30 transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-secondary-900 mb-1">{project.name}</h3>
                      <p className="text-sm text-secondary-600">{project.client}</p>
                    </div>
                    {getStatusBadge(project.status)}
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-4">
                      <span className="text-secondary-600">
                        Estimación: <span className="font-medium text-secondary-900">{formatCurrency(project.estimate)}</span>
                      </span>
                      <span className="text-secondary-600">
                        Progreso: <span className="font-medium text-secondary-900">{project.progress}%</span>
                      </span>
                    </div>
                    <span className="text-xs text-secondary-500">
                      {formatRelativeDate(project.updatedAt)}
                    </span>
                  </div>
                  <div className="mt-3">
                    <div className="w-full bg-secondary-200 rounded-full h-2">
                      <div
                        className="bg-primary-600 h-2 rounded-full transition-all"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Recent Activity */}
        <div>
          <Card>
            <CardHeader title="Actividad Reciente" subtitle="Últimos cambios" />
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex gap-3">
                  <div className="w-2 h-2 bg-primary-600 rounded-full mt-2 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-secondary-900">{activity.action}</p>
                    <p className="text-xs text-secondary-600">{activity.project}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-secondary-500">{activity.user}</span>
                      <span className="text-xs text-secondary-400">•</span>
                      <span className="text-xs text-secondary-500">
                        {formatRelativeDate(activity.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
