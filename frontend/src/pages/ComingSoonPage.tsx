import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  Sparkles, 
  Zap, 
  Globe, 
  Shield,
  Clock,
  Layers,
  MessageCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const ComingSoonPage: React.FC = () => {
  const navigate = useNavigate();

  const upcomingFeatures = [
    {
      icon: MessageCircle,
      title: 'RabbitMQ Integration',
      description: 'Sistema de colas para manejo asíncrono de transacciones masivas',
      status: 'En desarrollo',
      color: 'bg-orange-100 text-orange-600'
    },
    {
      icon: Globe,
      title: 'Kong API Gateway',
      description: 'Gateway para microservicios con autenticación avanzada y rate limiting',
      status: 'Planificado',
      color: 'bg-blue-100 text-blue-600'
    },
    {
      icon: Shield,
      title: 'Autenticación 2FA',
      description: 'Doble factor de autenticación para mayor seguridad',
      status: 'En desarrollo',
      color: 'bg-green-100 text-green-600'
    },
    {
      icon: Zap,
      title: 'Transferencias Instantáneas',
      description: 'Procesamiento en tiempo real con notificaciones push',
      status: 'Próximamente',
      color: 'bg-purple-100 text-purple-600'
    },
    {
      icon: Layers,
      title: 'Arquitectura Serverless',
      description: 'Migración a funciones serverless para mejor escalabilidad',
      status: 'Investigación',
      color: 'bg-indigo-100 text-indigo-600'
    },
    {
      icon: Clock,
      title: 'Transacciones Programadas',
      description: 'Transferencias automáticas y recurrentes',
      status: 'Planificado',
      color: 'bg-teal-100 text-teal-600'
    }
  ];

  const statusColors = {
    'En desarrollo': 'bg-orange-100 text-orange-800 border-orange-200',
    'Planificado': 'bg-blue-100 text-blue-800 border-blue-200',
    'Próximamente': 'bg-purple-100 text-purple-800 border-purple-200',
    'Investigación': 'bg-gray-100 text-gray-800 border-gray-200'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center space-x-4 mb-8">
        <Button
          variant="ghost"
          onClick={() => navigate('/dashboard')}
          className="flex items-center space-x-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver</span>
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center space-x-2">
            <Sparkles className="w-8 h-8 text-purple-600" />
            <span>Próximamente</span>
          </h1>
          <p className="text-slate-600 mt-1">
            Funcionalidades avanzadas en desarrollo para BankCore
          </p>
        </div>
      </div>

      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="mb-12"
      >
        <Card className="bg-gradient-to-r from-purple-600 to-blue-600 text-white border-0 shadow-xl">
          <CardContent className="p-8 text-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6"
            >
              <Sparkles className="w-8 h-8" />
            </motion.div>
            
            <h2 className="text-3xl font-bold mb-4">
              El Futuro de la Banca Digital
            </h2>
            <p className="text-lg text-purple-100 max-w-2xl mx-auto mb-6">
              Estamos trabajando en funcionalidades revolucionarias que transformarán 
              tu experiencia bancaria. Arquitectura de microservicios, procesamiento 
              en tiempo real y seguridad de nivel empresarial.
            </p>
            
            <div className="flex items-center justify-center space-x-6 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                <span>Microservicios activos</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse"></div>
                <span>Integraciones en desarrollo</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
                <span>APIs preparadas</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {upcomingFeatures.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Card className="hover:shadow-lg transition-all duration-300 hover:scale-105">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${feature.color}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <Badge 
                      variant="outline" 
                      className={statusColors[feature.status as keyof typeof statusColors]}
                    >
                      {feature.status}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-slate-600">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Roadmap Timeline */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="w-5 h-5 text-blue-600" />
              <span>Roadmap de Desarrollo</span>
            </CardTitle>
            <CardDescription>
              Cronograma estimado para el lanzamiento de nuevas funcionalidades
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {[
                { quarter: 'Q1 2025', features: ['RabbitMQ Integration', 'Autenticación 2FA'], status: 'active' },
                { quarter: 'Q2 2025', features: ['Kong API Gateway', 'Transferencias Instantáneas'], status: 'planned' },
                { quarter: 'Q3 2025', features: ['Arquitectura Serverless', 'Transacciones Programadas'], status: 'future' },
                { quarter: 'Q4 2025', features: ['Analytics Avanzados', 'Mobile App'], status: 'future' }
              ].map((quarter, index) => (
                <div key={quarter.quarter} className="flex items-start space-x-4">
                  <div className={`w-4 h-4 rounded-full mt-2 ${
                    quarter.status === 'active' ? 'bg-green-500 animate-pulse' :
                    quarter.status === 'planned' ? 'bg-orange-500' : 'bg-gray-300'
                  }`}></div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-slate-900 mb-2">{quarter.quarter}</h4>
                    <div className="flex flex-wrap gap-2">
                      {quarter.features.map((feature) => (
                        <Badge key={feature} variant="secondary" className="text-xs">
                          {feature}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Call to Action */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="mt-12"
      >
        <Card className="bg-gradient-to-r from-slate-50 to-blue-50 border-blue-200">
          <CardContent className="p-8 text-center">
            <h3 className="text-2xl font-bold text-slate-900 mb-4">
              Mantente Actualizado
            </h3>
            <p className="text-slate-600 mb-6 max-w-xl mx-auto">
              Mientras desarrollamos estas funcionalidades, continúa disfrutando 
              de las capacidades actuales de BankCore. Todas las nuevas características 
              se integrarán sin interrumpir tu experiencia actual.
            </p>
            <Button 
              onClick={() => navigate('/dashboard')}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Volver al Dashboard
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
};

export default ComingSoonPage;