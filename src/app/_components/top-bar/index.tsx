'use client';

import { ExternalRoutes, Routes } from '@/utils/constants';
import { Icons } from '@elyrax/ui/icons';
import { cn } from '@elyrax/ui/utils';
import { usePathname } from 'next/navigation';
import { GitHubButton } from './github';
import { AuthButton } from './user';
import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
} from '@elyrax/ui/navigation-menu';
import Link from 'next/link';

export const TopBar = () => {
    const currentPath = usePathname();
    return (
        <div className="w-full max-w-6xl mx-auto flex items-center justify-between p-4 h-12 text-small text-foreground-secondary select-none">
            <div className="flex items-center gap-8">
                <Link href={Routes.HOME} className={cn(
                    'hover:opacity-80 py-4 pr-2',
                    currentPath === Routes.HOME && 'text-foreground-primary'
                )}>
                    <Icons.OnlookTextLogo className="h-3" />
                </Link>

                <NavigationMenu>
                    <NavigationMenuList>
                        <NavigationMenuItem>
                            <NavigationMenuTrigger>Features</NavigationMenuTrigger>
                            <NavigationMenuContent>
                                <div className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2">
                                    <NavigationMenuLink asChild>
                                        <Link href={Routes.PRICING} className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground">
                                            <div className="text-sm font-medium leading-none">Pricing</div>
                                            <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                                                View our pricing plans and features
                                            </p>
                                        </Link>
                                    </NavigationMenuLink>
                                    <NavigationMenuLink asChild>
                                        <Link href={Routes.FAQ} className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground">
                                            <div className="text-sm font-medium leading-none">FAQ</div>
                                            <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                                                Find answers to common questions
                                            </p>
                                        </Link>
                                    </NavigationMenuLink>
                                </div>
                            </NavigationMenuContent>
                        </NavigationMenuItem>

                        <NavigationMenuItem>
                            <NavigationMenuTrigger>Templates</NavigationMenuTrigger>
                            <NavigationMenuContent>
                                <div className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2">
                                    <NavigationMenuLink asChild>
                                        <Link href="/templates/landing" className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground">
                                            <div className="text-sm font-medium leading-none">Landing Pages</div>
                                            <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                                                Beautiful, conversion-optimized landing page templates
                                            </p>
                                        </Link>
                                    </NavigationMenuLink>
                                    <NavigationMenuLink asChild>
                                        <Link href="/templates/portfolio" className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground">
                                            <div className="text-sm font-medium leading-none">Portfolio</div>
                                            <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                                                Showcase your work with professional portfolio templates
                                            </p>
                                        </Link>
                                    </NavigationMenuLink>
                                    <NavigationMenuLink asChild>
                                        <Link href="/templates/blog" className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground">
                                            <div className="text-sm font-medium leading-none">Blog</div>
                                            <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                                                Start writing with ready-to-use blog templates
                                            </p>
                                        </Link>
                                    </NavigationMenuLink>
                                </div>
                            </NavigationMenuContent>
                        </NavigationMenuItem>

                        <NavigationMenuItem>
                            <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
                            <NavigationMenuContent>
                                <div className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2">
                                    <NavigationMenuLink asChild>
                                        <a href={ExternalRoutes.DOCS} target="_blank" className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground">
                                            <div className="text-sm font-medium leading-none">Documentation</div>
                                            <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                                                Learn how to use Onlook effectively
                                            </p>
                                        </a>
                                    </NavigationMenuLink>
                                    <NavigationMenuLink asChild>
                                        <Link href={Routes.ABOUT} className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground">
                                            <div className="text-sm font-medium leading-none">About</div>
                                            <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                                                Learn more about our mission and team
                                            </p>
                                        </Link>
                                    </NavigationMenuLink>
                                </div>
                            </NavigationMenuContent>
                        </NavigationMenuItem>

                        <NavigationMenuItem>
                            <GitHubButton />
                        </NavigationMenuItem>
                    </NavigationMenuList>
                </NavigationMenu>
            </div>
            <AuthButton />
        </div>
    );
};
