"use client";

import { useEffect, useState } from "react";

type Warehouse = {
  warehouseId: string;
  warehouseName: string;
  totalStock: number;
  reservedStock: number;
  availableStock: number;
};

type Product = {
  id: string;
  name: string;
  warehouses: Warehouse[];
};

export default function Home() {

  const [products, setProducts] =
    useState<Product[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [message, setMessage] =
    useState("");

  useEffect(() => {

    fetchProducts();

  }, []);

  async function fetchProducts() {

    try {

      const res =
        await fetch("/api/products");

      const data = await res.json();

      setProducts(data);

    } catch (error) {

      console.error(error);

    } finally {

      setLoading(false);
    }
  }

  async function reserveProduct(
    productId: string,
    warehouseId: string
  ) {

    try {
const response = await fetch("/api/reservations", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    productId,
    warehouseId,
    quantity: 1,
  }),
});

const data = await response.json();

if (!response.ok) {
  alert(data.error);
  return;
}

window.location.href = `/reservation/${data.id}`;



    } catch (error) {

      console.error(error);

      setMessage("Something went wrong");
    }
  }

  if (loading) {

    return (
      <div className="p-10">
        Loading...
      </div>
    );
  }

  return (

    <div className="p-10">

      <h1 className="text-4xl font-bold mb-8">
        Inventory System
      </h1>

      {message && (

        <div className="mb-6 p-4 bg-blue-100 rounded">

          {message}

        </div>
      )}

      <div className="grid gap-6">

        {products.map((product) => (

          <div
            key={product.id}
            className="border p-6 rounded-xl"
          >

            <h2 className="text-2xl font-semibold mb-4">

              {product.name}

            </h2>

            <div className="grid gap-4">

              {product.warehouses.map(
                (warehouse) => (

                  <div
                    key={warehouse.warehouseId}
                    className="border rounded-lg p-4 flex justify-between items-center"
                  >

                    <div>

                      <p className="font-medium">

                        {
                          warehouse.warehouseName
                        }

                      </p>

                      <p>

                        Available Stock:{" "}

                        {
                          warehouse.availableStock
                        }

                      </p>

                    </div>

                    <button
                      onClick={() =>
                        reserveProduct(
                          product.id,
                          warehouse.warehouseId
                        )
                      }

                      className="bg-black text-white px-4 py-2 rounded-lg"
                    >

                      Reserve

                    </button>

                  </div>
                )
              )}

            </div>

          </div>
        ))}

      </div>

    </div>
  );
}