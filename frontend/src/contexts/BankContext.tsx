import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Transaction, BankContextType } from '@/types/banking';
import { useAuth } from './AuthContext';

const BankContext = createContext<BankContextType | undefined>(undefined);

export const useBank = () => {
  const context = useContext(BankContext);
  if (!context) {
    throw new Error('useBank must be used within a BankProvider');
  }
  return context;
};

interface BankProviderProps {
  children: ReactNode;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const REPORT_SERVICE_URL = import.meta.env.VITE_REPORT_SERVICE_URL || 'http://localhost:5002';

export const BankProvider: React.FC<BankProviderProps> = ({ children }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [balance, setBalance] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);

  // Handle API errors - logout if too many requests or unauthorized
  const handleApiError = (response: Response) => {
    if (response.status === 429) {
      console.error('🚨 Too many requests - logging out to prevent further issues');
      logout();
      return true;
    }
    if (response.status === 401) {
      console.error('🚨 Unauthorized - logging out');
      logout();
      return true;
    }
    return false;
  };

  useEffect(() => {
    if (isAuthenticated && user) {
      // Set initial balance from user data
      if (user.saldo !== undefined) {
        setBalance(user.saldo);
        console.log(`💰 Setting balance from user data: $${user.saldo}`);
      }
      refreshData();
      
      // Set up automatic refresh every 30 seconds (reduced frequency)
      const interval = setInterval(() => {
        console.log('🔄 Auto-refreshing balance...');
        refreshData();
      }, 30000); // Changed from 10000 to 30000 (30 seconds)
      
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, user]);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  const refreshData = async () => {
    if (!isAuthenticated || !user) return;
    
    try {
      await Promise.all([
        getBalance(),
        getAllTransactions()
      ]);
    } catch (error) {
      console.error('Error refreshing data:', error);
    }
  };

  const getBalance = async (): Promise<number> => {
    if (!isAuthenticated) return 0;
    
    try {
      console.log('🔍 Fetching balance from API...');
      const response = await fetch(`${API_URL}/api/accounts/balance`, {
        headers: getAuthHeaders()
      });

      if (response.ok) {
        const data = await response.json();
        setBalance(data.balance);
        console.log(`💰 Balance fetched from API: $${data.balance}`);
        return data.balance;
      } else {
        // Handle rate limiting and auth errors
        if (handleApiError(response)) {
          return 0;
        }
        
        console.error('Failed to get balance, using user data fallback');
        // Fallback to user data if API fails
        if (user?.saldo !== undefined) {
          setBalance(user.saldo);
          console.log(`💰 Using fallback balance from user data: $${user.saldo}`);
          return user.saldo;
        }
        return 0;
      }
    } catch (error) {
      console.error('Error getting balance:', error);
      // Fallback to user data if API fails
      if (user?.saldo !== undefined) {
        console.log(`💰 Using fallback balance from user data: $${user.saldo}`);
        setBalance(user.saldo);
        return user.saldo;
      }
      return 0;
    }
  };

  const getAllTransactions = async (): Promise<Transaction[]> => {
    if (!isAuthenticated) return [];
    
    try {
      setIsLoading(true);
      const response = await fetch(`${API_URL}/api/accounts/transactions?limit=50`, {
        headers: getAuthHeaders()
      });

      if (response.ok) {
        const data = await response.json();
        setTransactions(data.transactions);
        return data.transactions;
      } else {
        // Handle rate limiting and auth errors
        if (handleApiError(response)) {
          return [];
        }
        
        console.error('Failed to get transactions');
        return [];
      }
    } catch (error) {
      console.error('Error getting transactions:', error);
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  const getSentTransactions = async (): Promise<Transaction[]> => {
    if (!isAuthenticated) return [];
    
    try {
      const response = await fetch(`${API_URL}/api/accounts/transfers/sent?limit=50`, {
        headers: getAuthHeaders()
      });

      if (response.ok) {
        const data = await response.json();
        return data.transfers;
      } else {
        console.error('Failed to get sent transfers');
        return [];
      }
    } catch (error) {
      console.error('Error getting sent transfers:', error);
      return [];
    }
  };

  const getReceivedTransactions = async (): Promise<Transaction[]> => {
    if (!isAuthenticated) return [];
    
    try {
      const response = await fetch(`${API_URL}/api/accounts/transfers/received?limit=50`, {
        headers: getAuthHeaders()
      });

      if (response.ok) {
        const data = await response.json();
        return data.transfers;
      } else {
        console.error('Failed to get received transfers');
        return [];
      }
    } catch (error) {
      console.error('Error getting received transfers:', error);
      return [];
    }
  };

  const transfer = async (toUsername: string, amount: number, description?: string): Promise<boolean> => {
    if (!isAuthenticated) return false;
    
    try {
      setIsLoading(true);
      const response = await fetch(`${API_URL}/api/transfers/create`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          toUsername,
          amount,
          description
        })
      });

      const data = await response.json();

      if (response.ok) {
        console.log('✅ Transfer submitted successfully');
        
        // Wait a moment for RabbitMQ to process, then refresh data
        setTimeout(async () => {
          await refreshData();
          console.log('🔄 Data refreshed after transfer');
        }, 2000);
        
        // Also refresh immediately in case it was processed quickly
        await refreshData();
        return true;
      } else {
        console.error('Transfer failed:', data.message);
        return false;
      }
    } catch (error) {
      console.error('Transfer error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const downloadReport = async (): Promise<void> => {
    if (!isAuthenticated || !user) return;
    
    try {
      setIsLoading(true);
      
      // Import html2canvas and jsPDF dynamically
      const html2canvas = (await import('html2canvas')).default;
      const jsPDF = (await import('jspdf')).default;
      
      console.log('📄 Capturing dashboard as PDF...');
      
      // Find the main dashboard container
      const dashboardElement = document.querySelector('main') || document.body;
      
      // Configure html2canvas options
      const canvas = await html2canvas(dashboardElement, {
        useCORS: true,
        allowTaint: true,
        scale: 2, // Higher quality
        scrollX: 0,
        scrollY: 0,
        width: dashboardElement.scrollWidth,
        height: dashboardElement.scrollHeight,
        backgroundColor: '#ffffff'
      });
      
      // Create PDF
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      // Calculate dimensions to fit the page
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 295; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      
      let position = 0;
      
      // Add first page
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      
      // Add additional pages if needed
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      // Download the PDF
      const fileName = `dashboard_${user.usuario}_${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);
      
      console.log('✅ Dashboard PDF downloaded successfully');
      
    } catch (error) {
      console.error('Error generating dashboard PDF:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const value: BankContextType = {
    transactions,
    balance: balance,
    isLoading,
    transfer,
    getBalance,
    refreshData,
    downloadReport
  };

  return (
    <BankContext.Provider value={value}>
      {children}
    </BankContext.Provider>
  );
};
