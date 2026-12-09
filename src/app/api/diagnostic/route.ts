import { NextResponse } from 'next/server';
import crypto from 'crypto';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';

function isAuthorizedDiagnosticRequest(request: Request): { allowed: boolean; status: number; message: string } {
    const expectedSecret = process.env.DIAGNOSTIC_SECRET;
    if (!expectedSecret) {
        return { allowed: false, status: 404, message: 'Not found' };
    }

    const authHeader = request.headers.get('authorization');
    const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    const headerSecret = request.headers.get('x-diagnostic-secret')?.trim() || bearerToken;

    if (!headerSecret) {
        return { allowed: false, status: 401, message: 'Unauthorized' };
    }

    const expectedDigest = crypto.createHash('sha256').update(expectedSecret).digest();
    const providedDigest = crypto.createHash('sha256').update(headerSecret).digest();

    if (!crypto.timingSafeEqual(expectedDigest, providedDigest)) {
        return { allowed: false, status: 401, message: 'Unauthorized' };
    }

    return { allowed: true, status: 200, message: 'OK' };
}

export async function GET(request: Request) {
    const authCheck = isAuthorizedDiagnosticRequest(request);
    if (!authCheck.allowed) {
        return NextResponse.json({ error: authCheck.message }, { status: authCheck.status });
    }

    const envStatus = {
        hasAuthSecret: !!process.env.AUTH_SECRET,
        hasNextAuthSecret: !!process.env.NEXTAUTH_SECRET,
        hasJwtSecret: !!process.env.JWT_SECRET,
        hasDatabaseUrl: !!process.env.DATABASE_URL,
        hasPostgresPrismaUrl: !!process.env.POSTGRES_PRISMA_URL,
        hasPostgresUrl: !!process.env.POSTGRES_URL,
        hasGoogleClientId: !!process.env.GOOGLE_CLIENT_ID,
        nodeEnv: process.env.NODE_ENV,
        activeDatabaseSource: process.env.DATABASE_URL
            ? 'DATABASE_URL'
            : process.env.POSTGRES_PRISMA_URL
            ? 'POSTGRES_PRISMA_URL'
            : process.env.POSTGRES_URL
            ? 'POSTGRES_URL'
            : 'NONE',
    };

    let dbConnected = false;
    let dbError: string | null = null;
    let userCount = 0;

    try {
        // Test basic DB connectivity
        await prisma.$queryRaw`SELECT 1`;
        dbConnected = true;

        // Count users without exposing PII
        userCount = await prisma.user.count();
    } catch (err: any) {
        dbConnected = false;
        dbError = err.message || 'Unknown database error';
    }

    return NextResponse.json({
        status: dbConnected ? 'ok' : 'database_error',
        timestamp: new Date().toISOString(),
        database: {
            connected: dbConnected,
            error: dbError,
            userCount,
        },
        environment: envStatus,
        recommendation: !dbConnected
            ? 'Database connection failed. Ensure POSTGRES_PRISMA_URL or DATABASE_URL is set in Vercel project settings.'
            : userCount === 0
            ? 'Database is connected, but has 0 users. Register at /register or POST to /api/diagnostic with DIAGNOSTIC_SECRET to seed a test user.'
            : 'Database is connected and accounts exist.',
    });
}

export async function POST(request: Request) {
    const authCheck = isAuthorizedDiagnosticRequest(request);
    if (!authCheck.allowed) {
        return NextResponse.json({ error: authCheck.message }, { status: authCheck.status });
    }

    try {
        let body: any = {};
        try {
            body = await request.json();
        } catch {
            body = {};
        }

        const email = (body.email || 'admin@tether.com').trim().toLowerCase();
        const password = body.password || 'password123';
        const fullName = (body.fullName || 'Tether Tester').trim();

        const existingUser = await prisma.user.findUnique({
            where: { email },
            select: { id: true },
        });

        if (existingUser) {
            return NextResponse.json(
                { error: 'User already exists. Overwriting existing user passwords via /api/diagnostic is disabled.' },
                { status: 409 }
            );
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                fullName,
                profile: {
                    create: {
                        bio: 'Tether test account',
                    },
                },
            },
            select: {
                id: true,
                email: true,
                fullName: true,
            },
        });

        return NextResponse.json(
            {
                message: 'Test user account seeded successfully.',
                user,
            },
            { status: 201 }
        );
    } catch (err: any) {
        console.error('[Diagnostic Seed Error]', err);
        return NextResponse.json(
            {
                error: 'Failed to seed test user',
                details: err.message || 'Unknown error',
            },
            { status: 500 }
        );
    }
}
