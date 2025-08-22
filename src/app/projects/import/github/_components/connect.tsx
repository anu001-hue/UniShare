'use client';

import { Button } from '@elyrax/ui/button';
import { CardDescription, CardTitle } from '@elyrax/ui/card';
import { Icons } from '@elyrax/ui/icons';
import { Separator } from '@elyrax/ui/separator';
import { motion } from 'motion/react';
import { StepContent, StepFooter, StepHeader } from '../../steps';
import { useImportGithubProject } from '../_context/context';

export const ConnectGithub = () => {
    const { prevStep, nextStep, connectionError, clearErrors } = useImportGithubProject();

    const itemContent = ({
        title,
        description,
        icon,
    }: {
        title: string;
        description: string;
        icon: React.ReactNode;
    }) => {
        return (
            <div className="flex">
                <div className="p-3">{icon}</div>
                <div className="flex flex-col w-full">
                    <p className="font-medium">{title}</p>
                    <p className="text-gray-200">{description}</p>
                </div>
            </div>
        );
    };

    return (
        <>
            <StepHeader>
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-gray-700 rounded-lg">
                        <Icons.OnlookLogo className="w-6 h-6" />
                    </div>
                    <Icons.DotsHorizontal className="w-6 h-6" />
                    <div className="p-3 bg-gray-700 rounded-lg">
                        <Icons.GitHubLogo className="w-6 h-6" />
                    </div>
                </div>
                <CardTitle className="text-xl font-normal">{'Connect to GitHub'}</CardTitle>
                <CardDescription className="font-normal">
                    {'Link your GitHub account to import repositories into Onlook'}
                </CardDescription>
            </StepHeader>
            <StepContent>
                <motion.div
                    key="name"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="w-full"
                >
                    <Separator orientation="horizontal" className="shrink-0 bg-border mb-6" />
                    {itemContent({
                        title: 'This page will redirect to GitHub',
                        description: 'Sign in and confirm permissions in GitHub',
                        icon: <Icons.ExternalLink className="w-5 h-5" />,
                    })}
                    {itemContent({
                        title: 'You set what Onlook can access',
                        description: 'Onlook is strictly limited to the permissions you set',
                        icon: <Icons.Key className="w-5 h-5" />,
                    })}
                    {itemContent({
                        title: 'You’re in control',
                        description: 'Sign in and confirm permissions in GitHub',
                        icon: <Icons.LockClosed className="w-5 h-5" />,
                    })}
                    <Separator orientation="horizontal" className="shrink-0 bg-border mt-6" />
                    
                    {connectionError && (
                        <div className="mt-4 p-3 bg-red-500/20 border border-red-500/30 rounded-lg">
                            <div className="flex items-center gap-2">
                                <Icons.ExclamationTriangle className="w-4 h-4 text-red-500" />
                                <p className="text-sm text-red-500">{connectionError}</p>
                            </div>
                        </div>
                    )}
                </motion.div>
            </StepContent>
            <StepFooter>
                <Button onClick={prevStep} variant="outline">
                    Cancel
                </Button>
                <Button className="px-3 py-2" onClick={nextStep}>
                    <Icons.GitHubLogo className="w-4 h-4 mr-2" />
                    <span>Continue to GitHub</span>
                </Button>
            </StepFooter>
        </>
    );
};
