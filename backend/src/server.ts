import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // Frontend Vite
    methods: ["GET", "POST", "PUT", "DELETE"]
  }
});

const prisma = new PrismaClient();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';

// Middleware
app.use(helmet());
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Middleware di autenticazione
interface AuthRequest extends express.Request {
  user?: {
    id: number;
    email: string;
    ruolo: string;
    ristoranteId?: number;
  };
}

const authenticateToken = async (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token di accesso richiesto' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const user = await prisma.utente.findUnique({
      where: { id: decoded.userId }
    });

    if (!user) {
      return res.status(403).json({ error: 'Token non valido' });
    }

    req.user = {
      id: user.id,
      email: user.email,
      ruolo: user.ruolo,
      ristoranteId: user.ristoranteId || undefined
    };

    next();
  } catch (error) {
    return res.status(403).json({ error: 'Token non valido' });
  }
};

// Middleware per Super Admin
const requireSuperAdmin = (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
  if (req.user?.ruolo !== 'SuperAdmin') {
    return res.status(403).json({ error: 'Accesso riservato al Super Admin' });
  }
  next();
};

// Middleware per Admin Ristorante
const requireAdmin = (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
  if (req.user?.ruolo !== 'AdminRistorante') {
    return res.status(403).json({ error: 'Accesso riservato agli Admin' });
  }
  next();
};

// ==================== ROUTES ====================

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'Server Bar Gestionale funzionante!', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV 
  });
});

// ==================== AUTH ROUTES ====================

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email e password sono richiesti' });
    }

    const user = await prisma.utente.findUnique({
      where: { email },
      include: {
        ristorante: true
      }
    });

    if (!user || !await bcrypt.compare(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Credenziali non valide' });
    }

    // Aggiorna ultimo accesso
    await prisma.utente.update({
      where: { id: user.id },
      data: { ultimoAccesso: new Date() }
    });

    const token = jwt.sign(
      { userId: user.id, email: user.email, ruolo: user.ruolo },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        nome: user.nome,
        cognome: user.cognome,
        ruolo: user.ruolo,
        ristorante: user.ristorante ? {
          id: user.ristorante.id,
          nome: user.ristorante.nome,
          logoURL: user.ristorante.logoURL,
          temaColore: user.ristorante.temaColore
        } : null
      }
    });
  } catch (error) {
    console.error('Errore login:', error);
    res.status(500).json({ error: 'Errore interno del server' });
  }
});

// ==================== SUPER ADMIN ROUTES ====================

// Lista tutti i ristoranti
app.get('/api/superadmin/ristoranti', authenticateToken, requireSuperAdmin, async (req: AuthRequest, res) => {
  try {
    const ristoranti = await prisma.ristorante.findMany({
      include: {
        admin: {
          select: { id: true, nome: true, cognome: true, email: true, ultimoAccesso: true }
        },
        _count: {
          select: { 
            menu: true, 
            tavoli: true
          }
        }
      },
      orderBy: { dataCreazione: 'desc' }
    });

    res.json(ristoranti);
  } catch (error) {
    console.error('Errore recupero ristoranti:', error);
    res.status(500).json({ error: 'Errore interno del server' });
  }
});

// Crea nuovo ristorante
app.post('/api/superadmin/ristoranti', authenticateToken, requireSuperAdmin, async (req: AuthRequest, res) => {
  try {
    const { nome, indirizzo, citta, telefono, email, adminEmail, adminPassword, adminNome, adminCognome } = req.body;

    // Verifica che l'email admin non esista già
    const existingUser = await prisma.utente.findUnique({
      where: { email: adminEmail }
    });

    if (existingUser) {
      return res.status(400).json({ error: 'Email admin già in uso' });
    }

    // Hash password admin
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    // Crea ristorante e admin in una transazione
    const result = await prisma.$transaction(async (tx) => {
      // Crea ristorante
      const ristorante = await tx.ristorante.create({
        data: {
          nome,
          indirizzo,
          citta,
          telefono,
          email,
          creatoDaSuperAdminId: req.user!.id
        }
      });

      // Crea admin
      const admin = await tx.utente.create({
        data: {
          email: adminEmail,
          passwordHash: hashedPassword,
          nome: adminNome,
          cognome: adminCognome,
          ruolo: 'AdminRistorante',
          ristoranteId: ristorante.id
        }
      });

      // Crea menu di default
      const menu = await tx.menu.create({
        data: {
          nome: 'Menu Principale',
          descrizione: 'Menu principale del ristorante',
          attivo: true,
          ristoranteId: ristorante.id
        }
      });

      return { ristorante, admin, menu };
    });

    res.status(201).json({
      message: 'Ristorante creato con successo',
      ristorante: result.ristorante,
      admin: {
        email: result.admin.email,
        nome: result.admin.nome,
        cognome: result.admin.cognome
      }
    });
  } catch (error) {
    console.error('Errore creazione ristorante:', error);
    res.status(500).json({ error: 'Errore interno del server' });
  }
});

// ==================== ADMIN ROUTES ====================

// Dashboard info per admin ristorante
app.get('/api/admin/dashboard', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const ristoranteId = req.user!.ristoranteId!;

    // Ordini attivi
    const ordiniAttivi = await prisma.ordine.findMany({
      where: {
        sessioneTavolo: {
          tavolo: { ristoranteId },
          attiva: true
        },
        stato: { in: ['Ricevuto', 'InPreparazione'] }
      },
      include: {
        sessioneTavolo: {
          include: { tavolo: true }
        },
        righeOrdine: {
          include: {
            prodotto: true,
            variante: true
          }
        }
      },
      orderBy: { dataCreazione: 'asc' }
    });

    // Richieste pagamento
    const richiestePagamento = await prisma.notificaRichiestaPagamento.findMany({
      where: {
        gestita: false,
        sessioneTavolo: {
          tavolo: { ristoranteId }
        }
      },
      include: {
        sessioneTavolo: {
          include: { tavolo: true }
        }
      },
      orderBy: { dataRichiesta: 'asc' }
    });

    // Statistiche oggi
    const oggi = new Date();
    oggi.setHours(0, 0, 0, 0);
    
    const statsOggi = await prisma.ordine.aggregate({
      where: {
        sessioneTavolo: {
          tavolo: { ristoranteId }
        },
        dataCreazione: { gte: oggi }
      },
      _sum: { totale: true },
      _count: true
    });

    res.json({
      ordiniAttivi,
      richiestePagamento,
      statistiche: {
        ordiniOggi: statsOggi._count || 0,
        incassoOggi: statsOggi._sum.totale || 0
      }
    });
  } catch (error) {
    console.error('Errore dashboard admin:', error);
    res.status(500).json({ error: 'Errore interno del server' });
  }
});

// ==================== CUSTOMER ROUTES (QR Code) ====================

// Menu per tavolo (pubblico)
app.get('/api/menu/:tavoloId', async (req, res) => {
  try {
    const { tavoloId } = req.params;

    // Trova tavolo e ristorante
    const tavolo = await prisma.tavolo.findUnique({
      where: { id: parseInt(tavoloId) },
      include: {
        ristorante: {
          include: {
            menu: {
              where: { attivo: true },
              include: {
                categorie: {
                  where: { attiva: true },
                  include: {
                    prodotti: {
                      where: { disponibile: true },
                      include: {
                        varianti: true
                      }
                    }
                  },
                  orderBy: { ordinamento: 'asc' }
                }
              }
            }
          }
        }
      }
    });

    if (!tavolo || !tavolo.ristorante.attivo) {
      return res.status(404).json({ error: 'Tavolo non trovato o ristorante chiuso' });
    }

    res.json({
      tavolo: {
        id: tavolo.id,
        codice: tavolo.codice,
        numeroPosti: tavolo.numeroPosti
      },
      ristorante: {
        nome: tavolo.ristorante.nome,
        logoURL: tavolo.ristorante.logoURL,
        temaColore: tavolo.ristorante.temaColore,
        orarioApertura: tavolo.ristorante.orarioApertura,
        orarioChiusura: tavolo.ristorante.orarioChiusura
      },
      menu: tavolo.ristorante.menu[0] || null
    });
  } catch (error) {
    console.error('Errore recupero menu:', error);
    res.status(500).json({ error: 'Errore interno del server' });
  }
});

// ==================== WEBSOCKET ====================

io.on('connection', (socket) => {
  console.log('Client connesso:', socket.id);

  // Admin si unisce alla room del suo ristorante
  socket.on('join-restaurant', (ristoranteId) => {
    socket.join(`restaurant-${ristoranteId}`);
    console.log(`Admin connesso al ristorante ${ristoranteId}`);
  });

  // Disconnessione
  socket.on('disconnect', () => {
    console.log('Client disconnesso:', socket.id);
  });
});

// ==================== START SERVER ====================

server.listen(PORT, () => {
  console.log(`🚀 Server avviato su http://localhost:${PORT}`);
  console.log(`📊 Prisma Studio: http://localhost:5555`);
  console.log(`🔗 Frontend: http://localhost:5173`);
  console.log('\n📋 CREDENZIALI TEST:');
  console.log('👤 Super Admin: admin@system.com / admin123');
  console.log('👨‍🍳 Admin Mario: mario@pizzeria.com / mario123');
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🔄 Spegnimento server...');
  await prisma.$disconnect();
  process.exit(0);
});

// Error handling
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Promise Rejection:', err);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});