"use client";

import { useEffect, useState } from "react";

export default function ReservationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [reservation, setReservation] =
    useState<any>(null);

  const [timeLeft, setTimeLeft] =
    useState("");

  const [message, setMessage] =
    useState("");

  async function loadReservation() {
    const { id } = await params;

    const res = await fetch(
      `/api/reservations/${id}`
    );

    const data = await res.json();

    setReservation(data);
  }

  useEffect(() => {
    loadReservation();
  }, []);

  useEffect(() => {
    if (!reservation) return;

    const interval = setInterval(() => {
      const now = new Date().getTime();

      const expiry = new Date(
        reservation.expiresAt
      ).getTime();

      const difference =
        expiry - now;

      if (difference <= 0) {
        setTimeLeft("Expired");

        clearInterval(interval);

        return;
      }

      const minutes = Math.floor(
        difference / 1000 / 60
      );

      const seconds = Math.floor(
        (difference / 1000) % 60
      );

      setTimeLeft(
        `${minutes}m ${seconds}s`
      );
    }, 1000);

    return () =>
      clearInterval(interval);

  }, [reservation]);

  async function confirmReservation() {

    const response = await fetch(
      `/api/reservations/${reservation.id}/confirm`,
      {
        method: "POST",
      }
    );

    const data = await response.json();

    if (!response.ok) {

      setMessage(data.error);

      return;
    }

    setReservation(data);

    setMessage(
      "Purchase confirmed successfully!"
    );
  }

  async function cancelReservation() {

    const response = await fetch(
      `/api/reservations/${reservation.id}/release`,
      {
        method: "POST",
      }
    );

    const data = await response.json();

    if (!response.ok) {

      setMessage(data.error);

      return;
    }

    setReservation(data);

    setMessage(
      "Reservation cancelled successfully!"
    );
  }

  if (!reservation) {

    return (
      <div className="p-10">
        Loading...
      </div>
    );
  }

  return (

    <div className="p-10 min-h-screen bg-gray-100">

      <h1 className="text-4xl font-bold mb-8">

        Checkout

      </h1>

      <div className="bg-white border rounded-xl p-8 shadow-md max-w-2xl">

        <div className="space-y-4">

          <div>

            <span className="font-semibold">
              Reservation ID:
            </span>

            {" "}
            {reservation.id}

          </div>

          <div>

            <span className="font-semibold">
              Quantity:
            </span>

            {" "}
            {reservation.quantity}

          </div>

          <div>

            <span className="font-semibold">
              Status:
            </span>

            {" "}

            <span
              className={
                reservation.status ===
                "CONFIRMED"
                  ? "text-green-600 font-bold"
                  : reservation.status ===
                    "RELEASED"
                  ? "text-red-600 font-bold"
                  : "text-yellow-600 font-bold"
              }
            >
              {reservation.status}
            </span>

          </div>

          <div className="text-red-500 font-semibold text-lg">

            Expires in: {timeLeft}

          </div>

        </div>

        <div className="flex gap-4 mt-8">

          <button
            onClick={confirmReservation}
            disabled={
              reservation.status !==
              "PENDING"
            }
            className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg"
          >

            Confirm Purchase

          </button>

          <button
            onClick={cancelReservation}
            disabled={
              reservation.status !==
              "PENDING"
            }
            className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg"
          >

            Cancel

          </button>

        </div>

        {message && (

          <div className="mt-8 bg-blue-100 text-blue-900 p-4 rounded-lg">

            {message}

          </div>

        )}

      </div>

    </div>
  );
}