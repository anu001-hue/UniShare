import { TRPCError } from '@trpc/server';
import { Octokit } from 'octokit';
import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '../trpc';

// Helper function to get user's GitHub access token from Supabase session
const getUserGitHubToken = async (supabase: any) => {
    const { data: { session }, error } = await supabase.auth.getSession();

    if (error || !session) {
        throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'No active session found'
        });
    }

    // Debug: Check if GitHub identity exists
    const hasGitHubIdentity = session?.user?.identities?.some((identity: any) => identity.provider === 'github');
    console.log('GitHub authentication check:', {
        currentProvider: session?.user?.app_metadata?.provider,
        hasGitHubIdentity,
        identityCount: session?.user?.identities?.length || 0
    });

    // Look for GitHub identity specifically
    let githubToken = null;
    
    // Check if current session is from GitHub provider
    if (session?.user?.app_metadata?.provider === 'github') {
        githubToken = session.provider_token;
    }
    
    // If not, look for GitHub identity in user identities
    if (!githubToken && session?.user?.identities) {
        const githubIdentity = session.user.identities.find((identity: any) => identity.provider === 'github');
        if (githubIdentity) {
            // Try different possible token fields
            githubToken = githubIdentity.access_token || githubIdentity.provider_token;
        }
    }

    if (!githubToken) {
        throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'GitHub authentication required. Please connect your GitHub account to import repositories.'
        });
    }

    return githubToken;
};

// Create Octokit instance with user's token
const createUserOctokit = async (supabase: any) => {
    const token = await getUserGitHubToken(supabase);
    return new Octokit({ auth: token });
};

export const githubRouter = createTRPCRouter({
    validate: protectedProcedure
        .input(
            z.object({
                owner: z.string(),
                repo: z.string()
            }),
        )
        .mutation(async ({ input, ctx }) => {
            const octokit = await createUserOctokit(ctx.supabase);
            const { data } = await octokit.rest.repos.get({ owner: input.owner, repo: input.repo });
            return {
                branch: data.default_branch,
                isPrivateRepo: data.private
            };
        }),

    getRepo: protectedProcedure
        .input(
            z.object({
                owner: z.string(),
                repo: z.string()
            }),
        )
        .query(async ({ input, ctx }) => {
            const octokit = await createUserOctokit(ctx.supabase);
            const { data } = await octokit.rest.repos.get({
                owner: input.owner,
                repo: input.repo
            });
            return data;
        }),

    getOrganizations: protectedProcedure
        .input(
            z.object({
                username: z.string().optional()
            }).optional()
        )
        .query(async ({ input, ctx }) => {
            const octokit = await createUserOctokit(ctx.supabase);

            if (input?.username) {
                const { data } = await octokit.rest.orgs.listForUser({
                    username: input.username
                });
                return data;
            } else {
                const { data } = await octokit.rest.orgs.listForAuthenticatedUser();
                return data;
            }
        }),

    getRepositories: protectedProcedure
        .input(
            z.object({
                username: z.string().optional(),
            }).optional()
        )
        .query(async ({ input, ctx }) => {
            const octokit = await createUserOctokit(ctx.supabase);

            if (input?.username) {
                // listForUser only supports 'all', 'owner', 'member' types
                const { data } = await octokit.rest.repos.listForUser({
                    username: input.username,
                });
                return data;
            } else {
                const { data } = await octokit.rest.repos.listForAuthenticatedUser({
                    per_page: 100,
                    page: 1,
                });
                return data;
            }
        }),

    getRepoFiles: protectedProcedure
        .input(
            z.object({
                owner: z.string(),
                repo: z.string(),
                path: z.string().default(''),
                ref: z.string().optional() // branch, tag, or commit SHA
            })
        )
        .query(async ({ input, ctx }) => {
            const octokit = await createUserOctokit(ctx.supabase);
            const { data } = await octokit.rest.repos.getContent({
                owner: input.owner,
                repo: input.repo,
                path: input.path,
                ...(input.ref && { ref: input.ref })
            });
            return data;
        }),

    checkGitHubConnection: protectedProcedure
        .query(async ({ ctx }) => {
            try {
                const token = await getUserGitHubToken(ctx.supabase);
                return { connected: !!token };
            } catch (error) {
                return { connected: false };
            }
        }),

    reconnectGitHub: protectedProcedure
        .mutation(async ({ ctx }) => {
            const origin = process.env.NEXT_PUBLIC_APP_URL;

            const { data, error } = await ctx.supabase.auth.signInWithOAuth({
                provider: 'github',
                options: {
                    redirectTo: `${origin}/auth/callback`,
                    skipBrowserRedirect: true,
                },
            });

            if (error) {
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: 'Failed to initiate GitHub reconnection',
                    cause: error,
                });
            }

            return { url: data.url };
        }),
});
