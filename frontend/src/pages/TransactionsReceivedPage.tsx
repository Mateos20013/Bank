import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowDownLeft, ArrowLeft, Calendar, User, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useBank } from '@/contexts/BankContext';

const TransactionsReceivedPage: React.FC = () => {
  const { getReceivedTransactions } = useBank();
  const navigate = useNavigate();
  
  const receivedTransactions = getReceivedTransactions();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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
          <h1 className="text-3xl font-bold text-slate-900">Transferencias Recibidas</h1>
          <p className="text-slate-600 mt-1">
            Historial completo de transferencias recibidas ({receivedTransactions.length})
          </p>
        </div>
      </div>

      {receivedTransactions.length === 0 ? (
        <Card className="text-center p-12">
          <CardContent>
            <ArrowDownLeft className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              No hay transferencias recibidas
            </h3>
            <p className="text-slate-600 mb-6">
              Aún no has recibido ninguna transferencia. Comparte tu nombre de usuario para que otros puedan enviarte dinero.
            </p>
            <div className="bg-slate-50 rounded-lg p-4 text-center">
              <p className="text-sm text-slate-600 mb-2">Tu nombre de usuario:</p>
              <Badge variant="secondary" className="text-lg px-4 py-2">
                @{JSON.parse(localStorage.getItem('currentUser') || '{}').username}
              </Badge>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {receivedTransactions.map((transaction, index) => (
            <motion.div
              key={transaction.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                        <ArrowDownLeft className="w-6 h-6 text-green-600" />
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold text-slate-900">
                            Recibido de {transaction.fromUsername}
                          </h3>
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                            Completada
                          </Badge>
                        </div>
                        
                        <div className="flex items-center space-x-4 text-sm text-slate-600">
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-4 h-4" />
                            <span>{formatDate(transaction.timestamp)}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <User className="w-4 h-4" />
                            <span>ID: {transaction.id.slice(-8)}</span>
                          </div>
                        </div>
                        
                        {transaction.description && (
                          <div className="flex items-start space-x-1 text-sm text-slate-600">
                            <MessageSquare className="w-4 h-4 mt-0.5" />
                            <span>{transaction.description}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="text-xl font-bold text-green-600">
                        +{formatCurrency(transaction.amount)}
                      </p>
                      <p className="text-sm text-slate-500 mt-1">Recibido</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default TransactionsReceivedPage;