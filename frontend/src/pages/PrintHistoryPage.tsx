import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Download, 
  ArrowLeft, 
  FileText, 
  Table, 
  Printer,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useBank } from '@/contexts/BankContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const PrintHistoryPage: React.FC = () => {
  const { transactions, getSentTransactions, getReceivedTransactions } = useBank();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isExporting, setIsExporting] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const generatePDF = async () => {
    setIsExporting(true);
    try {
      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.width;
      
      // Header
      pdf.setFontSize(20);
      pdf.text('BankCore - Historial de Transacciones', pageWidth / 2, 20, { align: 'center' });
      
      pdf.setFontSize(12);
      pdf.text(`Usuario: ${user?.fullName} (@${user?.username})`, 20, 35);
      pdf.text(`Fecha de exportación: ${new Date().toLocaleDateString('es-ES')}`, 20, 45);
      pdf.text(`Total de transacciones: ${transactions.length}`, 20, 55);
      
      let yPosition = 70;
      const pageHeight = pdf.internal.pageSize.height;
      
      // Transactions
      transactions.forEach((transaction, index) => {
        if (yPosition > pageHeight - 40) {
          pdf.addPage();
          yPosition = 20;
        }
        
        const isReceived = transaction.type === 'received';
        const prefix = isReceived ? '+' : '-';
        const amount = `${prefix}${formatCurrency(transaction.amount)}`;
        const otherUser = isReceived ? transaction.fromUsername : transaction.toUsername;
        const direction = isReceived ? 'De:' : 'Para:';
        
        pdf.setFontSize(10);
        pdf.text(`${index + 1}. ${direction} ${otherUser}`, 20, yPosition);
        pdf.text(amount, pageWidth - 60, yPosition);
        pdf.text(formatDate(transaction.timestamp), 20, yPosition + 8);
        
        if (transaction.description) {
          pdf.setFontSize(8);
          pdf.text(`Descripción: ${transaction.description}`, 20, yPosition + 16);
          yPosition += 25;
        } else {
          yPosition += 18;
        }
        
        pdf.line(20, yPosition, pageWidth - 20, yPosition);
        yPosition += 5;
      });
      
      pdf.save(`historial-transacciones-${user?.username}-${new Date().toISOString().split('T')[0]}.pdf`);
      
      toast({
        title: "PDF exportado",
        description: "El historial se ha descargado correctamente.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo generar el PDF.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const generateCSV = () => {
    setIsExporting(true);
    try {
      const headers = ['Tipo', 'Usuario', 'Monto', 'Descripcion', 'Fecha'];
      const csvData = transactions.map(transaction => [
        transaction.type === 'received' ? 'Recibido' : 'Enviado',
        transaction.type === 'received' ? transaction.fromUsername : transaction.toUsername,
        transaction.amount,
        transaction.description || '',
        formatDate(transaction.timestamp)
      ]);
      
      const csvContent = [headers, ...csvData]
        .map(row => row.map(field => `"${field}"`).join(','))
        .join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `historial-transacciones-${user?.username}-${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      
      toast({
        title: "CSV exportado",
        description: "El historial se ha descargado correctamente.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo generar el CSV.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const printHistory = () => {
    const printContent = document.getElementById('print-content');
    if (printContent) {
      const newWindow = window.open('', '_blank');
      if (newWindow) {
        newWindow.document.write(`
          <html>
            <head>
              <title>Historial de Transacciones - BankCore</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .header { text-align: center; margin-bottom: 30px; }
                .transaction { border-bottom: 1px solid #ccc; padding: 10px 0; }
                .amount { font-weight: bold; }
                .received { color: #059669; }
                .sent { color: #dc2626; }
              </style>
            </head>
            <body>
              ${printContent.innerHTML}
            </body>
          </html>
        `);
        newWindow.document.close();
        newWindow.print();
      }
    }
  };

  const sentTransactions = getSentTransactions();
  const receivedTransactions = getReceivedTransactions();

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
          <h1 className="text-3xl font-bold text-slate-900">Exportar Historial</h1>
          <p className="text-slate-600 mt-1">
            Microservicio de impresión y exportación de transacciones
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Export Options */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Download className="w-5 h-5 text-purple-600" />
                <span>Opciones de Exportación</span>
              </CardTitle>
              <CardDescription>
                Elige el formato para exportar tu historial
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                onClick={generatePDF}
                disabled={isExporting || transactions.length === 0}
                className="w-full bg-red-600 hover:bg-red-700"
              >
                <FileText className="w-4 h-4 mr-2" />
                Exportar PDF
              </Button>
              
              <Button
                onClick={generateCSV}
                disabled={isExporting || transactions.length === 0}
                variant="outline"
                className="w-full"
              >
                <Table className="w-4 h-4 mr-2" />
                Exportar CSV
              </Button>
              
              <Button
                onClick={printHistory}
                disabled={transactions.length === 0}
                variant="outline"
                className="w-full"
              >
                <Printer className="w-4 h-4 mr-2" />
                Imprimir Historial
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-blue-50 border-blue-200">
            <CardHeader>
              <CardTitle className="text-blue-900">Resumen</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-slate-600">Total transacciones:</span>
                <span className="font-semibold">{transactions.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Enviadas:</span>
                <span className="font-semibold text-orange-600">{sentTransactions.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Recibidas:</span>
                <span className="font-semibold text-green-600">{receivedTransactions.length}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Preview */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Vista previa del historial</CardTitle>
              <CardDescription>
                Esta es la información que se incluirá en la exportación
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div id="print-content">
                <div className="header mb-6">
                  <h1 className="text-2xl font-bold text-slate-900 mb-2">
                    BankCore - Historial de Transacciones
                  </h1>
                  <p className="text-slate-600">
                    Usuario: {user?.fullName} (@{user?.username})
                  </p>
                  <p className="text-slate-600">
                    Fecha de exportación: {new Date().toLocaleDateString('es-ES')}
                  </p>
                  <p className="text-slate-600">
                    Total de transacciones: {transactions.length}
                  </p>
                </div>

                {transactions.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-slate-500">No hay transacciones para mostrar</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {transactions.map((transaction, index) => {
                      const isReceived = transaction.type === 'received';
                      return (
                        <div key={transaction.id} className="transaction flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              isReceived ? 'bg-green-100' : 'bg-orange-100'
                            }`}>
                              {isReceived ? (
                                <ArrowDownLeft className="w-4 h-4 text-green-600" />
                              ) : (
                                <ArrowUpRight className="w-4 h-4 text-orange-600" />
                              )}
                            </div>
                            <div>
                              <p className="font-medium text-slate-900">
                                {isReceived ? `De: ${transaction.fromUsername}` : `Para: ${transaction.toUsername}`}
                              </p>
                              <div className="flex items-center space-x-2 text-sm text-slate-600">
                                <Calendar className="w-3 h-3" />
                                <span>{formatDate(transaction.timestamp)}</span>
                              </div>
                              {transaction.description && (
                                <p className="text-sm text-slate-600 mt-1">
                                  {transaction.description}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <p className={`amount font-bold ${
                              isReceived ? 'received text-green-600' : 'sent text-orange-600'
                            }`}>
                              {isReceived ? '+' : '-'}{formatCurrency(transaction.amount)}
                            </p>
                            <Badge variant="outline" className="text-xs">
                              {isReceived ? 'Recibido' : 'Enviado'}
                            </Badge>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </motion.div>
  );
};

export default PrintHistoryPage;