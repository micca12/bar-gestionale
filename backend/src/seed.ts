import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Inizio seed database...");

  // Pulizia database
  await prisma.rigaOrdine.deleteMany();
  await prisma.ordine.deleteMany();
  await prisma.notificaRichiestaPagamento.deleteMany();
  await prisma.sessioneTavolo.deleteMany();
  await prisma.varianteProdotto.deleteMany();
  await prisma.prodotto.deleteMany();
  await prisma.categoriaMenu.deleteMany();
  await prisma.menu.deleteMany();
  await prisma.tavolo.deleteMany();
  await prisma.ristorante.deleteMany();
  await prisma.utente.deleteMany();

  console.log("🧹 Database pulito");

  // 1. SUPER ADMIN
  const superAdmin = await prisma.utente.create({
    data: {
      email: "admin@system.com",
      passwordHash: await bcrypt.hash("admin123", 10),
      nome: "Super",
      cognome: "Admin",
      ruolo: "SuperAdmin",
    },
  });

  console.log("👤 Super Admin creato");

  // 2. RISTORANTE - Pizzeria Da Mario
  const pizzeria = await prisma.ristorante.create({
    data: {
      nome: "Pizzeria Da Mario",
      indirizzo: "Via Roma, 123",
      citta: "Roma",
      telefono: "06-12345678",
      email: "info@pizzeriadamario.it",
      temaColore: "#D32F2F",
      orarioApertura: "18:00",
      orarioChiusura: "00:00",
      creatoDaSuperAdminId: superAdmin.id,
      attivo: true,
    },
  });

  console.log("🍕 Pizzeria Da Mario creata");

  // 3. ADMIN PIZZERIA
  const adminMario = await prisma.utente.create({
    data: {
      email: "mario@pizzeria.com",
      passwordHash: await bcrypt.hash("mario123", 10),
      nome: "Mario",
      cognome: "Rossi",
      ruolo: "AdminRistorante",
      ristoranteId: pizzeria.id,
    },
  });

  console.log("👨‍🍳 Admin Mario creato");

  // 4. MENU PRINCIPALE
  const menu = await prisma.menu.create({
    data: {
      nome: "Menu Principale",
      descrizione: "Menu principale della Pizzeria Da Mario",
      attivo: true,
      ristoranteId: pizzeria.id,
    },
  });

  console.log("📋 Menu principale creato");

  // 5. CATEGORIE MENU
  const categorieData = [
    { nome: "Antipasti", tipo: "Cibo", ordinamento: 1 },
    { nome: "Pizze", tipo: "Cibo", ordinamento: 2 },
    { nome: "Primi Piatti", tipo: "Cibo", ordinamento: 3 },
    { nome: "Secondi Piatti", tipo: "Cibo", ordinamento: 4 },
    { nome: "Dolci", tipo: "Cibo", ordinamento: 5 },
    { nome: "Birre", tipo: "Bevanda", ordinamento: 6 },
    { nome: "Vini", tipo: "Bevanda", ordinamento: 7 },
    { nome: "Bibite", tipo: "Bevanda", ordinamento: 8 },
  ];

  const categorie: any[] = [];
  for (const cat of categorieData) {
    const categoria = await prisma.categoriaMenu.create({
      data: {
        nome: cat.nome,
        tipo: cat.tipo as "Cibo" | "Bevanda",
        ordinamento: cat.ordinamento,
        menuId: menu.id,
      },
    });
    categorie.push(categoria);
  }

  console.log("📂 Categorie create");

  // 6. PRODOTTI E VARIANTI

  // ANTIPASTI
  const antipasti = [
    {
      nome: "Bruschette Miste",
      descrizione: "Bruschette con pomodoro, aglio e basilico",
      tempo: 10,
    },
    {
      nome: "Antipasto della Casa",
      descrizione: "Salumi, formaggi e olive",
      tempo: 15,
    },
    {
      nome: "Mozzarella di Bufala",
      descrizione: "Con pomodori freschi e basilico",
      tempo: 5,
    },
  ];

  for (const antipasto of antipasti) {
    const prodotto = await prisma.prodotto.create({
      data: {
        nome: antipasto.nome,
        descrizione: antipasto.descrizione,
        tempoPreparazioneMinuti: antipasto.tempo,
        categoriaMenuId: categorie[0].id,
      },
    });

    await prisma.varianteProdotto.create({
      data: {
        nome: "Normale",
        prezzo: Math.random() * 5 + 8, // 8-13€
        predefinita: true,
        prodottoId: prodotto.id,
      },
    });
  }

  // PIZZE
  const pizze = [
    { nome: "Margherita", descrizione: "Pomodoro, mozzarella, basilico" },
    { nome: "Marinara", descrizione: "Pomodoro, aglio, origano" },
    {
      nome: "Prosciutto e Funghi",
      descrizione: "Pomodoro, mozzarella, prosciutto, funghi",
    },
    {
      nome: "Quattro Stagioni",
      descrizione: "Pomodoro, mozzarella, prosciutto, funghi, carciofi, olive",
    },
    { nome: "Diavola", descrizione: "Pomodoro, mozzarella, salame piccante" },
    {
      nome: "Capricciosa",
      descrizione:
        "Pomodoro, mozzarella, prosciutto, funghi, carciofi, olive, uovo",
    },
  ];

  for (const pizza of pizze) {
    const prodotto = await prisma.prodotto.create({
      data: {
        nome: pizza.nome,
        descrizione: pizza.descrizione,
        tempoPreparazioneMinuti: 20,
        categoriaMenuId: categorie[1].id,
      },
    });

    // Varianti pizza
    await prisma.varianteProdotto.createMany({
      data: [
        {
          nome: "Normale",
          prezzo: Math.random() * 3 + 6,
          predefinita: true,
          prodottoId: prodotto.id,
        },
        {
          nome: "Famiglia",
          prezzo: Math.random() * 5 + 12,
          predefinita: false,
          prodottoId: prodotto.id,
        },
      ],
    });
  }

  // PRIMI PIATTI
  const primi = [
    {
      nome: "Spaghetti alla Carbonara",
      descrizione: "Con guanciale, uova e pecorino",
    },
    { nome: "Penne all'Arrabbiata", descrizione: "Con pomodoro e peperoncino" },
    {
      nome: "Risotto ai Funghi Porcini",
      descrizione: "Risotto cremoso con funghi porcini",
    },
  ];

  for (const primo of primi) {
    const prodotto = await prisma.prodotto.create({
      data: {
        nome: primo.nome,
        descrizione: primo.descrizione,
        tempoPreparazioneMinuti: 25,
        categoriaMenuId: categorie[2].id,
      },
    });

    await prisma.varianteProdotto.create({
      data: {
        nome: "Normale",
        prezzo: Math.random() * 4 + 10, // 10-14€
        predefinita: true,
        prodottoId: prodotto.id,
      },
    });
  }

  // BIRRE
  const birre = [
    { nome: "Birra Moretti", descrizione: "Birra italiana classica" },
    { nome: "Corona", descrizione: "Birra messicana leggera" },
    { nome: "Heineken", descrizione: "Birra olandese premium" },
  ];

  for (const birra of birre) {
    const prodotto = await prisma.prodotto.create({
      data: {
        nome: birra.nome,
        descrizione: birra.descrizione,
        tempoPreparazioneMinuti: 2,
        categoriaMenuId: categorie[5].id,
      },
    });

    await prisma.varianteProdotto.createMany({
      data: [
        {
          nome: "Piccola (33cl)",
          prezzo: 3.5,
          predefinita: true,
          prodottoId: prodotto.id,
        },
        {
          nome: "Media (50cl)",
          prezzo: 5.0,
          predefinita: false,
          prodottoId: prodotto.id,
        },
      ],
    });
  }

  // BIBITE
  const bibite = [
    { nome: "Coca Cola", descrizione: "Coca Cola classica" },
    { nome: "Acqua Naturale", descrizione: "Acqua naturale 1L" },
    { nome: "Acqua Frizzante", descrizione: "Acqua frizzante 1L" },
  ];

  for (const bibita of bibite) {
    const prodotto = await prisma.prodotto.create({
      data: {
        nome: bibita.nome,
        descrizione: bibita.descrizione,
        tempoPreparazioneMinuti: 1,
        categoriaMenuId: categorie[7].id,
      },
    });

    await prisma.varianteProdotto.create({
      data: {
        nome: "Normale",
        prezzo: Math.random() * 1.5 + 2, // 2-3.5€
        predefinita: true,
        prodottoId: prodotto.id,
      },
    });
  }

  console.log("🍝 Prodotti e varianti creati");

  // 7. TAVOLI CON QR CODES
  const tavoli: any[] = [];
  for (let i = 1; i <= 8; i++) {
    const tavolo = await prisma.tavolo.create({
      data: {
        codice: `T${i}`,
        numeroPosti: i <= 4 ? 4 : 6,
        qrCodeURL: `https://pizza-da-mario.it/menu?table=T${i}`,
        ristoranteId: pizzeria.id,
      },
    });
    tavoli.push(tavolo);
  }

  console.log("🪑 8 Tavoli creati con QR codes");

  // 8. SESSIONI TAVOLO ATTIVE (per test)
  const sessioniAttive: any[] = [];
  for (let i = 0; i < 3; i++) {
    const sessione = await prisma.sessioneTavolo.create({
      data: {
        tavoloId: tavoli[i].id,
        attiva: true,
        richiestoPagamento: i === 2, // Tavolo 3 ha richiesto il pagamento
      },
    });
    sessioniAttive.push(sessione);
  }

  // 9. ORDINI DI ESEMPIO
  // Ordine Tavolo 1
  const ordine1 = await prisma.ordine.create({
    data: {
      sessioneTavoloId: sessioniAttive[0].id,
      menuId: menu.id,
      stato: "InPreparazione",
      totale: 25.5,
      note: "Pizza senza origano",
    },
  });

  // Ordine Tavolo 2
  const ordine2 = await prisma.ordine.create({
    data: {
      sessioneTavoloId: sessioniAttive[1].id,
      menuId: menu.id,
      stato: "Ricevuto",
      totale: 18.0,
    },
  });

  console.log("🛒 Ordini di esempio creati");

  // 10. NOTIFICA PAGAMENTO (Tavolo 3)
  if (sessioniAttive[2]) {
    await prisma.notificaRichiestaPagamento.create({
      data: {
        sessioneTavoloId: sessioniAttive[2].id,
        gestita: false,
      },
    });
  }

  console.log("🔔 Notifica pagamento creata");

  console.log("\n🎉 SEED COMPLETATO! 🎉");
  console.log("\n📋 CREDENZIALI DEBUG:");
  console.log("👤 Super Admin:");
  console.log("   Email: admin@system.com");
  console.log("   Password: admin123");
  console.log("\n👨‍🍳 Admin Pizzeria:");
  console.log("   Email: mario@pizzeria.com");
  console.log("   Password: mario123");
  console.log("\n🏪 Ristorante: Pizzeria Da Mario");
  console.log("🪑 Tavoli: T1, T2, T3, T4, T5, T6, T7, T8");
  console.log("📱 QR Code esempio: https://pizza-da-mario.it/menu?table=T1");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
