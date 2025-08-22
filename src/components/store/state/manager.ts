import { SettingsTabValue } from '@elyrax/models';
import { makeAutoObservable } from 'mobx';

export class StateManager {
    isSubscriptionModalOpen = false;
    isSettingsModalOpen = false;
    settingsTab: SettingsTabValue | string = SettingsTabValue.SITE;
    isCollaborationEnabled = true; // Default to true, will be controlled by settings

    constructor() {
        makeAutoObservable(this);
        // Load saved collaboration preference only in browser environment
        if (typeof window !== 'undefined') {
            const savedPref = localStorage.getItem('collaboration-enabled');
            if (savedPref !== null) {
                this.isCollaborationEnabled = savedPref === 'true';
            }
        }
    }

    toggleCollaboration = () => {
        this.isCollaborationEnabled = !this.isCollaborationEnabled;
        localStorage.setItem('collaboration-enabled', String(this.isCollaborationEnabled));
    }
}
