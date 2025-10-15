const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const moment = require('moment');
const puppeteer = require('puppeteer');
require('dotenv').config();

// Import models
const User = require('./models/User');
const Account = require('./models/Account');
const Transaction = require('./models/Transaction');

const app = express();

// Security middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI + process.env.DB_NAME, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ Report Service connected to MongoDB');
})
.catch((error) => {
  console.error('❌ MongoDB connection error:', error);
  process.exit(1);
});

// Generate HTML for PDF
const generateTransactionReportHTML = (user, account, transactions) => {
  const totalIncoming = transactions
    .filter(t => t.type === 'transferencia_entrada' || t.type === 'depósito')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const totalOutgoing = transactions
    .filter(t => t.type === 'transferencia_salida')
    .reduce((sum, t) => sum + t.amount, 0);

  return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <title>Reporte de Transacciones</title>
        <style>
            body {
                font-family: 'Arial', sans-serif;
                margin: 0;
                padding: 20px;
                color: #333;
                line-height: 1.6;
            }
            .header {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 30px;
                border-radius: 10px;
                margin-bottom: 30px;
                text-align: center;
            }
            .header h1 {
                margin: 0;
                font-size: 28px;
                font-weight: 300;
            }
            .header p {
                margin: 10px 0 0 0;
                opacity: 0.9;
            }
            .account-info {
                background: #f8f9fa;
                padding: 20px;
                border-radius: 8px;
                margin-bottom: 30px;
                border-left: 4px solid #667eea;
            }
            .account-info h2 {
                margin-top: 0;
                color: #667eea;
            }
            .info-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 20px;
                margin-top: 15px;
            }
            .info-item {
                display: flex;
                justify-content: space-between;
                padding: 10px;
                background: white;
                border-radius: 5px;
                box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            .summary {
                display: grid;
                grid-template-columns: 1fr 1fr 1fr;
                gap: 20px;
                margin-bottom: 30px;
            }
            .summary-card {
                background: white;
                padding: 20px;
                border-radius: 8px;
                text-align: center;
                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                border-top: 4px solid #667eea;
            }
            .summary-card h3 {
                margin: 0 0 10px 0;
                color: #667eea;
                font-size: 14px;
                text-transform: uppercase;
                letter-spacing: 1px;
            }
            .summary-card .amount {
                font-size: 24px;
                font-weight: bold;
                color: #333;
            }
            .transactions {
                background: white;
                border-radius: 8px;
                overflow: hidden;
                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            }
            .transactions h2 {
                background: #667eea;
                color: white;
                margin: 0;
                padding: 20px;
                font-size: 18px;
            }
            table {
                width: 100%;
                border-collapse: collapse;
            }
            th, td {
                padding: 12px 15px;
                text-align: left;
                border-bottom: 1px solid #eee;
            }
            th {
                background: #f8f9fa;
                font-weight: 600;
                color: #667eea;
                font-size: 12px;
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }
            tr:hover {
                background: #f8f9fa;
            }
            .amount-positive {
                color: #28a745;
                font-weight: bold;
            }
            .amount-negative {
                color: #dc3545;
                font-weight: bold;
            }
            .status {
                padding: 4px 8px;
                border-radius: 4px;
                font-size: 11px;
                font-weight: bold;
                text-transform: uppercase;
            }
            .status-completed {
                background: #d4edda;
                color: #155724;
            }
            .status-pending {
                background: #fff3cd;
                color: #856404;
            }
            .status-failed {
                background: #f8d7da;
                color: #721c24;
            }
            .footer {
                margin-top: 40px;
                text-align: center;
                color: #666;
                font-size: 12px;
                border-top: 1px solid #eee;
                padding-top: 20px;
            }
            @media print {
                body { margin: 0; }
                .header { page-break-inside: avoid; }
            }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>🏦 Banco Digital</h1>
            <p>Reporte de Transacciones</p>
            <p>Generado el ${moment().format('DD/MM/YYYY HH:mm:ss')}</p>
        </div>

        <div class="account-info">
            <h2>Información de la Cuenta</h2>
            <div class="info-grid">
                <div class="info-item">
                    <span><strong>Titular:</strong></span>
                    <span>${user.firstName} ${user.lastName}</span>
                </div>
                <div class="info-item">
                    <span><strong>Usuario:</strong></span>
                    <span>${user.username}</span>
                </div>
                <div class="info-item">
                    <span><strong>Número de Cuenta:</strong></span>
                    <span>${account.accountNumber}</span>
                </div>
                <div class="info-item">
                    <span><strong>Saldo Actual:</strong></span>
                    <span class="amount-positive">$${account.balance.toFixed(2)}</span>
                </div>
            </div>
        </div>

        <div class="summary">
            <div class="summary-card">
                <h3>Total de Ingresos</h3>
                <div class="amount amount-positive">$${totalIncoming.toFixed(2)}</div>
            </div>
            <div class="summary-card">
                <h3>Total de Egresos</h3>
                <div class="amount amount-negative">$${totalOutgoing.toFixed(2)}</div>
            </div>
            <div class="summary-card">
                <h3>Total de Transacciones</h3>
                <div class="amount">${transactions.length}</div>
            </div>
        </div>

        <div class="transactions">
            <h2>📄 Historial de Transacciones</h2>
            <table>
                <thead>
                    <tr>
                        <th>Fecha</th>
                        <th>ID Transacción</th>
                        <th>Tipo</th>
                        <th>Descripción</th>
                        <th>Monto</th>
                        <th>Estado</th>
                    </tr>
                </thead>
                <tbody>
                    ${transactions.map(transaction => `
                        <tr>
                            <td>${moment(transaction.createdAt).format('DD/MM/YYYY HH:mm')}</td>
                            <td>${transaction.transactionId}</td>
                            <td>${transaction.type.replace(/_/g, ' ').toUpperCase()}</td>
                            <td>${transaction.description || 'N/A'}</td>
                            <td class="${transaction.type === 'transferencia_salida' ? 'amount-negative' : 'amount-positive'}">
                                ${transaction.type === 'transferencia_salida' ? '-' : '+'}$${transaction.amount.toFixed(2)}
                            </td>
                            <td>
                                <span class="status status-${transaction.status}">
                                    ${transaction.status.toUpperCase()}
                                </span>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>

        <div class="footer">
            <p>Este reporte fue generado automáticamente por el sistema Banco Digital.</p>
            <p>Para consultas adicionales, contacte al servicio al cliente.</p>
        </div>
    </body>
    </html>
  `;
};

// Generate PDF report endpoint
app.get('/generate-report/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { startDate, endDate } = req.query;

    console.log(`📄 Generating report for user: ${userId}`);

    // Get user information
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    // Get user's account
    const account = await Account.findOne({ userId });
    if (!account) {
      return res.status(404).json({
        error: 'Account not found'
      });
    }

    // Build query for transactions
    let query = {
      $or: [
        { fromAccountId: account._id },
        { toAccountId: account._id }
      ],
      status: 'completed'
    };

    // Add date filter if provided
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    // Get transactions
    const transactions = await Transaction.find(query)
      .sort({ createdAt: -1 })
      .limit(1000); // Limit to prevent huge PDFs

    // Generate HTML
    const html = generateTransactionReportHTML(user, account, transactions);

    // Configure Puppeteer
    const browser = await puppeteer.launch({
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-gpu'
      ],
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined
    });

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });

    // Generate PDF
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '20px',
        right: '20px',
        bottom: '20px',
        left: '20px'
      }
    });

    await browser.close();

    // Set response headers
    const filename = `reporte_${user.username}_${moment().format('YYYY-MM-DD_HH-mm-ss')}.pdf`;
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', pdf.length);

    console.log(`✅ Report generated successfully: ${filename}`);
    
    // Send PDF
    res.send(pdf);

  } catch (error) {
    console.error('❌ Report generation error:', error);
    res.status(500).json({
      error: 'Report generation failed',
      message: error.message
    });
  }
});

// Generate PDF report with POST data endpoint
app.post('/generate-report', async (req, res) => {
  try {
    const { userId, username, currentBalance, transactions, reportDate, accountInfo } = req.body;

    console.log(`📄 Generating report for user: ${username} with current balance: $${currentBalance}`);

    // Create a user-like object from the provided data
    const userData = {
      _id: userId,
      usuario: username,
      nombre: accountInfo?.name || username,
      email: accountInfo?.email || '',
      saldo: currentBalance
    };

    // Create account-like object
    const accountData = {
      accountNumber: `ACC-${userId.slice(-8)}`,
      balance: currentBalance,
      isActive: true,
      createdAt: accountInfo?.accountCreated || new Date().toISOString()
    };

    // Generate HTML with current data
    const html = generateTransactionReportHTML(userData, accountData, transactions || []);

    // Launch browser
    const browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--single-process',
        '--disable-gpu'
      ]
    });

    const page = await browser.newPage();
    
    await page.setContent(html, {
      waitUntil: 'networkidle0'
    });

    // Generate PDF
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '20px',
        right: '20px',
        bottom: '20px',
        left: '20px'
      }
    });

    await browser.close();

    // Set response headers
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="reporte_${username}_${new Date().toISOString().split('T')[0]}.pdf"`,
      'Content-Length': pdf.length
    });

    console.log(`✅ PDF generated successfully for ${username}`);
    res.send(pdf);

  } catch (error) {
    console.error('❌ Report generation error:', error);
    res.status(500).json({
      error: 'Report generation failed',
      message: error.message
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'report-service'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route not found',
    path: req.originalUrl
  });
});

const PORT = process.env.PORT || 5002;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Report service running on port ${PORT}`);
});
