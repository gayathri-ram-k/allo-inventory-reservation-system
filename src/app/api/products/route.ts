import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {

  try {

    const products = await prisma.product.findMany({
      include: {
        inventories: {
          include: {
            warehouse: true,
          },
        },
      },
    });

    const formatted = products.map((product) => ({
      id: product.id,
      name: product.name,

      warehouses: product.inventories.map((inventory) => ({
        warehouseId: inventory.warehouse.id,
        warehouseName: inventory.warehouse.name,

        totalStock: inventory.totalStock,

        reservedStock: inventory.reservedStock,

        availableStock:
          inventory.totalStock -
          inventory.reservedStock,
      })),
    }));

    return NextResponse.json(formatted);

  } catch (error) {

    console.error(error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}