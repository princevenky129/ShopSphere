import { useState } from "react";

const upiApps = ["PhonePe", "Google Pay", "Paytm", "Other UPI"];
const banks = ["SBI", "HDFC Bank", "ICICI Bank", "Axis Bank", "Canara Bank", "Other Bank"];

export default function DemoPayment({ paymentMethod, total, onPayment, placingOrder }) {
  const [provider, setProvider] = useState("");
  const [error, setError] = useState("");
  const isCard = paymentMethod === "card";
  const options = paymentMethod === "upi" ? upiApps : paymentMethod === "netbanking" ? banks : [];
  const supported = isCard || paymentMethod === "upi" || paymentMethod === "netbanking";

  const handlePayment = async () => {
    if (placingOrder) return;
    setError("");
    if (!supported || (!isCard && !options.includes(provider))) {
      setError("Please select a payment provider.");
      return;
    }
    await onPayment(isCard ? "Demo Card" : provider);
  };

  return (
    <div className="mt-5 rounded-xl border border-indigo-100 bg-white p-4 sm:p-5">
      <h2 className="mb-3 text-lg font-semibold text-gray-900">
        {isCard ? "Credit / Debit Card" : paymentMethod === "upi" ? "Select UPI App" : "Select Bank"}
      </h2>

      <div className="mb-4 rounded-xl bg-amber-50 border border-amber-100 p-3 text-sm text-amber-800">
        Test payment only. No money will be collected. Do not enter real payment details.
      </div>

      {isCard ? (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4">
          <p className="font-semibold text-gray-900">Test Card •••• 3456</p>
          <p className="mt-1 text-sm text-gray-600">
            A built-in test card is selected. No card number, CVV, or expiry is required.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          {options.map((option) => (
            <button
              key={option}
              type="button"
              disabled={placingOrder}
              aria-pressed={provider === option}
              onClick={() => { setProvider(option); setError(""); }}
              className={`rounded-xl border-2 p-3 text-sm font-semibold transition ${provider === option
                ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                : "border-gray-200 hover:border-indigo-300"}`}
            >
              {option}
            </button>
          ))}
        </div>
      )}

      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}

      <button
        type="button"
        onClick={handlePayment}
        disabled={placingOrder || !supported}
        className="mt-5 w-full rounded-xl bg-indigo-600 py-3.5 font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {placingOrder ? "Placing Order..." : `Complete test payment — ₹${Number(total).toFixed(2)}`}
      </button>
    </div>
  );
}
