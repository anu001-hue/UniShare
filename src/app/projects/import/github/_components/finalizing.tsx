'use client';

import { Button } from '@elyrax/ui/button';
import { CardDescription, CardTitle } from '@elyrax/ui/card';
import { Icons } from '@elyrax/ui/icons';
import { Progress } from '@elyrax/ui/progress';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { StepContent, StepFooter, StepHeader } from '../../steps';
import { useImportGithubProject } from '../_context/context';

export const FinalizingGithubProject = () => {
    const { 
        selectedRepo, 
        isLoadingFiles, 
        isFinalizing, 
        filesError,
        retry,
        cancel 
    } = useImportGithubProject();
    
    const [progress, setProgress] = useState(0);
    const [currentStep, setCurrentStep] = useState('Preparing...');

    useEffect(() => {
        if (isFinalizing) {
            const steps = [
                'Cloning repository...',
                'Setting up development environment...',
                'Installing dependencies...',
                'Configuring Onlook integration...',
                'Starting development server...',
                'Finalizing project...'
            ];

            let stepIndex = 0;
            const interval = setInterval(() => {
                if (stepIndex < steps.length) {
                    setCurrentStep(steps[stepIndex]);
                    setProgress((stepIndex + 1) * (100 / steps.length));
                    stepIndex++;
                } else {
                    clearInterval(interval);
                }
            }, 2000);

            return () => clearInterval(interval);
        }
    }, [isFinalizing]);

    if (filesError) {
        return (
            <>
                <StepHeader>
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-red-500/20 rounded-lg">
                            <Icons.ExclamationTriangle className="w-6 h-6 text-red-500" />
                        </div>
                    </div>
                    <CardTitle className="text-xl font-normal text-red-500">
                        Import Failed
                    </CardTitle>
                    <CardDescription className="font-normal">
                        {filesError}
                    </CardDescription>
                </StepHeader>
                <StepContent>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="w-full text-center py-8"
                    >
                        <p className="text-foreground-secondary mb-4">
                            Something went wrong while importing your repository. 
                            Please try again or contact support if the issue persists.
                        </p>
                        <div className="flex flex-col gap-2 text-sm text-foreground-tertiary">
                            <p>Common issues:</p>
                            <ul className="list-disc list-inside space-y-1">
                                <li>Repository is private or requires authentication</li>
                                <li>Repository doesn't contain a valid Node.js project</li>
                                <li>Network connectivity issues</li>
                            </ul>
                        </div>
                    </motion.div>
                </StepContent>
                <StepFooter>
                    <Button onClick={cancel} variant="outline">
                        Cancel
                    </Button>
                    <Button onClick={retry}>
                        <Icons.Reload className="w-4 h-4 mr-2" />
                        Try Again
                    </Button>
                </StepFooter>
            </>
        );
    }

    return (
        <>
            <StepHeader>
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-blue-500/20 rounded-lg">
                        <Icons.Download className="w-6 h-6 text-blue-500" />
                    </div>
                </div>
                <CardTitle className="text-xl font-normal">
                    Importing Repository
                </CardTitle>
                <CardDescription className="font-normal">
                    {selectedRepo ? `Setting up ${selectedRepo.name}...` : 'Setting up your project...'}
                </CardDescription>
            </StepHeader>
            <StepContent>
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full space-y-6"
                >
                    {/* Repository Info */}
                    {selectedRepo && (
                        <div className="flex items-center gap-3 p-4 bg-background-secondary rounded-lg">
                            <div className="flex items-center gap-2">
                                {selectedRepo.private ? (
                                    <Icons.LockClosed className="w-4 h-4 text-foreground-secondary" />
                                ) : (
                                    <Icons.Globe className="w-4 h-4 text-foreground-secondary" />
                                )}
                                <span className="font-medium">{selectedRepo.full_name}</span>
                            </div>
                            <div className="flex items-center gap-1 text-sm text-foreground-secondary">
                                <Icons.Code className="w-3 h-3" />
                                {selectedRepo.default_branch}
                            </div>
                        </div>
                    )}

                    {/* Progress */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">{currentStep}</span>
                            <span className="text-sm text-foreground-secondary">
                                {Math.round(progress)}%
                            </span>
                        </div>
                        <Progress value={progress} className="w-full" />
                    </div>

                    {/* Status Messages */}
                    <div className="space-y-2 text-sm text-foreground-secondary">
                        <div className="flex items-center gap-2">
                            {progress > 0 ? (
                                <Icons.CheckCircled className="w-4 h-4 text-green-500" />
                            ) : (
                                <Icons.Shadow className="w-4 h-4 animate-spin" />
                            )}
                            <span>Repository cloned successfully</span>
                        </div>
                        <div className="flex items-center gap-2">
                            {progress > 33 ? (
                                <Icons.CheckCircled className="w-4 h-4 text-green-500" />
                            ) : progress > 16 ? (
                                <Icons.Shadow className="w-4 h-4 animate-spin" />
                            ) : (
                                <Icons.Circle className="w-4 h-4 text-foreground-tertiary" />
                            )}
                            <span>Development environment configured</span>
                        </div>
                        <div className="flex items-center gap-2">
                            {progress > 66 ? (
                                <Icons.CheckCircled className="w-4 h-4 text-green-500" />
                            ) : progress > 50 ? (
                                <Icons.Shadow className="w-4 h-4 animate-spin" />
                            ) : (
                                <Icons.Circle className="w-4 h-4 text-foreground-tertiary" />
                            )}
                            <span>Onlook integration enabled</span>
                        </div>
                        <div className="flex items-center gap-2">
                            {progress >= 100 ? (
                                <Icons.CheckCircled className="w-4 h-4 text-green-500" />
                            ) : progress > 83 ? (
                                <Icons.Shadow className="w-4 h-4 animate-spin" />
                            ) : (
                                <Icons.Circle className="w-4 h-4 text-foreground-tertiary" />
                            )}
                            <span>Project ready for editing</span>
                        </div>
                    </div>

                    {progress >= 100 && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-center py-4"
                        >
                            <div className="flex items-center justify-center gap-2 text-green-500 mb-2">
                                <Icons.CheckCircled className="w-5 h-5" />
                                <span className="font-medium">Import Complete!</span>
                            </div>
                            <p className="text-sm text-foreground-secondary">
                                Redirecting to your project...
                            </p>
                        </motion.div>
                    )}
                </motion.div>
            </StepContent>
            <StepFooter>
                <Button onClick={cancel} variant="outline" disabled={isFinalizing}>
                    Cancel
                </Button>
                <Button disabled className="px-3 py-2">
                    <Icons.Shadow className="w-4 h-4 mr-2 animate-spin" />
                    <span>Importing...</span>
                </Button>
            </StepFooter>
        </>
    );
};
