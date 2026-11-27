import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

/**
 * The laundry order being put together across the three steps: chosen items
 * (id → quantity), the partner, and pickup/delivery/contact details. Lives for
 * the laundry flow only (app/laundry/_layout).
 */
const EMPTY_DETAILS = { pickup: "", sameDelivery: true, delivery: "", date: "", window: "", phone: "", notes: "" };
const LaundryOrderContext = createContext(null);

export function LaundryOrderProvider({ children }) {
  const [partner, setPartner] = useState(null);
  const [quantities, setQuantities] = useState({});
  const [details, setDetailsState] = useState(EMPTY_DETAILS);
  const setDetails = useCallback((patch) => setDetailsState((d) => ({ ...d, ...patch })), []);

  const setQuantity = useCallback((id, quantity) => {
    setQuantities((q) => {
      const next = { ...q };
      if (quantity > 0) next[id] = quantity;
      else delete next[id];
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setQuantities({});
    setDetailsState(EMPTY_DETAILS);
  }, []);

  const value = useMemo(() => {
    const items = (partner?.items || []).filter((i) => quantities[i.id]).map((i) => ({ ...i, quantity: quantities[i.id] }));
    return {
      partner,
      setPartner,
      quantities,
      setQuantity,
      details,
      setDetails,
      reset,
      items,
      count: items.reduce((s, i) => s + i.quantity, 0),
      total: Math.round(items.reduce((s, i) => s + i.price * i.quantity, 0) * 100) / 100,
    };
  }, [partner, quantities, setQuantity, details, setDetails, reset]);

  return <LaundryOrderContext.Provider value={value}>{children}</LaundryOrderContext.Provider>;
}

export const useLaundryOrder = () => {
  const ctx = useContext(LaundryOrderContext);
  if (!ctx) throw new Error("useLaundryOrder must be used inside LaundryOrderProvider");
  return ctx;
};
