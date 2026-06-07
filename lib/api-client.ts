"use client"

import axios from "axios"

export const api = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
})

// Attach JWT from localStorage on every request
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("brightsteps_token")
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

// SWR fetcher that unwraps the standard { success, data } envelope
export const swrFetcher = (url: string) => api.get(url).then((res) => res.data.data)

export default api
