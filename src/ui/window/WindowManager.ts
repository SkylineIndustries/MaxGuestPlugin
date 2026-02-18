// WindowManager.ts
import {BaseWindow} from "./BaseWindow";
import {HomeWindow} from "./HomeWindow";


export class WindowManager {
    private static currentWindow?: BaseWindow;

    static main() {
        this._openWindow(new HomeWindow('HomeWindow'));
    }

    private static _openWindow(windowInstance: BaseWindow) {
        if (this.currentWindow) {
            this.currentWindow.close();
        }
        this.currentWindow = windowInstance;
        windowInstance.show();
    }
}
