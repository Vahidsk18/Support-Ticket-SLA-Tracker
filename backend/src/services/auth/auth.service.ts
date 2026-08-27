import argon2 from 'argon2'
import { prisma } from '../../lib/prisma.js'
import { generateToken } from '../../lib/jwt.js';

export interface RegisterInput {
    name: string;
    email: string;
    password: string
}

export interface LoginInput {
    email: string;
    password: string;
}

export const registerUser = async (input: RegisterInput) => {
    const existingUser = await prisma.user.findUnique({
        where: {
            email: input.email
        }
    })

    if (existingUser) {
        throw new Error("User with this email already exists")
    }

    const passwordHash = await argon2.hash(input.password)

    const user = await prisma.user.create({
        data: {
            name: input.name,
            email: input.email,
            password: passwordHash
        }
    })

    return user;

}

export const loginUser = async (input: LoginInput)=>{
    const user = await prisma.user.findUnique({
        where: {
            email: input.email
        }
    })

    if (!user) {
        throw new Error("Invalid email or password")
    }

    const passwordValid = await argon2.verify(
        user.password, input.password
    )

    if (!passwordValid) {
        throw new Error("Invalid email or password")
    }

    const token = generateToken({
        userId: user.id,
        role: user.role
    })

    return {
        token, user
    }

}

