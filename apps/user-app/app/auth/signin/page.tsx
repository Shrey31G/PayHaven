'use client'

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Alert } from "../../../components/States"
import { DemoButton } from "../../../components/DemoButton"
import { PasswordInput } from "../../../components/PasswordInput"

export default function SignIn() {
    const [phone, setPhone] = useState("")
    const [password, setPassword] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const router = useRouter()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError("")
        if (!phone.trim() || !password) {
            setError("Enter your phone number and password.")
            return
        }
        setLoading(true)
        try {
            const result = await signIn("credentials", {
                phone: phone.replace(/\D/g, ""),
                password,
                redirect: false,
            })
            if (result?.ok && !result.error) {
                router.push("/dashboard")
                router.refresh()
                return
            }
            setError("That phone number and password don't match an account.")
        } catch {
            setError("We couldn't reach the server. Check your connection and try again.")
        }
        setLoading(false)
    }

    return (
        <div>
            <h1 className="display text-[32px] leading-tight text-ink">Sign in to PayHaven</h1>
            <p className="mt-2 text-[15px] text-muted">Use the phone number you signed up with.</p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
                {error && <Alert>{error}</Alert>}

                <div>
                    <label htmlFor="phone" className="field-label">Phone number</label>
                    <input
                        id="phone"
                        name="phone"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        required
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        aria-invalid={error ? true : undefined}
                        className="input num"
                    />
                </div>

                <div>
                    <label htmlFor="password" className="field-label">Password</label>
                    <PasswordInput id="password" value={password} onChange={setPassword} autoComplete="current-password" invalid={!!error} />
                </div>

                <button type="submit" disabled={loading} className="btn btn-primary w-full">
                    {loading ? "Signing in…" : "Sign in"}
                </button>
            </form>

            <div className="my-6 flex items-center gap-3 text-[13px] text-muted">
                <span className="h-px flex-1 bg-line" />
                or look around first
                <span className="h-px flex-1 bg-line" />
            </div>

            <div className="flex flex-wrap">
                <DemoButton className="btn btn-secondary w-full" label="Try the demo" />
            </div>

            <p className="mt-8 text-[15px] text-text">
                New to PayHaven? <Link href="/auth/signup" className="link">Create an account</Link>
            </p>
        </div>
    )
}
