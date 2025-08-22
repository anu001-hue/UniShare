import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function GET() {
    try {
        const supabase = await createClient();
        const { data: { session } } = await supabase.auth.getSession();

        return NextResponse.json({
            isConnected: Boolean(session?.provider_token)
        });
    } catch (error) {
        console.error('Error checking GitHub status:', error);
        return NextResponse.json({
            isConnected: false
        });
    }
}
