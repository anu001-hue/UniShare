import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';
import { redirect } from 'next/navigation';

async function handleGitHubOAuth() {
    try {
        const supabase = await createClient();
        
        // Check if user is already authenticated
        const { data: { session } } = await supabase.auth.getSession();
        
        const { data, error } = await supabase.auth.signInWithOAuth({
            provider: 'github',
            options: {
                redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback?returnTo=/projects/import/github`,
                scopes: 'repo read:org user',
                // If user is already authenticated, this will link the GitHub identity
                // to the existing user account
                ...(session && { queryParams: { access_type: 'offline', prompt: 'consent' } })
            }
        });

        if (error) {
            console.error('GitHub OAuth error:', error);
            throw error;
        }

        if (data?.url) {
            return data.url;
        }

        throw new Error('Failed to initialize GitHub OAuth');
    } catch (error) {
        console.error('GitHub OAuth error:', error);
        throw error;
    }
}

export async function GET() {
    try {
        const url = await handleGitHubOAuth();
        redirect(url);
    } catch (error) {
        // Check if this is a Next.js redirect (which is expected)
        if (error && typeof error === 'object' && 'digest' in error && 
            typeof error.digest === 'string' && error.digest.includes('NEXT_REDIRECT')) {
            // This is a successful redirect, re-throw it
            throw error;
        }
        
        console.error('GitHub OAuth GET error:', error);
        redirect('/projects/import/github?error=github_auth_failed');
    }
}

export async function POST() {
    try {
        const url = await handleGitHubOAuth();
        return NextResponse.json({ url });
    } catch (error) {
        console.error('GitHub OAuth POST error:', error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Internal Server Error' },
            { status: 500 }
        );
    }
}
