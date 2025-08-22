'use client';

import { ExternalRoutes, Routes } from '@/utils/constants';
import { Icons } from '@elyrax/ui/icons';
import { useRouter } from 'next/navigation';
import { Illustrations } from './illustrations';
import { FloatingDock } from '@/components/ui/floating-dock';

export function Footer() {
    const router = useRouter();

    return (
        <footer className="w-full text-foreground-primary border-t border-foreground-primary/10 mt-24 pb-24">
            <div className="max-w-6xl mx-auto px-8 pt-16 pb-24 flex flex-col md:flex-row md:items-start gap-24">
                {/* Left: Slogan */}
                <div
                    className="flex-1 flex flex-col gap-8 min-w-[250px] cursor-pointer"
                    onClick={() => router.push('/')}
                >
                    <Icons.OnlookTextLogo className="w-30 h-10 text-foreground-primary" />
                </div>
                {/* Center: Links */}
                <div className="flex-1 flex flex-col md:flex-row gap-12 md:gap-24 justify-center">
                    <div>
                        <h3 className="text-regularPlus mb-4 text-foreground-primary">Company</h3>
                        <ul className="flex flex-col gap-4 text-regular text-foreground-secondary">
                            <li><a href={Routes.ABOUT} className="hover:underline">About</a></li>
                            <li><a href={ExternalRoutes.DOCS} target="_blank" className="hover:underline" title="View Onlook documentation">Docs</a></li>
                            <li><a href={Routes.FAQ} className="hover:underline" title="Frequently Asked Questions">FAQ</a></li>
                            <li><a href={ExternalRoutes.BLOG} target="_blank" className="hover:underline" title="Read the Onlook blog">Blog</a></li>
                            {/* <li><a href="#" className="hover:underline">Careers</a></li> */}
                            <li><a href="mailto:contact@elyrax.com" className="hover:underline" title="Contact Onlook support">Contact</a></li>
                        </ul>
                    </div>
                    <div className="min-w-[200px]">
                        <h3 className="text-regularPlus mb-4 text-foreground-primary">Product</h3>
                        <ul className="flex flex-col gap-4 text-regular text-foreground-secondary">
                            <li><a href={Routes.PROJECTS} className="hover:underline" title="View your projects">My Projects</a></li>
                            <li><a href={ExternalRoutes.GITHUB} target="_blank" className="hover:underline" title="View Onlook on GitHub">GitHub Repo</a></li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="text-regularPlus mb-4 text-foreground-primary">Follow Us</h3>
                        <FloatingDock
                            items={[
                                {
                                    title: "X (Twitter)",
                                    icon: <Icons.SocialX className="h-full w-full text-neutral-500 dark:text-neutral-300" />,
                                    href: ExternalRoutes.X
                                },
                                {
                                    title: "LinkedIn",
                                    icon: <Icons.SocialLinkedIn className="h-full w-full text-neutral-500 dark:text-neutral-300" />,
                                    href: ExternalRoutes.LINKEDIN
                                },
                                {
                                    title: "Substack",
                                    icon: <Icons.SocialSubstack className="h-full w-full text-neutral-500 dark:text-neutral-300" />,
                                    href: ExternalRoutes.SUBSTACK
                                },
                                {
                                    title: "GitHub",
                                    icon: <Icons.GitHubLogo className="h-full w-full text-neutral-500 dark:text-neutral-300" />,
                                    href: ExternalRoutes.GITHUB
                                },
                                {
                                    title: "YouTube",
                                    icon: <Icons.SocialYoutube className="h-full w-full text-neutral-500 dark:text-neutral-300" />,
                                    href: ExternalRoutes.YOUTUBE
                                },
                                {
                                    title: "Discord",
                                    icon: <Icons.DiscordLogo className="h-full w-full text-neutral-500 dark:text-neutral-300" />,
                                    href: ExternalRoutes.DISCORD
                                }
                            ]}
                            desktopClassName="bg-background-secondary"
                            mobileClassName="mt-4"
                        />
                    </div>
                </div>
            </div>
            {/* Bottom Bar */}
            <div className="max-w-6xl mx-auto px-8 pb-4 pt-24">
                <div className="flex flex-col md:flex-row items-center md:items-center justify-center md:justify-between w-full gap-0 md:gap-4 border-t border-foreground-primary/10 pt-6">
                    {/* Center: Links */}
                    <div className="flex gap-8 text-foreground-tertiary text-small justify-center w-full md:w-auto mb-4 md:mb-0">
                        <a href="/terms-of-service" className="hover:underline" title="Read our Terms of Service">Terms of Service</a>
                        <a href="/privacy-policy" className="hover:underline" title="Read our Privacy Policy">Privacy Policy</a>
                        <a href="/sitemap.xml" className="hover:underline" title="View the sitemap">Sitemap</a>
                    </div>
                    {/* Right: Copyright */}
                    <div className="text-foreground-tertiary text-small w-full md:w-auto flex justify-center md:justify-end">© {new Date().getFullYear()} Elyrax By FlyingDarkDev</div>
                </div>
            </div>

        </footer>
    );
}
