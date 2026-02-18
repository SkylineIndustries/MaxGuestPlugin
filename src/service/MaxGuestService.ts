export class MaxGuestService {
    // Singleton instance container
    private static _instance: MaxGuestService;

    private isEnabled: boolean = false;
    private dailyCheckSub: IDisposable | undefined;
    private guestBlockerSub: IDisposable | undefined;

    private saveData: Configuration = context.getParkStorage();

    public static getInstance(): MaxGuestService {
        if (!this._instance) {
            this._instance = new MaxGuestService();
        }
        return this._instance;
    }

    private onGuestGen = (args: GuestGenerationArgs): void => {
        const entity = map.getEntity(args.id);
        if (entity) {
            entity.remove();
        }
    };

    private enforceLimit() {
        const currentGuestCount = map.getAllEntities("guest").length;
        const maxGuests = this.getMaxGuests();

        if (currentGuestCount >= maxGuests) {
            if (!this.guestBlockerSub) {
                this.guestBlockerSub = context.subscribe("guest.generation", this.onGuestGen);
            }
        } else {
            if (this.guestBlockerSub) {
                this.guestBlockerSub.dispose();
                this.guestBlockerSub = undefined;
            }
        }
    }

    /**
     * Schakelaar voor de hele service.
     */
    public setPluginEnabled(shouldEnable: boolean): void {
        // Geen verandering? Doe niks.
        if (shouldEnable === this.isEnabled) return;

        this.isEnabled = shouldEnable;

        if (this.isEnabled) {
            if (network.mode !== "client") {
                this.dailyCheckSub = context.subscribe("interval.day", () => this.enforceLimit());
                this.enforceLimit();
            }
        } else {
            this.disposeAll();
        }
    }

    private disposeAll(): void {
        if (this.dailyCheckSub) {
            this.dailyCheckSub.dispose();
            this.dailyCheckSub = undefined;
        }

        if (this.guestBlockerSub) {
            this.guestBlockerSub.dispose();
            this.guestBlockerSub = undefined;
        }
    }

    private getMaxGuests(): number {
        return this.saveData.get("maxGuests") || 0;
    }

    public setMaxGuests(count: number): void {
        this.saveData.set("maxGuests", count);
        if (this.isEnabled) {
            this.enforceLimit();
        }
    }

    public getIsEnabled(): boolean {
        return this.isEnabled;
    }
}