import { Vaccination } from "@/lib/models"
import { createCollectionHandlers } from "@/lib/crud-factory"

export const { GET, POST } = createCollectionHandlers({
  model: Vaccination,
  required: ["name", "dueDate", "child"],
})
