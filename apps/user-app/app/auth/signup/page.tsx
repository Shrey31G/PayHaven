'use client'

import { useState } from "react"
import { useRouter } from "next/navigation"
import { signIn } from "next-auth/react"
import Link from "next/link"
import { AlertCircle } from "lucide-react"
import { Alert } from "../../../components/States"
import { PasswordInput } from "../../../components/PasswordInput"

type Fields = "name" | "phone" | "password" | "confirmPassword"

function FieldError({ id, message }: { id: string; message?: string }) {
    if (!message) return null
    return (
        <p id={id} className="field-error">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {message}
        </p>
    )
}

export default function SignUp() {
    const [name, setName] = useState("")
    const [phone, setPhone] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [fieldErrors, setFieldErrors] = useState<Partial<Record<Fields, string>>>({})
    const router = useRouter()

    function validate() {
        const errs: Partial<Record<Fields, string>> = {}
        if (name.trim().length < 2) errs.name = "Write your name, at least 2 letters."
        if (!/^\d{10}$/.test(phone.replace(/\D/g, ""))) errs.phone = "Enter a 10-digit phone number."
        if (password.length < 8) errs.password = "Use at least 8 characters."
        if (confirmPassword !== password) errs.confirmPassword = "The two passwords don't match."
        return errs
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError("")
        const errs = validate()
        setFieldErrors(errs)
        if (Object.keys(errs).length) {
            document.getElementById(Object.keys(errs)[0]!)?.focus()
            return
        }

        setLoading(true)
        try {
            const cleanPhone = phone.replace(/\D/g, "")
            const response = await fetch('/api/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: name.trim(), phone: cleanPhone, password }),
            })
            const data = await response.json().catch(() => ({}))
            if (!response.ok) {
                setFieldErrors(data.fieldErrors ?? {})
                setError(data.error || "We couldn't create your account. Try again.")
                setLoading(false)
                return
            }

            // Sign straight in with the new account, using the same NextAuth session as everyone else.
            const result = await signIn("credentials", { phone: cleanPhone, password, redirect: false })
            if (result?.ok && !result.error) {
                router.push('/dashboard')
                router.refresh()
                return
            }
            router.push('/auth/signin')
        } catch {
            setError("We couldn't reach the server. Check your connection and try again.")
            setLoading(false)
        }
    }

    const err = (f: Fields) => fieldErrors[f]

    return (
        <div>
            <h1 className="display text-[32px] leading-tight text-ink">Create a PayHaven account</h1>
            <p className="mt-2 text-[15px] text-muted">Your wallet starts at ₹0.00. Add money from the simulated bank once you’re in.</p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
                {error && <Alert>{error}</Alert>}

                <div>
                    <label htmlFor="name" className="field-label">Full name</label>
                    <input id="name" name="name" type="text" required autoComplete="name" value={name}
                        onChange={e => setName(e.target.value)} aria-invalid={!!err("name") || undefined}
                        aria-describedby={err("name") ? "name-error" : undefined} className="input" />
                    <FieldError id="name-error" message={err("name")} />
                </div>

                <div>
                    <label htmlFor="phone" className="field-label">Phone number</label>
                    <input id="phone" name="phone" type="tel" inputMode="numeric" required autoComplete="tel-national" value={phone}
                        onChange={e => setPhone(e.target.value)} aria-invalid={!!err("phone") || undefined}
                        aria-describedby={err("phone") ? "phone-error" : "phone-hint"} className="input num" />
                    {err("phone") ? <FieldError id="phone-error" message={err("phone")} /> : <p id="phone-hint" className="field-hint">10 digits. Other users send you money with this number.</p>}
                </div>

                <div>
                    <label htmlFor="password" className="field-label">Password</label>
                    <PasswordInput id="password" value={password} onChange={setPassword} autoComplete="new-password"
                        invalid={!!err("password")} describedBy={err("password") ? "password-error" : "password-hint"} />
                    {err("password") ? <FieldError id="password-error" message={err("password")} /> : <p id="password-hint" className="field-hint">At least 8 characters.</p>}
                </div>

                <div>
                    <label htmlFor="confirmPassword" className="field-label">Confirm password</label>
                    <PasswordInput id="confirmPassword" value={confirmPassword} onChange={setConfirmPassword} autoComplete="new-password"
                        invalid={!!err("confirmPassword")} describedBy={err("confirmPassword") ? "confirmPassword-error" : undefined} />
                    <FieldError id="confirmPassword-error" message={err("confirmPassword")} />
                </div>

                <button type="submit" disabled={loading} className="btn btn-primary w-full">
                    {loading ? "Creating your account…" : "Create account"}
                </button>
            </form>

            <p className="mt-8 text-[15px] text-text">
                Already have an account? <Link href="/auth/signin" className="link">Sign in</Link>
            </p>
        </div>
    )
}
