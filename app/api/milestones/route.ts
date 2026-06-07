import { Milestone } from "@/lib/models"
import { createCollectionHandlers } from "@/lib/crud-factory"

export const { GET, POST } = createCollectionHandlers({
  model: Milestone,
  required: ["title", "child"],
})
