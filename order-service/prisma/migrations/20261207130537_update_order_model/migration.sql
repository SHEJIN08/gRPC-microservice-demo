CREATE TYPE "OrderStatus" AS ENUM (
    'pending',
    'processing',
    'shipped',
    'delivered'
);

ALTER TABLE "Order"
RENAME COLUMN "product" TO "item";

ALTER TABLE "Order"
RENAME COLUMN "amount" TO "price";

ALTER TABLE "Order"
ADD COLUMN "quantity" INTEGER NOT NULL DEFAULT 1;

ALTER TABLE "Order"
ADD COLUMN "status" "OrderStatus" NOT NULL DEFAULT 'pending';