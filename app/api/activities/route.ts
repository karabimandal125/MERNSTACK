import { Activity } from "@/lib/models"
import { createCollectionHandlers } from "@/lib/crud-factory"

export const { GET, POST } = createCollectionHandlers({
  model: Activity,
  required: ["type", "value", "child"],
})
