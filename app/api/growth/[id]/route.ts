import { GrowthRecord } from "@/lib/models"
import { createItemHandlers } from "@/lib/crud-factory"

export const { GET, PUT, DELETE } = createItemHandlers({
  model: GrowthRecord,
  transform: (body) => {
    if (body.height && body.weight) {
      const meters = Number(body.height) / 100
      body.bmi = Number((Number(body.weight) / (meters * meters)).toFixed(1))
    }
    return body
  },
})
