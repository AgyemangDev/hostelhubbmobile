// utils/validationUtils.js
import { minAgentProfit } from "../../constants/hubclipPricing";

const PHONE = /^(0\d{9}|\+233\d{9})$/;

export const ValidateHubclippsInfo = (data) => {
  if (!data.hostel_name || data.hostel_name.trim() === "") {
    return ["Hostel Name is required"];
  }
  if (!data.category || data.category.trim() === "") {
    return ["Category is required"];
  }
  if (!data.room_type || data.room_type.trim() === "") {
    return ["Room Type is required"];
  }
  if (!data.price || data.price.trim() === "") {
    return ["Price is required"];
  }
  if (!/^\d+$/.test(data.price)) {
    return ["Price must be a number"];
  }
  if (!data.institution || data.institution.trim() === "") {
    return ["Institution is required"];
  }
  if (data.poster_kind === "agent") {
    const min = minAgentProfit(Number(data.price));
    if (!(Number(data.agent_profit) >= min)) {
      return [`Add your profit. It must be at least GH₵${min} so it covers HostelHubb's 2.5% share.`];
    }
  }
  if (!data.location || data.location.trim() === "") {
    return ["Location is required"];
  }
  return []; // no errors
};

export const validateManager = (data) => {
  // A saved hostel with a contact on file doesn't need it again.
  const contactOnFile = Boolean(data.place_id && data.place?.has_contact);
  const phone = String(data.manager_or_porter_contact || "").replace(/\s+/g, "");
  if (!contactOnFile || phone) {
    if (!contactOnFile && !String(data.manager_or_porter_name || "").trim()) {
      return ["Enter the manager or porter's name"];
    }
    if (!PHONE.test(phone)) {
      return ["Enter the manager or porter's phone number, e.g. 0240000000"];
    }
  }
  if (data.poster_kind === "agent" && !(data.place?.payout_on_file || data.place?.is_hostelhubb_partner)) {
    const p = data.payout || {};
    if (!/^\d{8,20}$/.test(String(p.account_number || ""))) {
      return ["Enter the hostel's mobile money or bank account number. HostelHubb pays the hostel directly."];
    }
    if (String(p.account_name || "").trim().length < 3) {
      return ["Enter the name on the hostel's payment account"];
    }
  }
  if (!data.latitude || !data.longitude) {
    return ["Pin the building on the map"];
  }
  return [];
};


export const validateMedia = (data) => {
  if (!data.images || data.images.length === 0) {
    return ["At least one image is required"];
  }
  return [];
};
