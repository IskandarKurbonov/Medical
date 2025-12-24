-- CreateTable: Settings table for system customization
CREATE TABLE "settings" (
    "id" TEXT NOT NULL,
    "sidebarLogo" TEXT,
    "favicon" TEXT,
    "loginLogo" TEXT,
    "loginBackground" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "settings_pkey" PRIMARY KEY ("id")
);
