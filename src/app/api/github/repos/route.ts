import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { Octokit } from '@octokit/rest';

export async function GET() {
    try {
        const supabase = await createClient();
        const { data: { session } } = await supabase.auth.getSession();

        if (!session) {
            return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
        }

        const githubToken = session.provider_token;
        
        if (!githubToken) {
            return NextResponse.json({ error: 'No GitHub access token found' }, { status: 401 });
        }

        const octokit = new Octokit({ auth: githubToken });

        // Fetch user's repositories
        const { data: repos } = await octokit.repos.listForAuthenticatedUser({
            sort: 'updated',
            per_page: 100,
            visibility: 'all'
        });

        return NextResponse.json({
            repositories: repos.map(repo => ({
                id: repo.id,
                name: repo.name,
                fullName: repo.full_name,
                private: repo.private,
                description: repo.description,
                url: repo.html_url,
                defaultBranch: repo.default_branch,
                updatedAt: repo.updated_at,
                stars: repo.stargazers_count,
                language: repo.language
            }))
        });

    } catch (error) {
        console.error('Error fetching repositories:', error);
        return NextResponse.json(
            { error: 'Failed to fetch repositories' },
            { status: 500 }
        );
    }
}
