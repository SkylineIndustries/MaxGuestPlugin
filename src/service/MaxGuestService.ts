export class MaxGuestService {
    private static _instance: MaxGuestService;

    private isServiceActive: boolean = false;

    private dailyCheckSub: IDisposable | undefined;
    private guestBlockerSub: IDisposable | undefined;
    private saveData: Configuration = context.getParkStorage();

    public static getInstance(): MaxGuestService {
        if (!this._instance) {
            this._instance = new MaxGuestService();
        }
        return this._instance;
    }

    /**
     * Zorgt ervoor dat bij het opstarten de opgeslagen status wordt toegepast.
     */
    public init(): void {
        const savedStatus = this.saveData.get<boolean>("isEnabled", false);
        this.setPluginEnabled(savedStatus);
    }

    private onGuestGen = (args: GuestGenerationArgs): void => {
        const entity = map.getEntity(args.id);
        if (entity) {
            entity.remove();
        }
    };

    private enforceLimit() {
        const currentGuestCount = park.guests;
        const maxGuests = this.getMaxGuests();

        if (currentGuestCount >= maxGuests) {
            if (!this.guestBlockerSub) {
                this.guestBlockerSub = context.subscribe("guest.generation", this.onGuestGen);
            }
        } else {
            this.clearGuestBlocker();
        }
    }

    public setPluginEnabled(shouldEnable: boolean): void {
        this.saveData.set("isEnabled", shouldEnable);

        if (shouldEnable === this.isServiceActive) return;

        this.isServiceActive = shouldEnable;

        if (this.isServiceActive) {
            if (network.mode !== "client") {
                this.dailyCheckSub = context.subscribe("interval.day", () => this.enforceLimit());
                this.enforceLimit();
            }
        } else {
            this.disposeAll();
        }
    }

    private clearGuestBlocker(): void {
        if (this.guestBlockerSub) {
            this.guestBlockerSub.dispose();
            this.guestBlockerSub = undefined;
        }
    }

    private disposeAll(): void {
        if (this.dailyCheckSub) {
            this.dailyCheckSub.dispose();
            this.dailyCheckSub = undefined;
        }
        this.clearGuestBlocker();
    }

    public getMaxGuests(): number {
        return this.saveData.get<number>("maxGuests", 0);
    }

    public setMaxGuests(count: number): void {
        this.saveData.set("maxGuests", count);
        if (this.isServiceActive) {
            this.enforceLimit();
        }
    }

    public getIsEnabled(): boolean {
        return this.saveData.get<boolean>("isEnabled", false);
    }
}