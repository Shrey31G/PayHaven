import { NextResponse } from 'next/server'
import bcrypt from 'bcrypt'
import db from "@repo/db/client"

// Creates the account only. The page then signs in through NextAuth,
// so there is one kind of session for every user.
export async function POST(request: Request) {
    try {
        const body = await request.json().catch(() => ({}))
        const name = String(body.name ?? "").trim()
        const phone = String(body.phone ?? "").replace(/\D/g, "")
        const password = String(body.password ?? "")

        const fieldErrors: Record<string, string> = {}
        if (name.length < 2) fieldErrors.name = "Write your name, at least 2 letters."
        if (!/^\d{10}$/.test(phone)) fieldErrors.phone = "Enter a 10-digit phone number."
        if (password.length < 8) fieldErrors.password = "Use at least 8 characters."
        if (Object.keys(fieldErrors).length) {
            return NextResponse.json({ error: "Check the highlighted fields.", fieldErrors }, { status: 400 })
        }

        const existingUser = await db.user.findFirst({
            where: { number: phone }
        })

        if (existingUser) {
            return NextResponse.json({
                error: "An account already uses this number.",
                fieldErrors: { phone: "An account already uses this number. Sign in instead." }
            }, { status: 409 })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        const user = await db.user.create({
            data: {
                name,
                number: phone,
                password: hashedPassword,
                Balance: { create: { amount: 0, locked: 0 } }
            }
        })

        return NextResponse.json({
            message: "User created successfully",
            userId: user.id
        }, { status: 201 })

    } catch (error) {
        console.error(error)
        return NextResponse.json({
            error: "An error occurred while creating the user"
        }, { status: 500 })
    }
}
