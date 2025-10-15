export interface User {
  _id: string;
  usuario: string;
  email: string;
  nombre: string;
  apellido: string;
  saldo: number;
  accountNumber: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  _id: string;
  transactionId: string;
  amount: number;
  type: 'transferencia_entrada' | 'transferencia_salida' | 'depósito';
  description?: string;
  status: 'pending' | 'completed' | 'failed';
  createdAt: string;
  isIncoming?: boolean;
  otherParty?: {
    usuario: string;
    name: string;
  };
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (usuario: string, password: string) => Promise<boolean>;
  register: (usuario: string, email: string, nombre: string, apellido: string, password: string) => Promise<boolean>;
  logout: () => void;
}

export interface BankContextType {
  transactions: Transaction[];
  balance: number;
  isLoading: boolean;
  transfer: (toUsuario: string, amount: number, description?: string) => Promise<boolean>;
  getBalance: () => Promise<number>;
  refreshData: () => void;
  downloadReport: () => Promise<void>;
}