'use client';

import { observer } from 'mobx-react-lite';
import { 
    LLMProvider, 
    ANTHROPIC_MODELS, 
    OPENROUTER_MODELS, 
    GOOGLE_MODELS, 
    GROQ_MODELS, 
    MISTRAL_MODELS, 
    DEEPSEEK_MODELS, 
    OPENAI_MODELS, 
    VERCEL_MODELS 
} from '@elyrax/models';
import { Button } from '@elyrax/ui/button';
import { Input } from '@elyrax/ui/input';
import { Label } from '@elyrax/ui/label';
import { 
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@elyrax/ui/select';
import { Icons } from '@elyrax/ui/icons';
import { toast } from 'sonner';
import { aiModelStore } from '@/stores/ai-model-store';

const PROVIDER_OPTIONS = [
    { value: LLMProvider.ANTHROPIC, label: 'Anthropic (Claude)' },
    { value: LLMProvider.OPENROUTER, label: 'OpenRouter' },
    { value: LLMProvider.GOOGLE, label: 'Google (Gemini)' },
    { value: LLMProvider.GROQ, label: 'Groq' },
    { value: LLMProvider.MISTRAL, label: 'Mistral' },
    { value: LLMProvider.DEEPSEEK, label: 'DeepSeek' },
    { value: LLMProvider.OPENAI, label: 'OpenAI' },
    { value: LLMProvider.VERCEL, label: 'Vercel AI' },
];

const MODEL_OPTIONS = {
    [LLMProvider.ANTHROPIC]: Object.values(ANTHROPIC_MODELS).map(model => ({
        value: model,
        label: model.replace('claude-', 'Claude ').replace('-20241022', '').replace('-20250514', ''),
    })),
    [LLMProvider.OPENROUTER]: Object.values(OPENROUTER_MODELS).map(model => ({
        value: model,
        label: model.replace('anthropic/', '').replace('openai/', 'OpenAI '),
    })),
    [LLMProvider.GOOGLE]: Object.values(GOOGLE_MODELS).map(model => ({
        value: model,
        label: model.replace('gemini-', 'Gemini ').replace('-latest', '').replace('-002', ' (002)'),
    })),
    [LLMProvider.GROQ]: Object.values(GROQ_MODELS).map(model => ({
        value: model,
        label: model.replace('-', ' ').replace('llama', 'Llama').replace('mixtral', 'Mixtral'),
    })),
    [LLMProvider.MISTRAL]: Object.values(MISTRAL_MODELS).map(model => ({
        value: model,
        label: model.replace('-latest', '').replace('mistral-', 'Mistral ').replace('codestral', 'Codestral'),
    })),
    [LLMProvider.DEEPSEEK]: Object.values(DEEPSEEK_MODELS).map(model => ({
        value: model,
        label: model.replace('deepseek-', 'DeepSeek ').replace('-', ' '),
    })),
    [LLMProvider.OPENAI]: Object.values(OPENAI_MODELS).map(model => ({
        value: model,
        label: model.replace('gpt-', 'GPT-').replace('-turbo', ' Turbo').replace('4o', '4o'),
    })),
    [LLMProvider.VERCEL]: Object.values(VERCEL_MODELS).map(model => ({
        value: model,
        label: model.replace('meta-llama/Meta-Llama-', 'Llama ').replace('-Instruct-Turbo', ''),
    })),
};

const API_KEY_LABELS = {
    [LLMProvider.ANTHROPIC]: 'ANTHROPIC_API_KEY',
    [LLMProvider.OPENROUTER]: 'OPENROUTER_API_KEY',
    [LLMProvider.GOOGLE]: 'GOOGLE_AI_API_KEY',
    [LLMProvider.GROQ]: 'GROQ_API_KEY',
    [LLMProvider.MISTRAL]: 'MISTRAL_API_KEY',
    [LLMProvider.DEEPSEEK]: 'DEEPSEEK_API_KEY',
    [LLMProvider.OPENAI]: 'OPENAI_API_KEY',
    [LLMProvider.VERCEL]: 'VERCEL_AI_API_KEY',
};

export const AIModelsTab = observer(() => {
    const testConnection = async () => {
        if (!aiModelStore.currentModel || !aiModelStore.apiKeys[aiModelStore.currentProvider]) {
            toast.error('Please select a model and provide API key');
            return;
        }

        try {
            const success = await aiModelStore.testConnection();
            if (success) {
                toast.success('Connection test successful!');
            } else {
                toast.error('Connection test failed');
            }
        } catch (error) {
            toast.error('Connection test failed');
        }
    };

    const saveConfiguration = () => {
        if (!aiModelStore.currentModel) {
            toast.error('Please select a model');
            return;
        }

        // Configuration is automatically saved by the store
        toast.success('AI model configuration saved!');
    };

    const currentModels = MODEL_OPTIONS[aiModelStore.currentProvider] || [];
    const isTesting = aiModelStore.connectionStatus[aiModelStore.currentProvider] === 'testing';

    return (
        <div className="flex flex-col gap-6 p-6">
            <div className="flex flex-col gap-2">
                <h2 className="text-lg font-medium">AI Model Settings</h2>
                <p className="text-sm text-muted-foreground">
                    Configure which AI provider and model to use for code generation and assistance.
                </p>
            </div>

            <div className="space-y-4">
                {/* Provider Selection */}
                <div className="space-y-2">
                    <Label htmlFor="provider-select">AI Provider</Label>
                    <Select 
                        value={aiModelStore.currentProvider} 
                        onValueChange={(provider: LLMProvider) => aiModelStore.setProvider(provider)}
                    >
                        <SelectTrigger id="provider-select">
                            <SelectValue placeholder="Select AI provider" />
                        </SelectTrigger>
                        <SelectContent>
                            {PROVIDER_OPTIONS.map(option => (
                                <SelectItem key={option.value} value={option.value}>
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Model Selection */}
                <div className="space-y-2">
                    <Label htmlFor="model-select">Model</Label>
                    <Select 
                        value={aiModelStore.currentModel} 
                        onValueChange={(model: string) => aiModelStore.setModel(model)}
                        disabled={!aiModelStore.currentProvider}
                    >
                        <SelectTrigger id="model-select">
                            <SelectValue placeholder="Select model" />
                        </SelectTrigger>
                        <SelectContent>
                            {currentModels.map(model => (
                                <SelectItem key={model.value} value={model.value}>
                                    {model.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* API Key Input */}
                <div className="space-y-2">
                    <Label htmlFor="api-key-input">
                        API Key ({API_KEY_LABELS[aiModelStore.currentProvider]})
                    </Label>
                    <div className="relative">
                        <Input
                            id="api-key-input"
                            type="password"
                            placeholder="Enter your API key"
                            value={aiModelStore.apiKeys[aiModelStore.currentProvider]}
                            onChange={(e) => aiModelStore.setApiKey(aiModelStore.currentProvider, e.target.value)}
                        />
                        <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                            <Icons.Key className="h-4 w-4 text-muted-foreground" />
                        </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Your API key is stored locally and never sent to our servers.
                    </p>
                </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t">
                <Button
                    variant="outline"
                    onClick={testConnection}
                    disabled={!aiModelStore.currentModel || !aiModelStore.apiKeys[aiModelStore.currentProvider] || isTesting}
                >
                    {isTesting ? (
                        <>
                            <Icons.LoadingSpinner className="mr-2 h-4 w-4 animate-spin" />
                            Testing...
                        </>
                    ) : (
                        <>
                            <Icons.Play className="mr-2 h-4 w-4" />
                            Test Connection
                        </>
                    )}
                </Button>
                <Button
                    onClick={saveConfiguration}
                    disabled={!aiModelStore.currentModel}
                >
                    <Icons.Save className="mr-2 h-4 w-4" />
                    Save Configuration
                </Button>
            </div>

            {/* Current Configuration Display */}
            {aiModelStore.currentModel && (
                <div className="p-4 bg-muted rounded-lg">
                    <h3 className="text-sm font-medium mb-2">Current Selection</h3>
                    <div className="text-sm text-muted-foreground">
                        <p><strong>Provider:</strong> {PROVIDER_OPTIONS.find(p => p.value === aiModelStore.currentProvider)?.label}</p>
                        <p><strong>Model:</strong> {currentModels.find(m => m.value === aiModelStore.currentModel)?.label}</p>
                        <p><strong>API Key:</strong> {aiModelStore.apiKeys[aiModelStore.currentProvider] ? '••••••••' : 'Not provided'}</p>
                    </div>
                </div>
            )}
        </div>
    );
});
