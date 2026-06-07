import { Vaccination } from "@/lib/models"
import { createItemHandlers } from "@/lib/crud-factory"

export const { GET, PUT, DELETE } = createItemHandlers({ model: Vaccination })
