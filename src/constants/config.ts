export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://157.66.100.87:8080/api";
export const SERVER_URL = API_URL.replace(/\/api\/?$/, "");