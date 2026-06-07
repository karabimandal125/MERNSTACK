import { connectToDatabase } from "@/lib/mongodb"
import { User, Resource } from "@/lib/models"
import { hashPassword } from "@/lib/auth"
import { ok, handleError } from "@/lib/api-helpers"

const DOCTORS = [
  { name: "Dr. Sarah Mitchell", specialization: "Pediatrician", experience: 12, charges: 50, rating: 4.9, location: "New York", bio: "Board-certified pediatrician specializing in newborn and infant care." },
  { name: "Dr. James Carter", specialization: "Child Nutritionist", experience: 8, charges: 40, rating: 4.7, location: "San Francisco", bio: "Helping families build healthy eating habits for growing children." },
  { name: "Dr. Priya Nair", specialization: "Pediatric Neurologist", experience: 15, charges: 70, rating: 4.8, location: "Chicago", bio: "Expert in childhood developmental and neurological conditions." },
  { name: "Dr. Emily Wong", specialization: "Pediatric Dentist", experience: 10, charges: 45, rating: 4.6, location: "Boston", bio: "Gentle dental care for kids of all ages." },
]

const BABYSITTERS = [
  { name: "Anna Thompson", experience: 5, charges: 15, rating: 4.8, location: "New York", bio: "Caring and energetic, great with toddlers and infants." },
  { name: "Maria Garcia", experience: 7, charges: 18, rating: 4.9, location: "San Francisco", bio: "CPR certified with 7 years of experience caring for young children." },
  { name: "Sophie Brown", experience: 3, charges: 12, rating: 4.5, location: "Chicago", bio: "Patient and creative, loves arts, crafts and outdoor play." },
  { name: "Lily Chen", experience: 6, charges: 16, rating: 4.7, location: "Boston", bio: "Bilingual sitter experienced with newborns and special needs." },
]

const RESOURCES = [
  { title: "10 Tips for Better Toddler Sleep", category: "health", type: "article", excerpt: "Establishing a healthy sleep routine is one of the best things you can do for your toddler.", content: "Establishing a healthy sleep routine is one of the best things you can do for your toddler. Start with a consistent bedtime, create a calming pre-sleep ritual, limit screen time before bed, and keep the bedroom cool and dark. Consistency is key — children thrive on predictability." },
  { title: "Introducing Solid Foods: A Complete Guide", category: "nutrition", type: "article", excerpt: "When and how to start your baby on solid foods safely.", content: "Most babies are ready for solid foods around 6 months. Begin with single-ingredient purees, introduce one new food at a time, and watch for allergic reactions. Iron-rich foods like fortified cereals and pureed meats are great first choices." },
  { title: "Encouraging Early Literacy at Home", category: "education", type: "blog", excerpt: "Simple ways to nurture a love of reading in young children.", content: "Reading aloud daily, pointing out words in the environment, and letting children choose their own books all foster early literacy. Make reading interactive by asking questions about the story and pictures." },
  { title: "Positive Discipline Strategies That Work", category: "parenting", type: "article", excerpt: "Guide your child's behavior with empathy and consistency.", content: "Positive discipline focuses on teaching rather than punishing. Set clear, age-appropriate expectations, use natural consequences, praise good behavior, and stay calm. Connection before correction builds trust." },
]

export async function POST() {
  try {
    await connectToDatabase()
    const password = await hashPassword("password123")

    // Admin
    const adminExists = await User.findOne({ email: "admin@brightsteps.com" })
    if (!adminExists) {
      await User.create({ name: "Admin User", email: "admin@brightsteps.com", password, role: "admin" })
    }

    // Demo parent
    const parentExists = await User.findOne({ email: "parent@brightsteps.com" })
    if (!parentExists) {
      await User.create({ name: "Jamie Parent", email: "parent@brightsteps.com", password, role: "parent" })
    }

    // Doctors
    for (const doc of DOCTORS) {
      const email = doc.name.toLowerCase().replace(/[^a-z]/g, "") + "@brightsteps.com"
      const exists = await User.findOne({ email })
      if (!exists) {
        await User.create({ ...doc, email, password, role: "doctor", available: true })
      }
    }

    // Babysitters
    for (const sitter of BABYSITTERS) {
      const email = sitter.name.toLowerCase().replace(/[^a-z]/g, "") + "@brightsteps.com"
      const exists = await User.findOne({ email })
      if (!exists) {
        await User.create({ ...sitter, email, password, role: "babysitter", available: true })
      }
    }

    // Resources
    const resourceCount = await Resource.countDocuments({})
    if (resourceCount === 0) {
      await Resource.insertMany(RESOURCES.map((r) => ({ ...r, authorName: "BrightSteps Team" })))
    }

    return ok({
      message: "Seed complete.",
      credentials: {
        admin: "admin@brightsteps.com / password123",
        parent: "parent@brightsteps.com / password123",
      },
    })
  } catch (error) {
    return handleError(error)
  }
}
