import {WindowManager} from "../ui/window/WindowManager";

export function main() {
    if (typeof ui !== "undefined") {
        ui.registerMenuItem("Max guest plugin", () => WindowManager.main());
    }
}