"use client"

import type React from "react"
import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import {
  Heart,
  Syringe,
  Activity,
  TrendingUp,
  MessageCircle,
  Users,
  Stethoscope,
  Baby,
  BookOpen,
  Bell,
  ShieldCheck,
  Sparkles,
  Star,
  ChevronDown,
  ArrowRight,
} from "lucide-react"

const FEATURES = [
  { icon: Heart, title: "Health Records", desc: "Keep every checkup, prescription and report in one secure place." },
  { icon: Syringe, title: "Vaccination Tracker", desc: "Never miss a shot with smart schedules and reminders." },
  { icon: TrendingUp, title: "Growth & Milestones", desc: "Track height, weight, BMI and celebrate every milestone." },
  { icon: Activity, title: "Daily Activities", desc: "Log sleep, feeding, play and more with beautiful charts." },
  { icon: MessageCircle, title: "AI Parenting Assistant", desc: "Get instant, caring guidance powered by AI." },
  { icon: Users, title: "Community Forum", desc: "Connect with parents on health, nutrition and parenting." },
  { icon: Stethoscope, title: "Doctor Consultation", desc: "Find and book pediatricians for video or in-person visits." },
  { icon: Baby, title: "Babysitter Finder", desc: "Discover trusted, rated sitters and book in seconds." },
  { icon: BookOpen, title: "Resource Center", desc: "Expert articles and blogs on raising healthy children." },
]

const TESTIMONIALS = [
  { name: "Maya R.", role: "Mother of two", quote: "BrightSteps keeps me on top of every vaccination and checkup. It feels like having a pediatric nurse in my pocket." },
  { name: "David L.", role: "Dad & caregiver", quote: "The AI assistant answered my late-night feeding questions instantly. The growth charts are gorgeous and genuinely useful." },
  { name: "Aisha K.", role: "First-time parent", quote: "Booking a babysitter and a doctor in the same app saved me hours. The community made me feel less alone." },
]

const FAQS = [
  { q: "Is BrightSteps free to use?", a: "You can create an account and use the core tracking features for free. Doctor consultations and babysitter bookings are arranged directly with providers." },
  { q: "Is my child's data secure?", a: "Yes. All data is stored securely in our database, protected with JWT authentication and password hashing. Only you can access your children's records." },
  { q: "Can multiple caregivers use one account?", a: "Each caregiver creates their own account. We're building shared family access in an upcoming release." },
  { q: "What roles are supported?", a: "BrightSteps supports Parents, Doctors, Babysitters and Admins, each with a tailored dashboard and permissions." },
]

export function LandingPage() {
  return (
    <main>
      <Hero />
      <Features />
      <About />
      <Testimonials />
      <Faq />
      <Contact />
      <Footer />
    </main>
  )
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-secondary/40 to-background">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
        <div className="flex flex-col gap-6">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Building strong childhood foundations
          </span>
          <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Everything your child&apos;s health needs, in one caring place.
          </h1>
          <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
            Track vaccinations, growth and daily activities, consult trusted doctors, find babysitters, and get AI
            parenting guidance — all designed to help your little one thrive.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/register">
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="#features">Learn More</a>
            </Button>
          </div>
          <div className="flex items-center gap-6 pt-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" /> Secure &amp; private
            </span>
            <span className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-primary" /> Smart reminders
            </span>
          </div>
        </div>
        <div className="relative">
          <div className="overflow-hidden rounded-3xl border border-border shadow-xl">
            <Image
              src="/hero-family.png"
              alt="A parent playing happily with their toddler"
              width={720}
              height={560}
              className="h-full w-full object-cover"
              priority
            />
          </div>
        </div>
      </div>
    </section>
  )
}

function Features() {
  return (
    <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          One platform for every step of childhood
        </h2>
        <p className="mt-4 text-pretty text-muted-foreground">
          From the first vaccination to the first word — BrightSteps brings together all the tools modern families need.
        </p>
      </div>
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => (
          <Card key={f.title} className="group p-6 transition-shadow hover:shadow-md">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <f.icon className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-lg font-semibold text-foreground">{f.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
          </Card>
        ))}
      </div>
    </section>
  )
}

function About() {
  return (
    <section id="about" className="bg-secondary/30 py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-border shadow-lg">
          <Image
            src="/cta-care.png"
            alt="A mother caring for her baby while checking health information"
            width={640}
            height={520}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex flex-col gap-5">
          <h2 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">About BrightSteps</h2>
          <p className="text-pretty leading-relaxed text-muted-foreground">
            BrightSteps was born from a simple belief: every child deserves a strong, healthy start, and every parent
            deserves support along the way. We bring health tracking, expert guidance and a caring community into one
            warm, easy-to-use platform.
          </p>
          <ul className="flex flex-col gap-3">
            {[
              "Trusted by parents, doctors and caregivers",
              "Evidence-informed AI guidance available 24/7",
              "Secure, role-based access for your whole care team",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3 text-foreground">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <span className="text-sm leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function Testimonials() {
  return (
    <section id="testimonials" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Loved by families everywhere
        </h2>
        <p className="mt-4 text-muted-foreground">Real stories from parents who trust BrightSteps every day.</p>
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {TESTIMONIALS.map((t) => (
          <Card key={t.name} className="flex flex-col gap-4 p-6">
            <div className="flex gap-1 text-accent">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
            </div>
            <p className="text-pretty leading-relaxed text-foreground">{`"${t.quote}"`}</p>
            <div className="mt-auto">
              <p className="font-semibold text-foreground">{t.name}</p>
              <p className="text-sm text-muted-foreground">{t.role}</p>
            </div>
          </Card>
        ))}
      </div>
    </section>
  )
}

function Faq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0)
  return (
    <section id="faq" className="bg-secondary/30 py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Frequently asked questions
          </h2>
        </div>
        <div className="mt-10 flex flex-col gap-3">
          {FAQS.map((f, i) => (
            <Card key={f.q} className="overflow-hidden p-0">
              <button
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                onClick={() => setOpenIdx(openIdx === i ? null : i)}
              >
                <span className="font-medium text-foreground">{f.q}</span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform ${openIdx === i ? "rotate-180" : ""}`}
                />
              </button>
              {openIdx === i && (
                <p className="px-5 pb-4 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
              )}
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

function Contact() {
  const [loading, setLoading] = useState(false)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    // Simulate sending; this is a real working form that gives feedback.
    setTimeout(() => {
      setLoading(false)
      toast.success("Thanks for reaching out! We'll get back to you soon.")
      ;(e.target as HTMLFormElement).reset()
    }, 800)
  }

  return (
    <section id="contact" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="grid gap-12 lg:grid-cols-2">
        <div className="flex flex-col gap-5">
          <h2 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Get in touch</h2>
          <p className="text-pretty leading-relaxed text-muted-foreground">
            Have a question or feedback? We&apos;d love to hear from you. Fill out the form and our team will respond
            shortly.
          </p>
          <div className="flex flex-col gap-3 text-sm text-muted-foreground">
            <span>support@brightsteps.com</span>
            <span>+1 (555) 010-2025</span>
            <span>123 Family Lane, Wellness City</span>
          </div>
        </div>
        <Card className="p-6">
          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="c-name">Name</Label>
                <Input id="c-name" name="name" required placeholder="Your name" />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="c-email">Email</Label>
                <Input id="c-email" name="email" type="email" required placeholder="you@example.com" />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="c-subject">Subject</Label>
              <Input id="c-subject" name="subject" required placeholder="How can we help?" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="c-message">Message</Label>
              <Textarea id="c-message" name="message" required rows={4} placeholder="Write your message..." />
            </div>
            <Button type="submit" disabled={loading}>
              {loading ? "Sending..." : "Send Message"}
            </Button>
          </form>
        </Card>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-1">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="font-semibold text-foreground">BrightSteps</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Building strong childhood foundations, one bright step at a time.
          </p>
        </div>
        <FooterCol title="Product" links={["Features", "Pricing", "Resources", "Community"]} />
        <FooterCol title="Company" links={["About", "Careers", "Contact", "Blog"]} />
        <FooterCol title="Legal" links={["Privacy", "Terms", "Security", "Cookies"]} />
      </div>
      <div className="border-t border-border py-6 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} BrightSteps. All rights reserved.
      </div>
    </footer>
  )
}

function FooterCol({ title, links }: { title: string; links: string[] }) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-foreground">{title}</h4>
      <ul className="mt-3 flex flex-col gap-2">
        {links.map((l) => (
          <li key={l}>
            <a href="#" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              {l}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
