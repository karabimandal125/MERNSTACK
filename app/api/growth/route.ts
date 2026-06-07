import { GrowthRecord } from "@/lib/models"
import { createCollectionHandlers } from "@/lib/crud-factory"

export const { GET, POST } = createCollectionHandlers({
  model: GrowthRecord,
  required: ["height", "weight", "child"],
  transform: (body) => {
    const h = Number(body.height)
    const w = Number(body.weight)
    if (h > 0) {
      const meters = h / 100
      body.bmi = Number((w / (meters * meters)).toFixed(1))
    }
    return body
  },
})
