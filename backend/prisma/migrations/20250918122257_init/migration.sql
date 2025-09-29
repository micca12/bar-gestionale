-- CreateEnum
CREATE TYPE "public"."RuoloUtente" AS ENUM ('SuperAdmin', 'AdminRistorante');

-- CreateEnum
CREATE TYPE "public"."TipoCategoria" AS ENUM ('Cibo', 'Bevanda');

-- CreateEnum
CREATE TYPE "public"."StatoOrdine" AS ENUM ('Ricevuto', 'InPreparazione', 'Pronto', 'Consegnato');

-- CreateTable
CREATE TABLE "public"."utenti" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "cognome" TEXT NOT NULL,
    "ruolo" "public"."RuoloUtente" NOT NULL,
    "ristoranteId" INTEGER,
    "dataCreazione" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ultimoAccesso" TIMESTAMP(3),

    CONSTRAINT "utenti_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ristoranti" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "indirizzo" TEXT NOT NULL,
    "citta" TEXT NOT NULL,
    "telefono" TEXT,
    "email" TEXT,
    "logoURL" TEXT,
    "temaColore" TEXT NOT NULL DEFAULT '#3B82F6',
    "orarioApertura" TEXT,
    "orarioChiusura" TEXT,
    "creatoDaSuperAdminId" INTEGER NOT NULL,
    "dataCreazione" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "attivo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "ristoranti_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."menu" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "descrizione" TEXT,
    "attivo" BOOLEAN NOT NULL DEFAULT true,
    "dataInizio" TIMESTAMP(3),
    "dataFine" TIMESTAMP(3),
    "ristoranteId" INTEGER NOT NULL,

    CONSTRAINT "menu_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."categorie_menu" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "descrizione" TEXT,
    "ordinamento" INTEGER NOT NULL DEFAULT 0,
    "tipo" "public"."TipoCategoria" NOT NULL,
    "attiva" BOOLEAN NOT NULL DEFAULT true,
    "menuId" INTEGER NOT NULL,

    CONSTRAINT "categorie_menu_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."prodotti" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "descrizione" TEXT,
    "immagineURL" TEXT,
    "disponibile" BOOLEAN NOT NULL DEFAULT true,
    "tempoPreparazioneMinuti" INTEGER NOT NULL DEFAULT 15,
    "categoriaMenuId" INTEGER NOT NULL,

    CONSTRAINT "prodotti_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."varianti_prodotto" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "prezzo" DECIMAL(10,2) NOT NULL,
    "predefinita" BOOLEAN NOT NULL DEFAULT false,
    "prodottoId" INTEGER NOT NULL,

    CONSTRAINT "varianti_prodotto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."tavoli" (
    "id" SERIAL NOT NULL,
    "codice" TEXT NOT NULL,
    "numeroPosti" INTEGER NOT NULL DEFAULT 4,
    "qrCodeURL" TEXT,
    "ristoranteId" INTEGER NOT NULL,

    CONSTRAINT "tavoli_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."sessioni_tavolo" (
    "id" SERIAL NOT NULL,
    "tavoloId" INTEGER NOT NULL,
    "dataInizio" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dataFine" TIMESTAMP(3),
    "attiva" BOOLEAN NOT NULL DEFAULT true,
    "richiestoPagamento" BOOLEAN NOT NULL DEFAULT false,
    "dataRichiestaPagamento" TIMESTAMP(3),

    CONSTRAINT "sessioni_tavolo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ordini" (
    "id" SERIAL NOT NULL,
    "sessioneTavoloId" INTEGER NOT NULL,
    "menuId" INTEGER NOT NULL,
    "dataCreazione" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dataCompletamento" TIMESTAMP(3),
    "stato" "public"."StatoOrdine" NOT NULL DEFAULT 'Ricevuto',
    "totale" DECIMAL(10,2) NOT NULL,
    "note" TEXT,

    CONSTRAINT "ordini_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."righe_ordine" (
    "id" SERIAL NOT NULL,
    "ordineId" INTEGER NOT NULL,
    "prodottoId" INTEGER NOT NULL,
    "varianteProdottoId" INTEGER NOT NULL,
    "quantita" INTEGER NOT NULL,
    "prezzoUnitario" DECIMAL(10,2) NOT NULL,
    "note" TEXT,

    CONSTRAINT "righe_ordine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."notifiche_richiesta_pagamento" (
    "id" SERIAL NOT NULL,
    "sessioneTavoloId" INTEGER NOT NULL,
    "dataRichiesta" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "gestita" BOOLEAN NOT NULL DEFAULT false,
    "dataGestione" TIMESTAMP(3),

    CONSTRAINT "notifiche_richiesta_pagamento_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "utenti_email_key" ON "public"."utenti"("email");

-- CreateIndex
CREATE UNIQUE INDEX "utenti_ristoranteId_key" ON "public"."utenti"("ristoranteId");

-- CreateIndex
CREATE UNIQUE INDEX "tavoli_codice_ristoranteId_key" ON "public"."tavoli"("codice", "ristoranteId");

-- AddForeignKey
ALTER TABLE "public"."utenti" ADD CONSTRAINT "utenti_ristoranteId_fkey" FOREIGN KEY ("ristoranteId") REFERENCES "public"."ristoranti"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ristoranti" ADD CONSTRAINT "ristoranti_creatoDaSuperAdminId_fkey" FOREIGN KEY ("creatoDaSuperAdminId") REFERENCES "public"."utenti"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."menu" ADD CONSTRAINT "menu_ristoranteId_fkey" FOREIGN KEY ("ristoranteId") REFERENCES "public"."ristoranti"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."categorie_menu" ADD CONSTRAINT "categorie_menu_menuId_fkey" FOREIGN KEY ("menuId") REFERENCES "public"."menu"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."prodotti" ADD CONSTRAINT "prodotti_categoriaMenuId_fkey" FOREIGN KEY ("categoriaMenuId") REFERENCES "public"."categorie_menu"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."varianti_prodotto" ADD CONSTRAINT "varianti_prodotto_prodottoId_fkey" FOREIGN KEY ("prodottoId") REFERENCES "public"."prodotti"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."tavoli" ADD CONSTRAINT "tavoli_ristoranteId_fkey" FOREIGN KEY ("ristoranteId") REFERENCES "public"."ristoranti"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."sessioni_tavolo" ADD CONSTRAINT "sessioni_tavolo_tavoloId_fkey" FOREIGN KEY ("tavoloId") REFERENCES "public"."tavoli"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ordini" ADD CONSTRAINT "ordini_sessioneTavoloId_fkey" FOREIGN KEY ("sessioneTavoloId") REFERENCES "public"."sessioni_tavolo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ordini" ADD CONSTRAINT "ordini_menuId_fkey" FOREIGN KEY ("menuId") REFERENCES "public"."menu"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."righe_ordine" ADD CONSTRAINT "righe_ordine_ordineId_fkey" FOREIGN KEY ("ordineId") REFERENCES "public"."ordini"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."righe_ordine" ADD CONSTRAINT "righe_ordine_prodottoId_fkey" FOREIGN KEY ("prodottoId") REFERENCES "public"."prodotti"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."righe_ordine" ADD CONSTRAINT "righe_ordine_varianteProdottoId_fkey" FOREIGN KEY ("varianteProdottoId") REFERENCES "public"."varianti_prodotto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."notifiche_richiesta_pagamento" ADD CONSTRAINT "notifiche_richiesta_pagamento_sessioneTavoloId_fkey" FOREIGN KEY ("sessioneTavoloId") REFERENCES "public"."sessioni_tavolo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
