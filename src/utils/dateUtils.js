// src/utils/dateUtils.js - Date Formatting Helpers
import { format, isToday, isYesterday, formatDistanceToNow } from "date-fns";

export const formatMessageTime = (date) => {
  return format(new Date(date), "HH:mm");
};

export const formatConversationDate = (date) => {
  if (!date) return "";
  const d = new Date(date);
  if (isToday(d)) return format(d, "HH:mm");
  if (isYesterday(d)) return "Yesterday";
  return format(d, "dd/MM/yyyy");
};

export const formatLastSeen = (date) => {
  if (!date) return "Unknown";
  return `Last seen ${formatDistanceToNow(new Date(date), { addSuffix: true })}`;
};

export const formatStatusTime = (date) => {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

export const formatMessageGroupDate = (date) => {
  const d = new Date(date);
  if (isToday(d)) return "Today";
  if (isYesterday(d)) return "Yesterday";
  return format(d, "MMMM d, yyyy");
};
