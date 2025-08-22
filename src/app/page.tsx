'use client';

import { CreateManagerProvider } from '@/components/store/create';
import { SubscriptionModal } from '@/components/ui/pricing-modal';
import { NonProjectSettingsModal } from '@/components/ui/settings-modal/non-project';
import { AuthModal } from './_components/auth-modal';
import { Hero } from './_components/hero';
import { CTASection } from './_components/landing-page/cta-section';
import { FAQSection } from './_components/landing-page/faq-section';
import { TestimonialsSection } from './_components/landing-page/testimonials-section';
import { WebsiteLayout } from './_components/website-layout';

export default function Main() {
    return (
        <CreateManagerProvider>
            <WebsiteLayout showFooter={true}>
                <div className="w-screen h-screen flex items-center justify-center" id="hero">
                    <Hero />
                </div>

                {/* Sections removed */}
                <TestimonialsSection />
                <AuthModal />

                <NonProjectSettingsModal />
                <SubscriptionModal />
            </WebsiteLayout >
        </CreateManagerProvider>
    );
}
