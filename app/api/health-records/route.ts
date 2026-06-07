import { HealthRecord } from "@/lib/models"
import { createCollectionHandlers } from "@/lib/crud-factory"

export const { GET, POST } = createCollectionHandlers({
  model: HealthRecord,
  required: ["title", "child"],
})
