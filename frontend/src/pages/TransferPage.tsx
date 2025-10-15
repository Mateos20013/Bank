import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Send, User, DollarSign, MessageSquare, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useBank } from '@/contexts/BankContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const TransferPage: React.FC = () => {
  const [formData, setFormData] = useState({
    toUsername: '',
    amount: '',
    description: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  
  const { transfer, balance } = useBank();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const amount = parseFloat(formData.amount);
    
    if (!formData.toUsername.trim()) {
      toast({
        title: "Error",
        description: "Debes especificar el usuario destinatario.",
        variant: "destructive",
      });
      return;
    }

    if (formData.toUsername === user?.username) {
      toast({
        title: "Error",
        description: "No puedes transferir dinero a ti mismo.",
        variant: "destructive",
      });
      return;
    }

    if (isNaN(amount) || amount <= 0) {
      toast({
        title: "Error",
        description: "Debes ingresar un monto válido.",
        variant: "destructive",
      });
      return;
    }

    if (amount > balance) {
      toast({
        title: "Error",
        description: "Saldo insuficiente para realizar la transferencia.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const success = await transfer(
        formData.toUsername.trim(),
        amount,
        formData.description.trim() || undefined
      );

      if (success) {
        toast({
          title: "¡Transferencia exitosa!",
          description: `Se han transferido ${formatCurrency(amount)} a ${formData.toUsername}.`,
        });
        setFormData({ toUsername: '', amount: '', description: '' });
        navigate('/dashboard');
      } else {
        toast({
          title: "Error en la transferencia",
          description: "El usuario no existe o ha ocurrido un error. Verifica los datos.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Ha ocurrido un error inesperado.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-2xl mx-auto"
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
          <h1 className="text-3xl font-bold text-slate-900">Transferir Dinero</h1>
          <p className="text-slate-600 mt-1">Envía dinero a otro usuario de forma segura</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Transfer Form */}
        <div className="lg:col-span-2">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Send className="w-5 h-5 text-green-600" />
                <span>Nueva Transferencia</span>
              </CardTitle>
              <CardDescription>
                Completa los datos para realizar la transferencia
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="toUsername">Usuario Destinatario</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="toUsername"
                      type="text"
                      placeholder="Nombre de usuario del destinatario"
                      value={formData.toUsername}
                      onChange={(e) => handleInputChange('toUsername', e.target.value)}
                      className="pl-10"
                      required
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount">Monto</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      min="0.01"
                      max={balance}
                      placeholder="0.00"
                      value={formData.amount}
                      onChange={(e) => handleInputChange('amount', e.target.value)}
                      className="pl-10"
                      required
                      disabled={isLoading}
                    />
                  </div>
                  <p className="text-sm text-slate-500">
                    Saldo disponible: {formatCurrency(balance)}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Descripción (Opcional)</Label>
                  <div className="relative">
                    <MessageSquare className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Textarea
                      id="description"
                      placeholder="Concepto de la transferencia..."
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      className="pl-10 min-h-[100px] resize-none"
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full bg-green-600 hover:bg-green-700 h-12"
                  disabled={isLoading}
                >
                  {isLoading ? 'Procesando transferencia...' : 'Realizar Transferencia'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Summary Card */}
        <div className="space-y-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardHeader>
              <CardTitle className="text-lg text-blue-900">Resumen</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-slate-600">Desde:</span>
                <span className="font-medium text-slate-900">{user?.username}</span>
              </div>
              
              {formData.toUsername && (
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">Para:</span>
                  <span className="font-medium text-slate-900">{formData.toUsername}</span>
                </div>
              )}
              
              {formData.amount && (
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">Monto:</span>
                  <span className="font-bold text-green-600">
                    {formatCurrency(parseFloat(formData.amount) || 0)}
                  </span>
                </div>
              )}
              
              <div className="border-t border-blue-200 pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">Saldo actual:</span>
                  <span className="font-semibold text-blue-900">
                    {formatCurrency(balance)}
                  </span>
                </div>
                
                {formData.amount && (
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-slate-600">Saldo después:</span>
                    <span className="font-semibold text-slate-900">
                      {formatCurrency(balance - (parseFloat(formData.amount) || 0))}
                    </span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-amber-50 border-amber-200">
            <CardContent className="p-4">
              <h4 className="font-medium text-amber-800 mb-2">💡 Consejos de seguridad</h4>
              <ul className="text-sm text-amber-700 space-y-1">
                <li>• Verifica el usuario destinatario</li>
                <li>• Revisa el monto antes de enviar</li>
                <li>• Las transferencias son inmediatas</li>
                <li>• Guarda el comprobante de la transacción</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </motion.div>
  );
};

export default TransferPage;