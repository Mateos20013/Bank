import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  DollarSign, 
  Send, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Download,
  Eye,
  RefreshCw,
  FileText
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useBank } from '@/contexts/BankContext';
import { useToast } from '@/hooks/use-toast';

const DashboardPage: React.FC = () => {
  const { user, account } = useAuth();
  const { balance, transactions, isLoading, downloadReport, refreshData } = useBank();
  const { toast } = useToast();
  const [showBalance, setShowBalance] = useState(true);

  useEffect(() => {
    refreshData();
  }, []);

  const handleRefresh = () => {
    refreshData();
  };

  const handleDownloadReport = async () => {
    try {
      await downloadReport();
      toast({
        title: "Reporte generado",
        description: "El reporte PDF ha sido descargado exitosamente.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo generar el reporte. Intenta de nuevo.",
        variant: "destructive",
      });
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const recentTransactions = transactions.slice(0, 5);
  const sentTransactions = transactions.filter(t => t.type === 'transferencia_salida').slice(0, 3);
  const receivedTransactions = transactions.filter(t => t.type === 'transferencia_entrada').slice(0, 3);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.3 }
    }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Hola, {user?.firstName} 👋
          </h1>
          <p className="text-slate-600 mt-1">Bienvenido a tu dashboard bancario</p>
        </div>
        <div className="flex space-x-3">
          <Button
            variant="outline"
            onClick={handleDownloadReport}
            className="flex items-center space-x-2"
            disabled={isLoading}
          >
            <Download className="w-4 h-4" />
            <span>Descargar Reporte</span>
          </Button>
          <Button
            variant="outline"
            onClick={handleRefresh}
            className="flex items-center space-x-2"
            disabled={isLoading}
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Actualizar</span>
          </Button>
        </div>
      </div>

      {/* Balance Card */}
      <motion.div variants={cardVariants}>
        <Card className="bg-gradient-to-r from-blue-600 to-blue-700 text-white border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="text-lg font-medium">Saldo Disponible</span>
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowBalance(!showBalance)}
                  className="text-blue-100 hover:text-white hover:bg-blue-500/20"
                >
                  <Eye className="w-4 h-4" />
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-3xl font-bold">
                  {showBalance ? formatCurrency(balance) : '••••••'}
                </p>
                <p className="text-blue-100 mt-1">
                  Cuenta: {account?.accountNumber || 'N/A'}
                </p>
              </div>
              <DollarSign className="w-12 h-12 text-blue-200" />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Quick Actions */}
      <motion.div variants={cardVariants}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Link to="/transfer">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="flex items-center space-x-4 p-6">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <Send className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">Transferir</h3>
                    <p className="text-sm text-slate-600">Enviar dinero</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </Link>

          <Link to="/transactions/sent">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="flex items-center space-x-4 p-6">
                  <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                    <ArrowUpRight className="w-6 h-6 text-red-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">Enviadas</h3>
                    <p className="text-sm text-slate-600">Ver transferencias</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </Link>

          <Link to="/transactions/received">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="flex items-center space-x-4 p-6">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <ArrowDownLeft className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">Recibidas</h3>
                    <p className="text-sm text-slate-600">Ver ingresos</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </Link>

          <button onClick={handleDownloadReport} disabled={isLoading}>
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="flex items-center space-x-4 p-6">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <FileText className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">Reporte PDF</h3>
                    <p className="text-sm text-slate-600">Descargar historial</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </button>
        </div>
      </motion.div>

      {/* Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Sent Transactions */}
        <motion.div variants={cardVariants}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <ArrowUpRight className="w-5 h-5 text-red-500" />
                <span>Últimas Transferencias Enviadas</span>
              </CardTitle>
              <CardDescription>
                Tus transferencias más recientes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {sentTransactions.length > 0 ? (
                  sentTransactions.map((transaction) => (
                    <div key={transaction._id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                          <ArrowUpRight className="w-4 h-4 text-red-600" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">
                            {transaction.otherParty?.name || 'Usuario'}
                          </p>
                          <p className="text-sm text-slate-600">
                            {formatDate(transaction.createdAt)}
                          </p>
                        </div>
                      </div>
                      <span className="font-bold text-red-600">
                        -{formatCurrency(transaction.amount)}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-500 text-center py-4">
                    No hay transferencias enviadas
                  </p>
                )}
                {sentTransactions.length > 0 && (
                  <Link to="/transactions/sent">
                    <Button variant="outline" className="w-full">
                      Ver todas las transferencias enviadas
                    </Button>
                  </Link>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Received Transactions */}
        <motion.div variants={cardVariants}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <ArrowDownLeft className="w-5 h-5 text-green-500" />
                <span>Últimas Transferencias Recibidas</span>
              </CardTitle>
              <CardDescription>
                Dinero que has recibido recientemente
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {receivedTransactions.length > 0 ? (
                  receivedTransactions.map((transaction) => (
                    <div key={transaction._id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                          <ArrowDownLeft className="w-4 h-4 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">
                            {transaction.otherParty?.name || 'Usuario'}
                          </p>
                          <p className="text-sm text-slate-600">
                            {formatDate(transaction.createdAt)}
                          </p>
                        </div>
                      </div>
                      <span className="font-bold text-green-600">
                        +{formatCurrency(transaction.amount)}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-500 text-center py-4">
                    No hay transferencias recibidas
                  </p>
                )}
                {receivedTransactions.length > 0 && (
                  <Link to="/transactions/received">
                    <Button variant="outline" className="w-full">
                      Ver todas las transferencias recibidas
                    </Button>
                  </Link>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default DashboardPage;
